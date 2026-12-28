import { and, eq, desc, sql } from "drizzle-orm";
import { z } from "zod";
import { fail, slug, type Tx } from "../booking/availability";
import {
	audit,
	orders,
	plans,
	venues,
	venueMembers,
	invoices,
	profiles,
	products,
	payments,
	memberships,
	credits,
	entitlements,
} from "../db/schema";
import { createTRPCRouter, protectedProcedure } from "./init";
import { money, name, note, owner, platform, zone } from "./access";

const subscription = z.object({
	plan: name,
	yearly: z.boolean(),
	expectedAmount: money,
	key: z.uuid(),
});
async function invoice(
	tx: Tx,
	venueId: string,
	userId: string,
	input: z.infer<typeof subscription>,
) {
	const [p] = await tx.select().from(plans).where(eq(plans.name, input.plan));
	if (!p) fail("NOT_FOUND", "Paket tidak tersedia.");
	const amount = input.yearly ? p.yearly : p.monthly;
	if (amount !== input.expectedAmount)
		fail("CONFLICT", "Harga berubah. Muat ulang halaman.");
	const key = `saas:${userId}:${input.key}`;
	await tx.select().from(venues).where(eq(venues.id, venueId)).for("update");
	const [pending] = await tx
		.select()
		.from(orders)
		.where(
			and(
				eq(orders.venueId, venueId),
				eq(orders.kind, "saas"),
				eq(orders.status, "pending"),
			),
		);
	if (pending) {
		if (pending.key === key) return pending.id;
		fail("CONFLICT", "Masih ada invoice menunggu verifikasi.");
	}
	const [order] = await tx
		.insert(orders)
		.values({
			venueId,
			kind: "saas",
			amount,
			key,
			status: "pending",
			terms: {
				name: p.name,
				yearly: input.yearly,
				instructions: p.instructions,
			},
		})
		.returning();
	await tx.insert(invoices).values({
		venueId,
		plan: p.name,
		orderId: order.id,
		startsAt: sql`now()`,
		endsAt: sql`now()+make_interval(months=>${input.yearly ? 12 : 1})`,
		status: "pending",
	});
	await tx.insert(audit).values({
		venueId,
		actorId: userId,
		action: "invoice.created",
		details: { id: order.id },
	});
	return order.id;
}

async function confirm(tx: Tx, id: string, actorId: string, venueId?: string) {
	const [o] = await tx
		.select()
		.from(orders)
		.where(
			and(
				eq(orders.id, id),
				eq(orders.kind, venueId ? "membership" : "saas"),
				venueId ? eq(orders.venueId, venueId) : undefined,
			),
		)
		.for("update");
	if (!o) fail("NOT_FOUND", "Tagihan tidak ditemukan.");
	if (o.status === "paid") return o.id;
	if (o.status !== "pending")
		fail("CONFLICT", "Tagihan tidak dapat dikonfirmasi.");
	const terms = z
		.object({
			name: z.string(),
			yearly: z.boolean().optional(),
			minutes: z.number().int().positive().optional(),
			validDays: z.number().int().positive().optional(),
		})
		.parse(o.terms);
	const ids = { orderId: id, venueId: o.venueId };
	await tx.select().from(venues).where(eq(venues.id, o.venueId)).for("update");
	if (o.kind === "membership") {
		if (!o.playerId || !terms.validDays || !terms.minutes)
			fail("BAD_REQUEST", "Data paket tidak lengkap.");
		const start = sql`greatest(now(),(select max(m.ends_at) from app.memberships m join app.orders r on r.id=m.order_id where m.player_id=${o.playerId} and r.product_id=${o.productId} and m.status='active'))`;
		const [m] = await tx
			.insert(memberships)
			.values({
				...ids,
				playerId: o.playerId,
				status: "active",
				startsAt: start,
				endsAt: sql`${start}+make_interval(days=>${terms.validDays})`,
			})
			.returning();
		await tx.insert(credits).values({
			venueId: o.venueId,
			membershipId: m.id,
			key: `purchase:${id}`,
			delta: terms.minutes,
		});
	} else {
		const start = sql`greatest(now(),(select max(ends_at) from app.entitlements where venue_id=${o.venueId}))`;
		const [period] = await tx
			.insert(entitlements)
			.values({
				...ids,
				plan: terms.name,
				startsAt: start,
				endsAt: sql`${start}+make_interval(months=>${terms.yearly ? 12 : 1})`,
			})
			.returning();
		await tx
			.update(invoices)
			.set({ status: "paid", startsAt: period.startsAt, endsAt: period.endsAt })
			.where(eq(invoices.orderId, id));
	}
	await tx.insert(payments).values({
		...ids,
		key: `transfer:${id}`,
		provider: "transfer",
		amount: o.amount,
		status: "paid",
	});
	await tx.update(orders).set({ status: "paid" }).where(eq(orders.id, id));
	await tx.insert(audit).values({
		venueId: o.venueId,
		actorId,
		action: "transfer.verified",
		details: { orderId: id, amount: o.amount },
	});
	return id;
}
const byId = z.object({ id: z.uuid() });
export const commerce = createTRPCRouter({
	register: protectedProcedure
		.input(subscription.extend({ slug, name, address: note, timezone: zone }))
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				await tx
					.insert(profiles)
					.values({
						id: ctx.user.id,
						displayName: ctx.user.email?.split("@")[0] || "Pemilik",
					})
					.onConflictDoNothing();
				const [v] = await tx
					.insert(venues)
					.values({
						name: input.name,
						slug: input.slug,
						address: input.address,
						timezone: input.timezone,
						status: "draft",
					})
					.onConflictDoNothing()
					.returning();
				if (!v) fail("CONFLICT", "Alamat venue sudah dipakai.");
				await tx
					.insert(venueMembers)
					.values({ venueId: v.id, userId: ctx.user.id, role: "owner" });
				return invoice(tx, v.id, ctx.user.id, input);
			}),
		),
	subscribe: owner
		.input(subscription)
		.mutation(({ ctx, input }) =>
			ctx
				.db()
				.transaction((tx) => invoice(tx, ctx.venue.id, ctx.user.id, input)),
		),
	buy: protectedProcedure
		.input(
			z.object({ productId: z.uuid(), key: z.uuid(), expectedAmount: money }),
		)
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				const [row] = await tx
					.select({ product: products, venue: venues })
					.from(products)
					.innerJoin(venues, eq(venues.id, products.venueId))
					.where(
						and(
							eq(products.id, input.productId),
							eq(products.active, true),
							eq(venues.status, "active"),
							sql`(${venues.trialEndsAt}>now() or exists(select 1 from app.entitlements e where e.venue_id=${venues.id} and now()>=e.starts_at and now()<e.ends_at))`,
						),
					)
					.for("update");
				if (!row) fail("NOT_FOUND", "Paket atau langganan venue tidak aktif.");
				const { product: p, venue: v } = row;
				if (p.amount !== input.expectedAmount)
					fail("CONFLICT", "Harga berubah. Muat ulang halaman.");
				const key = `membership:${ctx.user.id}:${input.key}`;
				const [prior] = await tx
					.select()
					.from(orders)
					.where(and(eq(orders.venueId, v.id), eq(orders.key, key)));
				if (prior) {
					if (prior.productId !== p.id) fail("CONFLICT", "Permintaan berbeda.");
					return prior.id;
				}
				const [o] = await tx
					.insert(orders)
					.values({
						venueId: v.id,
						playerId: ctx.user.id,
						kind: "membership",
						productId: p.id,
						key,
						amount: p.amount,
						status: "pending",
						terms: {
							name: p.name,
							minutes: p.minutes,
							validDays: p.validDays,
							rules: p.rules,
							instructions: v.transferInstructions,
						},
					})
					.returning();
				return o.id;
			}),
		),
	order: protectedProcedure.input(byId).query(async ({ ctx, input }) => {
		const [o] = await ctx
			.db()
			.select({
				id: orders.id,
				venue: venues.name,
				slug: venues.slug,
				kind: orders.kind,
				amount: orders.amount,
				status: orders.status,
				terms: orders.terms,
			})
			.from(orders)
			.innerJoin(venues, eq(orders.venueId, venues.id))
			.where(
				and(
					eq(orders.id, input.id),
					sql`((${orders.kind}='membership' and ${orders.playerId}=${ctx.user.id}) or (${orders.kind}='saas' and exists(select 1 from app.venue_members vm where vm.venue_id=${orders.venueId} and vm.user_id=${ctx.user.id} and vm.role='owner')))`,
				),
			);
		if (!o) fail("NOT_FOUND", "Tagihan tidak ditemukan.");
		return {
			...o,
			terms: z
				.object({
					name: z.string(),
					instructions: z.string().nullish(),
					yearly: z.boolean().optional(),
				})
				.parse(o.terms),
		};
	}),
	billing: owner.query(async ({ ctx }) => {
		const db = ctx.db(),
			venueId = ctx.venue.id;
		return {
			trial: ctx.venue.trialEndsAt,
			periods: await db
				.select()
				.from(entitlements)
				.where(eq(entitlements.venueId, venueId))
				.orderBy(desc(entitlements.endsAt)),
			invoices: await db
				.select({ invoice: invoices, amount: orders.amount })
				.from(invoices)
				.innerJoin(orders, eq(orders.id, invoices.orderId))
				.where(eq(invoices.venueId, venueId))
				.orderBy(desc(invoices.createdAt)),
		};
	}),
	confirmMembership: owner
		.input(byId)
		.mutation(({ ctx, input }) =>
			ctx
				.db()
				.transaction((tx) => confirm(tx, input.id, ctx.user.id, ctx.venue.id)),
		),
	confirmInvoice: platform
		.input(byId)
		.mutation(({ ctx, input }) =>
			ctx.db().transaction((tx) => confirm(tx, input.id, ctx.user.id)),
		),
});

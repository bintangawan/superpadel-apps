import { randomUUID, createHash } from "node:crypto";
import { and, eq, desc, sql, isNull, gt } from "drizzle-orm";
import { z } from "zod";
import { type DB, fail, slug } from "../booking/availability";
import {
	audit,
	profiles,
	venueMembers,
	venues,
	credits,
	memberships,
	consents,
	invitations,
} from "../db/schema";
import { createTRPCRouter, protectedProcedure } from "./init";
import { name, phone, owner, venueProcedure } from "./access";

const digest = (s: string) => createHash("sha256").update(s).digest("hex");
async function packages(
	db: DB,
	scope: { venueId: string } | { playerId: string },
) {
	return Array.from(
		await db.execute<{
			id: string;
			orderId: string;
			product: string;
			productId: string;
			name: string;
			venue: string;
			slug: string;
			phone: string | null;
			starts: string | null;
			ends: string | null;
			minutes: number;
			status: string;
			amount: number;
		}>(sql`
 select coalesce(m.id,o.id) as id,o.id as "orderId",o.product_id as "productId",o.terms->>'name' as product,p.display_name as name,p.phone,v.name as venue,v.slug,
 to_char(m.starts_at at time zone v.timezone,'YYYY-MM-DD') as starts,to_char(m.ends_at at time zone v.timezone,'YYYY-MM-DD') as ends,
 coalesce((select sum(delta_minutes) from app.credit_ledger where membership_id=m.id),0)::int as minutes,
 case when m.ends_at<=now() then 'expired' when m.starts_at>now() then 'scheduled' else coalesce(m.status,o.status) end as status,o.amount_idr as amount
 from app.orders o join app.venues v on v.id=o.venue_id join app.profiles p on p.id=o.player_id left join app.memberships m on m.order_id=o.id
 where o.kind='membership' and ${"venueId" in scope ? sql`o.venue_id=${scope.venueId}` : sql`o.player_id=${scope.playerId}`} order by o.created_at desc`),
	);
}
const byId = z.object({ id: z.uuid() });
export const community = createTRPCRouter({
	me: protectedProcedure.query(async ({ ctx }) => {
		const db = ctx.db();
		const [profile] = await db
			.select()
			.from(profiles)
			.where(eq(profiles.id, ctx.user.id));
		const access = await db
			.select({ role: venueMembers.role, slug: venues.slug, name: venues.name })
			.from(venueMembers)
			.innerJoin(venues, eq(venues.id, venueMembers.venueId))
			.where(eq(venueMembers.userId, ctx.user.id));
		return { profile, email: ctx.user.email, access };
	}),
	save: protectedProcedure
		.input(z.object({ displayName: name, phone }))
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				await tx
					.insert(profiles)
					.values({ ...input, id: ctx.user.id })
					.onConflictDoUpdate({ target: profiles.id, set: input });
				await tx
					.update(consents)
					.set({ status: "off", tokenHash: null, verifiedAt: null })
					.where(
						and(
							eq(consents.playerId, ctx.user.id),
							sql`${consents.phone} is distinct from ${input.phone}`,
						),
					);
			}),
		),
	mine: protectedProcedure.query(({ ctx }) =>
		packages(ctx.db(), { playerId: ctx.user.id }),
	),
	members: venueProcedure.query(({ ctx }) =>
		packages(ctx.db(), { venueId: ctx.venue.id }),
	),
	ledger: protectedProcedure.input(byId).query(({ ctx, input }) =>
		ctx
			.db()
			.select({
				delta: credits.delta,
				at: credits.createdAt,
				booking: credits.bookingId,
			})
			.from(credits)
			.innerJoin(memberships, eq(credits.membershipId, memberships.id))
			.where(
				and(
					eq(memberships.id, input.id),
					eq(memberships.playerId, ctx.user.id),
				),
			)
			.orderBy(desc(credits.createdAt)),
	),
	adjust: venueProcedure
		.input(
			byId.extend({
				delta: z
					.number()
					.int()
					.min(-600000)
					.max(600000)
					.refine((n) => n !== 0),
				reason: name,
				key: z.uuid(),
			}),
		)
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				const venueId = ctx.venue.id;
				const [m] = await tx
					.select()
					.from(memberships)
					.where(
						and(
							eq(memberships.id, input.id),
							eq(memberships.venueId, venueId),
							eq(memberships.status, "active"),
						),
					)
					.for("update");
				if (!m) fail("NOT_FOUND", "Periode tidak ditemukan.");
				const key = `adjust:${input.key}`;
				const [prior] = await tx
					.select()
					.from(credits)
					.where(and(eq(credits.venueId, venueId), eq(credits.key, key)));
				if (prior) return;
				const [balance] = await tx
					.select({ value: sql<number>`coalesce(sum(delta_minutes),0)::int` })
					.from(credits)
					.where(eq(credits.membershipId, m.id));
				if (balance.value + input.delta < 0)
					fail("BAD_REQUEST", "Saldo tidak cukup.");
				await tx
					.insert(credits)
					.values({ venueId, membershipId: m.id, delta: input.delta, key });
				await tx.insert(audit).values({
					venueId,
					actorId: ctx.user.id,
					action: "credit.adjust",
					details: input,
				});
			}),
		),
	preferences: protectedProcedure.query(async ({ ctx }) =>
		Array.from(
			await ctx.db().execute<{
				slug: string;
				name: string;
				status: string;
				phone: string | null;
			}>(
				sql`select v.slug,v.name,coalesce(c.status,'off') as status,v.phone from app.venues v left join app.whatsapp_consents c on c.venue_id=v.id and c.player_id=${ctx.user.id} where v.status='active' or c.id is not null order by v.name`,
			),
		),
	),
	consent: protectedProcedure
		.input(z.object({ slug, enabled: z.boolean() }))
		.mutation(async ({ ctx, input }) => {
			const db = ctx.db(),
				playerId = ctx.user.id;
			const [v] = await db
				.select()
				.from(venues)
				.where(eq(venues.slug, input.slug));
			const [p] = await db
				.select()
				.from(profiles)
				.where(eq(profiles.id, playerId));
			if (
				!v ||
				(input.enabled && (!p?.phone || !v.phone || v.status !== "active"))
			)
				fail("BAD_REQUEST", "Nomor pemain dan venue wajib terisi.");
			const code = input.enabled ? randomUUID() : null;
			const data = {
				status: code ? "pending" : "off",
				verifiedAt: null,
				tokenHash: code ? digest(code) : null,
				phone: p.phone,
				expiresAt: code ? new Date(Date.now() + 900000) : null,
			};
			await db
				.insert(consents)
				.values({ ...data, playerId, venueId: v.id })
				.onConflictDoUpdate({
					target: [consents.venueId, consents.playerId],
					set: data,
				});
			return code;
		}),
	team: owner.query(async ({ ctx }) => {
		const db = ctx.db(),
			id = ctx.venue.id;
		return {
			people: await db
				.select({
					id: venueMembers.id,
					name: profiles.displayName,
					role: venueMembers.role,
				})
				.from(venueMembers)
				.innerJoin(profiles, eq(profiles.id, venueMembers.userId))
				.where(eq(venueMembers.venueId, id)),
			pending: await db
				.select({
					id: invitations.id,
					email: invitations.email,
					expires: invitations.expiresAt,
				})
				.from(invitations)
				.where(
					and(
						eq(invitations.venueId, id),
						isNull(invitations.acceptedAt),
						gt(invitations.expiresAt, new Date()),
					),
				),
		};
	}),
	invite: owner
		.input(z.object({ email: z.email() }))
		.mutation(async ({ ctx, input }) => {
			const token = randomUUID();
			await ctx
				.db()
				.insert(invitations)
				.values({
					venueId: ctx.venue.id,
					email: input.email.toLowerCase(),
					tokenHash: digest(token),
					expiresAt: new Date(Date.now() + 48 * 3600000),
				});
			return token;
		}),
	accept: protectedProcedure
		.input(z.object({ token: z.uuid() }))
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				const [i] = await tx
					.update(invitations)
					.set({ acceptedAt: new Date() })
					.where(
						and(
							eq(invitations.tokenHash, digest(input.token)),
							eq(invitations.email, ctx.user.email?.toLowerCase() ?? ""),
							isNull(invitations.acceptedAt),
							gt(invitations.expiresAt, new Date()),
						),
					)
					.returning();
				if (!i) fail("FORBIDDEN", "Undangan kedaluwarsa atau email berbeda.");
				await tx
					.insert(venueMembers)
					.values({ venueId: i.venueId, userId: ctx.user.id, role: "staff" })
					.onConflictDoNothing();
				await tx.insert(audit).values({
					venueId: i.venueId,
					actorId: ctx.user.id,
					action: "staff.join",
					details: { id: i.id },
				});
			}),
		),
	revoke: owner.input(byId).mutation(({ ctx, input }) =>
		ctx.db().transaction(async (tx) => {
			const venueId = ctx.venue.id;
			const [member] = await tx
				.delete(venueMembers)
				.where(
					and(
						eq(venueMembers.id, input.id),
						eq(venueMembers.venueId, venueId),
						eq(venueMembers.role, "staff"),
					),
				)
				.returning();
			if (!member)
				await tx
					.delete(invitations)
					.where(
						and(
							eq(invitations.id, input.id),
							eq(invitations.venueId, venueId),
							isNull(invitations.acceptedAt),
						),
					);
			await tx.insert(audit).values({
				venueId,
				actorId: ctx.user.id,
				action: "staff.revoke",
				details: { id: input.id },
			});
		}),
	),
});

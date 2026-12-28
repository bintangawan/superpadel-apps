import { and, eq, desc, sql } from "drizzle-orm";
import { z } from "zod";
import { day, fail } from "../booking/availability";
import {
	audit,
	venues,
	orders,
	payments,
	cases,
	connections,
	attempts,
	plans,
	profiles,
} from "../db/schema";
import { createTRPCRouter } from "./init";
import { owner, platform, name } from "./access";
export const management = createTRPCRouter({
	report: owner
		.input(z.object({ from: day, to: day }))
		.query(async ({ ctx, input }) => {
			if (
				input.from > input.to ||
				Date.parse(input.to) - Date.parse(input.from) > 366 * 86400000
			)
				fail("BAD_REQUEST", "Pilih periode maksimal satu tahun.");
			return Array.from(
				await ctx.db().execute<{
					date: string;
					court: string;
					count: number;
					minutes: number;
					total: number;
					paid: number;
				}>(sql`
 select to_char(b.starts_at at time zone v.timezone,'YYYY-MM-DD') as date,c.name as court,count(*)::int as count,
 sum(extract(epoch from b.ends_at-b.starts_at)/60)::int as minutes,sum(b.amount_idr)::float8 as total,
 sum(coalesce((select sum(amount_idr) from app.payments where order_id=o.id and status='paid'),0))::float8 as paid
 from app.bookings b join app.venues v on v.id=b.venue_id join app.courts c on c.id=b.court_id join app.orders o on o.booking_id=b.id
 where b.venue_id=${ctx.venue.id} and b.status in ('confirmed','completed','no_show') and (b.starts_at at time zone v.timezone)::date between ${input.from}::date and ${input.to}::date group by 1,2 order by 1 desc,2`),
			);
		}),
	payments: owner.query(({ ctx }) =>
		ctx
			.db()
			.select({
				id: payments.id,
				at: payments.createdAt,
				amount: payments.amount,
				provider: payments.provider,
				status: payments.status,
				kind: orders.kind,
				order: orders.id,
			})
			.from(payments)
			.innerJoin(orders, eq(orders.id, payments.orderId))
			.where(eq(payments.venueId, ctx.venue.id))
			.orderBy(desc(payments.createdAt)),
	),
	whatsapp: owner.query(async ({ ctx }) => {
		const id = ctx.venue.id;
		const [summary] = await ctx.db().execute<{
			status: string;
			used: number;
			quota: number;
			month: string;
		}>(sql`
 select coalesce(c.status,'offline') as status,coalesce(q.used,0) as used,
 coalesce((select p.quota from app.entitlements e join app.plans p on p.name=e.plan where e.venue_id=v.id and e.starts_at<=now() and e.ends_at>now() order by e.starts_at desc limit 1),0) as quota,
 to_char(now() at time zone v.timezone,'YYYY-MM') as month from app.venues v left join app.whatsapp_connections c on c.venue_id=v.id left join app.reminder_quota q on q.venue_id=v.id and q.local_month=to_char(now() at time zone v.timezone,'YYYY-MM') where v.id=${id}`);
		return {
			summary,
			attempts: await ctx
				.db()
				.select()
				.from(attempts)
				.where(eq(attempts.venueId, id))
				.orderBy(desc(attempts.createdAt))
				.limit(100),
		};
	}),
	pause: owner
		.input(z.object({ paused: z.boolean() }))
		.mutation(async ({ ctx, input }) => {
			const [c] = await ctx
				.db()
				.update(connections)
				.set({ status: input.paused ? "paused" : "connecting" })
				.where(
					and(
						eq(connections.venueId, ctx.venue.id),
						eq(connections.status, input.paused ? "connected" : "paused"),
					),
				)
				.returning({ id: connections.id });
			if (!c) fail("CONFLICT", "Status koneksi berubah.");
		}),
	venues: platform.query(async ({ ctx }) =>
		Array.from(
			await ctx.db().execute<{
				id: string;
				name: string;
				slug: string;
				status: string;
				owner: string | null;
				plan: string | null;
				ends: string | null;
				address: string | null;
				courts: number;
			}>(sql`
 select v.id,v.name,v.slug,v.status,v.address,(select p.display_name from app.venue_members vm join app.profiles p on p.id=vm.user_id where vm.venue_id=v.id and vm.role='owner' limit 1) as owner,
 coalesce(e.plan,case when trial_ends_at>now() then 'Trial' end) as plan,coalesce(e.ends_at,v.trial_ends_at)::text as ends,(select count(*)::int from app.courts c where c.venue_id=v.id and active) as courts from app.venues v left join lateral (select plan,ends_at from app.entitlements where venue_id=v.id and starts_at<=now() and ends_at>now() order by starts_at desc limit 1)e on true order by v.created_at desc`),
		),
	),
	changeStatus: platform
		.input(
			z.object({
				id: z.uuid(),
				status: z.enum(["active", "suspended", "draft"]),
				reason: name,
			}),
		)
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				await tx
					.update(venues)
					.set({ status: input.status })
					.where(eq(venues.id, input.id));
				await tx.insert(audit).values({
					actorId: ctx.user.id,
					venueId: input.id,
					action: "venue.status",
					details: input,
				});
			}),
		),
	reconciliation: platform.query(async ({ ctx }) => {
		const db = ctx.db();
		return {
			orders: await db
				.select({
					id: orders.id,
					name: venues.name,
					slug: venues.slug,
					amount: orders.amount,
					at: orders.createdAt,
					status: orders.status,
				})
				.from(orders)
				.innerJoin(venues, eq(venues.id, orders.venueId))
				.where(eq(orders.kind, "saas"))
				.orderBy(desc(orders.createdAt)),
			cases: await db
				.select({
					id: cases.id,
					reason: cases.reason,
					status: cases.status,
					venue: venues.name,
					payment: cases.paymentId,
				})
				.from(cases)
				.innerJoin(venues, eq(venues.id, cases.venueId))
				.orderBy(desc(cases.createdAt)),
		};
	}),
	resolve: platform
		.input(z.object({ id: z.uuid(), reason: name }))
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				const [row] = await tx
					.update(cases)
					.set({ status: "resolved" })
					.where(and(eq(cases.id, input.id), sql`${cases.status}<>'resolved'`))
					.returning();
				if (!row) fail("CONFLICT", "Kasus tidak tersedia.");
				await tx.insert(audit).values({
					venueId: row.venueId,
					actorId: ctx.user.id,
					action: "case.resolved",
					details: input,
				});
			}),
		),
	audit: platform.query(({ ctx }) =>
		ctx
			.db()
			.select({
				id: audit.id,
				actor: profiles.displayName,
				action: audit.action,
				venue: venues.name,
				slug: venues.slug,
				at: audit.createdAt,
				details: audit.details,
			})
			.from(audit)
			.innerJoin(venues, eq(venues.id, audit.venueId))
			.leftJoin(profiles, eq(profiles.id, audit.actorId))
			.orderBy(desc(audit.createdAt))
			.limit(500),
	),
	instructions: platform.query(({ ctx }) =>
		ctx.db().select().from(plans).orderBy(plans.monthly),
	),
	configure: platform
		.input(z.object({ plan: name, instructions: z.string().trim().max(1000) }))
		.mutation(({ ctx, input }) =>
			ctx
				.db()
				.update(plans)
				.set({ instructions: input.instructions })
				.where(eq(plans.name, input.plan))
				.returning({ name: plans.name }),
		),
});

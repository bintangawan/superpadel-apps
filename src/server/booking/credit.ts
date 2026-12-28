import { and, eq, sql } from "drizzle-orm";
import type { z } from "zod";
import { credits, memberships } from "../db/schema";
import { type DB, type Tx, type selection, fail } from "./availability";

type Choice = z.infer<typeof selection>;
export async function eligible(db: DB | Tx, userId: string, input: Choice) {
	const rows = await db.execute<{
		id: string;
		minutes: number;
		product: string;
	}>(sql`
 select m.id,o.terms->>'name' as product,sum(l.delta_minutes)::int as minutes
 from app.memberships m join app.orders o on o.id=m.order_id join app.venues v on v.id=m.venue_id
 join app.courts c on c.venue_id=v.id and c.id=${input.courtId}
 join app.credit_ledger l on l.membership_id=m.id
 cross join lateral (select (${input.date}::date+make_interval(hours=>${input.start})) at time zone v.timezone as t) slot
 where m.player_id=${userId} and v.slug=${input.slug} and m.status='active' and o.status='paid'
 and m.starts_at<=t and m.ends_at>=t+make_interval(hours=>${input.duration})
 and (o.terms->'rules'->'courtIds' is null or (o.terms->'rules'->'courtIds') ? c.id::text)
 and coalesce((o.terms->'rules'->>'from')::int,0)<=${input.start}
 and coalesce((o.terms->'rules'->>'to')::int,24)>=${input.start + input.duration}
 group by m.id,o.terms,m.ends_at having sum(l.delta_minutes)>=${input.duration * 60} order by m.ends_at`);
	return Array.from(rows);
}
export async function redeem(
	tx: Tx,
	userId: string,
	venueId: string,
	bookingId: string,
	input: Choice,
	membershipId?: string,
) {
	if (!membershipId) fail("BAD_REQUEST", "Pilih periode paket.");
	const [m] = await tx
		.select()
		.from(memberships)
		.where(
			and(
				eq(memberships.id, membershipId),
				eq(memberships.venueId, venueId),
				eq(memberships.playerId, userId),
			),
		)
		.for("update");
	if (!m || !(await eligible(tx, userId, input)).some((p) => p.id === m.id))
		fail("CONFLICT", "Paket tidak berlaku atau saldo tidak cukup.");
	await tx.insert(credits).values({
		venueId,
		membershipId,
		bookingId,
		key: `rental:${bookingId}`,
		delta: -input.duration * 60,
	});
}
export async function restore(tx: Tx, venueId: string, bookingId: string) {
	const [debit] = await tx
		.select()
		.from(credits)
		.where(
			and(
				eq(credits.bookingId, bookingId),
				eq(credits.key, `rental:${bookingId}`),
			),
		);
	if (!debit) fail("CONFLICT", "Transaksi kredit tidak ditemukan.");
	await tx
		.select()
		.from(memberships)
		.where(eq(memberships.id, debit.membershipId))
		.for("update");
	await tx.insert(credits).values({
		venueId,
		membershipId: debit.membershipId,
		bookingId,
		key: `return:${bookingId}`,
		delta: -debit.delta,
	});
}

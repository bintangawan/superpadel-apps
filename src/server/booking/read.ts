import { and, eq, sql } from "drizzle-orm";
import { venueMembers, venues } from "../db/schema";
import { type DB, type Tx, fail } from "./availability";

export async function staff(db: DB | Tx, userId: string, slug: string) {
	const [v] = await db
		.select({ id: venues.id })
		.from(venues)
		.innerJoin(venueMembers, eq(venueMembers.venueId, venues.id))
		.where(and(eq(venueMembers.userId, userId), eq(venues.slug, slug)));
	if (!v) fail("FORBIDDEN", "Akses venue ditolak.");
	return v.id;
}
type Item = {
	id: string;
	code: string;
	venue: string;
	slug: string;
	court: string;
	image: string | null;
	courtId: string;
	date: string;
	start: number;
	duration: number;
	status: string;
	amount: number;
	method: string;
	cutoff: number;
	timezone: string;
	expires: number | null;
	instructions: string | null;
	payment: string;
	source: string;
	customer: string | null;
	paid: number;
	contact: string | null;
};
export async function records(
	db: DB | Tx,
	scope: { userId: string } | { venueId: string; date?: string },
	id?: string,
) {
	const rows =
		await db.execute<Item>(sql`select b.id,b.code,v.name as venue,v.slug,c.name as court,c.image,c.id as "courtId",
 to_char(b.starts_at at time zone (b.snapshot->>'timezone'),'YYYY-MM-DD') as date,
 extract(hour from b.starts_at at time zone (b.snapshot->>'timezone'))::int as start,
 (extract(epoch from b.ends_at-b.starts_at)/3600)::int as duration,
 case when b.status='pending' and a.expires_at<=now() then 'expired' else b.status end as status,
 b.amount_idr as amount,b.snapshot->>'method' as method,(b.snapshot->>'cutoff')::int as cutoff,
 b.snapshot->>'timezone' as timezone,(extract(epoch from a.expires_at)*1000)::float8 as expires,
 case when b.status='pending' and a.expires_at>now() then v.transfer_instructions end as instructions,
 case when b.status='pending' and a.expires_at<=now() then 'expired' else o.status end as payment,b.source,b.snapshot->>'contact' as contact,coalesce((select sum(pmt.amount_idr) from app.payments pmt where pmt.order_id=o.id and pmt.status='paid'),0)::int as paid,
 coalesce(b.snapshot->>'customer',p.display_name) as customer
 from app.bookings b join app.venues v on v.id=b.venue_id join app.courts c on c.id=b.court_id
 join app.orders o on o.booking_id=b.id left join app.profiles p on p.id=b.player_id
 left join app.court_allocations a on a.booking_id=b.id and a.released_at is null
 where ${"userId" in scope ? sql`b.player_id=${scope.userId}` : sql`b.venue_id=${scope.venueId}`}
 ${"date" in scope && scope.date ? sql`and (b.starts_at at time zone v.timezone)::date=${scope.date}::date` : sql``}
 ${id ? sql`and b.id=${id}` : sql``} order by b.starts_at desc limit 500`);
	return Array.from(rows);
}
export async function detail(db: DB, userId: string, id: string) {
	const [booking] = await records(db, { userId }, id);
	if (!booking) fail("NOT_FOUND", "Booking tidak ditemukan.");
	return booking;
}

export async function listBlocks(
	db: DB,
	userId: string,
	slug: string,
	date: string,
) {
	const venueId = await staff(db, userId, slug);
	const rows = await db.execute<{
		id: string;
		court: string;
		start: number;
		duration: number;
		reason: string;
		date: string;
	}>(sql`select a.id,c.name as court,extract(hour from a.starts_at at time zone v.timezone)::int as start,
 (extract(epoch from a.ends_at-a.starts_at)/3600)::int as duration,a.reason,${date}::text as date
 from app.court_allocations a join app.courts c on c.id=a.court_id join app.venues v on v.id=a.venue_id
 where a.venue_id=${venueId} and a.kind='block' and a.released_at is null and (a.starts_at at time zone v.timezone)::date=${date}::date`);
	return Array.from(rows);
}

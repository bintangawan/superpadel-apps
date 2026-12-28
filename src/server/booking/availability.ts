import { TRPCError } from "@trpc/server";
import { sql } from "drizzle-orm";
import { z } from "zod";
import type { getDatabase } from "../db";

export type DB = ReturnType<typeof getDatabase>;
export type Tx = Parameters<Parameters<DB["transaction"]>[0]>[0];
export const holdMinutes = 15;
export const slug = z.string().regex(/^[a-z0-9-]{1,90}$/);
export const day = z.iso
	.date()
	.refine((s) => s >= "2020-01-01" && s <= "2100-12-31");
export const search = z.object({
	slug,
	date: day,
	duration: z.number().int().min(1).max(3),
});
export const selection = search.extend({
	courtId: z.uuid(),
	start: z.number().int().min(0).max(23),
});
export const checkout = selection.extend({
	expectedAmount: z.number().int().nonnegative(),
	key: z.uuid(),
	method: z.enum(["venue", "transfer", "credit"]),
	membershipId: z.uuid().optional(),
});
export function fail(
	code: "CONFLICT" | "FORBIDDEN" | "NOT_FOUND" | "BAD_REQUEST",
	message: string,
): never {
	throw new TRPCError({ code, message });
}

const rule = z
	.object({
		date: z.iso.date().optional(),
		weekday: z.number().int().min(0).max(6).optional(),
		from: z.number().int().min(0).max(23),
		to: z.number().int().min(1).max(24),
	})
	.strict();
type Rate = { rule: z.infer<typeof rule>; amount: number };
export function price(base: number, rates: Rate[], date: string, hour: number) {
	const weekday = new Date(date).getUTCDay();
	const valid = rates.filter(
		({ rule: r }) =>
			r.from <= hour &&
			hour < r.to &&
			(!r.date || r.date === date) &&
			(r.weekday === undefined || r.weekday === weekday),
	);
	const special = valid.filter((r) => r.rule.date);
	const applicable = special.length ? special : valid;
	if (applicable.length > 1)
		fail("CONFLICT", "Tarif bertumpuk. Hubungi venue.");
	return applicable[0]?.amount ?? base;
}

export async function availability(
	db: DB | Tx,
	input: z.infer<typeof search>,
	staffVenueId?: string,
) {
	const { date, duration } = input;
	const [v] = await db.execute<{
		id: string;
		name: string;
		timezone: string;
		address: string | null;
		description: string | null;
		facilities: string | null;
		rules: string | null;
		cover: string | null;
		phone: string | null;
		active: boolean;
		pay: boolean;
		transfer: boolean;
		cutoff: number;
		today: string;
	}>(sql`
 select id,name,timezone,address,description,facilities,rules,cover,phone,pay_at_venue as pay,change_cutoff_hours as cutoff,
 nullif(trim(transfer_instructions),'') is not null as transfer,
 to_char(now() at time zone timezone,'YYYY-MM-DD') as today,
 coalesce(trial_ends_at>now(),false) or exists(select 1 from app.entitlements e where e.venue_id=v.id and now()>=e.starts_at and now()<e.ends_at) as active
 from app.venues v where slug=${input.slug} and ${staffVenueId ? sql`v.id=${staffVenueId}` : sql`status='active'`}`);
	if (!v) fail("NOT_FOUND", "Venue tidak tersedia.");
	const rows = await db.execute<{
		id: string;
		name: string;
		type: string;
		image: string | null;
		base: number;
		rules: Rate[];
		slots: { start: number; epoch: number; status: string }[];
	}>(sql`
 select c.id,c.name,c.type,c.image,c.base_rate_idr as base,
 coalesce((select json_agg(json_build_object('rule',rule,'amount',amount_idr)) from app.rate_rules where court_id=c.id),'[]') as rules,
 coalesce((select json_agg(json_build_object('start',h,'epoch',extract(epoch from t)*1000,'status',
 case when t<=clock_timestamp() then 'Lewat' else coalesce((
 select case a.kind when 'hold' then 'Ditahan' when 'block' then 'Diblokir' else 'Penuh' end
 from app.court_allocations a where a.court_id=c.id and a.released_at is null and (a.expires_at is null or a.expires_at>clock_timestamp())
 and tstzrange(a.starts_at,a.ends_at,'[)') && tstzrange(t,t+make_interval(hours=>${duration}),'[)') limit 1),'Tersedia') end) order by h)
 from generate_series(0,23) h cross join lateral (select (${date}::date+make_interval(hours=>h)) at time zone ${v.timezone} as t) clock
 where exists(select 1 from app.opening_hours o where o.court_id=c.id and o.weekday=extract(dow from ${date}::date) and o.opens_minute<=h*60 and o.closes_minute>=(h+${duration})*60)), '[]') as slots
 from app.courts c where c.active and c.venue_id=${v.id} order by c.name`);
	return {
		...v,
		holdMinutes,
		slug: input.slug,
		courts: rows.map(({ rules, slots, ...court }) => {
			const rates = rules.map((r) => ({ ...r, rule: rule.parse(r.rule) }));
			return {
				...court,
				slots: slots.map((slot) => {
					const items = Array.from({ length: duration }, (_, i) =>
						price(court.base, rates, date, slot.start + i),
					);
					return {
						...slot,
						items,
						total: items.reduce((a, b) => a + b, 0),
						status: v.active ? slot.status : "Ditutup",
					};
				}),
			};
		}),
	};
}

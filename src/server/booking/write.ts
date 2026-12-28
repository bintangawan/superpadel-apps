import { redeem, restore } from "./credit";
import { and, eq, inArray, isNull, lte, sql } from "drizzle-orm";
import { z } from "zod";
import {
	courts,
	allocations,
	bookings,
	orders,
	history,
	audit,
	profiles,
	payments,
	outbox,
} from "../db/schema";
import {
	holdMinutes,
	type DB,
	type Tx,
	availability,
	checkout,
	selection,
	fail,
} from "./availability";
import { staff } from "./read";

export const manual = checkout.extend({
	method: z.literal("venue"),
	contact: z.string().trim().max(80).optional(),
	paid: z.number().int().nonnegative().optional(),
	customer: z.string().trim().min(1).max(100),
	source: z.enum(["walk-in", "phone", "whatsapp"]),
});
export const block = selection.extend({
	reason: z.string().trim().min(1).max(200),
});
export const move = selection.extend({
	id: z.uuid(),
	expectedAmount: z.number().int().nonnegative(),
});
type Choice = z.infer<typeof selection>;

async function lock(tx: Tx, ids: string[]) {
	await tx
		.select({ id: courts.id })
		.from(courts)
		.where(inArray(courts.id, ids))
		.orderBy(courts.id)
		.for("update");
	const expired = await tx
		.update(allocations)
		.set({ releasedAt: sql`clock_timestamp()` })
		.where(
			and(
				inArray(allocations.courtId, ids),
				isNull(allocations.releasedAt),
				lte(allocations.expiresAt, sql`clock_timestamp()`),
			),
		)
		.returning();
	for (const a of expired) {
		if (!a.bookingId) continue;
		await tx
			.update(bookings)
			.set({ status: "expired" })
			.where(eq(bookings.id, a.bookingId));
		await tx
			.update(orders)
			.set({ status: "expired" })
			.where(eq(orders.bookingId, a.bookingId));
		await tx.insert(history).values({
			venueId: a.venueId,
			bookingId: a.bookingId,
			status: "expired",
		});
	}
}
async function quote(tx: Tx, input: Choice, expected?: number) {
	const venue = await availability(tx, input);
	const court = venue.courts.find((c) => c.id === input.courtId);
	const slot = court?.slots.find((s) => s.start === input.start);
	if (!venue.active) fail("FORBIDDEN", "Langganan venue tidak aktif.");
	if (!court || !slot || slot.status !== "Tersedia")
		fail("CONFLICT", "Slot sudah tidak tersedia.");
	if (expected !== undefined && slot.total !== expected)
		fail("CONFLICT", "Tarif berubah. Tinjau ulang harga.");
	const period = {
		courtId: court.id,
		venueId: venue.id,
		startsAt: new Date(slot.epoch),
		endsAt: new Date(slot.epoch + input.duration * 3600000),
	};
	return {
		period,
		venue,
		total: slot.total,
		terms: {
			items: slot.items,
			timezone: venue.timezone,
			cutoff: venue.cutoff,
			court: court.name,
		},
	};
}
async function log(
	tx: Tx,
	actorId: string,
	venueId: string,
	bookingId: string,
	status: string,
	reason?: string,
) {
	await tx.insert(history).values({ venueId, bookingId, status, reason });
	await tx.insert(audit).values({
		venueId,
		actorId,
		action: `booking.${status}`,
		details: { bookingId, reason },
	});
	if (status === "confirmed")
		await tx
			.insert(outbox)
			.values({
				venueId,
				topic: "booking.confirmed",
				payload: { bookingId },
				status: "queued",
				key: `confirmation:${bookingId}`,
				runAt: new Date(),
			})
			.onConflictDoNothing();
}

export async function reserve(
	db: DB,
	userId: string,
	input: z.infer<typeof checkout> | z.infer<typeof manual>,
) {
	return db.transaction(async (tx) => {
		const isManual = "source" in input;
		if (isManual) await staff(tx, userId, input.slug);
		const key = `rental:${userId}:${input.key}`;
		const fingerprint = JSON.stringify(input);
		await tx.execute(
			sql`select pg_advisory_xact_lock(hashtextextended(${key},0))`,
		);
		const [prior] = await tx
			.select({ id: bookings.id, snapshot: bookings.snapshot })
			.from(orders)
			.innerJoin(bookings, eq(bookings.id, orders.bookingId))
			.where(eq(orders.key, key));
		if (prior) {
			if (
				(prior.snapshot as { fingerprint: string }).fingerprint !== fingerprint
			)
				fail("CONFLICT", "Kunci sudah digunakan untuk permintaan lain.");
			return { id: prior.id };
		}
		await lock(tx, [input.courtId]);
		const { venue, period, total, terms } = await quote(
			tx,
			input,
			input.expectedAmount,
		);
		const hold = input.method === "transfer";
		const credit = input.method === "credit";
		if (!isManual && !credit && !(hold ? venue.transfer : venue.pay))
			fail("BAD_REQUEST", "Metode pembayaran tidak tersedia.");
		if (!isManual)
			await tx
				.insert(profiles)
				.values({ id: userId, displayName: "Pemain" })
				.onConflictDoNothing();
		const playerId = isManual ? null : userId;
		const status = hold ? "pending" : "confirmed";
		const [booking] = await tx
			.insert(bookings)
			.values({
				...period,
				playerId,
				amount: total,
				status,
				source: isManual ? input.source : "web",
				code: `SP-${crypto.randomUUID().slice(0, 12).toUpperCase()}`,
				snapshot: {
					...terms,
					method: input.method,
					fingerprint,
					customer: isManual ? input.customer : null,
					contact: isManual ? input.contact : null,
				},
			})
			.returning({ id: bookings.id });
		await tx.insert(allocations).values({
			...period,
			bookingId: booking.id,
			kind: hold ? "hold" : "booking",
			expiresAt: hold
				? sql`clock_timestamp()+make_interval(mins=>${holdMinutes})`
				: null,
		});
		if (credit)
			await redeem(tx, userId, venue.id, booking.id, input, input.membershipId);
		const paid = isManual ? (input.paid ?? 0) : 0;
		if (paid > total) fail("BAD_REQUEST", "Nominal melebihi total.");
		const [order] = await tx
			.insert(orders)
			.values({
				venueId: venue.id,
				bookingId: booking.id,
				playerId,
				amount: total,
				kind: "rental",
				status: credit
					? "credit"
					: hold
						? "pending"
						: paid === total
							? "paid"
							: paid
								? "partial"
								: "unpaid",
				key,
			})
			.returning();
		if (paid > 0)
			await tx.insert(payments).values({
				venueId: venue.id,
				orderId: order.id,
				provider: "cash",
				amount: paid,
				key: `initial:${order.id}`,
				status: "paid",
			});
		await log(tx, userId, venue.id, booking.id, status);
		return booking;
	});
}
export function createBlock(
	db: DB,
	userId: string,
	input: z.infer<typeof block>,
) {
	return db.transaction(async (tx) => {
		const venueId = await staff(tx, userId, input.slug);
		await lock(tx, [input.courtId]);
		const { period } = await quote(tx, input);
		const [row] = await tx
			.insert(allocations)
			.values({ ...period, kind: "block", reason: input.reason })
			.returning({ id: allocations.id });
		await tx.insert(audit).values({
			venueId,
			actorId: userId,
			action: "calendar.block",
			details: { id: row.id, reason: input.reason },
		});
		return row;
	});
}

type Change =
	| {
			id: string;
			action: "cancel" | "no_show" | "paid" | "completed";
			reason: string;
	  }
	| ({ action: "move" } & z.infer<typeof move>);
export function change(
	db: DB,
	userId: string,
	input: Change,
	staffSlug?: string,
) {
	return db.transaction(async (tx) => {
		const venueId = staffSlug ? await staff(tx, userId, staffSlug) : undefined;
		const scope = and(
			eq(bookings.id, input.id),
			venueId ? eq(bookings.venueId, venueId) : eq(bookings.playerId, userId),
		);
		const [old] = await tx
			.select({ court: bookings.courtId })
			.from(bookings)
			.where(scope);
		if (!old) fail("NOT_FOUND", "Booking tidak ditemukan.");
		await lock(
			tx,
			input.action === "move" ? [old.court, input.courtId] : [old.court],
		);
		const [b] = await tx.select().from(bookings).where(scope).for("update");
		if (
			!b ||
			b.courtId !== old.court ||
			!["confirmed", "pending"].includes(b.status)
		)
			fail("CONFLICT", "Status booking sudah berubah.");
		const [order] = await tx
			.select()
			.from(orders)
			.where(eq(orders.bookingId, b.id))
			.for("update");
		const terms = b.snapshot as { cutoff: number };
		if (
			!venueId &&
			b.status === "confirmed" &&
			b.startsAt.getTime() - Date.now() <= terms.cutoff * 3600000
		)
			fail("FORBIDDEN", "Sudah melewati batas perubahan.");
		const active = and(
			eq(allocations.bookingId, b.id),
			isNull(allocations.releasedAt),
		);
		if (input.action === "paid") {
			if (!venueId || !["unpaid", "partial", "pending"].includes(order.status))
				fail("CONFLICT", "Pembayaran tidak dapat dicatat.");
			await tx.insert(payments).values({
				venueId,
				orderId: order.id,
				provider: b.status === "pending" ? "transfer" : "cash",
				amount: sql`${b.amount}::integer-(select coalesce(sum(amount_idr),0) from app.payments where order_id=${order.id} and status='paid')`,
				key: `paid:${order.id}`,
				status: "paid",
			});
			await tx
				.update(allocations)
				.set({ kind: "booking", expiresAt: null })
				.where(active);
			await tx
				.update(orders)
				.set({ status: "paid" })
				.where(eq(orders.id, order.id));
			await tx.update(bookings).set({ status: "confirmed" }).where(scope);
			await log(
				tx,
				userId,
				venueId,
				b.id,
				"confirmed",
				`Pelunasan: ${input.reason}`,
			);
		} else if (input.action === "move" || input.action === "cancel") {
			if (order.status === "credit") {
				if (input.action === "move")
					fail(
						"CONFLICT",
						"Batalkan dan gunakan kembali kredit untuk slot baru.",
					);
				await restore(tx, b.venueId, b.id);
			}
			if (order.status === "paid" || order.status === "partial")
				fail("CONFLICT", "Pembayaran perlu rekonsiliasi sebelum perubahan.");
			await tx
				.update(allocations)
				.set({ releasedAt: new Date() })
				.where(active);
			if (input.action === "move") {
				if (b.status !== "confirmed" || b.startsAt.getTime() <= Date.now())
					fail("CONFLICT", "Jadwal tidak bisa diubah.");
				const {
					period,
					venue,
					terms: next,
					total,
				} = await quote(tx, input, input.expectedAmount);
				if (venue.id !== b.venueId) fail("FORBIDDEN", "Venue berbeda.");
				await tx
					.update(bookings)
					.set({ ...period, amount: total, snapshot: { ...terms, ...next } })
					.where(scope);
				await tx
					.update(orders)
					.set({ amount: total })
					.where(eq(orders.id, order.id));
				await tx
					.insert(allocations)
					.values({ ...period, kind: "booking", bookingId: b.id });
				await log(
					tx,
					userId,
					b.venueId,
					b.id,
					"rescheduled",
					`${b.startsAt.toISOString()} / ${b.courtId}`,
				);
			} else {
				await tx.update(bookings).set({ status: "cancelled" }).where(scope);
				await tx
					.update(orders)
					.set({ status: "cancelled" })
					.where(eq(orders.id, order.id));
				await log(tx, userId, b.venueId, b.id, "cancelled", input.reason);
			}
		} else {
			if (
				!venueId ||
				b.status !== "confirmed" ||
				(input.action === "completed" ? b.endsAt : b.startsAt).getTime() >
					Date.now()
			)
				fail("CONFLICT", "Belum dapat mengubah status ini.");
			await tx.update(bookings).set({ status: input.action }).where(scope);
			await log(tx, userId, venueId, b.id, input.action, input.reason);
		}
		return { id: b.id };
	});
}

export async function unblock(
	db: DB,
	userId: string,
	slug: string,
	id: string,
) {
	return db.transaction(async (tx) => {
		const venueId = await staff(tx, userId, slug);
		const [block] = await tx
			.update(allocations)
			.set({ releasedAt: new Date() })
			.where(
				and(
					eq(allocations.id, id),
					eq(allocations.venueId, venueId),
					eq(allocations.kind, "block"),
					isNull(allocations.releasedAt),
				),
			)
			.returning({ id: allocations.id });
		if (!block) fail("NOT_FOUND", "Blokir tidak ditemukan.");
		await tx.insert(audit).values({
			venueId,
			actorId: userId,
			action: "calendar.unblock",
			details: { id },
		});
		return block;
	});
}

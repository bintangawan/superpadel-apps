import assert from "node:assert/strict";
import test from "node:test";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../src/server/db/schema";
import { appRouter } from "../src/server/trpc/router";
import { createTRPCContext } from "../src/server/trpc/init";
import { price } from "../src/server/booking/availability";

test("tarif tanggal khusus mengalahkan tarif jam dan tarif dasar", () => {
	const rules = [
		{ rule: { from: 17, to: 24 }, amount: 200 },
		{ rule: { date: "2030-01-01", from: 18, to: 19 }, amount: 250 },
	];
	assert.equal(price(100, rules, "2030-01-01", 16), 100);
	assert.equal(price(100, rules, "2030-01-01", 17), 200);
	assert.equal(price(100, rules, "2030-01-01", 18), 250);
	assert.throws(() => price(100, [rules[0], rules[0]], "2030-01-01", 18));
});

test("isolasi akun, bentrok, idempotensi, rollback, pembayaran dan kalender", {
	skip: !process.env.TEST_DATABASE_URL,
}, async (t) => {
	const url = new URL(process.env.TEST_DATABASE_URL ?? "");
	assert.ok(["localhost", "127.0.0.1"].includes(url.hostname));
	const client = postgres(url.href, { max: 6, prepare: false });
	t.after(() => client.end());
	const db = drizzle(client, { schema });
	function caller(id?: string) {
		return appRouter.createCaller(
			createTRPCContext(
				{ headers: new Headers() },
				async () => (id ? { id } : null),
				() => db,
			),
		);
	}
	const a = crypto.randomUUID(),
		b = crypto.randomUUID(),
		slug = `test-${a}`;
	await client`insert into auth.users (id) values (${a}),(${b})`;
	await db.insert(schema.profiles).values([
		{ id: a, displayName: "A" },
		{ id: b, displayName: "B" },
	]);
	const [v] = await db
		.insert(schema.venues)
		.values({
			slug,
			name: "Tes",
			status: "active",
			payAtVenue: true,
			transferInstructions: "Tes",
			trialEndsAt: new Date(Date.now() + 86400000),
		})
		.returning();
	const venueId = v.id;
	await db
		.insert(schema.venueMembers)
		.values({ venueId, userId: b, role: "staff" });
	const [court] = await db
		.insert(schema.courts)
		.values({ venueId, name: "Indoor", baseRate: 100 })
		.returning();
	const courtId = court.id;
	await db.insert(schema.hours).values(
		Array.from({ length: 7 }, (_, weekday) => ({
			venueId,
			courtId,
			weekday,
			opens: 420,
			closes: 1380,
		})),
	);
	const date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
	const input = {
		slug,
		date,
		courtId,
		start: 10,
		duration: 1,
		method: "venue" as const,
		key: crypto.randomUUID(),
		expectedAmount: 100,
	};
	const admin = caller(b).venueCalendar;
	await assert.rejects(caller().booking.getMine(), { code: "UNAUTHORIZED" });
	await assert.rejects(caller(a).venueCalendar.list({ slug }), {
		code: "FORBIDDEN",
	});
	await assert.rejects(
		caller(a).booking.createCheckout({ ...input, expectedAmount: 1 }),
		{ code: "CONFLICT" },
	);
	const actors = [caller(a).booking, caller(b).booking];
	const results = await Promise.allSettled(
		actors.map((x) => x.createCheckout(input)),
	);
	const idx = results.findIndex((r) => r.status === "fulfilled");
	assert.equal(
		results.filter((r) => r.status === "fulfilled").length,
		1,
		JSON.stringify(results),
	);
	const mine = actors[idx],
		other = actors[1 - idx];
	const { id } = await mine.createCheckout(input);
	assert.equal((await mine.getMine()).length, 1);
	assert.equal((await other.getMine()).length, 0);
	await assert.rejects(other.detail({ id }), { code: "NOT_FOUND" });
	await assert.rejects(other.cancel({ id, reason: "tes" }), {
		code: "NOT_FOUND",
	});
	await admin.block({ ...input, start: 11, reason: "tes" });
	await assert.rejects(mine.reschedule({ ...input, id, start: 11 }), {
		code: "CONFLICT",
	});
	assert.equal((await mine.detail({ id })).start, 10);
	await mine.reschedule({ ...input, id, start: 12 });
	assert.equal((await mine.detail({ id })).start, 12);
	await mine.cancel({ id, reason: "tes" });
	const hold = await mine.createCheckout({
		...input,
		key: crypto.randomUUID(),
		method: "transfer",
	});
	assert.equal((await mine.detail(hold)).status, "pending");
	await client`update app.court_allocations set expires_at=now()-interval '1 minute' where booking_id=${hold.id}`;
	const schedule = await caller().publicVenue.availability(input);
	assert.equal(
		schedule.courts[0].slots.find((s) => s.start === 10)?.status,
		"Tersedia",
	);
	const manual = await admin.createManualBooking({
		...input,
		key: crypto.randomUUID(),
		source: "phone",
		customer: "Tes",
		paid: 30,
	});
	assert.equal((await mine.detail(hold)).status, "expired");
	await admin.update({ ...manual, slug, action: "paid", reason: "kasir" });
	await assert.rejects(
		admin.update({ ...manual, slug, action: "paid", reason: "ulang" }),
		{ code: "CONFLICT" },
	);
	assert.equal((await admin.list({ slug, id: manual.id }))[0].payment, "paid");
	assert.equal((await admin.list({ slug, id: manual.id }))[0].paid, 100);
	const [blocked] = await admin.blocks({ slug, date });
	await admin.unblock({ slug, id: blocked.id });
	assert.equal((await admin.blocks({ slug, date })).length, 0);
});

import { test } from "node:test";
import assert from "node:assert/strict";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { appRouter } from "../src/server/trpc/router";
import { createTRPCContext } from "../src/server/trpc/init";
import * as schema from "../src/server/db/schema";

test("manual ownership, billing, permissions, catalog and credit ledger", {
	skip: !process.env.TEST_DATABASE_URL,
}, async (t) => {
	const url = new URL(process.env.TEST_DATABASE_URL ?? "");
	assert.equal(url.hostname, "127.0.0.1");
	const sql = postgres(url.href, { prepare: false });
	t.after(() => sql.end());
	const db = drizzle(sql, { schema });
	async function user(platformAdmin = false, id = crypto.randomUUID()) {
		await sql`insert into auth.users(id) values(${id})`;
		await db
			.insert(schema.profiles)
			.values({ id, displayName: "Test", platformAdmin });
		const email = `${id}@example.test`;
		return appRouter.createCaller(
			createTRPCContext(
				{ headers: new Headers() },
				async () => ({ id, email }),
				() => db,
			),
		);
	}
	const ownerId = crypto.randomUUID();
	const admin = await user(true),
		owner = await user(false, ownerId),
		player = await user(),
		slug = `test-${crypto.randomUUID()}`;
	const [plan] = (await player.catalog.directory()).plans;
	const [venue] = await db
		.insert(schema.venues)
		.values({ slug, name: "Test", status: "draft" })
		.returning();
	await db
		.insert(schema.venueMembers)
		.values({ venueId: venue.id, userId: ownerId, role: "owner" });
	assert.equal("commerce.register" in appRouter._def.procedures, false);
	await assert.rejects(
		player.commerce.subscribe({
			slug,
			plan: plan.name,
			yearly: false,
			expectedAmount: plan.monthly,
			key: crypto.randomUUID(),
		}),
		{ code: "FORBIDDEN" },
	);
	const id = await owner.commerce.subscribe({
		slug,
		plan: plan.name,
		yearly: false,
		expectedAmount: plan.monthly,
		key: crypto.randomUUID(),
	});
	await assert.rejects(player.commerce.confirmInvoice({ id }), {
		code: "FORBIDDEN",
	});
	await admin.commerce.confirmInvoice({ id });
	await admin.commerce.confirmInvoice({ id });
	assert.equal((await owner.commerce.billing({ slug })).periods.length, 1);
	await owner.catalog.settings({
		slug,
		name: "Test",
		address: "Test",
		timezone: "Asia/Jakarta",
		description: "",
		facilities: "",
		rules: "",
		phone: "628111111111",
		cover: "",
		changeCutoffHours: 24,
		payAtVenue: true,
		transferInstructions: "",
		published: true,
	});
	const courtId = await owner.catalog.court({
		slug,
		name: "Indoor",
		type: "Indoor",
		baseRate: 100,
		active: true,
		image: "",
		weekdays: [0, 1, 2, 3, 4, 5, 6],
		from: 8,
		to: 22,
	});
	const rate = { slug, courtId, amount: 200, from: 17, to: 22 };
	await owner.catalog.rate(rate);
	await assert.rejects(owner.catalog.rate(rate), { code: "CONFLICT" });
	await assert.rejects(player.catalog.inventory({ slug }), {
		code: "FORBIDDEN",
	});
	const productId = await owner.catalog.product({
		slug,
		name: "Test",
		minutes: 120,
		validDays: 30,
		amount: 200,
		description: "",
		active: true,
	});
	const purchase = await player.commerce.buy({
		productId,
		expectedAmount: 200,
		key: crypto.randomUUID(),
	});
	await assert.rejects(
		player.commerce.confirmMembership({ slug, id: purchase }),
		{ code: "FORBIDDEN" },
	);
	await Promise.all(
		[1, 2].map(() => owner.commerce.confirmMembership({ slug, id: purchase })),
	);
	const [m] = await player.community.mine();
	assert.equal(m.minutes, 120);
	await owner.community.adjust({
		slug,
		id: m.id,
		key: crypto.randomUUID(),
		reason: "Test",
		delta: -30,
	});
	assert.equal((await player.community.mine())[0].minutes, 90);
	assert.equal((await owner.community.ledger({ id: m.id })).length, 0);
	const date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
	const other = await owner.catalog.court({
		slug,
		name: "Outdoor",
		type: "Outdoor",
		baseRate: 100,
		active: true,
		image: "",
		weekdays: [0, 1, 2, 3, 4, 5, 6],
		from: 8,
		to: 22,
	});
	const results = await Promise.allSettled(
		[courtId, other].map((id) =>
			player.booking.createCheckout({
				slug,
				date,
				courtId: id,
				start: 10,
				duration: 1,
				expectedAmount: 100,
				key: crypto.randomUUID(),
				method: "credit",
				membershipId: m.id,
			}),
		),
	);
	assert.equal(
		results.filter((r) => r.status === "fulfilled").length,
		1,
		JSON.stringify(results),
	);
	assert.equal((await player.community.mine())[0].minutes, 30);
	const [booked] = await player.booking.getMine();
	assert.equal(booked.payment, "credit");
	await player.booking.cancel({ id: booked.id, reason: "Kembalikan saldo" });
	assert.equal((await player.community.mine())[0].minutes, 90);
	const token = await owner.community.invite({
		slug,
		email: (await player.community.me()).email ?? "missing",
	});
	await assert.rejects(admin.community.accept({ token }), {
		code: "FORBIDDEN",
	});
	await player.community.accept({ token });
	await assert.rejects(player.community.accept({ token }), {
		code: "FORBIDDEN",
	});
	await assert.rejects(player.catalog.inventory({ slug }), {
		code: "FORBIDDEN",
	});
	assert.equal((await player.community.members({ slug })).length, 1);
	await player.community.save({ displayName: "Member", phone: "628123456789" });
	await player.community.consent({ slug, enabled: true });
	assert.equal(
		(await player.community.preferences()).find((v) => v.slug === slug)?.status,
		"pending",
	);
	assert.ok((await admin.management.audit()).some((r) => r.slug === slug));
	await owner.management.whatsapp({ slug });
	await owner.management.report({ slug, from: "2027-01-01", to: "2027-01-31" });
});

// Run only against a separate local Next build and disposable Postgres database.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { readdirSync } from "node:fs";
import { chromium } from "playwright-core";
import postgres from "postgres";

const origin = "http://127.0.0.1:3011";
const endpoint = "http://127.0.0.1:55474";
const slug = "rally-padel-kemang";
const url = new URL(process.env.TEST_DATABASE_URL);
assert.equal(url.hostname, "127.0.0.1");
const sql = postgres(url.href, { prepare: false });
const id = crypto.randomUUID();
const user = {
	id,
	aud: "authenticated",
	role: "authenticated",
	email: "pilot@example.test",
	email_confirmed_at: new Date().toISOString(),
	app_metadata: { provider: "email" },
	user_metadata: {},
};
const exp = Math.floor(Date.now() / 1000) + 3600;
const part = (x) => Buffer.from(JSON.stringify(x)).toString("base64url");
const access = [
	part({ alg: "HS256", typ: "JWT" }),
	part({ sub: id, exp, role: "authenticated" }),
	part("local-fixture"),
].join(".");
const playerId = crypto.randomUUID();
const player = { ...user, id: playerId, email: "new-player@example.test" };
const signupPassword = crypto.randomUUID();
const playerAccess = [
	part({ alg: "HS256", typ: "JWT" }),
	part({ sub: playerId, exp, role: "authenticated" }),
	part("player-fixture"),
].join(".");
let signupCount = 0;
const playerSession = () =>
	JSON.stringify({
		user: player,
		access_token: playerAccess,
		refresh_token: "player-refresh",
		expires_in: 3600,
		expires_at: exp,
		token_type: "bearer",
	});
const auth = createServer(async (req, res) => {
	res.setHeader("Access-Control-Allow-Origin", origin);
	res.setHeader(
		"Access-Control-Allow-Headers",
		req.headers["access-control-request-headers"] ?? "*",
	);
	res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
	res.setHeader("Content-Type", "application/json");
	if (req.method === "OPTIONS") return res.end();
	const path = req.url.split("?")[0];
	if (
		path === "/auth/v1/signup" ||
		path === "/auth/v1/token" ||
		path === "/auth/v1/otp" ||
		path === "/auth/v1/resend"
	) {
		let body = "";
		for await (const chunk of req) body += chunk;
		const input = JSON.parse(body);
		if (path === "/auth/v1/otp") {
			assert.equal(input.create_user, false);
			return res.end("{}");
		}
		if (path === "/auth/v1/resend") {
			assert.equal(input.type, "signup");
			return res.end("{}");
		}
		if (path === "/auth/v1/signup") {
			signupCount++;
			assert.equal(input.email, player.email);
			assert.equal(input.password, signupPassword);
			assert.deepEqual(input.data, {
				displayName: "Sari Putri",
				phone: "+6281234567890",
			});
			player.user_metadata = input.data;
			return res.end(JSON.stringify({ ...player, email_confirmed_at: null }));
		}
		if (input.email === player.email && input.password === signupPassword)
			return res.end(playerSession());
	}
	if (
		path === "/auth/v1/user" &&
		req.headers.authorization === `Bearer ${playerAccess}`
	)
		return res.end(JSON.stringify(player));
	if (path === "/auth/v1/verify") {
		let body = "";
		for await (const chunk of req) body += chunk;
		const { token, email } = JSON.parse(body);
		if (token === "123456" && email === player.email)
			return res.end(playerSession());
		if (token === "543210" && email === user.email)
			return res.end(
				JSON.stringify({
					user,
					access_token: access,
					refresh_token: "local-test",
					expires_in: 3600,
					expires_at: exp,
					token_type: "bearer",
				}),
			);
	}
	if (
		path === "/auth/v1/user" &&
		req.headers.authorization === `Bearer ${access}`
	)
		return res.end(JSON.stringify(user));
	if (path === "/auth/v1/logout") return res.end("{}");
	res.statusCode = 401;
	res.end('{"message":"Unauthorized"}');
});
let browser;
try {
	const [venue] = await sql`select id from app.venues where slug=${slug}`;
	assert.ok(venue, "Seed the disposable database first.");
	const date = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
	const target = { slug, date, duration: 1 };
	const schedule = await (
		await fetch(
			`${origin}/api/trpc/publicVenue.availability?input=${encodeURIComponent(JSON.stringify(target))}`,
		)
	).json();
	assert.equal(
		schedule.result?.data?.id,
		venue.id,
		"Wrong database or app not running",
	);
	await sql`insert into auth.users(id) values (${id}),(${playerId})`;
	await sql`insert into app.profiles(id,display_name,platform_admin) values (${id},'Pilot',true)`;
	await sql`insert into app.venue_members(user_id,venue_id,role) values (${id},${venue.id},'owner')`;
	auth.listen(55474, "127.0.0.1");
	await once(auth, "listening");
	browser = await chromium.launch({
		channel: process.env.BROWSER_CHANNEL ?? "msedge",
		headless: true,
	});
	const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
	page.setDefaultTimeout(10000);
	const errors = [];
	page.on("pageerror", (e) => errors.push(e.message));
	page.on("response", (r) => {
		if (r.status() >= 400 && r.url().includes("/api/trpc/"))
			errors.push(`${r.url().split("?")[0]} ${r.status()}`);
	});
	await page.route("**/*", (r) =>
		[origin, endpoint].includes(new URL(r.request().url()).origin)
			? r.continue()
			: r.abort(),
	);
	const open = async (path) => {
		const res = await page.goto(origin + path, { waitUntil: "networkidle" });
		assert.ok(res.ok(), `${path} ${res.status()}`);
		const body = await page.locator("body").innerText();
		assert.doesNotMatch(
			body,
			/Data gagal dimuat|Halaman belum berhasil dimuat|Application error|Internal Server Error|This page could not be found/i,
			path,
		);
		if (/^\/(akun|admin|platform)/.test(path))
			assert.ok(!/\/(masuk|akses)/.test(new URL(page.url()).pathname), path);
	};
	await open("/masuk?next=%2Fakun%2Fprofil");
	await page.getByRole("link", { name: "Daftar sekarang" }).click();
	await page.waitForURL("**/daftar?**");
	await page.getByRole("button", { name: "Buat akun" }).click();
	await page.locator("form input[aria-invalid=true]").nth(4).waitFor();
	assert.equal(await page.locator("form input:required").count(), 5);
	assert.equal(signupCount, 0);
	await page.locator('[name="displayName"]').fill(" Sari Putri ");
	await page.locator('[name="email"]').fill(player.email);
	await page.locator('[name="phone"]').fill("0812-3456-7890");
	await page.locator('[name="password"]').fill(signupPassword);
	await page.locator('[name="confirmPassword"]').fill("wrong-password");
	await page.getByRole("button", { name: "Buat akun" }).click();
	await page.getByText("Konfirmasi kata sandi belum cocok.").waitFor();
	assert.equal(signupCount, 0);
	await page.locator('[name="confirmPassword"]').fill(signupPassword);
	await page.getByRole("button", { name: "Buat akun" }).click();
	await page.waitForURL("**/verifikasi?**");
	assert.equal(signupCount, 1);
	await page.getByRole("button", { name: "Kirim ulang" }).click();
	await page.getByText("Kode baru sudah dikirim.").waitFor();
	await page.locator('[name="code"]').fill("123456");
	await page.getByRole("button", { name: "Verifikasi dan lanjut" }).click();
	await page.waitForURL("**/akun/profil");

	assert.equal(await page.locator('[name="name"]').inputValue(), "Sari Putri");
	assert.equal(
		await page.locator('[name="phone"]').inputValue(),
		"+6281234567890",
	);
	const [profile] =
		await sql`select platform_admin, exists(select from app.venue_members where user_id=${playerId}) as member from app.profiles where id=${playerId}`;
	assert.equal(profile.platform_admin, false);
	assert.equal(profile.member, false);
	assert.equal(await page.locator('a[href*="daftar-venue"]').count(), 0);
	const retired = await page.request.post(
		`${origin}/api/trpc/commerce.register`,
		{ data: { slug: `closed-${playerId}` } },
	);
	assert.equal(retired.status(), 404);
	assert.equal((await page.goto(`${origin}/daftar-venue`)).status(), 404);
	await page.goto(`${origin}/checkout/langganan`);
	await page
		.getByRole("heading", { name: "Halaman tidak ditemukan" })
		.waitFor();
	await page.goto(`${origin}/checkout/langganan?venue=${slug}`);
	await page.waitForURL("**/akses");
	await open("/akun/profil");
	await page.getByRole("button", { name: "Keluar" }).click();
	await page.waitForURL("**/masuk");
	await page.locator('[name="email"]').fill(player.email);
	await page.locator('[name="password"]').fill(signupPassword);
	await page.getByRole("button", { name: "Masuk", exact: true }).click();
	await page.waitForURL("**/akun/booking");
	await page.getByRole("button", { name: "Keluar" }).click();
	await page.waitForURL("**/masuk");
	console.log("Player signup, OTP, role isolation and password login OK");
	await open("/");
	await page.getByRole("combobox", { name: "Pilih venue" }).selectOption(slug);
	await page.locator('input[name="tanggal"]').fill(date);
	await page.getByRole("combobox", { name: "Durasi" }).selectOption("2");
	await page.getByRole("button", { name: "Cari jadwal" }).click();
	await page.waitForURL("**/jadwal?**");
	assert.equal(await page.getByLabel("Pilih tanggal").inputValue(), date);
	assert.equal(
		await page.getByRole("combobox", { name: "Durasi" }).inputValue(),
		"2",
	);
	console.log("Finder OK");
	await page.goto(`${origin}/akun/booking`);
	await page.waitForURL("**/masuk?**");
	await open(`/venue/${slug}/jadwal`);
	await page.locator('input[type="date"]').fill(date);
	await page.waitForLoadState("networkidle");
	const slot = page.getByRole("button", { name: /Rp/ }).first();
	await slot.click();
	await page.getByRole("link", { name: "Lanjut booking" }).click();
	await page.waitForURL("**/masuk?**");
	await page.getByRole("button", { name: "Masuk dengan kode email" }).click();
	await page.getByRole("textbox", { name: "Email" }).fill(user.email);
	await page.getByRole("button", { name: "Lanjut dengan email" }).click();
	await page.waitForURL("**/verifikasi?**");
	await page.locator('[name="code"]').fill("543210");
	await page.getByRole("button", { name: "Verifikasi dan lanjut" }).click();
	await page.waitForURL("**/checkout/sewa?**");
	await page.getByRole("button", { name: "Konfirmasi booking" }).click();
	await page.waitForURL("**/checkout/sewa/status?**");
	await page.getByText("Terkonfirmasi", { exact: true }).first().waitFor();
	const booking = new URL(page.url()).searchParams.get("booking");
	assert.ok(booking);
	console.log("Checkout, OTP fixture, receipt OK");
	const product = `Jam ${id.slice(0, 8)}`;
	await open(`/admin/${slug}/paket`);
	const form = page.locator("form").last();
	await form.getByLabel("Nama").fill(product);
	await form.getByLabel("Kredit menit").fill("180");
	await form.getByLabel("Masa berlaku").fill("30");
	await form.getByLabel("Harga").fill("450000");
	await form.getByRole("button", { name: "Simpan" }).click();
	await page.getByRole("heading", { name: product }).waitFor();
	await open(`/venue/${slug}/paket`);
	await page
		.locator("section")
		.filter({ hasText: product })
		.getByRole("link", { name: "Beli paket" })
		.click();
	await page.getByRole("button", { name: "Buat tagihan paket" }).click();
	await page.waitForURL("**/checkout/paket/status?**");
	const order = new URL(page.url()).searchParams.get("order");
	await page.getByText(`Referensi ${order}`).waitFor();
	await open(`/admin/${slug}/pembayaran`);
	const verify = page
		.locator("form")
		.filter({ hasText: "Aktifkan paket" })
		.first();
	await verify.getByRole("checkbox").check();
	await verify.getByRole("button").click();
	await page.getByText(order, { exact: true }).first().waitFor();
	await page.waitForLoadState("networkidle");
	await open("/akun/paket");
	await page
		.locator("section")
		.filter({ hasText: product })
		.getByRole("link", { name: "Lihat detail" })
		.click();
	await page.getByText(/180 menit tersisa/).waitFor();
	const membership = new URL(page.url()).pathname.split("/").pop();
	console.log("Catalog, purchase and membership activation OK");
	await open(`/venue/${slug}/jadwal`);
	await page.locator('input[type="date"]').fill(date);
	await page.waitForLoadState("networkidle");
	await page.getByRole("button", { name: /Rp/ }).first().click();
	await page.getByRole("link", { name: "Lanjut booking" }).click();
	await page.getByRole("radio", { name: new RegExp(product) }).check();
	await page.getByRole("button", { name: "Konfirmasi booking" }).click();
	await page.waitForURL("**/checkout/sewa/status?**");
	await page.getByText("Kredit paket", { exact: true }).first().waitFor();
	await open(`/akun/paket/${membership}`);
	await page.getByText(/120 menit tersisa/).waitFor();
	console.log("Package redemption persisted after navigation");

	const routes = readdirSync("src/app", { recursive: true })
		.map(String)
		.map((p) => p.replaceAll("\\", "/"))
		.filter((p) => p.endsWith("page.tsx"))
		.map(
			(p) =>
				`/${p
					.replace("(public)/", "")
					.replace(/\/?page.tsx$/, "")
					.replace("[slug]", slug)
					.replace("[venueSlug]", slug)
					.replace("[draftId]", "sewa")
					.replace(
						"[id]",
						p.includes("booking/")
							? booking
							: p.includes("member/")
								? membership
								: p.includes("paket/")
									? membership
									: slug,
					)}`,
		);
	await page.setViewportSize({ width: 1280, height: 850 });
	const overflow = [];
	for (const path of routes) {
		await open(path.endsWith("/status") ? `${path}?booking=${booking}` : path);
		if (path.endsWith(`/booking/${booking}`))
			await page.getByText("Terkonfirmasi", { exact: true }).first().waitFor();
		if (path.endsWith("/kalender"))
			await page.getByRole("button", { name: "Booking manual" }).waitFor();
		for (const width of [1280, 390, 320]) {
			await page.setViewportSize({ width, height: 850 });
			const extra = await page.evaluate(
				() => document.documentElement.scrollWidth - innerWidth,
			);
			if (extra > 1) overflow.push({ path, width, extra });
		}
		await page.setViewportSize({ width: 1280, height: 850 });
	}
	console.log(routes.length, "routes rendered", JSON.stringify(overflow));
	const newSlug = `pilot-${id}`;
	const [manualVenue] =
		await sql`insert into app.venues (slug,name,status) values(${newSlug},'Manual venue','draft') returning id`;
	await sql`insert into app.venue_members(user_id,venue_id,role) values(${id},${manualVenue.id},'owner')`;
	await open(`/admin/${newSlug}/langganan`);
	await page.getByRole("button", { name: "Buat invoice" }).click();
	await page.waitForURL("**/checkout/langganan/status?**");
	await page.getByText(/Referensi /).waitFor();
	await open(`/admin/${newSlug}/langganan`);
	await page
		.getByRole("link", { name: /pending/ })
		.first()
		.waitFor();
	await open(`/platform/rekonsiliasi?venue=${newSlug}`);
	await page.getByLabel("Dana dan referensi sudah sesuai").check();
	await page.getByRole("button", { name: "Verifikasi pembayaran" }).click();
	await page.getByText(/paid/).first().waitFor();
	await open(`/admin/${newSlug}/langganan`);
	await page.getByRole("link", { name: /paid/ }).first().waitFor();
	console.log("Manual venue access and SaaS invoice OK");
	await open(`/admin/${slug}/kalender`);
	await page.getByLabel("Tanggal kalender").fill(date);
	await page.getByRole("button", { name: "Tambah booking" }).first().click();
	const customer = `Pilot ${id.slice(0, 8)}`;
	await page.getByLabel("Nama pelanggan").fill(customer);
	await page.getByLabel("Kontak").fill("tes");
	await page.locator('input[name="paid"]').fill("20000");
	await page.getByRole("button", { name: "Simpan booking" }).click();
	await page.getByText(customer, { exact: true }).first().click();
	await page.getByText("DP diterima", { exact: true }).waitFor();
	await page.getByRole("button", { name: "Catat pelunasan" }).click();
	await page.getByLabel("Catatan bukti pelunasan").fill("Kasir pilot");
	await page.getByRole("button", { name: "Konfirmasi Lunas" }).click();
	await page.getByText("Lunas", { exact: true }).first().waitFor();
	console.log("Staff booking, deposit and settlement OK");
	await open(`/akun/booking/${booking}`);
	await page.getByRole("button", { name: "Batalkan booking" }).click();
	await page.getByLabel("Alasan atau catatan").fill("Uji pembatalan");
	await page.getByRole("button", { name: "Konfirmasi pembatalan" }).click();
	await page.getByText("Dibatalkan", { exact: true }).first().waitFor();
	await page.getByRole("button", { name: "Keluar" }).click();
	await page.waitForURL("**/masuk");
	assert.deepEqual(errors, []);
	console.log("Cancellation and logout OK");
	assert.deepEqual(overflow, []);
} finally {
	await browser?.close();
	auth.close();
	await sql.end();
}

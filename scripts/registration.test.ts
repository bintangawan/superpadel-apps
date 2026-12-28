import assert from "node:assert/strict";
import test from "node:test";
import { registration, playerDetails } from "../src/lib/player-registration";

const input = {
	displayName: "  Sari Putri  ",
	email: "sari@example.test",
	phone: "0812-3456-7890",
	password: "Test-sample-91",
	confirmPassword: "Test-sample-91",
};
test("registrasi hanya mengambil data pemain dan menormalkan nomor WhatsApp", () => {
	for (const phone of [input.phone, "6281234567890", "+62 812 3456 7890"]) {
		const parsed = registration.parse({
			...input,
			phone,
			role: "owner",
			platformAdmin: true,
		});
		assert.equal("role" in parsed, false);
		assert.equal("platformAdmin" in parsed, false);
		assert.deepEqual(playerDetails({ ...parsed, platformAdmin: true }), {
			displayName: "Sari Putri",
			phone: "+6281234567890",
		});
	}
	assert.equal(playerDetails({ role: "owner" }), null);
});
test("registrasi menolak isian tidak valid dan konfirmasi berbeda", () => {
	for (const bad of [
		{ displayName: " " },
		{ email: "invalid" },
		{ phone: "123" },
		{ phone: "+620123456789" },
		{ password: "short", confirmPassword: "short" },
		{ confirmPassword: "different" },
	]) {
		assert.equal(registration.safeParse({ ...input, ...bad }).success, false);
	}
});

test("kelima kolom registrasi wajib diisi", () => {
	for (const field of Object.keys(input)) {
		const missing: Record<string, string> = { ...input };
		delete missing[field];
		for (const data of [missing, { ...input, [field]: "" }])
			assert.equal(registration.safeParse(data).success, false, field);
	}
});

import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
	channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
	const page = await browser.newPage();
	const origin =
		"http://127.0.0.1:" + (process.env.TEST_PORT === "3011" ? "3011" : "3000");
	const api = "**/api/trpc/catalog.directory**";
	for (const failure of ["offline", "timeout"]) {
		let calls = 0;
		await page.route(api, async (route) => {
			calls++;
			if (failure === "offline") {
				await page.context().setOffline(true);
				await route.abort("internetdisconnected");
			}
			// Otherwise deliberately stall the request until boundedFetch aborts.
		});
		await page.goto(origin + "/venue", { waitUntil: "domcontentloaded" });
		const button = page.getByRole("button", { name: "Coba lagi" }).first();
		await button.waitFor({ timeout: 21000 });
		assert.equal(calls, 1);
		await page.unroute(api);
		if (failure === "offline") await page.context().setOffline(false);
		else await button.click();
		await page
			.getByRole("link", { name: "Cek jadwal" })
			.first()
			.waitFor({ timeout: 16000 });
		console.log(failure, "recovered");
	}
} finally {
	await browser.close();
}

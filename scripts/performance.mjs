import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
	channel: process.env.BROWSER_CHANNEL ?? "msedge",
});
const port = process.env.TEST_PORT === "3011" ? 3011 : 3000;
try {
	for (const width of [390, 1440]) {
		const page = await browser.newPage({
			viewport: { width, height: 900 },
			reducedMotion: "reduce",
		});
		page.on("response", (r) => {
			if (r.status() >= 400) console.log(r.status(), new URL(r.url()).pathname);
		});
		await page.addInitScript(() => {
			window.vitals = { lcp: 0, cls: 0 };
			new PerformanceObserver((entries) => {
				for (const e of entries.getEntries())
					window.vitals.lcp = Math.round(e.startTime);
			}).observe({ type: "largest-contentful-paint", buffered: true });
			new PerformanceObserver((entries) => {
				for (const e of entries.getEntries())
					if (!e.hadRecentInput) window.vitals.cls += e.value;
			}).observe({ type: "layout-shift", buffered: true });
		});
		await page.goto(`http://127.0.0.1:${port}/`);
		await page.locator("a.panel").first().waitFor({ timeout: 18000 });
		await page.waitForLoadState("networkidle");
		await page.waitForFunction(() => window.vitals.lcp > 0, null, {
			timeout: 5000,
		});
		const result = await page.evaluate(() => {
			const files = performance.getEntriesByType("resource");
			const api = files.filter((f) => f.name.includes("/api/trpc/"));
			return {
				...window.vitals,
				cls: Number(window.vitals.cls.toFixed(3)),
				loadedMs: Math.round(performance.now()),
				apiMs: api.map((f) => Math.round(f.duration)),
				directory: api.filter((f) => f.name.includes("catalog.directory"))
					.length,
				overflow: document.documentElement.scrollWidth - innerWidth,
				failed: files
					.filter((f) => f.responseStatus >= 400)
					.map((f) => new URL(f.name).pathname),
			};
		});
		console.log(width, result);
		assert.equal(result.directory, 1);
		assert.equal(result.overflow, 0);
		assert.equal(result.failed.length, 0);
		await page.close();
	}
} finally {
	await browser.close();
}

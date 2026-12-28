// Run against next dev. React reports attribute mismatches only in development.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const browser = await chromium.launch({
	channel: process.env.BROWSER_CHANNEL ?? "msedge",
});
const origin = "http://127.0.0.1:3000";
try {
	for (const mode of ["clean", "extension", "control"]) {
		const page = await browser.newPage();
		const warnings = [];
		page.on("console", (message) => {
			if (/hydrated|hydration|server rendered HTML/i.test(message.text()))
				warnings.push(message.text());
		});
		if (mode !== "clean") {
			await page.addInitScript(
				(attribute) => {
					const observer = new MutationObserver((records) => {
						for (const record of records)
							for (const node of record.addedNodes) {
								if (node instanceof HTMLDivElement) {
									node.setAttribute(attribute, "1");
									window.markerInjected = true;
								}
							}
					});
					observer.observe(document, { subtree: true, childList: true });
					document.addEventListener(
						"DOMContentLoaded",
						() => observer.disconnect(),
						{ once: true },
					);
				},
				mode === "extension" ? "bis_skin_checked" : "data-test-mismatch",
			);
		}
		await page.goto(origin, { waitUntil: "networkidle" });
		if (mode !== "clean")
			assert.equal(await page.evaluate(() => window.markerInjected), true);
		await page.getByRole("button", { name: "Tahunan", exact: true }).click();
		await page.waitForLoadState("networkidle");
		console.log(mode, warnings.length, "hydration warnings");
		if (mode === "control")
			assert.ok(warnings.some((w) => w.includes("data-test-mismatch")));
		else assert.equal(warnings.length, 0, mode);
		await page.close();
	}
} finally {
	await browser.close();
}

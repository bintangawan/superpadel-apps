import { loadEnvConfig } from "@next/env";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { courts, hours, rates, venues } from "../src/server/db/schema";
loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
async function seed() {
	const url = process.env.DATABASE_MIGRATION_URL;
	if (!url) throw Error("DATABASE_MIGRATION_URL wajib diisi");
	const client = postgres(url, { max: 1 });
	try {
		await drizzle(client).transaction(async (tx) => {
			const [v] = await tx
				.insert(venues)
				.values({
					name: "Rally Padel Kemang",
					slug: "rally-padel-kemang",
					address: "Kemang, Jakarta Selatan",
					cover: "/courts/indoor.webp",
					description:
						"Lapangan indoor dan outdoor untuk sesi santai, latihan, dan pertandingan bareng teman.",
					rules:
						"Datang 15 menit sebelum sesi. Gunakan sepatu olahraga dengan sol bersih.",
					facilities: "Ruang ganti, parkir, sewa raket",
					status: "active",
					payAtVenue: true,
					trialEndsAt: new Date(Date.now() + 30 * 86400000),
				})
				.onConflictDoNothing()
				.returning();
			if (!v) {
				console.log("Venue sudah ada, data tidak diubah.");
				return;
			}
			for (const [i, type] of ["Indoor", "Outdoor"].entries()) {
				const baseRate = i ? 140000 : 180000;
				const [c] = await tx
					.insert(courts)
					.values({
						venueId: v.id,
						type,
						image: i ? "/courts/outdoor.webp" : "/courts/indoor.webp",
						name: `Court ${i + 1}`,
						baseRate,
					})
					.returning();
				const ids = { venueId: v.id, courtId: c.id };
				await tx.insert(hours).values(
					Array.from({ length: 7 }, (_, weekday) => ({
						...ids,
						weekday,
						opens: 420,
						closes: i ? 1320 : 1380,
					})),
				);
				await tx.insert(rates).values({
					...ids,
					rule: { from: 17, to: 24 },
					amount: baseRate + 40000,
				});
			}
			console.log("Rally Padel Kemang dan dua lapangan dibuat.");
		});
	} finally {
		await client.end();
	}
}
seed().catch((error) => {
	console.error("Seed gagal", error.cause?.code ?? error.code);
	process.exitCode = 1;
});

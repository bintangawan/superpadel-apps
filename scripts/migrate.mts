import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

import { validateEnvironment } from "./env.mts";

validateEnvironment("migration");
const url = process.env.DATABASE_MIGRATION_URL?.trim();
if (!url) throw new Error("DATABASE_MIGRATION_URL wajib diisi.");
const client = postgres(url, { max: 1, connect_timeout: 15 });
try {
	await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
	console.log("Migrasi Drizzle selesai.");
} finally {
	await client.end();
}

import "server-only";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

function connectDatabase() {
	const url = process.env.DATABASE_URL?.trim();
	if (!url) {
		throw new Error("Set DATABASE_URL to use the PostgreSQL database.");
	}

	// Supavisor transaction mode does not support prepared statements.
	const client = postgres(url, {
		max: 3,
		connect_timeout: 8,
		idle_timeout: 30,
		prepare: false,
	});
	return drizzle(client, { schema });
}

const runtime = globalThis as typeof globalThis & {
	superpadelDatabase?: ReturnType<typeof connectDatabase>;
};

export function getDatabase() {
	runtime.superpadelDatabase ??= connectDatabase();
	return runtime.superpadelDatabase;
}

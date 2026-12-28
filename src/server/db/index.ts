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
		idle_timeout: 20,
		queue_timeout: 5,
		query_timeout: 10,
		keep_alive: 10,
		prepare: false,
	});
	return drizzle(client, { schema });
}

const runtime = globalThis as typeof globalThis & {
	superpadelPool?: ReturnType<typeof connectDatabase>;
};

export function getDatabase() {
	runtime.superpadelPool ??= connectDatabase();
	return runtime.superpadelPool;
}

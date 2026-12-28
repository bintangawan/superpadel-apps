import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
export function validateEnvironment(mode: "migration" | "all") {
	const migrationOnly = mode === "migration";
	const errors: string[] = [];
	function readUrl(name: string, protocols: string[]) {
		const raw = process.env[name]?.trim();
		if (
			!raw ||
			!URL.canParse(raw) ||
			!protocols.includes(new URL(raw).protocol)
		) {
			errors.push(`${name} kosong atau format URL salah.`);
			return;
		}
		return new URL(raw);
	}

	const refs = new Set<string>();
	const local = (url: URL) =>
		["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
	if (!migrationOnly || process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()) {
		const api = readUrl("NEXT_PUBLIC_SUPABASE_URL", ["https:", "http:"]);
		if (api) {
			if (
				(!local(api) && api.protocol !== "https:") ||
				api.username ||
				api.password ||
				api.pathname !== "/" ||
				api.search ||
				api.hash
			)
				errors.push("Gunakan Project URL Supabase tanpa path atau kredensial.");
			if (api.hostname.endsWith(".supabase.co"))
				refs.add(api.hostname.split(".")[0]);
		}
		if (
			!migrationOnly &&
			!/^sb_publishable_[\w-]+$/.test(
				process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ?? "",
			)
		)
			errors.push(
				"NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY harus berupa sb_publishable_...",
			);
	}

	for (const name of migrationOnly && !process.env.DATABASE_URL?.trim()
		? ["DATABASE_MIGRATION_URL"]
		: ["DATABASE_URL", "DATABASE_MIGRATION_URL"]) {
		const url = readUrl(name, ["postgres:", "postgresql:"]);
		if (!url) continue;
		const migration = name === "DATABASE_MIGRATION_URL";
		const pool = url.hostname.endsWith(".pooler.supabase.com");
		const direct = /^db\.([^.]+)\.supabase\.co$/.exec(url.hostname);
		if (
			!url.username ||
			(!local(url) && !url.password) ||
			url.pathname.length < 2 ||
			url.hash ||
			/\[YOUR-|%5BYOUR-|^PASSWORD$/i.test(url.password)
		)
			errors.push(`${name} perlu user, password terenkode dan nama database.`);
		if (migration && url.port === "6543")
			errors.push(`${name} tidak boleh memakai transaction pooler.`);
		if (pool || direct) {
			if (pool && !url.username.includes("."))
				errors.push(`${name} memerlukan ROLE.PROJECT_REF.`);
			refs.add(direct?.[1] ?? url.username.split(".").at(-1) ?? "");
			if (
				(url.port || "5432") !== (migration ? "5432" : "6543") ||
				(!migration && direct)
			)
				errors.push(`${name} salah mode koneksi Supabase.`);
			if (url.searchParams.get("sslmode") === "disable")
				errors.push(`${name} perlu SSL.`);
		}
	}
	if (refs.size > 1)
		errors.push("Project ref Supabase berbeda. Periksa target database.");
	if (errors.length) {
		console.error(errors.join("\n"));
		process.exit(1);
	}
}

"use client";

import { boundedFetch } from "@/lib/request";
import { createBrowserClient } from "@supabase/ssr";

import { readSupabaseConfig } from "./config";

export function createSupabaseBrowserClient() {
	const config = readSupabaseConfig();
	if (!config) {
		throw new Error(
			"Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to use Supabase.",
		);
	}

	return createBrowserClient(config.url, config.publishableKey, {
		global: { fetch: boundedFetch },
	});
}

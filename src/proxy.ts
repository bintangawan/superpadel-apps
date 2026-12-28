import { boundedFetch } from "@/lib/request";
import { createServerClient, type SetAllCookies } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import { readSupabaseConfig } from "@/lib/supabase/config";

export async function proxy(request: NextRequest) {
	const config = readSupabaseConfig();
	if (!config) {
		return NextResponse.next({ request });
	}

	const responseCookies: Parameters<SetAllCookies>[0] = [];
	const responseHeaders = new Headers({ "Cache-Control": "private, no-store" });
	const supabase = createServerClient(config.url, config.publishableKey, {
		global: { fetch: boundedFetch },
		cookies: {
			getAll: () => request.cookies.getAll(),
			setAll(cookiesToSet, headers) {
				for (const { name, value } of cookiesToSet) {
					request.cookies.set(name, value);
				}

				responseCookies.push(...cookiesToSet);
				for (const [name, value] of Object.entries(headers)) {
					responseHeaders.set(name, value);
				}
			},
		},
	});

	await supabase.auth.getClaims();

	const response = NextResponse.next({ request });
	for (const { name, value, options } of responseCookies) {
		response.cookies.set(name, value, options);
	}
	for (const [name, value] of responseHeaders) {
		response.headers.set(name, value);
	}
	return response;
}

export const config = {
	matcher: [
		"/api/trpc/:path*",
		"/akun/:path*",
		"/admin/:path*",
		"/platform/:path*",
		"/checkout/:path*",
	],
};

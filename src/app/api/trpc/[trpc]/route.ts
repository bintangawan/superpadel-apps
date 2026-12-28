import { getDatabase } from "@/server/db";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

import { loadVerifiedUser } from "@/server/integrations/supabase/identity";
import { createTRPCContext } from "@/server/trpc/init";
import { appRouter } from "@/server/trpc/router";

export const runtime = "nodejs";

function handler(request: Request) {
	if (
		request.method === "POST" &&
		request.headers.get("sec-fetch-site") === "cross-site"
	)
		return new Response(null, { status: 403 });
	return fetchRequestHandler({
		endpoint: "/api/trpc",
		req: request,
		router: appRouter,
		createContext: () =>
			createTRPCContext(
				{ headers: request.headers },
				loadVerifiedUser,
				getDatabase,
			),
		responseMeta: () => ({
			headers: new Headers({ "Cache-Control": "private, no-store" }),
		}),
	});
}

export { handler as GET, handler as POST };

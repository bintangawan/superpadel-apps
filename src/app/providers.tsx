"use client";

import { boundedFetch } from "@/lib/request";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCContext } from "@trpc/tanstack-react-query";
import { type ReactNode, useState } from "react";

import type { AppRouter } from "@/server/trpc/router";

const { TRPCProvider, useTRPC } = createTRPCContext<AppRouter>();
export { useTRPC };

let browserQueryClient: QueryClient | undefined;

function getQueryClient() {
	if (typeof window === "undefined") {
		return new QueryClient();
	}

	browserQueryClient ??= new QueryClient({
		defaultOptions: {
			queries: {
				retry: false,
				networkMode: "always",
				refetchOnReconnect: true,
			},
			mutations: { networkMode: "always", retry: false },
		},
	});
	return browserQueryClient;
}

export function AppProviders({ children }: { children: ReactNode }) {
	const queryClient = getQueryClient();
	const [trpcClient] = useState(() =>
		createTRPCClient<AppRouter>({
			links: [
				httpBatchLink({
					url: "/api/trpc",
					fetch: boundedFetch,
					maxURLLength: 2048,
				}),
			],
		}),
	);

	return (
		<QueryClientProvider client={queryClient}>
			<TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
				{children}
			</TRPCProvider>
		</QueryClientProvider>
	);
}

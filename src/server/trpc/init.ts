import { initTRPC, TRPCError } from "@trpc/server";

type LoadUser = () => Promise<{ id: string } | null>;

export function createTRPCContext(
	{ headers }: { headers: Headers },
	loadVerifiedUser: LoadUser,
) {
	let user: ReturnType<LoadUser> | undefined;

	return {
		headers,
		getUser: () => (user ??= loadVerifiedUser()),
	};
}

const t = initTRPC.context<typeof createTRPCContext>().create();

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
	const user = await ctx.getUser();
	if (!user) {
		throw new TRPCError({ code: "UNAUTHORIZED" });
	}

	return next({ ctx: { user } });
});

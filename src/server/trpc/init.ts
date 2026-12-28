import type { getDatabase } from "../db";
import { initTRPC, TRPCError } from "@trpc/server";

type LoadUser = () => Promise<{ id: string; email?: string } | null>;

export function createTRPCContext(
	{ headers }: { headers: Headers },
	loadVerifiedUser: LoadUser,
	db: typeof getDatabase,
) {
	let user: ReturnType<LoadUser> | undefined;

	return {
		headers,
		db,
		getUser: () => (user ??= loadVerifiedUser()),
	};
}

const t = initTRPC.context<typeof createTRPCContext>().create({
	errorFormatter({ shape, error }) {
		if (error.code === "INTERNAL_SERVER_ERROR")
			return {
				...shape,
				message: "Layanan sementara tidak tersedia.",
				data: { ...shape.data, stack: undefined },
			};
		return shape;
	},
});

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
	const user = await ctx.getUser();
	if (!user) {
		throw new TRPCError({ code: "UNAUTHORIZED" });
	}

	return next({ ctx: { user } });
});

import { initTRPC } from "@trpc/server";

export function createTRPCContext({ headers }: { headers: Headers }) {
  return { headers };
}

const t = initTRPC.context<typeof createTRPCContext>().create();

export const createTRPCRouter = t.router;
export const publicProcedure = t.procedure;

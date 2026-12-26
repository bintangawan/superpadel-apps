import { initTRPC, TRPCError } from "@trpc/server";

import { createSupabaseServerClient } from "@/server/integrations/supabase/server";

async function loadVerifiedUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  return error || !user?.email_confirmed_at ? null : { id: user.id };
}

export function createTRPCContext({ headers }: { headers: Headers }) {
  let user: ReturnType<typeof loadVerifiedUser> | undefined;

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

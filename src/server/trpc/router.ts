import { z } from "zod";

import { createTRPCRouter, publicProcedure } from "./init";

export const appRouter = createTRPCRouter({
  health: publicProcedure
    .output(z.object({ status: z.literal("ok") }))
    .query(() => ({ status: "ok" as const })),
});

export type AppRouter = typeof appRouter;

import { eligible } from "../booking/credit";
import { selection } from "../booking/availability";
import { venueProcedure } from "./access";
import { commerce } from "./commerce";
import { community } from "./community";
import { management } from "./management";
import { catalog } from "./catalog";
import { listBlocks } from "../booking/read";
import { unblock } from "../booking/write";
import { z } from "zod";
import {
	availability,
	checkout,
	search,
	day,
	slug,
} from "../booking/availability";
import { records, staff, detail } from "../booking/read";
import {
	manual,
	block,
	createBlock,
	reserve,
	change,
	move,
} from "../booking/write";
import { createTRPCRouter, publicProcedure, protectedProcedure } from "./init";

const byId = z.object({ id: z.uuid() });
const cancel = byId.extend({ reason: z.string().trim().min(1).max(200) });
const calendar = z.object({
	slug,
	date: day.optional(),
	id: z.uuid().optional(),
});
export const appRouter = createTRPCRouter({
	catalog,
	community,
	commerce,
	management,
	health: publicProcedure
		.output(z.object({ status: z.literal("ok") }))
		.query(() => ({ status: "ok" as const })),
	publicVenue: createTRPCRouter({
		availability: publicProcedure
			.input(search)
			.query(({ ctx, input }) => availability(ctx.db(), input)),
	}),
	booking: createTRPCRouter({
		eligible: protectedProcedure
			.input(selection)
			.query(({ ctx, input }) => eligible(ctx.db(), ctx.user.id, input)),
		createCheckout: protectedProcedure
			.input(checkout)
			.mutation(({ ctx, input }) => reserve(ctx.db(), ctx.user.id, input)),
		getMine: protectedProcedure.query(({ ctx }) =>
			records(ctx.db(), { userId: ctx.user.id }),
		),
		detail: protectedProcedure
			.input(byId)
			.query(({ ctx, input }) => detail(ctx.db(), ctx.user.id, input.id)),
		cancel: protectedProcedure
			.input(cancel)
			.mutation(({ ctx, input }) =>
				change(ctx.db(), ctx.user.id, { ...input, action: "cancel" }),
			),
		reschedule: protectedProcedure
			.input(move)
			.mutation(({ ctx, input }) =>
				change(ctx.db(), ctx.user.id, { ...input, action: "move" }),
			),
	}),
	venueCalendar: createTRPCRouter({
		schedule: venueProcedure
			.input(search)
			.query(({ ctx, input }) => availability(ctx.db(), input, ctx.venue.id)),
		blocks: protectedProcedure
			.input(z.object({ slug, date: day }))
			.query(({ ctx, input }) =>
				listBlocks(ctx.db(), ctx.user.id, input.slug, input.date),
			),
		unblock: protectedProcedure
			.input(byId.extend({ slug }))
			.mutation(({ ctx, input }) =>
				unblock(ctx.db(), ctx.user.id, input.slug, input.id),
			),
		list: protectedProcedure.input(calendar).query(async ({ ctx, input }) => {
			const venueId = await staff(ctx.db(), ctx.user.id, input.slug);
			return records(ctx.db(), { venueId, date: input.date }, input.id);
		}),
		createManualBooking: protectedProcedure
			.input(manual)
			.mutation(({ ctx, input }) => reserve(ctx.db(), ctx.user.id, input)),
		block: protectedProcedure
			.input(block)
			.mutation(({ ctx, input }) => createBlock(ctx.db(), ctx.user.id, input)),
		reschedule: protectedProcedure
			.input(move)
			.mutation(({ ctx, input }) =>
				change(ctx.db(), ctx.user.id, { ...input, action: "move" }, input.slug),
			),
		update: protectedProcedure
			.input(
				cancel.extend({
					slug,
					action: z.enum(["cancel", "no_show", "completed", "paid"]),
				}),
			)
			.mutation(({ ctx, input }) =>
				change(ctx.db(), ctx.user.id, input, input.slug),
			),
	}),
});
export type AppRouter = typeof appRouter;

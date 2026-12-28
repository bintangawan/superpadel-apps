import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure } from "./init";
import { venueMembers, venues, profiles } from "../db/schema";
import { slug, fail } from "../booking/availability";

export const venueProcedure = protectedProcedure
	.input(z.object({ slug }))
	.use(async ({ ctx, input, next }) => {
		const [row] = await ctx
			.db()
			.select({ venue: venues, role: venueMembers.role })
			.from(venues)
			.innerJoin(venueMembers, eq(venueMembers.venueId, venues.id))
			.where(
				and(eq(venues.slug, input.slug), eq(venueMembers.userId, ctx.user.id)),
			);
		if (!row) fail("FORBIDDEN", "Akses venue ditolak.");
		return next({ ctx: row });
	});
export const owner = venueProcedure.use(({ ctx, next }) => {
	if (ctx.role !== "owner") fail("FORBIDDEN", "Khusus pemilik venue.");
	return next();
});
export const platform = protectedProcedure.use(async ({ ctx, next }) => {
	const [profile] = await ctx
		.db()
		.select({ admin: profiles.platformAdmin })
		.from(profiles)
		.where(eq(profiles.id, ctx.user.id));
	if (!profile?.admin) fail("FORBIDDEN", "Khusus admin platform.");
	return next();
});
export const name = z.string().trim().min(1).max(120);
export const money = z.number().int().min(1).max(500000000);
export const phone = z
	.string()
	.trim()
	.regex(/^\+?[0-9]{8,16}$/)
	.or(z.literal(""));
export const zone = z
	.string()
	.refine(
		(value) => Intl.supportedValuesOf("timeZone").includes(value),
		"Zona waktu salah",
	);
export const image = z
	.string()
	.regex(/^\/courts\/[a-z0-9_.-]+\.(webp|png|jpg)$/i)
	.or(z.url({ protocol: /^https$/ }))
	.or(z.literal(""));
export const note = z.string().trim().max(2000);

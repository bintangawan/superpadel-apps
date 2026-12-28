import { and, eq, asc, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import { createTRPCRouter, publicProcedure } from "./init";
import { image, money, name, note, owner, phone, zone } from "./access";
import {
	venues,
	plans,
	courts,
	hours,
	rates,
	products,
	audit,
} from "../db/schema";
import { day, fail, slug } from "../booking/availability";

const hour = z.number().int().min(0).max(23);
const range = { from: hour, to: z.number().int().min(1).max(24) };
const weekdays = z.array(z.number().int().min(0).max(6)).min(1).max(7);
const target = z.object({ id: z.uuid().optional() });
export const catalog = createTRPCRouter({
	directory: publicProcedure.query(async ({ ctx }) => {
		const db = ctx.db();
		const list = await db
			.select({
				slug: venues.slug,
				name: venues.name,
				address: venues.address,
				cover: venues.cover,
				poster: sql<
					string | null
				>`(select image from app.courts where venue_id=${venues.id} and active and image is not null order by (image is distinct from ${venues.cover}) desc,name limit 1)`,
				timezone: venues.timezone,
			})
			.from(venues)
			.where(eq(venues.status, "active"))
			.orderBy(asc(venues.name));
		const prices = await db
			.select({
				name: plans.name,
				monthly: plans.monthly,
				yearly: plans.yearly,
				features: plans.features,
				description: plans.description,
				quota: plans.quota,
			})
			.from(plans)
			.orderBy(plans.monthly);
		return { venues: list, plans: prices };
	}),
	packages: publicProcedure
		.input(z.object({ slug }))
		.query(async ({ ctx, input }) => {
			const [v] = await ctx
				.db()
				.select({ id: venues.id, name: venues.name })
				.from(venues)
				.where(and(eq(venues.slug, input.slug), eq(venues.status, "active")));
			if (!v) fail("NOT_FOUND", "Venue tidak tersedia.");
			return {
				venue: v.name,
				products: await ctx
					.db()
					.select()
					.from(products)
					.where(and(eq(products.venueId, v.id), eq(products.active, true)))
					.orderBy(products.name),
			};
		}),
	inventory: owner.query(async ({ ctx }) => {
		const db = ctx.db(),
			id = ctx.venue.id;
		return {
			venue: ctx.venue,
			courts: await db
				.select()
				.from(courts)
				.where(eq(courts.venueId, id))
				.orderBy(courts.name),
			hours: await db
				.select()
				.from(hours)
				.where(eq(hours.venueId, id))
				.orderBy(hours.weekday),
			rates: await db
				.select()
				.from(rates)
				.where(eq(rates.venueId, id))
				.orderBy(rates.createdAt),
			products: await db
				.select()
				.from(products)
				.where(eq(products.venueId, id))
				.orderBy(products.name),
		};
	}),
	settings: owner
		.input(
			z.object({
				name,
				address: note,
				timezone: zone,
				description: note,
				facilities: note,
				rules: note,
				phone,
				cover: image,
				payAtVenue: z.boolean(),
				transferInstructions: note,
				changeCutoffHours: z.number().int().min(0).max(720),
				published: z.boolean(),
			}),
		)
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				const { slug: _, published, ...fields } = input;
				const [saved] = await tx
					.update(venues)
					.set({ ...fields, status: published ? "active" : "draft" })
					.where(
						and(
							eq(venues.id, ctx.venue.id),
							inArray(venues.status, ["active", "draft"]),
						),
					)
					.returning({ id: venues.id });
				if (!saved)
					fail("FORBIDDEN", "Hubungi admin platform untuk mengaktifkan venue.");
				await tx.insert(audit).values({
					venueId: saved.id,
					actorId: ctx.user.id,
					action: "venue.settings",
					details: { published },
				});
				return saved;
			}),
		),
	court: owner
		.input(
			target.extend({
				name,
				type: name,
				image,
				baseRate: money,
				active: z.boolean(),
				weekdays,
				...range,
			}),
		)
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				const { slug: _, id, weekdays, from, to, ...data } = input;
				if (from >= to)
					fail("BAD_REQUEST", "Jam tutup harus setelah jam buka.");
				const venueId = ctx.venue.id;
				const [court] = id
					? await tx
							.update(courts)
							.set(data)
							.where(and(eq(courts.id, id), eq(courts.venueId, venueId)))
							.returning()
					: await tx
							.insert(courts)
							.values({ ...data, venueId })
							.returning();
				if (!court) fail("NOT_FOUND", "Lapangan tidak ditemukan.");
				await tx.delete(hours).where(eq(hours.courtId, court.id));
				await tx.insert(hours).values(
					[...new Set(weekdays)].map((weekday) => ({
						courtId: court.id,
						venueId,
						weekday,
						opens: from * 60,
						closes: to * 60,
					})),
				);
				await tx.insert(audit).values({
					venueId,
					actorId: ctx.user.id,
					action: "court.save",
					details: { id: court.id },
				});
				return court.id;
			}),
		),
	rate: owner
		.input(
			z.object({
				courtId: z.uuid(),
				amount: money,
				date: day.optional(),
				weekday: z.number().int().min(0).max(6).optional(),
				...range,
			}),
		)
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				const { courtId, amount, date, weekday, from, to } = input,
					venueId = ctx.venue.id;
				if (from >= to || (date && weekday !== undefined))
					fail("BAD_REQUEST", "Periksa periode tarif.");
				const [court] = await tx
					.select()
					.from(courts)
					.where(and(eq(courts.id, courtId), eq(courts.venueId, venueId)))
					.for("update");
				if (!court) fail("NOT_FOUND", "Lapangan tidak ditemukan.");
				const existing = await tx
					.select()
					.from(rates)
					.where(eq(rates.courtId, courtId));
				if (
					existing.some((row) => {
						const r = row.rule as {
							from: number;
							to: number;
							date?: string;
							weekday?: number;
						};
						return (
							r.date === date &&
							(weekday === undefined ||
								r.weekday === undefined ||
								weekday === r.weekday) &&
							from < r.to &&
							to > r.from
						);
					})
				)
					fail("CONFLICT", "Aturan tarif setingkat bertumpuk.");
				await tx.insert(rates).values({
					venueId,
					courtId,
					amount,
					rule: { date, weekday, from, to },
				});
				await tx.insert(audit).values({
					venueId,
					actorId: ctx.user.id,
					action: "rate.add",
					details: { courtId, amount, date, weekday, from, to },
				});
			}),
		),
	removeRate: owner
		.input(z.object({ id: z.uuid() }))
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				const [r] = await tx
					.delete(rates)
					.where(and(eq(rates.venueId, ctx.venue.id), eq(rates.id, input.id)))
					.returning();
				if (!r) fail("NOT_FOUND", "Tarif tidak ditemukan.");
				await tx.insert(audit).values({
					venueId: ctx.venue.id,
					actorId: ctx.user.id,
					action: "rate.remove",
					details: r,
				});
			}),
		),
	product: owner
		.input(
			target.extend({
				name,
				minutes: z.number().int().min(1).max(600000),
				validDays: z.number().int().min(1).max(3650),
				amount: money,
				active: z.boolean(),
				description: note,
			}),
		)
		.mutation(({ ctx, input }) =>
			ctx.db().transaction(async (tx) => {
				const { id, slug: _, description, ...values } = input,
					venueId = ctx.venue.id;
				const [p] = id
					? await tx
							.update(products)
							.set({
								...values,
								rules: sql`${products.rules} || ${JSON.stringify({ description })}::jsonb`,
							})
							.where(and(eq(products.id, id), eq(products.venueId, venueId)))
							.returning()
					: await tx
							.insert(products)
							.values({ ...values, venueId, rules: { description } })
							.returning();
				if (!p) fail("NOT_FOUND", "Produk tidak ditemukan.");
				await tx.insert(audit).values({
					venueId,
					actorId: ctx.user.id,
					action: "product.save",
					details: { id: p.id },
				});
				return p.id;
			}),
		),
});

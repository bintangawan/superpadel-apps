import { cache } from "react";
import "server-only";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { loadVerifiedUser } from "./integrations/supabase/identity";
import { getDatabase } from "./db";
import { profiles, venueMembers, venues } from "./db/schema";

export async function requirePlayer(next: string) {
	const user = await loadVerifiedUser();
	if (!user) redirect(`/masuk?next=${encodeURIComponent(next)}`);
	const db = getDatabase();
	const [existing] = await db
		.select()
		.from(profiles)
		.where(eq(profiles.id, user.id));
	if (existing) return existing;
	const [created] = await db
		.insert(profiles)
		.values({
			id: user.id,
			displayName:
				user.details?.displayName || user.email.split("@")[0] || "Pemain",
			phone: user.details?.phone,
		})
		.onConflictDoNothing()
		.returning();
	if (created) return created;
	const [profile] = await db
		.select()
		.from(profiles)
		.where(eq(profiles.id, user.id));
	return profile;
}

export const requireVenue = cache(async (slug: string) => {
	const user = await requirePlayer(`/admin/${slug}`);
	const [venue] = await getDatabase()
		.select({
			name: venues.name,
			timezone: venues.timezone,
			role: venueMembers.role,
		})
		.from(venues)
		.innerJoin(venueMembers, eq(venues.id, venueMembers.venueId))
		.where(and(eq(venues.slug, slug), eq(venueMembers.userId, user.id)));
	if (!venue) redirect("/akses");
	return venue;
});

export async function venueToday(slug: string) {
	const [v] = await getDatabase()
		.select({ timezone: venues.timezone })
		.from(venues)
		.where(and(eq(venues.slug, slug), eq(venues.status, "active")));
	if (!v) return null;
	return new Intl.DateTimeFormat("sv-SE", { timeZone: v.timezone }).format(
		new Date(),
	);
}

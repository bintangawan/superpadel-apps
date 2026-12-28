import { requireVenue } from "@/server/access";
import type { ReactNode } from "react";

import { AdminShell } from "@/features/admin/shell";
export default async function Layout({
	children,
	params,
}: {
	children: ReactNode;
	params: Promise<{ venueSlug: string }>;
}) {
	const { venueSlug } = await params;
	const venue = await requireVenue(venueSlug);
	return (
		<AdminShell
			staff={venue.role === "staff"}
			slug={venueSlug}
			name={venue.name}
			timezone={venue.timezone}
		>
			{children}
		</AdminShell>
	);
}

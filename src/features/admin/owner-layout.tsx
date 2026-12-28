import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { requireVenue } from "@/server/access";
export default async function OwnerLayout({
	children,
	params,
}: {
	children: ReactNode;
	params: Promise<{ venueSlug: string }>;
}) {
	const { venueSlug } = await params;
	if ((await requireVenue(venueSlug)).role !== "owner") redirect("/akses");
	return children;
}

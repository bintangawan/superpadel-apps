import { venueToday } from "@/server/access";
import { notFound } from "next/navigation";
import { VenuePage } from "@/features/public/venue";
export default async function Page({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	const today = await venueToday((await params).slug);
	if (!today) notFound();
	return <VenuePage slug={(await params).slug} today={today} />;
}

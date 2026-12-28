import { venueToday } from "@/server/access";
import { notFound } from "next/navigation";
import { day, slug as slugSchema } from "@/server/booking/availability";
import { Catalog } from "@/features/public/catalog";
import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
export default async function Page({
	params,
	searchParams,
}: {
	params: Promise<{ slug: string }>;
	searchParams: Promise<CheckoutSearch>;
}) {
	const [{ slug }, search] = await Promise.all([params, searchParams]);
	if (!slugSchema.safeParse(slug).success) notFound();
	const today = await venueToday((await params).slug);
	if (!today) notFound();
	const date = day.safeParse(queryValue(search, "tanggal"));
	const duration = Number(queryValue(search, "durasi"));
	const start = date.success && date.data >= today ? date.data : today;
	return (
		<Catalog
			key={JSON.stringify(search)}
			initialCourt={queryValue(search, "lapangan")}
			start={start}
			initialDuration={[1, 2, 3].includes(duration) ? duration : 1}
			slug={slug}
			today={today}
			initialType={queryValue(search, "tipe")}
		/>
	);
}

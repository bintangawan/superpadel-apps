import { notFound } from "next/navigation";
import { slug as slugSchema } from "@/server/booking/availability";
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
	return (
		<Catalog
			slug={slug}
			today={new Intl.DateTimeFormat("sv-SE", {
				timeZone: "Asia/Jakarta",
			}).format(new Date())}
			initialType={queryValue(search, "tipe")}
			view={queryValue(search, "state")}
		/>
	);
}

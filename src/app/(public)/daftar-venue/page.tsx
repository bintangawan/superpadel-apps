import { requirePlayer } from "@/server/access";
import { VenueSignup } from "@/features/public/checkout";
import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
export default async function Page({
	searchParams,
}: {
	searchParams: Promise<CheckoutSearch>;
}) {
	const search = await searchParams;
	await requirePlayer(
		`/daftar-venue?${new URLSearchParams({ paket: queryValue(search, "paket") ?? "", siklus: queryValue(search, "siklus") ?? "" })}`,
	);
	return (
		<VenueSignup
			initialPlan={queryValue(search, "paket")}
			initialCycle={queryValue(search, "siklus")}
		/>
	);
}

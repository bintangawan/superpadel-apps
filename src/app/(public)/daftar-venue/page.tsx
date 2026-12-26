import { VenueSignup } from "@/features/public/auth";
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
	return (
		<VenueSignup
			initialPlan={queryValue(search, "paket")}
			initialCycle={queryValue(search, "siklus")}
		/>
	);
}

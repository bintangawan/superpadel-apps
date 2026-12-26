import { VenueSettings } from "@/features/admin/settings";
import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
export default async function Page({
	searchParams,
}: {
	searchParams: Promise<CheckoutSearch>;
}) {
	return <VenueSettings view={queryValue(await searchParams, "state")} />;
}

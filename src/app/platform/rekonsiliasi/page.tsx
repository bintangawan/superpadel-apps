import { Reconciliation } from "@/features/platform/dashboard";
import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
export default async function Page({
	searchParams,
}: {
	searchParams: Promise<CheckoutSearch>;
}) {
	return <Reconciliation venue={queryValue(await searchParams, "venue")} />;
}

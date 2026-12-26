import { Overview } from "@/features/admin/operations";
import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
export default async function Page({
	searchParams,
}: {
	searchParams: Promise<CheckoutSearch>;
}) {
	const view = queryValue(await searchParams, "state");
	return <Overview view={view} />;
}

import { AccountReminders } from "@/features/account/membership";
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
	return <AccountReminders view={view} />;
}

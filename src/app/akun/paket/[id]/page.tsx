import { PackageDetail } from "@/features/account/membership";
import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
export default async function Page({
	params,
	searchParams,
}: {
	params: Promise<{ id: string }>;
	searchParams: Promise<CheckoutSearch>;
}) {
	const { id } = await params;
	const view = queryValue(await searchParams, "state");
	return <PackageDetail id={id} view={view} />;
}

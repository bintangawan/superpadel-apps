import { AuditPage } from "@/features/platform/dashboard";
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
		<AuditPage
			venue={queryValue(search, "venue")}
			denied={queryValue(search, "state") === "akses"}
		/>
	);
}

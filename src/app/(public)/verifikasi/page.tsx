import { Verify } from "@/features/public/auth";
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
		<Verify
			signup={queryValue(search, "mode") === "daftar"}
			next={queryValue(search, "next")}
		/>
	);
}

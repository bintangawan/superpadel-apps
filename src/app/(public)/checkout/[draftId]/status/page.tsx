import { notFound } from "next/navigation";
import { CheckoutStatus } from "@/features/public/checkout";
import {
	checkoutData,
	type CheckoutSearch,
} from "@/features/public/checkout-data";
export default async function Page({
	params,
	searchParams,
}: {
	params: Promise<{ draftId: string }>;
	searchParams: Promise<CheckoutSearch>;
}) {
	const [{ draftId }, search] = await Promise.all([params, searchParams]);
	if (!["sewa", "paket", "langganan"].includes(draftId)) notFound();
	return (
		<CheckoutStatus
			order={checkoutData(draftId, search)}
			draftId={draftId}
			search={search}
		/>
	);
}

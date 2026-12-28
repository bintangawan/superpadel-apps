import { requirePlayer } from "@/server/access";
import { BookingDetail } from "@/features/account/detail";
import { notFound } from "next/navigation";
import { OrderStatus } from "@/features/public/checkout";
import {
	queryValue,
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
	if (draftId === "sewa") {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(search)) {
			if (typeof value === "string") params.set(key, value);
		}
		await requirePlayer(`/checkout/sewa/status?${params}`);
		return (
			<main className="site-width py-8">
				<BookingDetail id={queryValue(search, "booking") ?? ""} />
			</main>
		);
	}
	if (!["paket", "langganan"].includes(draftId)) notFound();
	const qs = new URLSearchParams();
	for (const [k, v] of Object.entries(search))
		if (typeof v === "string") qs.set(k, v);
	await requirePlayer(`/checkout/${draftId}/status?${qs}`);
	return (
		<main className="mx-auto max-w-xl px-4 py-8">
			<OrderStatus id={queryValue(search, "order") ?? ""} />
		</main>
	);
}

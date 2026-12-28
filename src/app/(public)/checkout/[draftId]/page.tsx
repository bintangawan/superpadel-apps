import { requirePlayer } from "@/server/access";
import { Rental } from "@/features/public/rental";
import { selection } from "@/server/booking/availability";
import { ActionLink } from "@/ui/primitives";
import { notFound } from "next/navigation";
import { Checkout } from "@/features/public/checkout";
import {
	checkoutData,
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
		await requirePlayer(`/checkout/sewa?${params}`);
		const choice = selection.safeParse({
			slug: queryValue(search, "venue"),
			courtId: queryValue(search, "lapangan"),
			date: queryValue(search, "tanggal"),
			start: Number(queryValue(search, "jam")),
			duration: Number(queryValue(search, "durasi")),
		});
		if (!choice.success)
			return (
				<main className="site-width py-10">
					<p>Pilih jadwal sebelum checkout.</p>
					<ActionLink href="/venue/rally-padel-kemang/jadwal">
						Pilih jadwal
					</ActionLink>
				</main>
			);
		return <Rental choice={choice.data} />;
	}
	if (!["paket", "langganan"].includes(draftId)) notFound();
	return (
		<Checkout
			order={checkoutData(draftId, search)}
			draftId={draftId}
			search={search}
		/>
	);
}

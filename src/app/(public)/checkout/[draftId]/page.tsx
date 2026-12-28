import { requireVenue, requirePlayer } from "@/server/access";
import { Rental } from "@/features/public/rental";
import { selection } from "@/server/booking/availability";
import { ActionLink } from "@/ui/primitives";
import { redirect, notFound } from "next/navigation";
import { PackageCheckout, Subscription } from "@/features/public/checkout";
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
					<ActionLink href="/venue">Pilih jadwal</ActionLink>
				</main>
			);
		return <Rental choice={choice.data} />;
	}
	if (!["paket", "langganan"].includes(draftId)) notFound();
	const venue = queryValue(search, "venue") ?? "";
	if (draftId === "langganan") {
		if (!venue) notFound();
		if ((await requireVenue(venue)).role !== "owner") redirect("/akses");
	}
	const qs = new URLSearchParams();
	for (const [k, v] of Object.entries(search))
		if (typeof v === "string") qs.set(k, v);
	if (draftId === "paket") await requirePlayer(`/checkout/${draftId}?${qs}`);
	return (
		<main className="mx-auto max-w-xl px-4 py-8">
			{draftId === "paket" ? (
				<PackageCheckout
					productId={queryValue(search, "produk") ?? ""}
					slug={venue}
				/>
			) : (
				<Subscription
					slug={venue}
					initialPlan={queryValue(search, "paket")}
					initialCycle={queryValue(search, "siklus")}
				/>
			)}
		</main>
	);
}

"use client";
import { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTRPC } from "@/app/providers";
import { dateLabel, timeLabel, rupiah } from "@/lib/display";
import {
	ActionLink,
	Button,
	Notice,
	PageTitle,
	Surface,
	KeyValues,
} from "@/ui/primitives";

export function Rental({
	choice,
}: {
	choice: {
		slug: string;
		date: string;
		start: number;
		duration: number;
		courtId: string;
	};
}) {
	const trpc = useTRPC(),
		router = useRouter(),
		cache = useQueryClient();
	const { slug, date, duration, start, courtId } = choice;
	const query = useQuery({
		...trpc.publicVenue.availability.queryOptions({ slug, date, duration }),
		retry: 1,
	});
	const submit = useMutation(trpc.booking.createCheckout.mutationOptions());
	const [method, setMethod] = useState<string>();
	const packages = useQuery(trpc.booking.eligible.queryOptions(choice));
	const options = packages.data ?? [];
	const key = useRef("");
	const venue = query.data,
		court = venue?.courts.find((c) => c.id === courtId),
		slot = court?.slots.find((s) => s.start === start);
	const payment =
		method ??
		(venue?.pay ? "venue" : venue?.transfer ? "transfer" : options[0]?.id);
	const selected = options.find((p) => p.id === payment);
	const back = (
		<ActionLink variant="neutral" href={`/venue/${slug}/jadwal`}>
			Pilih jadwal lain
		</ActionLink>
	);
	return (
		<main className="site-width py-8">
			<PageTitle title="Konfirmasi booking" description={venue?.name} />
			{query.isPending ? (
				<Notice>Memeriksa jadwal dan harga…</Notice>
			) : !venue || !court || !slot || slot.status !== "Tersedia" ? (
				<Surface className="grid justify-items-start gap-4 p-6">
					<Notice tone="warning">
						{query.isError
							? "Jadwal tidak bisa dimuat."
							: "Slot tidak tersedia. Silakan pilih waktu lain."}
					</Notice>
					{back}
				</Surface>
			) : (
				<div className="grid items-start gap-5 lg:grid-cols-[1fr_360px]">
					<Surface className="grid gap-5 p-6">
						<h2 className="text-xl font-bold">Metode pembayaran</h2>
						{venue.pay && (
							<label className="flex gap-3 rounded-xl border border-border p-4">
								<input
									type="radio"
									name="payment"
									checked={payment === "venue"}
									onChange={() => setMethod("venue")}
								/>
								Bayar di venue · langsung terkonfirmasi
							</label>
						)}
						{venue.transfer && (
							<label className="flex gap-3 rounded-xl border border-border p-4">
								<input
									type="radio"
									name="payment"
									checked={payment === "transfer"}
									onChange={() => setMethod("transfer")}
								/>
								Transfer · slot ditahan {venue.holdMinutes} menit sampai
								diverifikasi staf
							</label>
						)}
						{options.map((p) => (
							<label
								key={p.id}
								className="flex gap-3 rounded-xl border border-border p-4"
							>
								<input
									type="radio"
									name="payment"
									checked={payment === p.id}
									onChange={() => setMethod(p.id)}
								/>
								{p.product} · {p.minutes} menit, sisa{" "}
								{p.minutes - duration * 60} menit
							</label>
						))}
						{!options.length && !venue.pay && !venue.transfer && (
							<Notice>Venue belum mengaktifkan pembayaran.</Notice>
						)}
						<Notice>
							Perubahan dan pembatalan booking yang belum lunas paling lambat{" "}
							{venue.cutoff} jam sebelum main. Hubungi venue untuk pembayaran
							yang telah diterima.
						</Notice>
						{back}
					</Surface>
					<Surface className="grid gap-4 p-6">
						<h2 className="font-bold">
							{court.name} · {court.type}
						</h2>
						<p>
							{dateLabel(date, true)} · {venue.timezone}
						</p>
						<KeyValues
							rows={[
								...slot.items.map((amount, i) => ({
									label: `${timeLabel(start + i)} – ${timeLabel(start + i + 1)}`,
									value: rupiah(amount),
								})),

								{
									label: selected ? "Kredit terpakai" : "Total sewa",
									value: (
										<strong>
											{selected ? `${duration * 60} menit` : rupiah(slot.total)}
										</strong>
									),
								},
							]}
						/>
						{submit.error && (
							<Notice tone="danger">{submit.error.message}</Notice>
						)}
						<Button
							disabled={
								submit.isPending ||
								!(payment === "venue"
									? venue.pay
									: payment === "transfer"
										? venue.transfer
										: selected)
							}
							onClick={() => {
								key.current ||= crypto.randomUUID();
								submit.mutate(
									{
										...choice,
										key: key.current,
										expectedAmount: slot.total,
										method:
											payment === "venue" || payment === "transfer"
												? payment
												: "credit",
										membershipId: selected?.id,
									},
									{
										onSuccess: ({ id }) => {
											void cache.invalidateQueries();
											router.replace(`/checkout/sewa/status?booking=${id}`);
										},
									},
								);
							}}
						>
							{submit.isPending ? "Menyimpan…" : "Konfirmasi booking"}
						</Button>
					</Surface>
				</div>
			)}
		</main>
	);
}

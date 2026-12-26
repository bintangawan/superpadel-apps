"use client";

import {
	ArrowLeft,
	ArrowRight,
	CalendarDays,
	CircleCheck,
	CreditCard,
	QrCode,
	Ticket,
	Timer,
	Wallet,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import {
	type Booking,
	dateLabel,
	holdDurationMs,
	rupiah,
	timeLabel,
	venueHref,
} from "@/features/demo/data";
import { isHoldExpired, slotStatus, useDemo } from "@/features/demo/store";
import { downloadText } from "@/ui/interactive";
import {
	ActionLink,
	Badge,
	Button,
	KeyValues,
	Notice,
	PageTitle,
	Surface,
} from "@/ui/primitives";
import {
	type CheckoutOrder,
	type CheckoutSearch,
	queryValue,
} from "./checkout-data";

const paymentOptions = [
	{
		key: "qris",
		label: "Bayar penuh",
		note: "QRIS · pembayaran online",
		icon: QrCode,
	},
	{
		key: "dp",
		label: "Bayar DP 30%",
		note: "Lunasi sisanya saat datang",
		icon: CreditCard,
	},
	{
		key: "venue",
		label: "Bayar di venue",
		note: "Bayar saat datang ke lapangan",
		icon: Wallet,
	},
	{
		key: "kredit",
		label: "Kredit paket",
		note: "Gunakan jam dari paket member",
		icon: Ticket,
	},
];

function Summary({
	order,
	total,
	due,
	paid = 0,
}: {
	order: CheckoutOrder;
	total: number;
	due?: number;
	paid?: number;
}) {
	return (
		<Surface className="h-fit p-5 sm:p-6">
			<h2 className="text-lg font-bold">Ringkasan pesanan</h2>
			<p className="mt-3 flex items-center gap-2 text-sm font-semibold text-primary">
				<CalendarDays size={17} aria-hidden="true" /> {order.venue}
			</p>
			<KeyValues
				rows={[
					{ label: "Pesanan", value: order.title },
					...(order.kind === "sewa"
						? [
								{
									label: "Jadwal",
									value: `${dateLabel(order.date)} · ${timeLabel(order.start)}–${timeLabel(order.start + order.duration)} WIB`,
								},
								{ label: "Durasi", value: `${order.duration} jam` },
							]
						: [
								{
									label: "Periode",
									value:
										order.kind === "paket"
											? `${order.product.hours} jam · ${order.product.days} hari`
											: order.upgrade
												? "Prorata · sisa 13 dari 31 hari"
												: order.yearly
													? "Tahunan"
													: "Bulanan",
								},
							]),
					{ label: "Biaya tambahan", value: rupiah(0) },
					...(paid > 0
						? [{ label: "Sudah dibayar", value: rupiah(paid) }]
						: []),
					...(due !== undefined && (due < total || paid > 0)
						? [
								{ label: "Bayar sekarang", value: rupiah(due) },
								{
									label: "Sisa pelunasan",
									value: rupiah(Math.max(0, total - paid - due)),
								},
							]
						: []),
				]}
			/>
			<div className="flex items-center justify-between gap-2 border-t border-border pt-4">
				<span className="text-sm font-semibold">Total</span>
				<strong className="text-2xl tracking-tight tabular-nums">
					{rupiah(total)}
				</strong>
			</div>
		</Surface>
	);
}

export function Checkout({
	order,
	draftId,
	search,
}: {
	order: CheckoutOrder;
	draftId: string;
	search: CheckoutSearch;
}) {
	const { state, update } = useDemo();
	const router = useRouter();
	const booking = order.kind === "sewa";
	const [method, setMethod] = useState(booking ? "qris" : "transfer");
	const [error, setError] = useState("");
	const total = order.total;
	const due =
		method === "dp"
			? Math.ceil(total * 0.3)
			: method === "venue"
				? 0
				: method === "kredit"
					? undefined
					: total;
	const unavailable = method === "kredit" && state.credit < order.duration;
	function proceed(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (unavailable) {
			setError("Saldo paket belum cukup untuk durasi ini.");
			return;
		}
		const started = Date.now();
		const id = `SP-${started.toString().slice(-7)}`;
		const params = new URLSearchParams(
			Object.entries(search).flatMap(([key, value]) =>
				typeof value === "string" ? [[key, value]] : [],
			),
		);
		params.set("metode", method);
		params.set("booking", id);
		params.set("mulai", String(started));
		if (booking) {
			if (
				slotStatus(
					state,
					order.date,
					order.court.name,
					order.start,
					order.duration,
				) !== "Tersedia"
			) {
				setError(
					"Slot ini sudah tidak tersedia. Kembali ke jadwal untuk memilih jam lain.",
				);
				return;
			}
			const instant = method === "venue" || method === "kredit";
			const entry: Booking = {
				id,
				name: state.profile.name,
				contact: state.profile.email,
				court: order.court.name,
				date: order.date,
				start: order.start,
				duration: order.duration,
				total,
				paid: method === "kredit" ? total : 0,
				source: "Web",
				status: instant ? "Terkonfirmasi" : "Menunggu bayar",
				holdExpiresAt: instant ? undefined : started + holdDurationMs,
				pendingMethod: instant ? undefined : method === "dp" ? "dp" : "qris",
			};
			update((previous) => ({
				...previous,
				credit:
					method === "kredit"
						? previous.credit - order.duration
						: previous.credit,
				bookings: [entry, ...previous.bookings],
			}));
			if (instant) params.set("status", "berhasil");
		}
		router.push(`/checkout/${draftId}/status?${params}`);
	}
	return (
		<main className="site-width py-7 sm:py-10">
			<PageTitle
				title={
					booking
						? "Konfirmasi booking"
						: order.kind === "paket"
							? "Konfirmasi paket member"
							: "Invoice langganan"
				}
				description="Periksa rincian dan pilih cara bayar."
			>
				<Link
					href={
						booking
							? `${venueHref}/jadwal`
							: order.kind === "paket"
								? `${venueHref}/paket`
								: "/daftar-venue"
					}
					className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
				>
					<ArrowLeft size={15} aria-hidden="true" /> Kembali
				</Link>
			</PageTitle>
			<div className="grid max-w-5xl items-start gap-4 md:grid-cols-[minmax(0,1fr)_350px]">
				<Surface className="p-5 sm:p-6">
					<form className="grid gap-4" onSubmit={proceed}>
						{order.changed && (
							<Notice tone="warning">
								Tarif berubah. Pastikan total baru benar sebelum melanjutkan.
							</Notice>
						)}
						<fieldset className="grid gap-2">
							<legend className="mb-3 font-bold">Metode pembayaran</legend>
							{(booking
								? paymentOptions
								: [
										{
											key: "transfer",
											label: "Transfer bank",
											note: "Pembayaran diverifikasi oleh admin",
											icon: Wallet,
										},
									]
							).map(({ key, label, note, icon: Icon }) => (
								<label
									key={key}
									className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-lg border p-3 ${method === key ? "border-primary bg-success-surface/65" : "border-border hover:bg-canvas"}`}
								>
									<input
										type="radio"
										name="method"
										checked={method === key}
										onChange={() => {
											setMethod(key);
											setError("");
										}}
										className="mt-1 accent-primary"
									/>
									<Icon
										size={20}
										className="mt-0.5 shrink-0 text-primary"
										aria-hidden="true"
									/>
									<span>
										<span className="block text-sm font-semibold">{label}</span>
										<span className="block text-xs leading-relaxed text-muted">
											{key === "kredit"
												? `${note} · saldo ${state.credit} jam`
												: note}
										</span>
									</span>
								</label>
							))}
						</fieldset>
						{method === "kredit" && (
							<Notice tone={unavailable ? "warning" : "info"}>
								{unavailable
									? "Saldo paket tidak cukup untuk durasi yang dipilih."
									: `Pakai ${order.duration} jam. Saldo setelah booking ${state.credit - order.duration} jam.`}
							</Notice>
						)}
						<details className="rounded-lg border border-border px-3 py-2.5 text-sm">
							<summary className="cursor-pointer font-semibold">
								Kebijakan dan ketentuan
							</summary>
							<p className="mt-2 leading-relaxed text-muted">
								Perubahan jadwal dan pembatalan booking mengikuti kebijakan
								venue. Pembelian paket dan invoice transfer diproses setelah
								pembayaran terverifikasi.
							</p>
						</details>
						<label className="flex items-start gap-2.5 text-sm">
							<input type="checkbox" className="mt-1 accent-primary" required />{" "}
							Saya sudah memeriksa rincian pesanan dan setuju dengan
							ketentuannya.
						</label>
						{error && (
							<Notice tone="danger">
								{error}{" "}
								<Link
									href={`${venueHref}/jadwal?state=berubah`}
									className="font-bold underline"
								>
									Pilih jadwal lain
								</Link>
							</Notice>
						)}
						<Button type="submit" disabled={unavailable}>
							{method === "venue" || method === "kredit"
								? "Konfirmasi booking"
								: "Lanjut bayar"}{" "}
							<ArrowRight size={16} aria-hidden="true" />
						</Button>
					</form>
				</Surface>
				<Summary order={order} total={total} due={due} />
			</div>
		</main>
	);
}

const statuses = {
	berhasil: {
		title: "Pembayaran terkonfirmasi",
		description: "Rincian pesanan tersedia di dashboard.",
		tone: "success",
	},
	gagal: {
		title: "Pembayaran gagal",
		description: "Coba bayar lagi dengan metode yang tersedia.",
		tone: "danger",
	},
	habis: {
		title: "Waktu pembayaran habis",
		description: "Slot sudah dilepas. Silakan pilih jadwal yang tersedia.",
		tone: "danger",
	},
	rekonsiliasi: {
		title: "Pembayaran perlu ditinjau",
		description: "Admin akan mencocokkan pembayaran dengan pesanan.",
		tone: "warning",
	},
	menunggu: {
		title: "Menunggu pembayaran",
		description: "Ikuti instruksi di bawah untuk menyelesaikan pesanan.",
		tone: "warning",
	},
} as const;

export function CheckoutStatus({
	order,
	draftId,
	search,
}: {
	order: CheckoutOrder;
	draftId: string;
	search: CheckoutSearch;
}) {
	const { state, update } = useDemo();
	const router = useRouter();
	const method =
		queryValue(search, "metode") ??
		(order.kind === "sewa" ? "qris" : "transfer");
	const bookingId =
		queryValue(search, "booking") ??
		(order.kind === "langganan"
			? "INV-2027-01"
			: order.kind === "paket"
				? "PKT-203"
				: "SP-1042");
	const entry =
		order.kind === "sewa"
			? state.bookings.find((booking) => booking.id === bookingId)
			: undefined;
	const total = entry?.total ?? order.total;
	const requested = queryValue(search, "status");
	const [status, setStatus] = useState<keyof typeof statuses>(
		requested && Object.hasOwn(statuses, requested)
			? (requested as keyof typeof statuses)
			: "menunggu",
	);
	const [remaining, setRemaining] = useState(900);
	const due =
		method === "dp"
			? Math.ceil(total * 0.3)
			: method === "pelunasan"
				? Math.max(0, total - (entry?.paid ?? 0))
				: total;
	const rawStart = Number(queryValue(search, "mulai"));
	useEffect(() => {
		if (!rawStart || order.kind !== "sewa" || status !== "menunggu") return;
		function tick() {
			const time = Math.max(
				0,
				900 - Math.floor((Date.now() - rawStart) / 1000),
			);
			setRemaining(time);
			if (time === 0) {
				setStatus("habis");
				update((previous) => ({
					...previous,
					bookings: previous.bookings.map((item) =>
						item.id === bookingId && item.status === "Menunggu bayar"
							? { ...item, status: "Kedaluwarsa" }
							: item,
					),
				}));
			}
		}
		tick();
		const timer = window.setInterval(tick, 1000);
		return () => window.clearInterval(timer);
	}, [rawStart, order.kind, status, bookingId, update]);

	function simulatePayment() {
		if (entry && isHoldExpired(entry)) {
			setStatus("rekonsiliasi");
			return;
		}
		if (order.kind === "sewa") {
			update((previous) => ({
				...previous,
				bookings: previous.bookings.map((item) =>
					item.id === bookingId
						? {
								...item,
								paid:
									method === "dp" ? Math.ceil(item.total * 0.3) : item.total,
								status: "Terkonfirmasi",
							}
						: item,
				),
			}));
		} else if (order.kind === "paket") {
			update((previous) => ({ ...previous, renewal: true }));
		}
		setStatus("berhasil");
		const params = new URLSearchParams(window.location.search);
		params.set("status", "berhasil");
		window.history.replaceState(
			null,
			"",
			`/checkout/${draftId}/status?${params}`,
		);
	}
	const info = statuses[status];
	const successTitle =
		method === "venue"
			? "Booking terkonfirmasi"
			: method === "dp"
				? "DP diterima"
				: info.title;
	const backQuery = new URLSearchParams(
		Object.entries(search).flatMap(([key, value]) =>
			typeof value === "string" &&
			!["status", "metode", "mulai", "booking"].includes(key)
				? [[key, value]]
				: [],
		),
	);
	return (
		<main className="site-width py-7 sm:py-11">
			<PageTitle
				title={status === "berhasil" ? successTitle : info.title}
				description={info.description}
			/>
			<div className="grid max-w-5xl items-start gap-4 md:grid-cols-[minmax(0,1fr)_350px]">
				<Surface className="p-5 sm:p-6">
					{status === "menunggu" && (
						<>
							<div className="flex flex-wrap items-center justify-between gap-2">
								<Badge tone="warning">Menunggu pembayaran</Badge>
								{order.kind === "sewa" && method !== "pelunasan" && (
									<span className="inline-flex items-center gap-1.5 text-sm font-bold tabular-nums">
										<Timer size={17} aria-hidden="true" />{" "}
										{Math.floor(remaining / 60)}:
										{String(remaining % 60).padStart(2, "0")}
									</span>
								)}
							</div>
							{method === "transfer" ? (
								<KeyValues
									rows={[
										{ label: "Metode", value: "Transfer bank · pratinjau" },
										{
											label: "Rekening",
											value: "Akan tampil setelah dikonfigurasi",
										},
										{ label: "Referensi", value: bookingId },
										{ label: "Nominal", value: rupiah(due) },
									]}
								/>
							) : (
								<div className="grid justify-items-center gap-3 py-8">
									<div className="rounded-xl border border-border bg-white p-3 text-ink">
										<QrCode
											size={126}
											strokeWidth={1.15}
											aria-label="Ikon placeholder QRIS"
										/>
									</div>
									<p className="text-xs font-semibold text-muted">
										Contoh QRIS · tidak dapat dibayar
									</p>
									<p className="text-2xl font-bold tabular-nums">
										{rupiah(due)}
									</p>
								</div>
							)}
							<div className="flex flex-wrap gap-2">
								<Button onClick={simulatePayment}>
									Simulasikan pembayaran
								</Button>
								<Button variant="neutral" onClick={() => setStatus("gagal")}>
									Simulasikan gagal
								</Button>
							</div>
						</>
					)}
					{status === "berhasil" && (
						<div className="grid gap-4">
							<span className="grid size-12 place-items-center rounded-xl bg-success-surface text-success">
								<CircleCheck size={25} aria-hidden="true" />
							</span>
							<KeyValues
								rows={[
									{ label: "Kode pesanan", value: bookingId },
									{
										label: "Status",
										value: <Badge tone="success">{successTitle}</Badge>,
									},
									{
										label: "Dibayar",
										value: rupiah(
											method === "venue"
												? 0
												: method === "dp"
													? Math.ceil(total * 0.3)
													: total,
										),
									},
									{
										label: "Sisa",
										value: rupiah(
											method === "venue"
												? total
												: method === "dp"
													? total - Math.ceil(total * 0.3)
													: 0,
										),
									},
								]}
							/>
							<div className="flex flex-wrap gap-2">
								<ActionLink
									href={
										order.kind === "sewa"
											? `/akun/booking/${bookingId}`
											: order.kind === "paket"
												? "/akun/paket"
												: "/admin/rally-padel-kemang"
									}
								>
									{order.kind === "sewa"
										? "Lihat booking"
										: order.kind === "paket"
											? "Lihat paket"
											: "Buka dashboard"}
								</ActionLink>
								<Button
									variant="neutral"
									onClick={() =>
										downloadText(
											`${bookingId}.txt`,
											`Bukti pratinjau SuperPadel\n${bookingId}\n${order.title}\nTotal ${rupiah(total)}`,
										)
									}
								>
									Unduh bukti
								</Button>
							</div>
						</div>
					)}
					{status !== "berhasil" && status !== "menunggu" && (
						<div className="grid gap-4">
							<Notice tone={info.tone}>{info.description}</Notice>
							<div className="flex flex-wrap gap-2">
								{status === "habis" ? (
									<ActionLink href={`${venueHref}/jadwal`}>
										Pilih jadwal lain
									</ActionLink>
								) : status === "rekonsiliasi" ? (
									<ActionLink href={venueHref}>Lihat info venue</ActionLink>
								) : (
									<Button
										onClick={() => {
											if (entry) setStatus("menunggu");
											else router.push(`/checkout/${draftId}?${backQuery}`);
										}}
									>
										Coba lagi
									</Button>
								)}
							</div>
						</div>
					)}
				</Surface>
				<Summary
					order={order}
					total={total}
					paid={
						status === "berhasil"
							? method === "venue"
								? 0
								: method === "dp"
									? Math.ceil(total * 0.3)
									: total
							: entry?.paid
					}
					due={status === "berhasil" ? 0 : due}
				/>
			</div>
		</main>
	);
}

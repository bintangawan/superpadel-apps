"use client";

import {
	ArrowLeft,
	ArrowRight,
	CalendarDays,
	Download,
	MapPin,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
	type Booking,
	courts,
	dateAt,
	dateLabel,
	holdDurationMs,
	paymentLabel,
	rupiah,
	slotPrice,
	timeLabel,
	toneFor,
	venueHref,
	venueName,
} from "@/features/demo/data";
import { isHoldExpired, slotStatus, useDemo } from "@/features/demo/store";
import { Dialog, downloadText, Tabs } from "@/ui/interactive";
import {
	ActionLink,
	Badge,
	Button,
	Empty,
	Field,
	inputClass,
	KeyValues,
	Notice,
	PageTitle,
	SectionTitle,
	Surface,
} from "@/ui/primitives";

function paymentHref(booking: Booking) {
	return `/checkout/sewa/status?${new URLSearchParams({ booking: booking.id, metode: booking.holdExpiresAt && booking.status === "Menunggu bayar" ? (booking.pendingMethod ?? "qris") : "pelunasan", ...(booking.holdExpiresAt && booking.status === "Menunggu bayar" ? { mulai: String(booking.holdExpiresAt - holdDurationMs) } : {}), lapangan: courts.find((court) => court.name === booking.court)?.id ?? "court-1", tanggal: booking.date, jam: String(booking.start), durasi: String(booking.duration) })}`;
}

export function AccountBookings() {
	const { state } = useDemo();
	const [tab, setTab] = useState("Mendatang");
	const [filter, setFilter] = useState("");
	const [venue, setVenue] = useState("");
	const list = state.bookings
		.map((item) =>
			isHoldExpired(item) ? { ...item, status: "Kedaluwarsa" as const } : item,
		)
		.filter(
			(item) =>
				item.source === "Web" &&
				(item.name === state.profile.name ||
					item.contact === state.profile.email),
		);
	const bookings = list.filter(
		(item) =>
			(tab === "Mendatang") ===
				["Menunggu bayar", "Terkonfirmasi"].includes(item.status) &&
			(!filter || item.status === filter) &&
			(!venue || venue === venueName),
	);
	return (
		<>
			<PageTitle
				title="Booking saya"
				description="Kelola jadwal main dan pembayaran lo."
				action={
					<ActionLink href={`${venueHref}/jadwal`}>
						Cari slot <ArrowRight size={16} aria-hidden="true" />
					</ActionLink>
				}
			/>
			<div className="mb-5 flex flex-wrap items-center gap-2">
				<Tabs
					options={["Mendatang", "Riwayat"]}
					value={tab}
					onChange={(value) => {
						setTab(value);
						setFilter("");
					}}
				/>
				<select
					aria-label="Filter venue"
					className={`${inputClass} !w-auto max-w-full`}
					value={venue}
					onChange={(event) => setVenue(event.target.value)}
				>
					<option value="">Semua venue</option>
					<option>{venueName}</option>
				</select>
				<select
					aria-label="Filter status booking"
					className={`${inputClass} !w-auto max-w-full`}
					value={filter}
					onChange={(event) => setFilter(event.target.value)}
				>
					<option value="">Semua status</option>
					{(tab === "Mendatang"
						? ["Terkonfirmasi", "Menunggu bayar"]
						: ["Selesai", "Dibatalkan", "No-show", "Kedaluwarsa"]
					).map((item) => (
						<option key={item}>{item}</option>
					))}
				</select>
			</div>
			<div className="grid max-w-5xl gap-3">
				{bookings.length === 0 && (
					<Surface>
						<Empty
							title={
								tab === "Mendatang"
									? "Belum ada booking mendatang"
									: "Belum ada riwayat yang cocok"
							}
							description="Ubah filter atau pilih jadwal main baru."
							action={
								<ActionLink href={`${venueHref}/jadwal`} variant="neutral">
									Lihat jadwal
								</ActionLink>
							}
						/>
					</Surface>
				)}
				{bookings.map((booking) => (
					<Surface
						key={booking.id}
						className="grid min-w-0 gap-4 overflow-hidden p-4 sm:grid-cols-[132px_minmax(0,1fr)_auto] sm:items-center"
					>
						<div className="relative hidden h-full min-h-24 overflow-hidden rounded-lg sm:block">
							<Image
								fill
								src={
									courts.find((court) => court.name === booking.court)?.image ??
									"/courts/indoor.webp"
								}
								alt=""
								sizes="132px"
								className="object-cover"
							/>
						</div>
						<div className="min-w-0">
							<div className="mb-2 flex flex-wrap items-center gap-1.5">
								<Badge tone={toneFor(booking.status)}>{booking.status}</Badge>
								<Badge tone={toneFor(paymentLabel(booking))}>
									{paymentLabel(booking)}
								</Badge>
							</div>
							<h2 className="font-bold">
								{venueName} · {booking.court}
							</h2>
							<p className="mt-1.5 text-sm text-muted">
								{dateLabel(booking.date)} · {timeLabel(booking.start)}–
								{timeLabel(booking.start + booking.duration)} WIB
							</p>
							<p className="mt-1 text-xs text-muted">{booking.id}</p>
						</div>
						<div className="flex flex-wrap gap-2 sm:justify-end">
							<ActionLink
								href={`/akun/booking/${booking.id}`}
								variant="neutral"
							>
								Lihat detail <ArrowRight size={15} aria-hidden="true" />
							</ActionLink>
							{booking.status === "Menunggu bayar" && (
								<ActionLink href={paymentHref(booking)}>
									Lanjut bayar
								</ActionLink>
							)}
						</div>
					</Surface>
				))}
			</div>
		</>
	);
}

export function BookingDetail({ id }: { id: string }) {
	const { state, update } = useDemo();
	const [panel, setPanel] = useState<"pindah" | "batal">();
	const [date, setDate] = useState("");
	const [hour, setHour] = useState(17);
	const [feedback, setFeedback] = useState("");
	const [error, setError] = useState("");
	const booking = state.bookings.find(
		(row) =>
			row.id === id &&
			row.source === "Web" &&
			(row.name === state.profile.name || row.contact === state.profile.email),
	);
	if (!booking)
		return (
			<Surface>
				<Empty
					title="Booking tidak ditemukan"
					action={<ActionLink href="/akun/booking">Booking saya</ActionLink>}
				/>
			</Surface>
		);
	const court = courts.find((item) => item.name === booking.court) ?? courts[0];
	const newPrice = slotPrice(court, hour, booking.duration);
	const current =
		booking.status === "Terkonfirmasi" ||
		(booking.status === "Menunggu bayar" && !isHoldExpired(booking));
	const futureDate = date || dateAt(1, booking.date);

	function change() {
		if (!booking) return;
		if (
			slotStatus(
				state,
				futureDate,
				booking.court,
				hour,
				booking.duration,
				id,
			) !== "Tersedia"
		) {
			setError("Slot sudah terisi. Pilih waktu lain.");
			return;
		}
		update((previous) => ({
			...previous,
			bookings: previous.bookings.map((row) =>
				row.id === id
					? {
							...row,
							date: futureDate,
							start: hour,
							total: newPrice,
							note: "Jadwal diubah di pratinjau",
						}
					: row,
			),
		}));
		setPanel(undefined);
		setFeedback("Perubahan jadwal tersimpan di pratinjau.");
	}
	function cancel() {
		update((previous) => ({
			...previous,
			bookings: previous.bookings.map((row) =>
				row.id === id
					? {
							...row,
							status: "Dibatalkan",
							note: row.paid ? "Refund tertunda" : "Booking dibatalkan",
						}
					: row,
			),
		}));
		setPanel(undefined);
		setFeedback("Booking dibatalkan di pratinjau.");
	}
	return (
		<>
			<PageTitle
				title="Detail booking"
				description={booking.id}
				action={<Badge tone={toneFor(booking.status)}>{booking.status}</Badge>}
			>
				<Link
					href="/akun/booking"
					className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
				>
					<ArrowLeft size={15} aria-hidden="true" /> Booking saya
				</Link>
			</PageTitle>
			{feedback && (
				<div className="mb-4 max-w-5xl">
					<Notice tone="success">{feedback}</Notice>
				</div>
			)}
			<div className="grid max-w-5xl items-start gap-4 md:grid-cols-[minmax(0,1fr)_340px]">
				<div className="grid gap-4">
					<Surface className="overflow-hidden">
						<div className="relative h-44 bg-[#17382e] sm:h-52">
							<Image
								src={court.image}
								alt={`Lapangan ${court.type.toLowerCase()}`}
								fill
								sizes="650px"
								className="object-cover"
							/>
						</div>
						<div className="p-5">
							<SectionTitle
								title={venueName}
								description={`Kemang, Jakarta Selatan · ${booking.court}`}
							/>
							<KeyValues
								rows={[
									{ label: "Tanggal", value: dateLabel(booking.date, true) },
									{
										label: "Waktu",
										value: `${timeLabel(booking.start)}–${timeLabel(booking.start + booking.duration)} WIB`,
									},
									{ label: "Durasi", value: `${booking.duration} jam` },
									{ label: "Status", value: booking.note ?? booking.status },
								]}
							/>
							<a
								href="https://www.google.com/maps/search/?api=1&query=Kemang%2C+Jakarta+Selatan"
								target="_blank"
								rel="noreferrer"
								className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-cobalt underline underline-offset-4"
							>
								<MapPin size={16} aria-hidden="true" /> Buka peta
							</a>
						</div>
					</Surface>
					<Surface className="p-5">
						<SectionTitle
							title="Aturan dan perubahan jadwal"
							description="Pindah jadwal atau batal paling lambat 24 jam sebelum sesi."
						/>
						{current && (
							<div className="mt-4 flex flex-wrap gap-2">
								<Button
									variant="neutral"
									onClick={() => {
										setError("");
										setPanel("pindah");
									}}
								>
									Pindah jadwal
								</Button>
								<Button variant="neutral" onClick={() => setPanel("batal")}>
									Batalkan booking
								</Button>
							</div>
						)}
						<Link
							href={venueHref}
							className="mt-4 inline-block text-sm font-semibold text-cobalt underline underline-offset-4"
						>
							Informasi kontak venue
						</Link>
					</Surface>
				</div>
				<Surface className="p-5">
					<SectionTitle
						title="Pembayaran"
						action={
							<Badge tone={toneFor(paymentLabel(booking))}>
								{paymentLabel(booking)}
							</Badge>
						}
					/>
					<KeyValues
						rows={[
							{ label: "Total", value: rupiah(booking.total) },
							{ label: "Dibayar", value: rupiah(booking.paid) },
							{
								label: "Sisa",
								value: rupiah(Math.max(0, booking.total - booking.paid)),
							},
							{
								label: "Riwayat",
								value: booking.paid
									? `${rupiah(booking.paid)} diterima`
									: "Belum ada pembayaran",
							},
						]}
					/>
					<div className="mt-3 grid gap-2">
						{current && booking.paid < booking.total && (
							<ActionLink href={paymentHref(booking)}>Bayar sisa</ActionLink>
						)}
						<Button
							variant="neutral"
							onClick={() =>
								downloadText(
									`${id}.txt`,
									`Bukti pratinjau SuperPadel\n${id}\n${venueName} - ${booking.court}\n${dateLabel(booking.date)}\nDibayar ${rupiah(booking.paid)}`,
								)
							}
						>
							<Download size={16} aria-hidden="true" /> Unduh bukti
						</Button>
					</div>
				</Surface>
			</div>
			{panel === "pindah" && (
				<Dialog
					title="Pindah jadwal"
					description="Pilih waktu pengganti. Jadwal lama dilepas setelah perubahan disimpan."
					onClose={() => setPanel(undefined)}
				>
					<div className="grid gap-4">
						<Field label="Tanggal baru">
							<input
								type="date"
								className={inputClass}
								value={futureDate}
								onChange={(event) => setDate(event.target.value)}
							/>
						</Field>
						<Field label="Jam mulai">
							<select
								className={inputClass}
								value={hour}
								onChange={(event) => setHour(Number(event.target.value))}
							>
								{Array.from(
									{
										length:
											(court.type === "Indoor" ? 16 : 15) -
											booking.duration +
											1,
									},
									(_, index) => index + 7,
								).map((time) => (
									<option value={time} key={time}>
										{timeLabel(time)} WIB
									</option>
								))}
							</select>
						</Field>
						<KeyValues
							rows={[
								{ label: "Tarif baru", value: rupiah(newPrice) },
								{
									label: "Selisih tarif",
									value: rupiah(newPrice - booking.total),
								},
							]}
						/>
						{error && <Notice tone="warning">{error}</Notice>}
						<Button onClick={change}>
							<CalendarDays size={16} aria-hidden="true" /> Simpan jadwal baru
						</Button>
					</div>
				</Dialog>
			)}
			{panel === "batal" && (
				<Dialog
					title="Batalkan booking?"
					description="Slot akan dilepas dan bisa dipesan pemain lain."
					onClose={() => setPanel(undefined)}
				>
					<KeyValues
						rows={[
							{ label: "Kode booking", value: id },
							{ label: "Estimasi refund", value: rupiah(booking.paid) },
						]}
					/>
					<div className="mt-4 flex flex-wrap gap-2">
						<Button variant="danger" onClick={cancel}>
							Ya, batalkan booking
						</Button>
						<Button variant="neutral" onClick={() => setPanel(undefined)}>
							Pertahankan booking
						</Button>
					</div>
				</Dialog>
			)}
		</>
	);
}

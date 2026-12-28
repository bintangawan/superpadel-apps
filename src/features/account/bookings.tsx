"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";

import { useState } from "react";
import { dateLabel, timeLabel, toneFor } from "@/lib/display";
import { Tabs } from "@/ui/interactive";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { label } from "./detail";
export { BookingDetail } from "./detail";
import {
	ActionLink,
	Badge,
	Button,
	Empty,
	inputClass,
	Notice,
	PageTitle,
	Surface,
} from "@/ui/primitives";

export function AccountBookings() {
	const trpc = useTRPC();
	const query = useQuery({
		...trpc.booking.getMine.queryOptions(),
		refetchInterval: 30000,
		retry: false,
	});
	const [tab, setTab] = useState("Mendatang");
	const [filter, setFilter] = useState("");
	const [venue, setVenue] = useState("");
	if (query.isPending) return <Notice>Memuat booking...</Notice>;
	if (query.isError)
		return (
			<Notice tone="danger">
				Booking tidak dapat dimuat.{" "}
				<Button onClick={() => query.refetch()}>Coba lagi</Button>
			</Notice>
		);
	const list = query.data.map((b) => ({ ...b, status: label(b.status) }));
	const bookings = list.filter(
		(item) =>
			(tab === "Mendatang") ===
				["Menunggu bayar", "Terkonfirmasi"].includes(item.status) &&
			(!filter || item.status === filter) &&
			(!venue || venue === item.venue),
	);
	return (
		<>
			<PageTitle
				title="Booking saya"
				description={
					list.filter((b) => b.status === "Terkonfirmasi").length +
					" terkonfirmasi · " +
					list.filter((b) => b.status === "Menunggu bayar").length +
					" menunggu pembayaran"
				}
				action={
					<ActionLink href="/venue">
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
					{Array.from(new Set(list.map((b) => b.venue))).map((name) => (
						<option key={name}>{name}</option>
					))}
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
								<ActionLink href="/venue" variant="neutral">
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
							{booking.image && (
								<Image
									unoptimized
									fill
									src={booking.image}
									alt=""
									sizes="132px"
									className="object-cover"
								/>
							)}
						</div>
						<div className="min-w-0">
							<div className="mb-2 flex flex-wrap items-center gap-1.5">
								<Badge tone={toneFor(booking.status)}>{booking.status}</Badge>
								<Badge tone={toneFor(label(booking.payment))}>
									{label(booking.payment)}
								</Badge>
							</div>
							<h2 className="font-bold">
								{booking.venue} · {booking.court}
							</h2>
							<p className="mt-1.5 text-sm text-muted">
								{dateLabel(booking.date)} · {timeLabel(booking.start)}–
								{timeLabel(booking.start + booking.duration)} {booking.timezone}
							</p>
							<p className="mt-1 text-xs text-muted">{booking.code}</p>
						</div>
						<div className="flex flex-wrap gap-2 sm:justify-end">
							<ActionLink
								href={`/akun/booking/${booking.id}`}
								variant="neutral"
							>
								Lihat detail <ArrowRight size={15} aria-hidden="true" />
							</ActionLink>
							{booking.status === "Menunggu bayar" && (
								<ActionLink
									href={`/checkout/sewa/status?booking=${booking.id}`}
								>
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

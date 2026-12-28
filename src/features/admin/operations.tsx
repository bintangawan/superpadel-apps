"use client";

import { ArrowRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { dateAt, dateLabel, rupiah, timeLabel, toneFor } from "@/lib/display";
import { overlaps } from "@/lib/availability";
import { useOperations, useVenueDay } from "./use-operations";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { useParams } from "next/navigation";
import { BookingDetail, label } from "@/features/account/detail";
import { Dialog, Records, Tabs } from "@/ui/interactive";
import {
	ActionLink,
	Badge,
	Button,
	Empty,
	Field,
	inputClass,
	Metric,
	Notice,
	PageTitle,
	SectionTitle,
	Surface,
} from "@/ui/primitives";

export function Overview() {
	const currentDate = useVenueDay().today;
	const { state, courts, adminHref, error, pending, activePlan } =
		useOperations(currentDate, "day");
	if (pending) return <Notice>Memuat ringkasan...</Notice>;
	if (error) return <Notice>Ringkasan tidak tersedia.</Notice>;
	const today = state.bookings.filter(
		(booking) => booking.date === currentDate,
	);
	const active = today.filter(
		(booking) =>
			booking.status !== "Dibatalkan" && booking.status !== "Kedaluwarsa",
	);
	const revenue = today.reduce((sum, booking) => sum + booking.paid, 0);
	const owed = active.reduce(
		(sum, booking) =>
			sum +
			(booking.payment === "credit"
				? 0
				: Math.max(0, booking.total - booking.paid)),
		0,
	);
	return (
		<>
			<PageTitle
				title="Ringkasan venue"
				description={dateLabel(currentDate, true)}
				action={
					<>
						<ActionLink href={`${adminHref}/kalender`} variant="neutral">
							Buka kalender
						</ActionLink>
						<ActionLink href={`${adminHref}/kalender?aksi=booking`}>
							<Plus size={18} aria-hidden="true" /> Booking manual
						</ActionLink>
					</>
				}
			/>
			{!courts.length && (
				<div className="mb-4">
					<Notice>
						Tambahkan lapangan dan tarif pertama untuk membuka jadwal.{" "}
						<Link
							className="font-bold underline"
							href={`${adminHref}/lapangan`}
						>
							Siapkan lapangan
						</Link>
					</Notice>
				</div>
			)}
			{!activePlan && (
				<div className="mb-4">
					<Notice tone="warning">
						Langganan berakhir. Reservasi lama tetap dapat dikelola.{" "}
						<Link
							className="font-bold underline"
							href={`${adminHref}/langganan`}
						>
							Perpanjang langganan
						</Link>
					</Notice>
				</div>
			)}
			<div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
				<Metric
					label="Booking hari ini"
					value={active.length}
					detail="Semua sumber reservasi"
				/>
				<Metric
					label="Pemasukan diterima"
					value={rupiah(revenue)}
					detail="Termasuk DP yang tercatat"
				/>
				<Metric
					label="Sisa pelunasan"
					value={rupiah(owed)}
					detail={`${active.filter((booking) => booking.payment !== "credit" && booking.paid < booking.total).length} reservasi belum lunas`}
				/>
				<Metric
					label="Lapangan aktif"
					value={courts.length}
					detail="Dalam kalender venue"
				/>
			</div>
			<div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
				<Surface className="p-4 sm:p-6">
					<SectionTitle
						title="Jadwal hari ini"
						description="Reservasi terdekat dari semua sumber."
						action={
							<Link
								href={`${adminHref}/booking`}
								className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
							>
								Lihat semua
							</Link>
						}
					/>
					<div className="mt-4 divide-y divide-border">
						{active
							.slice()
							.sort((a, b) => a.start - b.start)
							.map((booking) => (
								<Link
									href={`${adminHref}/booking/${booking.id}`}
									key={booking.code}
									className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 rounded-md py-3.5 hover:bg-canvas sm:gap-4"
								>
									<span className="rounded-md bg-canvas px-2 py-1.5 text-xs font-bold tabular-nums sm:text-sm">
										{timeLabel(booking.start)}
									</span>
									<span className="min-w-0">
										<strong className="block truncate text-sm">
											{booking.name}
										</strong>
										<span className="text-xs text-muted">
											{booking.court} · {booking.source}
										</span>
									</span>
									<Badge tone={toneFor(booking.status)}>{booking.status}</Badge>
								</Link>
							))}
						{!active.length && <Empty title="Belum ada booking hari ini" />}
					</div>
				</Surface>
				<Surface className="p-4 sm:p-6">
					<SectionTitle
						title="Okupansi lapangan"
						description="Jam terpesan dibanding jam operasional."
					/>
					<div className="mt-6 grid gap-5">
						{courts.map((court) => {
							const reserved = active
								.filter((booking) => booking.court === court.name)
								.reduce((sum, booking) => sum + booking.duration, 0);
							const opening = court.slots.length;
							return (
								<div key={court.id}>
									<div className="mb-2 flex justify-between gap-2 text-sm">
										<strong>
											{court.name} · {court.type}
										</strong>
										<span className="text-muted">
											{opening
												? `${reserved}/${opening} jam · ${Math.round((reserved / opening) * 100)}%`
												: "Tutup"}
										</span>
									</div>
									<progress
										className="occupancy-progress h-2.5 w-full"
										hidden={!opening}
										value={reserved}
										max={opening || 1}
										aria-label={`Okupansi ${court.name}`}
									/>
								</div>
							);
						})}
					</div>
					<ActionLink
						href={`${adminHref}/laporan`}
						variant="neutral"
						className="mt-6"
					>
						Buka laporan <ArrowRight size={16} aria-hidden="true" />
					</ActionLink>
				</Surface>
			</div>
			<div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
				<Surface className="p-4 sm:p-6">
					<SectionTitle
						title="Perlu pelunasan"
						description="Reservasi yang masih punya saldo tagihan."
					/>
					<div className="mt-3 divide-y divide-border">
						{active
							.filter(
								(booking) =>
									booking.payment !== "credit" && booking.paid < booking.total,
							)
							.map((booking) => (
								<Link
									key={booking.code}
									href={`${adminHref}/booking/${booking.id}`}
									className="flex items-center justify-between gap-2 rounded-md py-3 text-sm hover:bg-canvas"
								>
									<span className="min-w-0">
										<strong className="block truncate">{booking.name}</strong>
										<span className="text-xs text-muted">
											{booking.code} · {booking.court}
										</span>
									</span>
									<strong className="shrink-0 tabular-nums">
										{rupiah(booking.total - booking.paid)}
									</strong>
								</Link>
							))}
						{owed === 0 && (
							<p className="py-3 text-sm text-muted">
								Semua reservasi aktif sudah lunas.
							</p>
						)}
					</div>
				</Surface>
			</div>
		</>
	);
}

export function CalendarPage({ action }: { action?: string }) {
	const trpc = useTRPC(),
		cache = useQueryClient();
	const create = useMutation(
			trpc.venueCalendar.createManualBooking.mutationOptions(),
		),
		blockSlot = useMutation(trpc.venueCalendar.block.mutationOptions()),
		release = useMutation(trpc.venueCalendar.unblock.mutationOptions());
	const { today, timeZone } = useVenueDay();
	const [date, setDate] = useState(today);
	const [tab, setTab] = useState("Hari");
	const [courtFilter, setCourtFilter] = useState("");
	const [timeFilter, setTimeFilter] = useState("Sore & malam");
	const [modal, setModal] = useState<"booking" | "blokir" | undefined>(
		action === "booking" ? "booking" : undefined,
	);
	const [choice, setChoice] = useState<{ court?: string; hour?: number }>({});
	const [notice, setNotice] = useState("");
	const [error, setError] = useState("");
	const {
		state,
		courts,
		adminHref,
		slug,
		pending,
		error: failed,
	} = useOperations(date, tab === "Hari" ? "day" : "week");
	if (pending) return <Notice>Memuat kalender...</Notice>;
	if (failed) return <Notice tone="danger">Kalender tidak tersedia.</Notice>;
	const visibleCourts = courts.filter(
		(court) => !courtFilter || court.name === courtFilter,
	);
	const hours = Array.from(
		new Set(courts.flatMap((c) => c.slots.map((s) => s.start))),
	).sort((a, b) => a - b);
	const visibleHours = hours.filter(
		(hour) =>
			timeFilter === "Semua jam" ||
			(timeFilter === "Pagi & siang" ? hour < 15 : hour >= 15),
	);
	const entries = state.bookings.filter(
		(booking) =>
			booking.date === date &&
			["Terkonfirmasi", "Menunggu bayar", "Selesai"].includes(booking.status),
	);
	function open(kind: "booking" | "blokir", court?: string, hour?: number) {
		setChoice({ court, hour });
		setError("");
		setModal(kind);
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const values = new FormData(event.currentTarget);
		const start = Number(values.get("start")),
			duration = Number(values.get("duration"));
		const court = courts.find((c) => c.name === values.get("court"));
		const selected = court?.slots.filter(
			(s) => s.start >= start && s.start < start + duration,
		);
		if (
			!court ||
			selected?.length !== duration ||
			selected.some((s) => s.status !== "Tersedia")
		) {
			setError("Slot tidak tersedia. Pilih jadwal lain.");
			return;
		}
		const choice = { slug, date, courtId: court.id, start, duration };
		try {
			if (modal === "blokir")
				await blockSlot.mutateAsync({
					...choice,
					reason: String(values.get("reason")),
				});
			else {
				const channel = values.get("source");
				await create.mutateAsync({
					...choice,
					method: "venue",
					key: crypto.randomUUID(),
					expectedAmount: selected.reduce((a, s) => a + s.total, 0),
					paid: Number(values.get("paid")),
					customer: String(values.get("name")),
					contact: String(values.get("contact")),
					source:
						channel === "WhatsApp"
							? "whatsapp"
							: channel === "Telepon"
								? "phone"
								: "walk-in",
				});
			}
			await cache.invalidateQueries();
		} catch (e) {
			setError(e instanceof Error ? e.message : "Penyimpanan gagal.");
			return;
		}
		setNotice(
			modal === "blokir"
				? "Slot diblokir."
				: "Booking manual tercatat di kalender.",
		);
		setModal(undefined);
	}
	return (
		<>
			<PageTitle
				title="Kalender lapangan"
				description="Satu jadwal untuk reservasi web, WhatsApp, telepon, dan walk-in."
				action={
					<>
						<Button variant="neutral" onClick={() => open("blokir")}>
							Blokir slot
						</Button>
						<Button onClick={() => open("booking")}>
							<Plus size={17} aria-hidden="true" /> Booking manual
						</Button>
					</>
				}
			/>
			{notice && (
				<div className="mb-4">
					<Notice tone="success">{notice}</Notice>
				</div>
			)}
			<Surface className="overflow-hidden">
				<div className="flex flex-wrap items-center gap-2 border-b border-border p-3 sm:p-4">
					<Tabs options={["Hari", "Minggu"]} value={tab} onChange={setTab} />
					<Button
						variant="neutral"
						className="!px-2.5"
						aria-label="Tanggal sebelumnya"
						onClick={() => setDate(dateAt(tab === "Hari" ? -1 : -7, date))}
					>
						<ChevronLeft size={17} />
					</Button>
					<input
						type="date"
						aria-label="Tanggal kalender"
						className={`${inputClass} !w-auto max-w-full`}
						value={date}
						onChange={(event) => {
							if (event.target.value) setDate(event.target.value);
						}}
					/>
					<Button
						variant="neutral"
						className="!px-2.5"
						aria-label="Tanggal berikutnya"
						onClick={() => setDate(dateAt(tab === "Hari" ? 1 : 7, date))}
					>
						<ChevronRight size={17} />
					</Button>
					<select
						aria-label="Filter lapangan"
						className={`${inputClass} max-w-40`}
						value={courtFilter}
						onChange={(event) => setCourtFilter(event.target.value)}
					>
						<option value="">Semua lapangan</option>
						{courts.map((court) => (
							<option key={court.id}>{court.name}</option>
						))}
					</select>
					{tab === "Hari" && (
						<select
							aria-label="Filter jam"
							className={`${inputClass} max-w-40`}
							value={timeFilter}
							onChange={(event) => setTimeFilter(event.target.value)}
						>
							<option>Semua jam</option>
							<option>Pagi & siang</option>
							<option>Sore & malam</option>
						</select>
					)}
				</div>
				<div className="flex flex-wrap gap-2 border-b border-border px-4 py-3">
					<Badge tone="success">Terkonfirmasi</Badge>
					<Badge tone="warning">Ditahan</Badge>
					<Badge>Diblokir</Badge>
				</div>
				{tab === "Minggu" ? (
					<div className="grid gap-2 p-3 sm:grid-cols-4 xl:grid-cols-7">
						{Array.from({ length: 7 }, (_, index) => dateAt(index, date)).map(
							(day) => {
								const bookings = state.bookings.filter(
									(booking) =>
										booking.date === day &&
										!["Dibatalkan", "Kedaluwarsa"].includes(booking.status) &&
										(!courtFilter || booking.court === courtFilter),
								);
								return (
									<div
										key={day}
										className="min-w-0 rounded-lg border border-border p-3"
									>
										<button
											type="button"
											className="text-left text-sm font-bold text-primary underline-offset-4 hover:underline"
											onClick={() => {
												setDate(day);
												setTab("Hari");
											}}
										>
											{dateLabel(day)}
										</button>
										<p className="mb-2 mt-1 text-xs text-muted">
											{bookings.length} reservasi
										</p>
										{bookings.map((booking) => (
											<Link
												key={booking.code}
												href={`${adminHref}/booking/${booking.id}`}
												className="mb-1 block rounded bg-canvas p-1.5 text-xs"
											>
												{timeLabel(booking.start)} · {booking.name}
											</Link>
										))}
									</div>
								);
							},
						)}
					</div>
				) : (
					<div
						className="grid divide-y divide-border sm:divide-x sm:divide-y-0"
						style={
							{ "--court-columns": visibleCourts.length } as React.CSSProperties
						}
					>
						<div className="grid grid-cols-1 divide-x-0 divide-y divide-border sm:grid-cols-[repeat(var(--court-columns),minmax(0,1fr))] sm:divide-x sm:divide-y-0">
							{visibleCourts.map((court) => (
								<section key={court.id}>
									<h2 className="flex items-center gap-2 border-b border-border bg-canvas px-4 py-3 text-sm font-bold">
										{court.name}{" "}
										<span className="font-normal text-muted">{court.type}</span>
									</h2>
									{visibleHours.map((hour) => {
										const booking = entries.find(
											(item) =>
												item.court === court.name && overlaps(hour, 1, item),
										);
										const block = state.blocks.find(
											(item) =>
												item.court === court.name &&
												item.date === date &&
												overlaps(hour, 1, item),
										);
										return (
											<div
												key={hour}
												className="grid min-h-14 grid-cols-[48px_minmax(0,1fr)] items-center gap-2 border-b border-border/75 px-3 py-1.5 last:border-b-0 sm:px-4"
											>
												<span className="text-xs font-semibold text-muted tabular-nums">
													{timeLabel(hour)}
												</span>
												{booking ? (
													<Link
														href={`${adminHref}/booking/${booking.id}`}
														className={`flex min-h-10 flex-wrap items-center justify-between gap-1 rounded-md px-2.5 text-xs font-semibold ${booking.status === "Menunggu bayar" ? "bg-warning-surface text-warning" : "bg-success-surface text-success"}`}
													>
														<span>{booking.name}</span>
														<span className="font-normal">
															{booking.status === "Menunggu bayar"
																? "Ditahan"
																: booking.source}
														</span>
													</Link>
												) : block ? (
													<div className="flex min-h-10 items-center justify-between gap-2 rounded bg-neutral-surface px-2 text-xs">
														<span>{block.reason}</span>
														<Button
															variant="ghost"
															className="!min-h-9 !px-1.5 !text-xs"
															disabled={release.isPending}
															onClick={() =>
																release.mutate(
																	{ slug, id: block.id },
																	{
																		onSuccess: () => cache.invalidateQueries(),
																		onError: (e) => setNotice(e.message),
																	},
																)
															}
														>
															Lepas blokir
														</Button>
													</div>
												) : !court.slots.some(
														(s) => s.start === hour && s.status === "Tersedia",
													) ? (
													<span className="text-xs text-muted">Tutup</span>
												) : (
													<button
														type="button"
														className="flex min-h-10 items-center gap-1.5 rounded border border-dashed border-border px-2 text-left text-xs font-medium text-muted hover:border-primary hover:text-primary"
														onClick={() => open("booking", court.name, hour)}
													>
														<Plus size={14} aria-hidden="true" /> Tambah booking
													</button>
												)}
											</div>
										);
									})}
								</section>
							))}
						</div>
					</div>
				)}
			</Surface>
			{modal && (
				<Dialog
					title={modal === "blokir" ? "Blokir slot" : "Booking manual"}
					description={dateLabel(date, true)}
					onClose={() => setModal(undefined)}
				>
					<form className="grid gap-3" onSubmit={submit}>
						{modal === "booking" && (
							<div className="grid gap-3 sm:grid-cols-2">
								<Field label="Nama pelanggan">
									<input className={inputClass} name="name" required />
								</Field>
								<Field label="Kontak">
									<input className={inputClass} name="contact" required />
								</Field>
							</div>
						)}
						<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
							<Field label="Lapangan">
								<select
									className={inputClass}
									name="court"
									defaultValue={choice.court}
								>
									{courts.map((court) => (
										<option key={court.id}>{court.name}</option>
									))}
								</select>
							</Field>
							<Field label="Jam mulai">
								<select
									className={inputClass}
									name="start"
									defaultValue={choice.hour}
								>
									{hours.map((hour) => (
										<option key={hour} value={hour}>
											{timeLabel(hour)} {timeZone}
										</option>
									))}
								</select>
							</Field>
							<Field label="Durasi">
								<select className={inputClass} name="duration">
									<option value="1">1 jam</option>
									<option value="2">2 jam</option>
									<option value="3">3 jam</option>
								</select>
							</Field>
						</div>
						{modal === "booking" ? (
							<div className="grid gap-3 sm:grid-cols-2">
								<Field label="Sumber">
									<select className={inputClass} name="source">
										<option>WhatsApp</option>
										<option>Telepon</option>
										<option>Walk-in</option>
									</select>
								</Field>
								<Field label="DP / pembayaran (Rp)">
									<input
										className={inputClass}
										name="paid"
										type="number"
										min={0}
										step={1000}
										defaultValue={0}
										required
									/>
								</Field>
							</div>
						) : (
							<Field label="Alasan blokir">
								<input
									className={inputClass}
									name="reason"
									placeholder="Contoh: perawatan"
									required
								/>
							</Field>
						)}
						{error && <Notice tone="danger">{error}</Notice>}
						<Button
							disabled={create.isPending || blockSlot.isPending}
							type="submit"
						>
							{modal === "booking" ? "Simpan booking" : "Simpan blokir"}
						</Button>
					</form>
				</Dialog>
			)}
		</>
	);
}

export function Reservations() {
	const { state, courts, adminHref, error, pending } = useOperations(
		useVenueDay().today,
		"list",
	);
	if (pending) return <Notice>Memuat reservasi...</Notice>;
	if (error) return <Notice>Reservasi tidak tersedia.</Notice>;
	return (
		<>
			<PageTitle
				title="Reservasi"
				description="Cari booking, cek jadwal, dan lihat status pembayaran."
				action={
					<ActionLink href={`${adminHref}/kalender?aksi=booking`}>
						<Plus size={17} aria-hidden="true" /> Booking manual
					</ActionLink>
				}
			/>
			<Records
				columns={[
					"Kode",
					"Pelanggan",
					"Jadwal",
					"Lapangan",
					"Total",
					"Status booking",
					"Pembayaran",
				]}
				search="Cari kode, nama, atau kontak"
				filters={[
					{
						key: "date",
						label: "Semua tanggal",
						values: [
							...new Set(state.bookings.map((item) => dateLabel(item.date))),
						],
					},
					{
						key: "court",
						label: "Semua lapangan",
						values: courts.map((court) => court.name),
					},
					{
						key: "source",
						label: "Semua sumber",
						values: ["Web", "WhatsApp", "Telepon", "Walk-in"],
					},
					{
						key: "status",
						label: "Status booking",
						values: [
							"Terkonfirmasi",
							"Menunggu bayar",
							"Selesai",
							"Dibatalkan",
							"No-show",
							"Kedaluwarsa",
						],
					},
					{
						key: "pay",
						label: "Status pembayaran",
						values: ["Lunas", "DP diterima", "Belum lunas"],
					},
				]}
				rows={state.bookings.map((booking) => ({
					id: booking.id,
					search: `${booking.code} ${booking.name} ${booking.contact}`,
					filters: {
						date: dateLabel(booking.date),
						court: booking.court,
						source: booking.source,
						status: booking.status,
						pay: label(booking.payment),
					},
					cells: [
						<Link
							key="code"
							href={`${adminHref}/booking/${booking.id}`}
							className="font-bold text-primary underline-offset-4 hover:underline"
						>
							{booking.code}
						</Link>,
						<span key="name">
							{booking.name}
							<small className="mt-0.5 block text-muted">
								{booking.source}
							</small>
						</span>,
						`${dateLabel(booking.date)} · ${timeLabel(booking.start)}`,
						booking.court,
						rupiah(booking.total),
						<Badge key="status" tone={toneFor(booking.status)}>
							{booking.status}
						</Badge>,
						<Badge key="pay" tone={toneFor(label(booking.payment))}>
							{label(booking.payment)}
						</Badge>,
					],
				}))}
			/>
		</>
	);
}

export function ReservationDetail({ id }: { id: string }) {
	const { venueSlug } = useParams<{ venueSlug: string }>();
	return <BookingDetail id={id} slug={venueSlug} />;
}

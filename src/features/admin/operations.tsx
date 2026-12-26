"use client";

import { ArrowRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import {
	type Booking,
	courts,
	dateAt,
	dateLabel,
	demoDate,
	members,
	paymentLabel,
	rupiah,
	slotPrice,
	timeLabel,
	toneFor,
} from "@/features/demo/data";
import {
	isHoldExpired,
	overlaps,
	slotStatus,
	useDemo,
} from "@/features/demo/store";
import { Dialog, Records, Tabs } from "@/ui/interactive";
import {
	ActionLink,
	Badge,
	Button,
	Empty,
	Field,
	inputClass,
	KeyValues,
	Metric,
	Notice,
	PageTitle,
	SectionTitle,
	Surface,
} from "@/ui/primitives";
import { adminHref } from "./shell";

export function Overview({ view }: { view?: string }) {
	const { state } = useDemo();
	const today = state.bookings.filter((booking) => booking.date === demoDate);
	const active = today.filter(
		(booking) =>
			booking.status !== "Dibatalkan" && booking.status !== "Kedaluwarsa",
	);
	const revenue = today.reduce((sum, booking) => sum + booking.paid, 0);
	const owed = active.reduce(
		(sum, booking) => sum + Math.max(0, booking.total - booking.paid),
		0,
	);
	return (
		<>
			<PageTitle
				title="Ringkasan venue"
				description={dateLabel(demoDate, true)}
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
			{view === "baru" && (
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
			{view === "kedaluwarsa" && (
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
					detail={`${active.filter((booking) => booking.paid < booking.total).length} reservasi belum lunas`}
				/>
				<Metric
					label="Member perlu diingatkan"
					value={
						members.filter((member) => member.expiry <= "2027-01-25").length
					}
					detail="Berakhir dalam 7 hari"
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
									key={booking.id}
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
							const opening = court.type === "Indoor" ? 16 : 15;
							return (
								<div key={court.id}>
									<div className="mb-2 flex justify-between gap-2 text-sm">
										<strong>
											{court.name} · {court.type}
										</strong>
										<span className="text-muted">
											{reserved}/{opening} jam
										</span>
									</div>
									<progress
										className="occupancy-progress h-2.5 w-full"
										value={reserved}
										max={opening}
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
							.filter((booking) => booking.paid < booking.total)
							.map((booking) => (
								<Link
									key={booking.id}
									href={`${adminHref}/booking/${booking.id}`}
									className="flex items-center justify-between gap-2 rounded-md py-3 text-sm hover:bg-canvas"
								>
									<span className="min-w-0">
										<strong className="block truncate">{booking.name}</strong>
										<span className="text-xs text-muted">
											{booking.id} · {booking.court}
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
				<Surface className="p-4 sm:p-6">
					<SectionTitle
						title="Paket segera berakhir"
						description="Member yang perlu ditindaklanjuti minggu ini."
					/>
					<div className="mt-3 divide-y divide-border">
						{members
							.filter((member) => member.expiry <= "2027-01-25")
							.map((member) => (
								<Link
									key={member.id}
									href={`${adminHref}/member/${member.id}`}
									className="flex items-center justify-between gap-2 rounded-md py-3 text-sm hover:bg-canvas"
								>
									<span>
										<strong className="block">{member.name}</strong>
										<span className="text-xs text-muted">
											{member.product} · sisa {member.remaining} jam
										</span>
									</span>
									<Badge tone="warning">{dateLabel(member.expiry)}</Badge>
								</Link>
							))}
					</div>
				</Surface>
			</div>
		</>
	);
}

const hours = Array.from({ length: 16 }, (_, i) => i + 7);

export function CalendarPage({ action }: { action?: string }) {
	const { state, update } = useDemo();
	const [date, setDate] = useState(demoDate);
	const [tab, setTab] = useState("Hari");
	const [courtFilter, setCourtFilter] = useState("");
	const [timeFilter, setTimeFilter] = useState("Sore & malam");
	const [modal, setModal] = useState<"booking" | "blokir" | undefined>(
		action === "booking" ? "booking" : undefined,
	);
	const [choice, setChoice] = useState({ court: "Court 1", hour: 17 });
	const [notice, setNotice] = useState("");
	const [error, setError] = useState("");
	const visibleCourts = courts.filter(
		(court) => !courtFilter || court.name === courtFilter,
	);
	const visibleHours = hours.filter(
		(hour) =>
			timeFilter === "Semua jam" ||
			(timeFilter === "Pagi & siang" ? hour < 15 : hour >= 15),
	);
	const entries = state.bookings.filter(
		(booking) =>
			booking.date === date &&
			!isHoldExpired(booking) &&
			["Terkonfirmasi", "Menunggu bayar", "Selesai"].includes(booking.status),
	);
	function open(kind: "booking" | "blokir", court = "Court 1", hour = 17) {
		setChoice({ court, hour });
		setError("");
		setModal(kind);
	}

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const values = new FormData(event.currentTarget);
		const start = Number(values.get("start"));
		const duration = Number(values.get("duration"));
		const court =
			courts.find((item) => item.name === values.get("court")) ?? courts[0];
		if (start + duration > (court.type === "Indoor" ? 23 : 22)) {
			setError("Durasi melewati jam operasional lapangan.");
			return;
		}
		if (slotStatus(state, date, court.name, start, duration) !== "Tersedia") {
			setError("Jadwal bertabrakan dengan booking atau blokir yang sudah ada.");
			return;
		}
		const id = `SP-${Date.now().toString().slice(-7)}`;
		if (modal === "blokir") {
			update((previous) => ({
				...previous,
				blocks: [
					...previous.blocks,
					{
						id,
						date,
						court: court.name,
						start,
						duration,
						reason: String(values.get("reason")),
					},
				],
			}));
		} else {
			const total = slotPrice(court, start, duration);
			const paid = Number(values.get("paid"));
			if (paid > total) {
				setError("Nominal dibayar melebihi harga sewa.");
				return;
			}
			const booking: Booking = {
				id,
				name: String(values.get("name")).trim(),
				contact: String(values.get("contact")).trim(),
				court: court.name,
				date,
				start,
				duration,
				total,
				paid,
				status: "Terkonfirmasi",
				source: String(values.get("source")),
			};
			update((previous) => ({
				...previous,
				bookings: [booking, ...previous.bookings],
			}));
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
												key={booking.id}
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
															onClick={() =>
																update((previous) => ({
																	...previous,
																	blocks: previous.blocks.filter(
																		(item) => item.id !== block.id,
																	),
																}))
															}
														>
															Lepas blokir
														</Button>
													</div>
												) : hour >= (court.type === "Indoor" ? 23 : 22) ? (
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
											{timeLabel(hour)} WIB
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
						<Button type="submit">
							{modal === "booking" ? "Simpan booking" : "Simpan blokir"}
						</Button>
					</form>
				</Dialog>
			)}
		</>
	);
}

export function Reservations() {
	const { state } = useDemo();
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
					search: `${booking.id} ${booking.name} ${booking.contact}`,
					filters: {
						date: dateLabel(booking.date),
						court: booking.court,
						source: booking.source,
						status: booking.status,
						pay: paymentLabel(booking),
					},
					cells: [
						<Link
							key="code"
							href={`${adminHref}/booking/${booking.id}`}
							className="font-bold text-primary underline-offset-4 hover:underline"
						>
							{booking.id}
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
						<Badge key="pay" tone={toneFor(paymentLabel(booking))}>
							{paymentLabel(booking)}
						</Badge>,
					],
				}))}
			/>
		</>
	);
}

type BookingAction =
	"Pembayaran" | "Pindah jadwal" | "Batalkan" | "No-show" | "Refund";

export function ReservationDetail({ id, view }: { id: string; view?: string }) {
	const { state, update } = useDemo();
	const [action, setAction] = useState<BookingAction>();
	const [notice, setNotice] = useState("");
	const [error, setError] = useState("");
	const booking = state.bookings.find((item) => item.id === id);
	if (!booking)
		return (
			<Surface>
				<Empty
					title="Reservasi tidak ditemukan"
					action={
						<ActionLink href={`${adminHref}/booking`}>
							Daftar reservasi
						</ActionLink>
					}
				/>
			</Surface>
		);
	const editable =
		view !== "akses" &&
		["Menunggu bayar", "Terkonfirmasi"].includes(booking.status);
	const current = booking;
	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		let changes: Partial<Booking> = {
			note: String(data.get("reason") || action),
		};
		if (action === "Pembayaran") {
			const paid = Number(data.get("amount"));
			if (paid <= 0 || paid + current.paid > current.total) {
				setError("Nominal melebihi sisa tagihan atau sudah tercatat.");
				return;
			}
			changes = {
				...changes,
				paid: current.paid + paid,
				status: "Terkonfirmasi",
			};
		}
		if (action === "Refund") {
			const amount = Number(data.get("amount"));
			if (amount <= 0 || amount > current.paid) {
				setError("Nominal refund melebihi pembayaran yang diterima.");
				return;
			}
			changes = {
				...changes,
				paid: current.paid - amount,
				note: `Refund ${rupiah(amount)} · ${changes.note}`,
			};
		}
		if (action === "Pindah jadwal") {
			const date = String(data.get("date"));
			const start = Number(data.get("start"));
			const court =
				courts.find((item) => item.name === current.court) ?? courts[0];
			if (
				start + current.duration > (court.type === "Indoor" ? 23 : 22) ||
				slotStatus(state, date, current.court, start, current.duration, id) !==
					"Tersedia"
			) {
				setError("Slot pengganti tidak tersedia.");
				return;
			}
			changes = {
				...changes,
				date,
				start,
				total: slotPrice(court, start, current.duration),
			};
		}
		if (action === "Batalkan") changes.status = "Dibatalkan";
		if (action === "No-show") changes.status = "No-show";
		update((previous) => ({
			...previous,
			bookings: previous.bookings.map((item) =>
				item.id === id ? { ...item, ...changes } : item,
			),
		}));
		setNotice(`${action} dicatat di pratinjau.`);
		setAction(undefined);
	}
	function open(value: BookingAction) {
		setError("");
		setAction(value);
	}
	return (
		<>
			<PageTitle
				title={booking.id}
				description={`${booking.name} · ${booking.court}`}
				action={
					<>
						<Badge tone={toneFor(booking.status)}>{booking.status}</Badge>
						{editable && (
							<Button onClick={() => open("Pembayaran")}>
								Catat pembayaran
							</Button>
						)}
					</>
				}
			>
				<Link
					href={`${adminHref}/booking`}
					className="mb-2 inline-flex items-center gap-1 text-sm font-semibold text-primary"
				>
					<ChevronLeft size={15} aria-hidden="true" /> Reservasi
				</Link>
			</PageTitle>
			{notice && (
				<div className="mb-4">
					<Notice tone="success">{notice}</Notice>
				</div>
			)}
			{(view === "akses" || view === "rekonsiliasi") && (
				<div className="mb-4">
					<Notice tone="warning">
						{view === "akses"
							? "Peran ini tidak dapat mengubah reservasi."
							: "Pembayaran butuh rekonsiliasi. Cocokkan referensi di halaman pembayaran."}
					</Notice>
				</div>
			)}
			<div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.7fr)]">
				<div className="grid gap-4">
					<Surface className="p-5">
						<SectionTitle title="Jadwal dan pelanggan" />
						<KeyValues
							rows={[
								{ label: "Pelanggan", value: booking.name },
								{ label: "Kontak", value: booking.contact },
								{ label: "Sumber", value: booking.source },
								{ label: "Tanggal", value: dateLabel(booking.date) },
								{
									label: "Waktu",
									value: `${timeLabel(booking.start)}–${timeLabel(booking.start + booking.duration)} WIB`,
								},
								{ label: "Lapangan", value: booking.court },
							]}
						/>
						{editable && (
							<div className="mt-3 flex flex-wrap gap-2">
								<Button variant="neutral" onClick={() => open("Pindah jadwal")}>
									Pindah jadwal
								</Button>
								<Button variant="neutral" onClick={() => open("No-show")}>
									Tandai no-show
								</Button>
								<Button variant="neutral" onClick={() => open("Batalkan")}>
									Batalkan
								</Button>
							</div>
						)}
					</Surface>
					<Surface className="p-5">
						<SectionTitle
							title="Lini masa"
							description="Catatan reservasi dan perubahan terakhir."
						/>
						<KeyValues
							rows={[
								{ label: "Booking dibuat", value: booking.source },
								{ label: "Status saat ini", value: booking.status },
								{
									label: "Catatan",
									value: booking.note || "Belum ada penyesuaian",
								},
							]}
						/>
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
							{ label: "Total sewa", value: rupiah(booking.total) },
							{ label: "Diterima", value: rupiah(booking.paid) },
							{
								label: "Sisa pelunasan",
								value: rupiah(Math.max(0, booking.total - booking.paid)),
							},
						]}
					/>
					{view !== "akses" && booking.paid > 0 && (
						<Button variant="neutral" onClick={() => open("Refund")}>
							Catat refund
						</Button>
					)}
				</Surface>
			</div>
			{action && (
				<Dialog
					title={action}
					description={`${booking.id} · ${booking.name}`}
					onClose={() => setAction(undefined)}
				>
					<form onSubmit={submit} className="grid gap-4">
						{(action === "Pembayaran" || action === "Refund") && (
							<Field label="Nominal (Rp)">
								<input
									type="number"
									min={1}
									className={inputClass}
									name="amount"
									defaultValue={
										action === "Refund"
											? booking.paid
											: Math.max(0, booking.total - booking.paid)
									}
									required
								/>
							</Field>
						)}
						{action === "Pindah jadwal" && (
							<>
								<Field label="Tanggal pengganti">
									<input
										type="date"
										className={inputClass}
										name="date"
										defaultValue={dateAt(1, booking.date)}
										required
									/>
								</Field>
								<Field label="Jam mulai">
									<select
										className={inputClass}
										name="start"
										defaultValue={booking.start}
									>
										{hours.map((hour) => (
											<option key={hour} value={hour}>
												{timeLabel(hour)} WIB
											</option>
										))}
									</select>
								</Field>
							</>
						)}
						<Field
							label={
								action === "Pembayaran" ? "Referensi atau catatan" : "Alasan"
							}
						>
							<textarea
								className={inputClass}
								name="reason"
								required={action !== "Pembayaran"}
							/>
						</Field>
						{error && <Notice tone="danger">{error}</Notice>}
						<Button
							type="submit"
							variant={action === "Batalkan" ? "danger" : "primary"}
						>
							{action === "Batalkan" ? "Konfirmasi pembatalan" : "Simpan"}
						</Button>
					</form>
				</Dialog>
			)}
		</>
	);
}

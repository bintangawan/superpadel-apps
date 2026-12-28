"use client";

import {
	ArrowLeft,
	ArrowRight,
	CalendarDays,
	Check,
	ChevronLeft,
	ChevronRight,
	Clock3,
	Ticket,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
	dateAt,
	dateLabel,
	products,
	rupiah,
	timeLabel,
	venueHref,
	venueName,
} from "@/features/demo/data";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import {
	ActionLink,
	Badge,
	Button,
	Empty,
	Field,
	inputClass,
	Notice,
	PageTitle,
	Surface,
} from "@/ui/primitives";

export function Catalog({
	slug,
	today,
	initialType,
	view,
}: {
	slug: string;
	today: string;
	initialType?: string;
	view?: string;
}) {
	const trpc = useTRPC();
	const venueHref = `/venue/${slug}`;
	const [date, setDate] = useState(today);
	const [type, setType] = useState(initialType ?? "Semua");
	const [period, setPeriod] = useState("Semua jam");
	const [duration, setDuration] = useState(1);
	const [selected, setSelected] = useState<{ court: string; start: number }>();
	const [dateStart, setDateStart] = useState(today);
	const query = useQuery({
		...trpc.publicVenue.availability.queryOptions({ slug, date, duration }),
		refetchInterval: 30000,
		retry: 1,
	});
	const venue = query.data;
	const courts = venue?.courts ?? [];
	const closed = !venue?.active;
	const venueName = venue?.name ?? "Jadwal venue";
	const wraps = courts.filter(
		(court) => type === "Semua" || court.type === type,
	);
	const chosen = courts.find((court) => court.id === selected?.court);
	const chosenSlot = chosen?.slots.find(
		(s) => s.start === selected?.start && s.status === "Tersedia",
	);
	const total = chosenSlot?.total ?? 0;
	const days = Array.from({ length: 7 }, (_, index) =>
		dateAt(index, dateStart),
	);
	const continueTo =
		selected && chosen
			? `/checkout/sewa?${new URLSearchParams({ venue: slug, lapangan: chosen.id, tanggal: date, jam: String(selected.start), durasi: String(duration) })}`
			: "";
	function pickDate(value: string) {
		if (value) {
			setDate(value);
			setSelected(undefined);
		}
	}
	return (
		<main className="site-width py-6 sm:py-9">
			<PageTitle
				title="Pilih jadwal main"
				description={`${venueName} · ${venue?.timezone ?? ""}`}
				action={
					<ActionLink href={`${venueHref}/paket`} variant="neutral">
						<Ticket size={16} aria-hidden="true" /> Paket member
					</ActionLink>
				}
			>
				<Link
					href={venueHref}
					className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
				>
					<ArrowLeft size={15} aria-hidden="true" /> Lihat venue
				</Link>
			</PageTitle>
			<div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_310px]">
				<div className="min-w-0">
					<Surface className="p-4 sm:p-5">
						<div className="mb-3 flex flex-wrap items-center justify-between gap-2">
							<label className="flex items-center gap-2 text-sm font-semibold">
								<CalendarDays
									size={16}
									className="text-primary"
									aria-hidden="true"
								/>
								<span className="sr-only">Pilih tanggal</span>
								<input
									type="date"
									className="min-h-10 min-w-0 rounded-md border border-border px-2"
									value={date}
									min={today}
									onChange={(event) => {
										pickDate(event.target.value);
										if (event.target.value) setDateStart(event.target.value);
									}}
								/>
							</label>
							<div className="flex gap-1">
								<Button
									variant="neutral"
									aria-label="Minggu sebelumnya"
									className="!px-2.5"
									onClick={() => setDateStart(dateAt(-7, dateStart))}
								>
									<ChevronLeft size={17} />
								</Button>
								<Button
									variant="neutral"
									aria-label="Minggu berikutnya"
									className="!px-2.5"
									onClick={() => setDateStart(dateAt(7, dateStart))}
								>
									<ChevronRight size={17} />
								</Button>
							</div>
						</div>
						<div className="grid grid-cols-7 gap-1 sm:gap-2">
							{days.map((day) => (
								<button
									key={day}
									type="button"
									aria-pressed={date === day}
									aria-label={dateLabel(day, true)}
									onClick={() => pickDate(day)}
									className={`grid min-h-12 min-w-0 place-content-center rounded-lg border text-xs font-semibold sm:min-h-16 sm:text-sm ${date === day ? "border-primary bg-primary text-white" : "border-border bg-canvas text-ink hover:border-primary"}`}
								>
									<span className="text-[10px] sm:text-xs">
										{dateLabel(day, true).split(",")[0]?.slice(0, 3)}
									</span>
									<span className="tabular-nums">{day.slice(8)}</span>
								</button>
							))}
						</div>
						<div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
							<Field label="Lapangan">
								<select
									className={inputClass}
									value={type}
									onChange={(event) => {
										setType(event.target.value);
										setSelected(undefined);
									}}
								>
									<option value="Semua">Semua tipe</option>
									<option>Indoor</option>
									<option>Outdoor</option>
								</select>
							</Field>
							<Field label="Waktu">
								<select
									className={inputClass}
									value={period}
									onChange={(event) => {
										setPeriod(event.target.value);
										setSelected(undefined);
									}}
								>
									<option>Semua jam</option>
									<option>Pagi</option>
									<option>Siang</option>
									<option>Sore & malam</option>
								</select>
							</Field>
							<Field label="Durasi">
								<select
									className={inputClass}
									value={duration}
									onChange={(event) => {
										setDuration(Number(event.target.value));
										setSelected(undefined);
									}}
								>
									<option value="1">1 jam</option>
									<option value="2">2 jam</option>
									<option value="3">3 jam</option>
								</select>
							</Field>
						</div>
					</Surface>
					{view === "berubah" && (
						<div className="mt-4">
							<Notice tone="warning">
								Slot yang sebelumnya dipilih sudah berubah. Silakan pilih waktu
								lain.
							</Notice>
						</div>
					)}
					<div className="mt-4 grid gap-3">
						{query.isPending ? (
							<Notice>Memuat jadwal...</Notice>
						) : query.isError ? (
							<Notice tone="danger">
								Jadwal tidak tersedia.{" "}
								<Button variant="neutral" onClick={() => query.refetch()}>
									Coba lagi
								</Button>
							</Notice>
						) : closed ? (
							<Surface>
								<Empty
									title="Venue belum menerima booking"
									description="Coba tanggal lain atau cek informasi venue."
									action={
										<ActionLink href={venueHref} variant="neutral">
											Informasi venue
										</ActionLink>
									}
								/>
							</Surface>
						) : wraps.length === 0 ? (
							<Notice>Tidak ada lapangan untuk pilihan ini.</Notice>
						) : (
							wraps.map((court) => {
								const slots = court.slots.filter(({ start }) =>
									period === "Pagi"
										? start < 12
										: period === "Siang"
											? start >= 12 && start < 17
											: period === "Sore & malam"
												? start >= 17
												: true,
								);
								return (
									<Surface key={court.id} className="p-4 sm:p-5">
										<div className="mb-4 flex items-center gap-2.5">
											<h2 className="text-lg font-bold">{court.name}</h2>
											<Badge>{court.type}</Badge>
										</div>
										<div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
											{slots.map(({ start, status, total }) => {
												const active =
													selected?.court === court.id &&
													selected.start === start;
												return (
													<button
														key={start}
														type="button"
														aria-pressed={active}
														disabled={status !== "Tersedia"}
														onClick={() =>
															setSelected({ court: court.id, start })
														}
														className={`min-h-[64px] min-w-0 rounded-lg border p-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:border-border disabled:bg-neutral-surface disabled:text-muted ${active ? "border-primary bg-success-surface ring-1 ring-primary" : "border-border bg-surface enabled:hover:border-primary"}`}
													>
														<span className="flex items-center justify-between gap-1 text-xs font-bold tabular-nums sm:text-sm">
															{timeLabel(start)}–{timeLabel(start + duration)}
															{active && (
																<Check
																	size={14}
																	className="shrink-0 text-primary"
																	aria-hidden="true"
																/>
															)}
														</span>
														<span className="mt-1 block text-xs text-muted">
															{status === "Tersedia" ? rupiah(total) : status}
														</span>
													</button>
												);
											})}
										</div>
										{slots.length === 0 && (
											<Empty
												title="Tidak ada waktu yang cocok"
												description="Pilih durasi lebih pendek atau rentang waktu lain."
											/>
										)}
									</Surface>
								);
							})
						)}
					</div>
				</div>
				<Surface className="sticky bottom-2 z-10 p-4 shadow-[0_8px_24px_#10243a18] sm:p-5 lg:top-5 lg:shadow-none">
					<h2 className="flex items-center gap-2 font-bold">
						<Clock3 size={17} className="text-primary" aria-hidden="true" />{" "}
						Ringkasan pilihan
					</h2>
					{chosen && chosenSlot && selected ? (
						<div className="mt-3 text-sm">
							<p className="font-semibold">
								{chosen.name} · {chosen.type}
							</p>
							<p className="mt-1 text-muted">
								{dateLabel(date)} · {timeLabel(selected.start)}–
								{timeLabel(selected.start + duration)} {venue?.timezone}
							</p>
							<div className="my-3 flex justify-between border-t border-border pt-3">
								<span>Total sewa</span>
								<strong className="tabular-nums">{rupiah(total)}</strong>
							</div>
							<ActionLink href={continueTo} className="w-full">
								Lanjut booking <ArrowRight size={16} aria-hidden="true" />
							</ActionLink>
						</div>
					) : (
						<p className="mt-2 text-sm leading-relaxed text-muted">
							Pilih slot yang tersedia untuk melihat harga dan lanjut booking.
						</p>
					)}
				</Surface>
			</div>
		</main>
	);
}

export function PublicPackages({ view }: { view?: string }) {
	return (
		<main className="site-width py-8 sm:py-12">
			<PageTitle
				title="Paket member"
				description={`Kredit jam main di ${venueName}.`}
			>
				<Link
					href={venueHref}
					className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
				>
					<ArrowLeft size={15} aria-hidden="true" /> Lihat venue
				</Link>
			</PageTitle>
			{view === "kosong" ? (
				<Surface>
					<Empty
						title="Belum ada paket member"
						description="Booking lapangan satuan tetap tersedia."
						action={
							<ActionLink href={`${venueHref}/jadwal`}>Lihat jadwal</ActionLink>
						}
					/>
				</Surface>
			) : (
				<div className="grid max-w-4xl gap-3 md:grid-cols-2">
					{products.map((product) => (
						<Surface key={product.id} className="flex flex-col p-5 sm:p-7">
							<div className="flex items-start justify-between gap-3">
								<span className="grid size-10 place-items-center rounded-lg bg-success-surface text-primary">
									<Ticket size={21} aria-hidden="true" />
								</span>
								<Badge tone={view === "nonaktif" ? "neutral" : "success"}>
									{view === "nonaktif"
										? "Sedang tidak dijual"
										: `Berlaku ${product.days} hari`}
								</Badge>
							</div>
							<h2 className="mt-4 text-2xl font-bold tracking-tight">
								{product.name}
							</h2>
							<p className="mt-1 text-sm text-muted">{product.rule}</p>
							<p className="mt-5 text-3xl font-bold tracking-tight tabular-nums">
								{rupiah(product.price)}
							</p>
							<details className="mb-5 mt-4 border-t border-border pt-3 text-sm text-muted">
								<summary className="cursor-pointer font-semibold text-ink">
									Syarat pemakaian
								</summary>
								<p className="mt-2 leading-relaxed">
									{product.hours} jam main, berlaku {product.days} hari setelah
									pembayaran diverifikasi. Kredit dipakai sesuai lapangan dan
									waktu yang tercantum pada paket.
								</p>
							</details>
							{view !== "nonaktif" && (
								<ActionLink
									className="mt-auto"
									href={`/masuk?next=${encodeURIComponent(`/checkout/paket?produk=${product.id}`)}`}
								>
									{view === "perpanjang" ? "Perpanjang paket" : "Beli paket"}{" "}
									<ArrowRight size={16} aria-hidden="true" />
								</ActionLink>
							)}
						</Surface>
					))}
				</div>
			)}
		</main>
	);
}

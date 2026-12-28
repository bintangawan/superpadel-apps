"use client";
import { CalendarDays, Clock3, MapPin, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { rupiah, timeLabel } from "@/lib/display";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loading, useDirectory } from "@/ui/live";

export function Finder() {
	const q = useDirectory(),
		router = useRouter();
	const [slug, setSlug] = useState("");
	const venues = q.data?.venues ?? [];
	const current = venues.find((v) => v.slug === slug) ?? venues[0];
	const today = current
		? new Intl.DateTimeFormat("sv-SE", { timeZone: current.timezone }).format(
				new Date(),
			)
		: "";
	return (
		<>
			<div className="finder">
				{q.isError ? (
					<Loading error />
				) : q.data && !current ? (
					<p className="p-4">Belum ada venue yang dibuka.</p>
				) : (
					<form
						className="grid grid-cols-2 items-center gap-y-3 md:grid-cols-[1.4fr_1fr_.8fr_auto]"
						onSubmit={(event) => {
							event.preventDefault();
							if (!current) return;
							const data = new FormData(event.currentTarget);
							router.push(
								"/venue/" +
									current.slug +
									"/jadwal?tanggal=" +
									data.get("tanggal") +
									"&durasi=" +
									data.get("durasi"),
							);
						}}
					>
						<label className="col-span-2 md:col-span-1">
							<MapPin />
							<span>Venue</span>
							<select
								aria-label="Pilih venue"
								value={current?.slug ?? ""}
								onChange={(e) => setSlug(e.target.value)}
								disabled={!current}
							>
								{!current && <option value="">Memuat venue…</option>}
								{venues.map((v) => (
									<option key={v.slug} value={v.slug}>
										{v.name}
									</option>
								))}
							</select>
						</label>
						<label>
							<CalendarDays />
							<span>Tanggal main</span>
							<input
								key={today}
								type="date"
								name="tanggal"
								required
								min={today}
								defaultValue={today}
								disabled={!current}
							/>
						</label>
						<label>
							<Clock3 />
							<span>Durasi</span>
							<select name="durasi">
								{[1, 2, 3].map((n) => (
									<option key={n} value={n}>
										{n} jam
									</option>
								))}
							</select>
						</label>
						<button
							disabled={!current}
							type="submit"
							className="col-span-2 flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-primary px-7 font-bold text-white hover:bg-primary-hover disabled:opacity-60 md:col-span-1"
						>
							<Search size={19} /> Cari jadwal
						</button>
					</form>
				)}
			</div>
			{current ? (
				<CourtShelf venue={current} />
			) : q.isPending ? (
				<div
					aria-hidden="true"
					className="mt-16 min-h-80 rounded-3xl bg-neutral-surface motion-safe:animate-pulse"
				/>
			) : null}
		</>
	);
}
function CourtShelf({
	venue,
}: {
	venue: { slug: string; name: string; timezone: string };
}) {
	const t = useTRPC();
	const date = new Intl.DateTimeFormat("sv-SE", {
		timeZone: venue.timezone,
	}).format(new Date());
	const q = useQuery({
		...t.publicVenue.availability.queryOptions({
			slug: venue.slug,
			date,
			duration: 1,
		}),

		staleTime: 15000,
		refetchInterval: 60000,
	});

	return (
		<section className="mt-12 min-h-80 sm:mt-16">
			<div className="mb-5 flex flex-wrap items-end justify-between gap-3">
				<div>
					<p className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
						<MapPin size={16} />
						{venue.name}
					</p>
					<h2 className="text-3xl font-bold tracking-[-.055em] sm:text-4xl">
						Lapangan hari ini
					</h2>
				</div>
				<Link
					href="/venue"
					className="flex items-center gap-2 text-sm font-bold text-primary"
				>
					Semua venue <ArrowUpRight size={18} />
				</Link>
			</div>
			{!q.data ? (
				<Loading error={q.isError} />
			) : !q.data.courts.length ? (
				<p>Belum ada lapangan aktif.</p>
			) : (
				<div className="grid gap-5 lg:grid-cols-2">
					{q.data.courts.slice(0, 4).map((c) => {
						const free = c.slots.filter((s) => s.status === "Tersedia");
						return (
							<Link
								key={c.id}
								href={
									"/venue/" +
									venue.slug +
									"/jadwal?tipe=" +
									encodeURIComponent(c.type) +
									"&lapangan=" +
									c.id
								}
								className="panel group grid overflow-hidden rounded-3xl bg-surface sm:grid-cols-[40%_1fr]"
							>
								<div className="relative min-h-44 overflow-hidden bg-primary">
									{c.image && (
										<Image
											src={c.image}
											alt=""
											fill
											sizes="(max-width: 640px) 100vw, 330px"
											unoptimized={!c.image.startsWith("/courts/")}
											className="object-cover motion-safe:transition-transform motion-safe:duration-500 group-hover:scale-105"
										/>
									)}
									<span className="absolute top-4 left-4 rounded-full bg-surface px-3 py-1 text-xs font-semibold">
										{c.type}
									</span>
								</div>
								<div className="p-5 sm:p-6">
									<h3 className="flex items-center justify-between gap-3 text-xl font-bold tracking-tight">
										{c.name}
										<ArrowUpRight size={20} />
									</h3>
									<p className="mt-2 text-sm text-muted">
										{free.length
											? "Mulai " +
												rupiah(Math.min(...free.map((s) => s.total))) +
												" / jam"
											: "Cek jadwal tanggal lain"}
									</p>
									{free.length > 0 && (
										<>
											<p className="mt-5 text-xs font-medium text-primary">
												{free.length} slot tersedia
											</p>
											<div className="mt-2 flex flex-wrap gap-1.5">
												{free.slice(0, 4).map((s) => (
													<span
														key={s.start}
														className="rounded-lg bg-success-surface px-2 py-1.5 text-xs font-bold text-primary"
													>
														{timeLabel(s.start)}
													</span>
												))}
											</div>
										</>
									)}
								</div>
							</Link>
						);
					})}
				</div>
			)}
		</section>
	);
}

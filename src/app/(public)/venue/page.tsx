"use client";
import { useState } from "react";
import Image from "next/image";
import { Search, MapPin, ArrowUpRight } from "lucide-react";
import { useDirectory, Loading } from "@/ui/live";
import { ActionLink, Empty, Surface } from "@/ui/primitives";
export default function Directory() {
	const q = useDirectory(),
		[term, setTerm] = useState("");
	const venues = q.data?.venues.filter((v) =>
		[v.name, v.address]
			.join(" ")
			.toLowerCase()
			.includes(term.toLowerCase().trim()),
	);
	return (
		<main className="site-width min-h-[72vh] py-6 sm:py-9">
			<div className="surface-grid mb-7 flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-[#103c3c] p-6 text-white sm:p-10">
				<div>
					<h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
						Cari venue
					</h1>
					<p className="mt-3 text-sm text-white/85">
						Temukan lapangan berdasarkan nama atau lokasi.
					</p>
				</div>
				<label className="flex w-full items-center gap-3 rounded-2xl bg-surface px-4 py-4 text-ink sm:max-w-sm">
					<Search size={20} />
					<input
						type="search"
						className="min-w-0 flex-1"
						placeholder="Nama venue atau lokasi"
						aria-label="Cari venue"
						value={term}
						onChange={(e) => setTerm(e.target.value)}
					/>
				</label>
			</div>
			{!venues ? (
				<Loading error={q.isError} />
			) : !venues.length ? (
				<Empty
					title={
						term
							? "Venue tidak ditemukan"
							: "Belum ada venue yang dipublikasikan"
					}
					description={term ? "Coba nama atau lokasi lain." : undefined}
				/>
			) : (
				<>
					<p
						aria-live="polite"
						className="mb-4 text-sm font-semibold text-muted"
					>
						{venues.length} venue ditemukan
					</p>
					<div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
						{venues.map((v) => (
							<Surface key={v.slug} className="overflow-hidden">
								<div className="relative aspect-[2/1] bg-primary">
									{v.cover && (
										<Image
											src={v.cover}
											fill
											alt={v.name}
											sizes="(max-width:768px) 100vw, 450px"
											unoptimized={!v.cover.startsWith("/courts/")}
											className="object-cover"
										/>
									)}
								</div>
								<div className="p-5">
									<h2 className="text-xl font-bold tracking-tight">{v.name}</h2>
									<p className="mt-2 flex gap-2 text-sm text-muted">
										<MapPin className="shrink-0" size={17} />
										{v.address || v.timezone}
									</p>
									<div className="mt-6 flex flex-wrap gap-2">
										<ActionLink href={`/venue/${v.slug}/jadwal`}>
											Cek jadwal
										</ActionLink>
										<ActionLink variant="neutral" href={`/venue/${v.slug}`}>
											Lihat venue <ArrowUpRight size={16} />
										</ActionLink>
									</div>
								</div>
							</Surface>
						))}
					</div>
				</>
			)}
		</main>
	);
}

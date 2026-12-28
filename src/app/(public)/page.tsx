"use client";
import { useDirectory } from "@/ui/live";
import {
	ArrowRight,
	ArrowUpRight,
	CalendarDays,
	CreditCard,
	Ticket,
	UsersRound,
} from "lucide-react";
import Image from "next/image";

import { Finder } from "@/features/public/finder";
import { Pricing } from "@/features/public/pricing";
import { ActionLink } from "@/ui/primitives";

const operations = [
	{
		icon: CalendarDays,
		title: "Satu kalender lapangan",
		description:
			"Gabungkan reservasi web, WhatsApp, telepon, dan walk-in di jadwal yang sama.",
	},
	{
		icon: CreditCard,
		title: "Pembayaran tercatat",
		description:
			"Pantau DP, pelunasan, dan bukti pembayaran dari reservasi yang sama.",
	},
	{
		icon: Ticket,
		title: "Paket member lebih rapi",
		description:
			"Pemain cek saldo jam sendiri. Staf tahu siapa yang perlu diingatkan.",
	},
];

export default function HomePage() {
	const q = useDirectory(),
		venue = q.data?.venues[0];
	const venueHref = venue ? `/venue/${venue.slug}` : "/venue";
	return (
		<main>
			<section className="match-hero relative isolate overflow-hidden bg-[#0b2729] text-white">
				<Image
					src="/rally.webp"
					alt=""
					fill
					unoptimized
					priority
					className="object-cover"
				/>
				<div className="site-width relative z-10">
					<div className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.19em] text-apricot">
						<span className="h-0.5 w-8 bg-apricot" />
						Booking lapangan padel
					</div>
					<h1 className="mt-5 font-extrabold">
						Pilih lapangan.
						<br />
						<em className="text-apricot">Ayo main.</em>
					</h1>
					<p className="mt-5 max-w-[26rem] text-base leading-relaxed text-white/90 sm:text-lg">
						Cek harga dan jam yang tersedia, lalu pesan lapangan untuk sesi
						padel berikutnya.
					</p>
				</div>
			</section>
			<div className="site-width relative z-10">
				<Finder />
			</div>

			<section
				id="cara-kerja"
				className="site-width scroll-mt-8 py-14 sm:py-20"
			>
				<div className="grid gap-8 lg:grid-cols-[.92fr_1.2fr] lg:gap-14">
					<div>
						<h2 className="headline-balance text-3xl font-bold tracking-[-.06em] sm:text-5xl">
							Kelola venue dari satu tempat.
						</h2>
						<p className="mt-4 max-w-md leading-relaxed text-muted">
							Bagikan link venue. Pemain langsung lihat jam dan harga, sementara
							staf tetap bisa memasukkan booking manual.
						</p>
						<div className="mt-7 grid gap-4">
							{operations.map(({ icon: Icon, title, description }) => (
								<div
									key={title}
									className="flex gap-3 border-t border-border pt-4"
								>
									<Icon
										className="mt-0.5 shrink-0 text-primary"
										size={21}
										aria-hidden="true"
									/>
									<div>
										<h3 className="font-bold">{title}</h3>
										<p className="mt-1 text-sm leading-relaxed text-muted">
											{description}
										</p>
									</div>
								</div>
							))}
						</div>
					</div>
					<div className="relative flex min-h-80 flex-col justify-end overflow-hidden rounded-[1rem] bg-[#113537] p-5 sm:p-8">
						{venue?.poster && (
							<Image
								unoptimized={!venue.poster.startsWith("/courts/")}
								sizes="(max-width: 767px) 100vw, 50vw"
								src={venue.poster}
								alt={venue.name}
								fill
								className="object-cover object-center"
							/>
						)}
						<div className="relative grid gap-3 rounded-xl bg-surface p-4 shadow-lg sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
							<div>
								<p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-primary">
									<UsersRound size={14} aria-hidden="true" /> Tampilan untuk
									pemain
								</p>
								<p className="font-bold">Jadwal {venue?.name ?? "venue"}</p>
								<p className="mt-1 text-sm text-muted">
									Pilih lapangan, jam, dan durasi main.
								</p>
							</div>
							<ActionLink
								href={venue ? `${venueHref}/jadwal` : venueHref}
								variant="neutral"
							>
								Lihat jadwal <ArrowRight size={15} aria-hidden="true" />
							</ActionLink>
						</div>
					</div>
				</div>
			</section>
			<Pricing />
			<section className="site-width py-12 sm:py-20">
				<div className="surface-grid flex flex-wrap items-center justify-between gap-5 rounded-xl bg-[#103b3c] px-6 py-8 text-white sm:px-10">
					<div>
						<h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
							Siap main padel?
						</h2>
						<p className="mt-2 text-sm text-[#d9e9e4]">
							Daftar sebagai pemain untuk memesan lapangan dan mengelola jadwal
							main.
						</p>
					</div>
					<ActionLink href="/daftar" variant="apricot">
						Daftar pemain <ArrowUpRight size={17} aria-hidden="true" />
					</ActionLink>
				</div>
			</section>
		</main>
	);
}

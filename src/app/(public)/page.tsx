"use client";
import { useDirectory } from "@/ui/live";
import {
	ArrowRight,
	ArrowUpRight,
	CalendarDays,
	CreditCard,
	MapPin,
	Ticket,
	UsersRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { rupiah } from "@/lib/display";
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
		venue = q.data?.venues[0],
		price = q.data?.plans[0]?.monthly;
	const venueHref = venue ? `/venue/${venue.slug}` : "/venue";
	return (
		<main>
			<section className="site-width py-3.5 sm:py-5">
				<div className="relative isolate flex min-h-[550px] items-end overflow-hidden rounded-[1.15rem] bg-[#102921] text-white sm:min-h-[620px] lg:items-center">
					{venue?.cover && (
						<Image
							unoptimized
							src={venue.cover}
							alt={venue.name}
							fill
							priority
							className="object-cover object-[57%_55%]"
						/>
					)}
					<div className="hero-scrim absolute inset-0" />
					<div className="relative z-10 max-w-[54rem] p-5 pb-20 sm:p-12 sm:pb-24 lg:p-16">
						<p className="mb-4 text-sm font-semibold tracking-wide text-lime">
							Platform booking venue padel
						</p>
						<h1 className="max-w-[49rem] text-[clamp(2.5rem,6.2vw,5.4rem)] font-bold leading-[.99] tracking-[-.086em]">
							Booking lebih mudah.
							<br className="hidden sm:block" />{" "}
							<span className="text-lime">Kelola lebih rapi.</span>
						</h1>
						<p className="mt-5 max-w-[35rem] text-base leading-relaxed text-[#e0ece6] sm:text-lg">
							Buka jadwal lapangan untuk pemain. Kelola reservasi, pembayaran,
							dan member dari satu dashboard.
						</p>
						<div className="mt-6 flex flex-wrap gap-2.5 sm:mt-8">
							<ActionLink href="/daftar-venue" variant="lime">
								Daftarkan venue <ArrowUpRight size={17} aria-hidden="true" />
							</ActionLink>
							<Link
								href={venueHref}
								className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/60 bg-black/15 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/15"
							>
								Coba booking <ArrowRight size={16} aria-hidden="true" />
							</Link>
						</div>
					</div>
					<div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 border-t border-white/20 bg-[#081f1b8c] px-5 py-3.5 text-xs text-white/85 sm:px-9">
						<span className="flex items-center gap-1.5">
							<MapPin size={15} aria-hidden="true" />{" "}
							{venue?.name ?? "Cari venue"}
						</span>
						<Link
							href="/#harga"
							className="hidden items-center gap-1.5 rounded underline-offset-4 hover:underline sm:flex"
						>
							{price ? `Mulai ${rupiah(price)}/bulan` : "Lihat harga"}{" "}
							<ArrowRight size={13} aria-hidden="true" />
						</Link>
					</div>
				</div>
			</section>

			<section
				id="cara-kerja"
				className="site-width scroll-mt-8 py-14 sm:py-20"
			>
				<div className="grid gap-8 lg:grid-cols-[.92fr_1.2fr] lg:gap-14">
					<div>
						<h2 className="headline-balance text-3xl font-bold tracking-[-.06em] sm:text-5xl">
							Dari slot kosong ke lapangan terisi.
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
					<div className="relative flex min-h-80 flex-col justify-end overflow-hidden rounded-[1rem] bg-[#153a31] p-5 sm:p-8">
						{venue?.poster && (
							<Image
								unoptimized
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
				<div className="surface-grid flex flex-wrap items-center justify-between gap-5 rounded-xl bg-[#123d33] px-6 py-8 text-white sm:px-10">
					<div>
						<h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
							Siap buka booking online?
						</h2>
						<p className="mt-2 text-sm text-[#d4e7df]">
							Siapkan profil venue, lapangan, dan tarif untuk mulai.
						</p>
					</div>
					<ActionLink href="/daftar-venue" variant="lime">
						Daftarkan venue <ArrowUpRight size={17} aria-hidden="true" />
					</ActionLink>
				</div>
			</section>
		</main>
	);
}

"use client";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import {
	ArrowRight,
	Clock3,
	ExternalLink,
	MapPin,
	MessageCircle,
} from "lucide-react";
import Image from "next/image";
import { rupiah } from "@/features/demo/data";
import { ActionLink, Badge, KeyValues, Notice, Surface } from "@/ui/primitives";

export function VenuePage({ slug, today }: { slug: string; today: string }) {
	const trpc = useTRPC();
	const query = useQuery({
		...trpc.publicVenue.availability.queryOptions({
			slug,
			date: today,
			duration: 1,
		}),
		retry: 1,
	});
	if (!query.data)
		return (
			<main className="site-width py-8">
				<Notice>
					{query.isPending ? "Memuat venue..." : "Venue tidak tersedia."}
				</Notice>
			</main>
		);
	const {
		name: venueName,
		courts,
		active,
		address,
		timezone,
		cutoff,
	} = query.data;
	const closed = !active,
		venueHref = `/venue/${slug}`;
	return (
		<main className="site-width py-5 sm:py-8">
			<section className="relative isolate flex min-h-[365px] items-end overflow-hidden rounded-2xl bg-[#123d33] p-5 text-white sm:min-h-[470px] sm:p-10">
				<Image
					src="/courts/indoor.webp"
					alt={venueName}
					fill
					priority
					sizes="95vw"
					className="object-cover"
				/>
				<div className="hero-scrim absolute inset-0" />
				<div className="relative max-w-3xl">
					<p className="mb-2.5 flex items-center gap-2 text-sm font-medium text-lime">
						<MapPin size={17} aria-hidden="true" /> {address ?? timezone}
					</p>
					<h1 className="text-[clamp(2.5rem,7vw,5.4rem)] font-bold leading-none tracking-[-.075em]">
						{venueName}
					</h1>
					<p className="mt-4 max-w-xl leading-relaxed text-[#e1f2eb]">
						Lapangan indoor dan outdoor untuk sesi santai, latihan, dan
						pertandingan bareng teman.
					</p>
					<div className="mt-6 flex flex-wrap gap-2">
						<ActionLink
							href={`${venueHref}/jadwal${closed ? "?state=tutup" : ""}`}
							variant="lime"
						>
							Cek jadwal <ArrowRight size={17} aria-hidden="true" />
						</ActionLink>
						<ActionLink href={`${venueHref}/paket`} variant="neutral">
							Paket member
						</ActionLink>
					</div>
				</div>
			</section>
			<div className="my-7 grid gap-8 lg:grid-cols-[1fr_330px]">
				<section>
					{closed && (
						<div className="mb-5">
							<Notice tone="warning">
								Venue belum menerima booking online. Cek jam buka atau hubungi
								venue.
							</Notice>
						</div>
					)}
					<div className="mb-4">
						<h2 className="text-2xl font-bold tracking-tight">Lapangan</h2>
						<p className="mt-1 text-sm text-muted">
							{courts.length} lapangan aktif
						</p>
					</div>
					<div className="grid gap-3 sm:grid-cols-2">
						{courts.map((court) => (
							<Surface key={court.id} className="overflow-hidden">
								<div className="relative aspect-video bg-[#17382e]">
									<Image
										src={
											court.type === "Outdoor"
												? "/courts/outdoor.webp"
												: "/courts/indoor.webp"
										}
										alt={`Lapangan ${court.type.toLowerCase()}`}
										fill
										sizes="(max-width: 640px) 95vw, 480px"
										className="object-cover"
									/>
								</div>
								<div className="p-4">
									<div className="flex justify-between gap-2">
										<h3 className="font-bold">{court.name}</h3>
										<Badge>{court.type}</Badge>
									</div>
									<p className="mt-2 text-sm text-muted">
										Mulai{" "}
										<strong className="text-ink">
											{rupiah(
												court.slots.length
													? Math.min(...court.slots.map((s) => s.total))
													: court.base,
											)}
										</strong>
										/jam
									</p>
									<ActionLink
										variant="neutral"
										className="mt-4"
										href={`${venueHref}/jadwal?tipe=${court.type}${closed ? "&state=tutup" : ""}`}
									>
										Lihat slot <ArrowRight size={15} aria-hidden="true" />
									</ActionLink>
								</div>
							</Surface>
						))}
					</div>
					<Surface className="mt-5 p-5">
						<h2 className="font-bold">Aturan bermain</h2>
						<ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted">
							<li>
								Datang 15 menit sebelum sesi. Gunakan sepatu olahraga dengan sol
								bersih.
							</li>
							<li>
								Pindah jadwal atau batalkan paling lambat {cutoff} jam sebelum
								sesi.
							</li>
							<li>
								Sesuai kebijakan venue, DP diperlukan untuk opsi pembayaran
								tertentu.
							</li>
						</ul>
					</Surface>
				</section>
				<aside className="grid content-start gap-3">
					<Surface className="p-5">
						<h2 className="flex items-center gap-2 font-bold">
							<Clock3 size={18} className="text-primary" aria-hidden="true" />{" "}
							Info venue
						</h2>
						<KeyValues
							rows={[
								{ label: "Zona waktu", value: timezone },
								{
									label: "Fasilitas",
									value: "Ruang ganti, parkir, sewa raket",
								},
								{ label: "Lokasi", value: address ?? venueName },
							]}
						/>
						<a
							className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-cobalt underline underline-offset-4"
							href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address ?? venueName)}`}
							target="_blank"
							rel="noreferrer"
						>
							Buka peta <ExternalLink size={15} aria-hidden="true" />
						</a>
					</Surface>
					<Surface className="p-5">
						<h2 className="flex items-center gap-2 font-bold">
							<MessageCircle
								size={18}
								className="text-primary"
								aria-hidden="true"
							/>{" "}
							Kontak venue
						</h2>
						<p className="mt-2 text-sm text-muted">
							Nomor WhatsApp venue akan tampil setelah dihubungkan oleh
							pengelola.
						</p>
					</Surface>
				</aside>
			</div>
		</main>
	);
}

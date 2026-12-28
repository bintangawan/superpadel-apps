import { ArrowUp, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Brand } from "@/ui/brand";

export function PublicFooter() {
	return (
		<footer className="court-footer relative isolate overflow-hidden">
			<Image
				src="/dusk.webp"
				alt=""
				fill
				unoptimized
				loading="lazy"
				className="pointer-events-none -z-20 object-cover object-[80%_top]"
			/>
			<div className="site-width">
				<div className="footer-signature">
					<Brand light />
				</div>
				<div className="footer-links">
					<nav
						aria-label="Tautan footer"
						className="flex flex-wrap items-center gap-x-6 text-sm font-medium"
					>
						<Link href="/venue">Cari venue</Link>
						<Link href="/akun/booking">Booking saya</Link>
					</nav>
					<p className="footer-motto">Sampai jumpa di lapangan</p>
					<a
						className="inline-flex items-center gap-3 justify-self-end text-sm"
						href="#awal"
						aria-label="Kembali ke atas"
					>
						<span className="hidden sm:inline">Kembali ke atas</span>
						<span className="grid size-11 place-items-center rounded-full border border-current">
							<ArrowUp size={19} aria-hidden="true" />
						</span>
					</a>
				</div>
				<div className="footer-base flex flex-wrap items-center justify-between gap-x-4 border-t border-white/20">
					<span>© SuperPadel</span>
					<Link
						href="/#cara-kerja"
						className="inline-flex items-center gap-1.5"
					>
						Cara kerja <ArrowUpRight size={15} aria-hidden="true" />
					</Link>
				</div>
			</div>
		</footer>
	);
}

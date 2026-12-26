import { venueHref } from "@/features/demo/data";
import { PublicShell } from "@/features/public/shell";
import { ActionLink } from "@/ui/primitives";

export default function NotFound() {
	return (
		<PublicShell>
			<main className="site-width grid min-h-[62vh] content-center justify-items-start gap-4 py-12">
				<p className="font-semibold text-primary">404</p>
				<h1 className="text-4xl font-bold tracking-tight">
					Halaman tidak ditemukan
				</h1>
				<p className="text-muted">
					Periksa kembali tautannya atau lanjutkan ke halaman venue.
				</p>
				<div className="flex flex-wrap gap-2">
					<ActionLink href="/">Kembali ke beranda</ActionLink>
					<ActionLink href={venueHref} variant="neutral">
						Lihat venue
					</ActionLink>
				</div>
			</main>
		</PublicShell>
	);
}

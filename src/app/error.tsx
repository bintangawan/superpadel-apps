"use client";

import { ActionLink, Button } from "@/ui/primitives";

export default function ErrorView({ reset }: { reset: () => void }) {
	return (
		<main className="site-width grid min-h-[65vh] content-center justify-items-start gap-4 py-12">
			<h1 className="text-4xl font-bold tracking-tight">
				Halaman belum berhasil dimuat
			</h1>
			<p className="text-muted">Coba lagi untuk membuka halaman ini.</p>
			<div className="flex flex-wrap gap-2">
				<Button onClick={reset}>Coba lagi</Button>
				<ActionLink href="/" variant="neutral">
					Kembali ke beranda
				</ActionLink>
			</div>
		</main>
	);
}

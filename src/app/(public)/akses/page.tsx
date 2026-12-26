import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
import { ActionLink } from "@/ui/primitives";

export default async function Page({
	searchParams,
}: {
	searchParams: Promise<CheckoutSearch>;
}) {
	const expired = queryValue(await searchParams, "state") === "sesi";
	return (
		<main className="site-width grid min-h-[62vh] content-center justify-items-start gap-4 py-12">
			<h1 className="text-4xl font-bold tracking-tight">
				{expired ? "Sesi sudah berakhir" : "Akses tidak tersedia"}
			</h1>
			<p className="text-muted">
				{expired
					? "Masuk lagi untuk kembali ke akun lo."
					: "Gunakan akun yang memiliki akses ke halaman ini."}
			</p>
			<div className="flex flex-wrap gap-2">
				<ActionLink href="/masuk">Masuk</ActionLink>
				<ActionLink href="/" variant="neutral">
					Kembali ke beranda
				</ActionLink>
			</div>
		</main>
	);
}

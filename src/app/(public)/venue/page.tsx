"use client";
import { useDirectory, Loading, Grid, Card } from "@/ui/live";
import { ActionLink, PageTitle, Empty } from "@/ui/primitives";
export default function Directory() {
	const q = useDirectory();
	return (
		<main className="site-width py-8">
			<PageTitle
				title="Cari venue"
				description="Pilih venue untuk melihat lapangan, paket dan jadwal."
			/>
			{!q.data ? (
				<Loading error={q.isError} />
			) : !q.data.venues.length ? (
				<Empty title="Belum ada venue yang dipublikasikan" />
			) : (
				<Grid>
					{q.data.venues.map((v) => (
						<Card key={v.slug} title={v.name}>
							<p>{v.address || v.timezone}</p>
							<div className="flex flex-wrap gap-2">
								<ActionLink href={`/venue/${v.slug}/jadwal`}>
									Cek jadwal
								</ActionLink>
								<ActionLink variant="neutral" href={`/venue/${v.slug}`}>
									Lihat venue
								</ActionLink>
							</div>
						</Card>
					))}
				</Grid>
			)}
		</main>
	);
}

"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { Card, Grid, Form, useSlug, stamp, Loading } from "@/ui/live";
import { Badge, PageTitle, Empty, Notice, ActionLink } from "@/ui/primitives";
export function WhatsappPage() {
	const t = useTRPC(),
		slug = useSlug(),
		q = useQuery({
			...t.management.whatsapp.queryOptions({ slug }),
			refetchInterval: 30000,
		}),
		pause = useMutation(t.management.pause.mutationOptions());
	if (!q.data) return <Loading error={q.isError} />;
	const { summary: s, attempts } = q.data;
	return (
		<>
			<PageTitle
				title="WhatsApp"
				action={
					<ActionLink href={`/admin/${slug}/member`}>Daftar member</ActionLink>
				}
			/>
			<Grid>
				<Card title="Koneksi venue">
					<Badge tone={s.status === "connected" ? "success" : "neutral"}>
						{s.status === "offline" ? "Belum terhubung" : s.status}
					</Badge>
					{s.quota > 0 && (
						<div>
							<p className="mb-2 font-bold">
								{Math.max(s.quota - s.used, 0)} percobaan tersisa
							</p>
							<progress
								aria-label="Kuota terpakai"
								className="occupancy-progress h-2 w-full"
								max={s.quota}
								value={s.used}
							/>
						</div>
					)}
					<p>
						{s.month} · {s.used} / {s.quota} percobaan
					</p>
					{!s.quota && (
						<Notice>Langganan aktif belum menyediakan kuota otomatis.</Notice>
					)}
					{s.status === "offline" && (
						<Notice>
							Penautan nomor membutuhkan worker WhatsApp aktif. Belum ada sesi
							yang tersedia.
						</Notice>
					)}
					{["connected", "paused"].includes(s.status) && (
						<Form
							submit={s.status === "paused" ? "Minta sambung ulang" : "Jeda"}
							save={() =>
								pause.mutateAsync({ slug, paused: s.status !== "paused" })
							}
						/>
					)}
				</Card>
				<Card title="Riwayat pengiriman">
					{!attempts.length && <Empty title="Belum ada percobaan pengiriman" />}
					{attempts.map((a) => (
						<p key={a.id}>
							{stamp(a.createdAt)} · {a.status}
						</p>
					))}
				</Card>
			</Grid>
		</>
	);
}

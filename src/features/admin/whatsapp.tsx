"use client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { Card, Grid, Form, useSlug, stamp, Loading } from "@/ui/live";
import { PageTitle, Empty, Notice, ActionLink } from "@/ui/primitives";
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
					<p>{s.status === "offline" ? "Belum terhubung" : s.status}</p>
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

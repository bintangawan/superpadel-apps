"use client";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { Card, Grid, Form, Input, val, Loading, stamp } from "@/ui/live";
import { Badge, PageTitle, ActionLink, Empty, Notice } from "@/ui/primitives";
import { rupiah } from "@/lib/display";
export function AccountPackages() {
	const t = useTRPC(),
		q = useQuery(t.community.mine.queryOptions());
	if (!q.data) return <Loading error={q.isError} />;
	return (
		<>
			<PageTitle
				title="Paket saya"
				action={<ActionLink href="/venue">Cari paket</ActionLink>}
			/>
			{!q.data.length && <Empty title="Belum ada paket" />}
			<Grid>
				{q.data.map((p) => (
					<Card key={p.id} title={p.product}>
						<p>
							{p.venue} · {p.status}
						</p>
						<div className="rounded-xl bg-success-surface p-4 text-primary">
							<p className="text-xs font-semibold">Sisa waktu main</p>
							<strong className="text-2xl tracking-tight">
								{p.minutes} menit
							</strong>
						</div>
						{p.ends && <p>Berakhir {p.ends}</p>}
						<ActionLink href={`/akun/paket/${p.id}`}>Lihat detail</ActionLink>
					</Card>
				))}
			</Grid>
		</>
	);
}
export function PackageDetail({ id }: { id: string }) {
	const t = useTRPC(),
		q = useQuery(t.community.mine.queryOptions());
	const p = q.data?.find((p) => p.id === id);
	const ledger = useQuery({
		...t.community.ledger.queryOptions({ id }),
		enabled: !!p?.starts,
	});
	if (!q.data) return <Loading error={q.isError} />;
	if (!p) return <Notice>Paket tidak ditemukan.</Notice>;
	return (
		<>
			<PageTitle title={p.product} description={p.venue} />
			<Grid>
				<Card title={p.status}>
					<p>
						{rupiah(p.amount)} · {p.minutes} menit tersisa
					</p>
					{p.starts && (
						<p>
							{p.starts} – {p.ends}
						</p>
					)}
					<ActionLink href={`/checkout/paket/status?order=${p.orderId}`}>
						Lihat tagihan
					</ActionLink>
					{p.starts && (
						<ActionLink
							variant="neutral"
							href={`/checkout/paket?venue=${p.slug}&produk=${p.productId}`}
						>
							Perpanjang
						</ActionLink>
					)}
				</Card>
				<Card title="Riwayat kredit">
					{ledger.data?.map((r, i) => (
						<p key={r.at + String(i)}>
							{stamp(r.at)} · {r.delta} menit
						</p>
					))}
					{!ledger.data?.length && <Notice>Belum ada kredit tercatat.</Notice>}
				</Card>
			</Grid>
		</>
	);
}
export function ProfilePage({ token }: { token?: string }) {
	const t = useTRPC(),
		q = useQuery(t.community.me.queryOptions()),
		save = useMutation(t.community.save.mutationOptions()),
		accept = useMutation(t.community.accept.mutationOptions());
	if (!q.data) return <Loading error={q.isError} />;
	const { profile: p, email, access } = q.data;
	return (
		<>
			<PageTitle title="Profil" description={email} />
			<Grid>
				<Card title="Data pemain">
					<Form
						save={(f) =>
							save.mutateAsync({
								displayName: val(f, "name"),
								phone: val(f, "phone"),
							})
						}
					>
						<Input
							label="Nama"
							name="name"
							defaultValue={p?.displayName}
							required
						/>
						<Input
							label="Nomor WhatsApp"
							name="phone"
							defaultValue={p?.phone ?? ""}
						/>
					</Form>
				</Card>
				<Card title="Akses saya">
					{token && !accept.isSuccess && (
						<Form
							submit="Terima undangan staf"
							save={() => accept.mutateAsync({ token })}
						/>
					)}
					{access.map((a) => (
						<ActionLink key={a.slug} href={`/admin/${a.slug}`}>
							{a.name} · {a.role}
						</ActionLink>
					))}
					{p?.platformAdmin && (
						<ActionLink href="/platform">Admin platform</ActionLink>
					)}
					{!access.length && !p?.platformAdmin && !token && (
						<p className="text-sm text-muted">
							Akun pemain. Akses pengelola venue diberikan secara manual.
						</p>
					)}
				</Card>
			</Grid>
		</>
	);
}
export function AccountReminders() {
	const t = useTRPC(),
		q = useQuery(t.community.preferences.queryOptions()),
		consent = useMutation(t.community.consent.mutationOptions());
	const [code, setCode] = useState<Record<string, string>>({});
	if (!q.data) return <Loading error={q.isError} />;
	return (
		<>
			<PageTitle
				title="Pengingat WhatsApp"
				description="Atur persetujuan per venue. Pengingat otomatis belum tersedia selama pilot."
			/>
			{!q.data.length && <Empty title="Belum ada venue" />}
			<Grid>
				{q.data.map((v) => (
					<Card key={v.slug} title={v.name}>
						<Badge
							tone={
								v.status === "off"
									? "neutral"
									: v.status === "pending"
										? "warning"
										: "success"
							}
						>
							{v.status === "off"
								? "Nonaktif"
								: v.status === "pending"
									? "Menunggu verifikasi"
									: "Aktif"}
						</Badge>
						{!v.phone && <Notice>Nomor venue belum terhubung.</Notice>}
						{(v.phone || v.status !== "off") && (
							<Form
								submit={v.status === "off" ? "Minta verifikasi" : "Nonaktifkan"}
								save={async () => {
									const value = await consent.mutateAsync({
										slug: v.slug,
										enabled: v.status === "off",
									});
									setCode((prev) => ({ ...prev, [v.slug]: value ?? "" }));
								}}
							/>
						)}
						{v.status === "pending" && code[v.slug] && (
							<p>
								Kode untuk {v.phone} · {code[v.slug]}
							</p>
						)}
					</Card>
				))}
			</Grid>
		</>
	);
}

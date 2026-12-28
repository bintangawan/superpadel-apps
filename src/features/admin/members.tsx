"use client";
import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { Card, Grid, Form, Input, val, useSlug, Loading } from "@/ui/live";
import { PageTitle, Notice, ActionLink, Empty } from "@/ui/primitives";
import { rupiah } from "@/lib/display";
function useMembers() {
	const t = useTRPC(),
		slug = useSlug();
	return useQuery(t.community.members.queryOptions({ slug }));
}
export function MembersPage() {
	const q = useMembers(),
		slug = useSlug(),
		[term, setTerm] = useState("");
	if (!q.data) return <Loading error={q.isError} />;
	const list = q.data.filter((m) =>
		[m.name, m.phone, m.product]
			.join(" ")
			.toLowerCase()
			.includes(term.toLowerCase()),
	);
	return (
		<>
			<PageTitle
				title="Member"
				description="Periode paket dan saldo kredit per pemain."
			/>
			<div className="mb-4">
				<Input
					label="Cari nama, nomor atau paket"
					value={term}
					onChange={(e) => setTerm(e.target.value)}
				/>
			</div>
			{!list.length && <Empty title="Tidak ada member" />}
			<Grid>
				{list.map((m) => (
					<Card key={m.id} title={m.name}>
						<p>
							{m.product} · {m.status} · {m.minutes} menit
						</p>
						{m.ends && <p>Berakhir {m.ends}</p>}
						<ActionLink href={`/admin/${slug}/member/${m.id}`}>
							Detail member
						</ActionLink>
					</Card>
				))}
			</Grid>
		</>
	);
}
export function MemberDetail({ id }: { id: string }) {
	const q = useMembers(),
		t = useTRPC(),
		slug = useSlug(),
		adjust = useMutation(t.community.adjust.mutationOptions());
	if (!q.data) return <Loading error={q.isError} />;
	const m = q.data.find((m) => m.id === id);
	if (!m) return <Notice>Member tidak ditemukan.</Notice>;
	return (
		<>
			<PageTitle
				title={m.name}
				action={
					<ActionLink href={`/admin/${slug}/member`}>Daftar member</ActionLink>
				}
			/>
			<Grid>
				<Card title={m.product}>
					<p>
						{m.status} · {rupiah(m.amount)}
					</p>
					<p>Saldo {m.minutes} menit</p>
					{m.starts && (
						<p>
							{m.starts} – {m.ends}
						</p>
					)}
					<p>{m.phone || "Belum ada nomor"}</p>
					{m.status === "active" && m.ends && (
						<details className="rounded-xl bg-canvas p-4 text-sm leading-relaxed">
							<summary className="cursor-pointer font-bold text-primary">
								Tinjau pesan pengingat
							</summary>
							<p className="my-3 select-text">
								Halo {m.name}, paket {m.product} di {m.venue} berlaku hingga{" "}
								{m.ends}. Sisa waktu main kamu {m.minutes} menit. Lihat pilihan
								perpanjangan di{" "}
								{typeof window === "undefined" ? "" : window.location.origin}
								/venue/{m.slug}/paket
							</p>
							<Notice>
								Draf manual. Pastikan nomor dan persetujuan pemain masih berlaku
								sebelum menghubungi.
							</Notice>
						</details>
					)}
				</Card>
				{m.status === "active" && (
					<Card title="Koreksi saldo">
						<Form
							reset
							save={(f) =>
								adjust.mutateAsync({
									slug,
									id,
									delta: Number(val(f, "delta")),
									reason: val(f, "reason"),
									key: crypto.randomUUID(),
								})
							}
						>
							<Input
								label="Perubahan menit (+ atau −)"
								name="delta"
								type="number"
								required
							/>
							<Input label="Alasan" name="reason" required />
						</Form>
					</Card>
				)}
			</Grid>
		</>
	);
}

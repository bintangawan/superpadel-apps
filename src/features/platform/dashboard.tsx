"use client";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { Card, Grid, Input, Form, val, Check, Loading, stamp } from "@/ui/live";
import {
	Metric,
	Badge,
	PageTitle,
	ActionLink,
	Field,
	inputClass,
	Empty,
	Notice,
} from "@/ui/primitives";
import { rupiah } from "@/lib/display";

export function PlatformVenues() {
	const t = useTRPC(),
		q = useQuery(t.management.venues.queryOptions()),
		[term, setTerm] = useState("");
	if (!q.data) return <Loading error={q.isError} />;
	const list = q.data.filter((v) =>
		[v.name, v.slug, v.owner, v.address]
			.join(" ")
			.toLowerCase()
			.includes(term.toLowerCase()),
	);
	return (
		<>
			<PageTitle
				title="Venue"
				description={`${q.data.length} venue terdaftar`}
			/>
			<div className="mb-6 grid gap-3 sm:grid-cols-3">
				<Metric
					label="Venue aktif"
					value={q.data.filter((v) => v.status === "active").length}
					detail={`${q.data.length} venue terdaftar`}
				/>
				<Metric
					label="Lapangan"
					value={q.data.reduce((sum, v) => sum + Number(v.courts), 0)}
					detail="Di seluruh venue"
				/>
				<Metric
					label="Perlu ditinjau"
					value={q.data.filter((v) => v.status !== "active").length}
					detail="Draf dan ditangguhkan"
				/>
			</div>
			<div className="mb-5">
				<Input
					label="Cari venue atau pemilik"
					value={term}
					onChange={(e) => setTerm(e.target.value)}
				/>
			</div>
			{!list.length && <Empty title="Tidak ada venue" />}
			<Grid>
				{list.map((v) => (
					<Card key={v.id} title={v.name}>
						<Badge tone={v.status === "active" ? "success" : "warning"}>
							{v.status === "active"
								? "Aktif"
								: v.status === "draft"
									? "Draf"
									: "Ditangguhkan"}
						</Badge>
						<p>
							{v.owner || "Pemilik belum ditentukan"} · {v.address}
						</p>
						<p>
							{v.courts} lapangan · {v.plan ?? "Tanpa paket aktif"}
						</p>
						<ActionLink href={`/platform/venue/${v.id}`}>
							Detail venue
						</ActionLink>
					</Card>
				))}
			</Grid>
		</>
	);
}
export function PlatformVenueDetail({ id }: { id: string }) {
	const t = useTRPC(),
		q = useQuery(t.management.venues.queryOptions()),
		change = useMutation(t.management.changeStatus.mutationOptions());
	if (!q.data) return <Loading error={q.isError} />;
	const v = q.data.find((v) => v.id === id || v.slug === id);
	if (!v) return <Notice>Venue tidak ditemukan.</Notice>;
	return (
		<>
			<PageTitle title={v.name} description={v.address ?? v.slug} />
			<Grid>
				<Card title={v.plan ?? "Tanpa paket aktif"}>
					<p>
						{v.owner} · {v.status}
					</p>
					{v.ends && <p>Akhir periode {stamp(v.ends)}</p>}
					<ActionLink href={`/platform/rekonsiliasi?venue=${v.slug}`}>
						Tagihan
					</ActionLink>
					<ActionLink
						variant="neutral"
						href={`/platform/audit?venue=${v.slug}`}
					>
						Audit
					</ActionLink>
				</Card>
				<Card title="Status venue">
					<Form
						save={(f) =>
							change.mutateAsync({
								id: v.id,
								status: val(f, "status") as "active" | "draft" | "suspended",
								reason: val(f, "reason"),
							})
						}
					>
						<Field label="Status">
							<select
								name="status"
								defaultValue={v.status}
								className={inputClass}
							>
								<option value="active">Aktif</option>
								<option value="draft">Draf</option>
								<option value="suspended">Ditangguhkan</option>
							</select>
						</Field>
						<Input label="Alasan" name="reason" required />
					</Form>
				</Card>
			</Grid>
		</>
	);
}
export function Reconciliation({ venue }: { venue?: string }) {
	const t = useTRPC(),
		q = useQuery(t.management.reconciliation.queryOptions()),
		plans = useQuery(t.management.instructions.queryOptions()),
		save = useMutation(t.management.configure.mutationOptions()),
		confirm = useMutation(t.commerce.confirmInvoice.mutationOptions()),
		resolve = useMutation(t.management.resolve.mutationOptions());
	if (!q.data || !plans.data)
		return <Loading error={q.isError || plans.isError} />;
	const rows = q.data.orders.filter((o) => !venue || o.slug === venue);
	return (
		<>
			<PageTitle
				title="Rekonsiliasi"
				description="Periksa nominal dan referensi transfer sebelum mengonfirmasi pembayaran."
			/>
			<div className="mb-6 grid gap-3 sm:grid-cols-3">
				<Metric
					label="Nilai menunggu verifikasi"
					value={rupiah(
						rows
							.filter((o) => o.status === "pending")
							.reduce((sum, o) => sum + o.amount, 0),
					)}
				/>
				<Metric
					label="Invoice tertunda"
					value={rows.filter((o) => o.status === "pending").length}
				/>
				<Metric
					label="Kasus terbuka di platform"
					value={q.data.cases.filter((c) => c.status !== "resolved").length}
				/>
			</div>
			<Grid>
				<Card title="Invoice langganan">
					{!rows.length && <Empty title="Belum ada invoice" />}
					{rows.map((o) => (
						<div className="grid gap-2 border-b border-border pb-4" key={o.id}>
							<strong>
								{o.name} · {rupiah(o.amount)}
							</strong>
							<p>
								{stamp(o.at)} · {o.status}
							</p>
							<small>{o.id}</small>
							{o.status === "pending" && (
								<Form
									submit="Verifikasi pembayaran"
									save={() => confirm.mutateAsync({ id: o.id })}
								>
									<Check label="Dana dan referensi sudah sesuai" required />
								</Form>
							)}
						</div>
					))}
				</Card>
				<Card title="Kasus pembayaran">
					{!q.data.cases.length && <Empty title="Tidak ada kasus" />}
					{q.data.cases.map((c) => (
						<div key={c.id}>
							<strong>
								{c.venue} · {c.status}
							</strong>
							<p>
								{c.reason} · {c.payment}
							</p>
							{c.status !== "resolved" && (
								<Form
									submit="Tandai selesai"
									save={(f) =>
										resolve.mutateAsync({ id: c.id, reason: val(f, "reason") })
									}
								>
									<Input label="Catatan penyelesaian" name="reason" required />
								</Form>
							)}
						</div>
					))}
				</Card>
				{plans.data.map((p) => (
					<Card title={p.name} key={p.name}>
						<Form
							save={(f) =>
								save.mutateAsync({
									plan: p.name,
									instructions: val(f, "instructions"),
								})
							}
						>
							<Input
								label="Instruksi transfer untuk invoice baru"
								name="instructions"
								defaultValue={p.instructions ?? ""}
							/>
						</Form>
					</Card>
				))}
			</Grid>
		</>
	);
}
export function AuditPage({ venue }: { venue?: string }) {
	const t = useTRPC(),
		q = useQuery(t.management.audit.queryOptions());
	if (!q.data) return <Loading error={q.isError} />;
	const rows = q.data.filter((a) => !venue || a.slug === venue);
	return (
		<>
			<PageTitle title="Log audit" />
			{!rows.length && <Empty title="Belum ada aktivitas" />}
			<div className="grid gap-3">
				{rows.map((a) => (
					<Card title={a.action} key={a.id}>
						<p>
							{a.venue} · {a.actor ?? "Sistem"} · {stamp(a.at)}
						</p>
						<details>
							<summary>Detail</summary>
							<pre className="whitespace-pre-wrap break-all text-xs">
								{JSON.stringify(a.details, null, 2)}
							</pre>
						</details>
					</Card>
				))}
			</div>
		</>
	);
}

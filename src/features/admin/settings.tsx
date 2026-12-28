"use client";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import {
	Card,
	Grid,
	Input,
	Check,
	Form,
	val,
	Loading,
	useInventory,
	useSlug,
	stamp,
} from "@/ui/live";
import {
	PageTitle,
	ActionLink,
	Field,
	inputClass,
	Notice,
	Empty,
} from "@/ui/primitives";
import { rupiah } from "@/lib/display";
import { Subscription } from "@/features/public/checkout";

export function VenueSettings() {
	const q = useInventory(),
		t = useTRPC(),
		save = useMutation(t.catalog.settings.mutationOptions()),
		slug = useSlug();
	if (!q.data) return <Loading error={q.isError} />;
	const v = q.data.venue;
	return (
		<>
			<PageTitle
				title="Profil dan kebijakan venue"
				description={v.name}
				action={<ActionLink href={`/venue/${slug}`}>Halaman publik</ActionLink>}
			/>
			<Form
				save={(f) =>
					save.mutateAsync({
						slug,
						name: val(f, "name"),
						address: val(f, "address"),
						timezone: val(f, "timezone"),
						phone: val(f, "phone"),
						cover: val(f, "cover"),
						facilities: val(f, "facilities"),
						description: val(f, "description"),
						rules: val(f, "rules"),
						changeCutoffHours: Number(val(f, "cutoff")),
						transferInstructions: val(f, "transfer"),
						payAtVenue: f.has("pay"),
						published: f.has("public"),
					})
				}
			>
				<Grid>
					<Card title="Informasi publik">
						<Input
							label="Nama venue"
							name="name"
							defaultValue={v.name}
							required
						/>
						<Input
							label="Alamat"
							name="address"
							defaultValue={v.address ?? ""}
						/>
						<Input
							label="Nomor WhatsApp"
							name="phone"
							defaultValue={v.phone ?? ""}
						/>
						<Input
							label="Foto sampul HTTPS atau path /courts/"
							name="cover"
							defaultValue={v.cover ?? ""}
						/>
						<Input
							label="Deskripsi"
							name="description"
							defaultValue={v.description ?? ""}
						/>
						<Input
							label="Fasilitas"
							name="facilities"
							defaultValue={v.facilities ?? ""}
						/>
						<Check
							label="Publikasikan venue"
							name="public"
							defaultChecked={v.status === "active"}
						/>
					</Card>
					<Card title="Jadwal dan pembayaran">
						<Field label="Zona waktu">
							<select
								name="timezone"
								className={inputClass}
								defaultValue={v.timezone}
							>
								{Intl.supportedValuesOf("timeZone").map((z) => (
									<option key={z}>{z}</option>
								))}
							</select>
						</Field>
						<Input
							label="Aturan bermain"
							name="rules"
							defaultValue={v.rules ?? ""}
						/>
						<Input
							label="Batas perubahan (jam)"
							type="number"
							min={0}
							max={720}
							name="cutoff"
							defaultValue={v.changeCutoffHours}
							required
						/>
						<Check
							label="Terima pembayaran di venue"
							name="pay"
							defaultChecked={v.payAtVenue}
						/>
						<Field
							label="Instruksi transfer"
							hint="Kosongkan untuk menonaktifkan transfer."
						>
							<textarea
								className={inputClass}
								name="transfer"
								defaultValue={v.transferInstructions ?? ""}
							/>
						</Field>
					</Card>
				</Grid>
			</Form>
		</>
	);
}
export function TeamPage() {
	const t = useTRPC(),
		slug = useSlug(),
		q = useQuery(t.community.team.queryOptions({ slug })),
		invite = useMutation(t.community.invite.mutationOptions()),
		revoke = useMutation(t.community.revoke.mutationOptions());
	const [link, setLink] = useState("");
	if (!q.data) return <Loading error={q.isError} />;
	return (
		<>
			<PageTitle title="Staf dan undangan" />
			<Grid>
				<Card title="Anggota tim">
					{q.data.people.map((p) => (
						<div key={p.id} className="grid gap-2">
							<strong>
								{p.name} · {p.role}
							</strong>
							{p.role === "staff" && (
								<Form
									submit="Cabut akses"
									save={() => revoke.mutateAsync({ slug, id: p.id })}
								/>
							)}
						</div>
					))}
				</Card>
				<Card title="Undang staf">
					<Form
						reset
						submit="Buat tautan undangan"
						save={async (f) => {
							const token = await invite.mutateAsync({
								slug,
								email: val(f, "email"),
							});
							setLink(
								`${location.origin}/masuk?next=${encodeURIComponent(`/akun/profil?undangan=${token}`)}`,
							);
						}}
					>
						<Input type="email" name="email" label="Email staf" required />
					</Form>
					{link && (
						<Notice>
							Bagikan tautan ini hanya kepada penerima.{" "}
							<span className="break-all">{link}</span>
						</Notice>
					)}
					{q.data.pending.map((p) => (
						<div className="grid gap-2" key={p.id}>
							<p>
								{p.email} · sampai {stamp(p.expires)}
							</p>
							<Form
								submit="Batalkan undangan"
								save={() => revoke.mutateAsync({ slug, id: p.id })}
							/>
						</div>
					))}
				</Card>
			</Grid>
		</>
	);
}
export function VenuePayments() {
	const t = useTRPC(),
		slug = useSlug(),
		q = useQuery(t.management.payments.queryOptions({ slug })),
		members = useQuery(t.community.members.queryOptions({ slug })),
		confirm = useMutation(t.commerce.confirmMembership.mutationOptions());
	if (!q.data || !members.data)
		return <Loading error={q.isError || members.isError} />;
	const pending = members.data.filter((p) => p.status === "pending");
	return (
		<>
			<PageTitle
				title="Pembayaran"
				action={
					<ActionLink href={`/admin/${slug}/pengaturan`}>
						Atur metode
					</ActionLink>
				}
			/>
			<Grid>
				<Card title="Verifikasi pembelian paket">
					{!pending.length && <Empty title="Tidak ada tagihan menunggu" />}
					{pending.map((p) => (
						<div className="grid gap-3 border-b border-border pb-4" key={p.id}>
							<p>
								{p.name} · {p.product} · {rupiah(p.amount)}
							</p>
							<small>{p.orderId}</small>
							<Form
								submit="Aktifkan paket"
								save={() => confirm.mutateAsync({ slug, id: p.orderId })}
							>
								<Check
									label="Dana sudah diterima dan referensi sesuai"
									required
								/>
							</Form>
						</div>
					))}
				</Card>
				<Card title="Riwayat pembayaran">
					{!q.data.length && <Empty title="Belum ada pembayaran" />}
					{q.data.map((p) => (
						<div key={p.id}>
							<strong>
								{rupiah(p.amount)} · {p.status}
							</strong>
							<p>
								{p.provider} · {p.kind} · {stamp(p.at)}
							</p>
							<small>{p.order}</small>
						</div>
					))}
				</Card>
			</Grid>
		</>
	);
}
export function SubscriptionPage() {
	const t = useTRPC(),
		slug = useSlug(),
		q = useQuery(t.commerce.billing.queryOptions({ slug }));
	if (!q.data) return <Loading error={q.isError} />;
	return (
		<>
			<PageTitle title="Langganan venue" />
			<Grid>
				<Card title="Periode dan invoice">
					{q.data.trial && <p>Akhir uji coba {stamp(q.data.trial)}</p>}
					{q.data.periods.map((p) => (
						<p key={p.id}>
							{p.plan} · {stamp(p.startsAt)} – {stamp(p.endsAt)}
						</p>
					))}
					{!q.data.invoices.length && <Empty title="Belum ada invoice" />}
					{q.data.invoices.map(({ invoice: i, amount }) => (
						<ActionLink
							key={i.id}
							variant="neutral"
							href={`/checkout/langganan/status?order=${i.orderId}`}
						>
							{i.plan} · {rupiah(amount)} · {i.status}
						</ActionLink>
					))}
				</Card>
				{!q.data.invoices.some((i) => i.invoice.status === "pending") && (
					<Subscription slug={slug} />
				)}
			</Grid>
		</>
	);
}

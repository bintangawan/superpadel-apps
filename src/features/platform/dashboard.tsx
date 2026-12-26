"use client";

import { ArrowLeft, ArrowRight, Building2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { demoSlug, rupiah, toneFor, venueName } from "@/features/demo/data";
import { Dialog, FormPanel, Records } from "@/ui/interactive";
import {
	ActionLink,
	Badge,
	Button,
	Empty,
	Field,
	inputClass,
	KeyValues,
	Metric,
	Notice,
	PageTitle,
	SectionTitle,
	Surface,
} from "@/ui/primitives";

const venueRows = [
	{
		id: demoSlug,
		name: venueName,
		city: "Jakarta Selatan",
		owner: "Sarah Mahendra",
		contact: "sarah@example.test",
		plan: "Pro",
		status: "Aktif",
		setup: "Siap",
		expires: "31 Januari 2027",
		cases: 1,
	},
	{
		id: "baseline-padel",
		name: "Baseline Padel Club",
		city: "Tangerang Selatan",
		owner: "Aditya Putra",
		contact: "aditya@example.test",
		plan: "Basic",
		status: "Menunggu transfer",
		setup: "Onboarding",
		expires: "Belum aktif",
		cases: 1,
	},
	{
		id: "sunset-padel",
		name: "Sunset Padel Studio",
		city: "Bandung",
		owner: "Farah Anindya",
		contact: "farah@example.test",
		plan: "Basic",
		status: "Kedaluwarsa",
		setup: "Siap",
		expires: "15 Januari 2027",
		cases: 0,
	},
];

export function PlatformVenues() {
	const count = venueRows.filter((venue) => venue.status === "Aktif").length;
	return (
		<>
			<PageTitle
				title="Venue terdaftar"
				description="Pantau onboarding, langganan, dan kasus yang perlu ditangani."
			/>
			<div className="mb-4 grid grid-cols-2 gap-2.5 md:grid-cols-4">
				<Metric label="Total venue" value={venueRows.length} />
				<Metric label="Langganan aktif" value={count} />
				<Metric
					label="Onboarding"
					value={
						venueRows.filter((venue) => venue.setup === "Onboarding").length
					}
				/>
				<Metric
					label="Kasus terbuka"
					value={venueRows.reduce((sum, venue) => sum + venue.cases, 0)}
				/>
			</div>
			<Records
				columns={["Venue", "Paket", "Langganan", "Onboarding", "Kasus", "Aksi"]}
				search="Cari nama venue, kota, atau pemilik"
				filters={[
					{ key: "plan", label: "Semua paket", values: ["Basic", "Pro"] },
					{
						key: "status",
						label: "Semua langganan",
						values: ["Aktif", "Menunggu transfer", "Kedaluwarsa"],
					},
					{
						key: "setup",
						label: "Status onboarding",
						values: ["Siap", "Onboarding"],
					},
				]}
				rows={venueRows.map((venue) => ({
					id: venue.id,
					search: `${venue.name} ${venue.city} ${venue.owner}`,
					filters: {
						plan: venue.plan,
						status: venue.status,
						setup: venue.setup,
					},
					cells: [
						<Link
							key="name"
							href={`/platform/venue/${venue.id}`}
							className="font-bold text-primary hover:underline"
						>
							{venue.name}
							<small className="mt-1 block font-normal text-muted">
								{venue.city}
							</small>
						</Link>,
						venue.plan,
						<Badge key="status" tone={toneFor(venue.status)}>
							{venue.status}
						</Badge>,
						venue.setup,
						venue.cases,
						<ActionLink
							key="detail"
							href={`/platform/venue/${venue.id}`}
							variant="neutral"
						>
							Detail <ArrowRight size={15} aria-hidden="true" />
						</ActionLink>,
					],
				}))}
			/>
		</>
	);
}

export function PlatformVenueDetail({ id }: { id: string }) {
	const venue = venueRows.find((item) => item.id === id);
	const [status, setStatus] = useState(venue?.status ?? "Kedaluwarsa");
	const [last, setLast] = useState("");
	const [edit, setEdit] = useState(false);
	if (!venue)
		return (
			<Surface>
				<Empty
					title="Venue tidak ditemukan"
					action={<ActionLink href="/platform/venue">Daftar venue</ActionLink>}
				/>
			</Surface>
		);
	return (
		<>
			<PageTitle
				title={venue.name}
				description={venue.city}
				action={
					<Button onClick={() => setEdit(true)}>Verifikasi invoice</Button>
				}
			>
				<Link
					href="/platform/venue"
					className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
				>
					<ArrowLeft size={16} aria-hidden="true" /> Venue terdaftar
				</Link>
			</PageTitle>
			{last && (
				<div className="mb-4">
					<Notice tone="success">Perubahan dicatat di pratinjau. {last}</Notice>
				</div>
			)}
			<div className="grid items-start gap-4 lg:grid-cols-[1fr_1fr]">
				<div className="grid gap-4">
					<Surface className="p-5">
						<SectionTitle
							title="Identitas venue"
							action={
								<Building2
									size={19}
									className="text-primary"
									aria-hidden="true"
								/>
							}
						/>
						<KeyValues
							rows={[
								{ label: "Pemilik", value: venue.owner },
								{ label: "Email operasional", value: venue.contact },
								{ label: "Lokasi", value: venue.city },
								{ label: "Onboarding", value: venue.setup },
							]}
						/>
					</Surface>
					<Surface className="p-5">
						<SectionTitle title="Lini masa perubahan" />
						<KeyValues
							rows={[
								{ label: "Venue didaftarkan", value: "6 Januari 2027" },
								{ label: "Paket saat ini", value: venue.plan },
								{
									label: "Catatan terakhir",
									value: last || "Belum ada penyesuaian hari ini",
								},
							]}
						/>
						<ActionLink
							href={`/platform/audit?venue=${encodeURIComponent(venue.name)}`}
							variant="neutral"
						>
							Lihat audit
						</ActionLink>
					</Surface>
				</div>
				<div className="grid gap-4">
					<Surface className="p-5">
						<SectionTitle
							title="Langganan dan invoice"
							action={<Badge tone={toneFor(status)}>{status}</Badge>}
						/>
						<KeyValues
							rows={[
								{ label: "Paket", value: venue.plan },
								{ label: "Invoice", value: "INV-2027-01" },
								{
									label: "Total bulanan",
									value: rupiah(venue.plan === "Pro" ? 275000 : 150000),
								},
								{ label: "Akhir periode", value: venue.expires },
							]}
						/>
					</Surface>
					<Surface className="p-5">
						<SectionTitle
							title="Kasus aktif"
							description={`${venue.cases} kasus perlu ditinjau.`}
						/>
						<ActionLink
							href={`/platform/rekonsiliasi?venue=${encodeURIComponent(venue.name)}`}
							variant="neutral"
							className="mt-3"
						>
							Lihat rekonsiliasi
						</ActionLink>
					</Surface>
				</div>
			</div>
			{edit && (
				<Dialog
					title="Verifikasi invoice venue"
					description={`${venue.name} · INV-2027-01`}
					onClose={() => setEdit(false)}
				>
					<FormPanel
						submit="Simpan dan catat"
						onSubmit={(data) => {
							setStatus(String(data.get("status")));
							setLast(String(data.get("reason")));
							setEdit(false);
						}}
					>
						<Field label="Status langganan">
							<select
								name="status"
								className={inputClass}
								defaultValue={status}
							>
								<option>Aktif</option>
								<option>Menunggu transfer</option>
								<option>Kedaluwarsa</option>
							</select>
						</Field>
						<Field label="Referensi dan alasan">
							<textarea name="reason" className={inputClass} required />
						</Field>
					</FormPanel>
				</Dialog>
			)}
		</>
	);
}

const initialCases = [
	{
		id: "RC-240",
		venue: venueName,
		order: "Sewa lapangan",
		ref: "PAY-1054",
		amount: 180000,
		due: "18 Jan 2027, 17.15 WIB",
		status: "Belum ditangani",
		note: "Dana masuk setelah hold dilepas.",
	},
	{
		id: "RC-241",
		venue: "Baseline Padel Club",
		order: "Langganan venue",
		ref: "INV-2027-01",
		amount: 150000,
		due: "19 Jan 2027, 23.59 WIB",
		status: "Dalam pemeriksaan",
		note: "Referensi transfer perlu dicocokkan.",
	},
	{
		id: "RC-239",
		venue: venueName,
		order: "Paket member",
		ref: "PKT-201",
		amount: 650000,
		due: "14 Jan 2027, 23.59 WIB",
		status: "Selesai",
		note: "Pembayaran sudah dicocokkan.",
	},
];

export function Reconciliation({ venue }: { venue?: string }) {
	const [cases, setCases] = useState(initialCases);
	const [review, setReview] = useState<(typeof initialCases)[number]>();
	const [notice, setNotice] = useState("");
	const visible = venue ? cases.filter((item) => item.venue === venue) : cases;
	return (
		<>
			<PageTitle
				title="Rekonsiliasi"
				description={
					venue
						? `Kasus pembayaran untuk ${venue}.`
						: "Cocokkan transaksi yang butuh verifikasi dan tindak lanjut."
				}
				action={
					venue ? (
						<ActionLink href="/platform/rekonsiliasi" variant="neutral">
							Semua venue
						</ActionLink>
					) : undefined
				}
			/>
			{notice && (
				<div className="mb-4">
					<Notice tone="success">{notice}</Notice>
				</div>
			)}
			<Records
				columns={["Kasus", "Venue", "Jenis order", "Nominal", "Status", "Aksi"]}
				search="Cari kasus atau referensi"
				filters={[
					{
						key: "venue",
						label: "Semua venue",
						values: venueRows.map((item) => item.name),
					},
					{
						key: "type",
						label: "Semua jenis order",
						values: ["Sewa lapangan", "Langganan venue", "Paket member"],
					},
					{
						key: "status",
						label: "Semua status",
						values: [
							"Belum ditangani",
							"Dalam pemeriksaan",
							"Selesai",
							"Refund diproses",
						],
					},
				]}
				rows={visible.map((item) => ({
					id: item.id,
					search: `${item.id} ${item.venue} ${item.ref}`,
					filters: { venue: item.venue, type: item.order, status: item.status },
					cells: [
						item.id,
						item.venue,
						item.order,
						rupiah(item.amount),
						<Badge key="status" tone={toneFor(item.status)}>
							{item.status}
						</Badge>,
						<Button
							key="open"
							variant="neutral"
							onClick={() => setReview(item)}
						>
							Tinjau kasus
						</Button>,
					],
				}))}
				empty="Belum ada kasus yang cocok"
			/>
			{review && (
				<Dialog
					title={review.id}
					description={`${review.venue} · ${review.order}`}
					onClose={() => setReview(undefined)}
				>
					<KeyValues
						rows={[
							{ label: "Referensi", value: review.ref },
							{ label: "Nominal", value: rupiah(review.amount) },
							{ label: "Tenggat", value: review.due },
							{ label: "Catatan", value: review.note },
							{ label: "Status saat ini", value: review.status },
						]}
					/>
					<div className="mt-3">
						<FormPanel
							submit="Simpan hasil"
							onSubmit={(data) => {
								const status = String(data.get("status"));
								const note = String(data.get("reason"));
								setCases(
									cases.map((item) =>
										item.id === review.id ? { ...item, status, note } : item,
									),
								);
								setNotice(`${review.id} ditandai ${status.toLowerCase()}.`);
								setReview(undefined);
							}}
						>
							<Field label="Hasil tindak lanjut">
								<select
									name="status"
									className={inputClass}
									defaultValue={review.status}
								>
									<option>Belum ditangani</option>
									<option>Dalam pemeriksaan</option>
									<option>Selesai</option>
									<option>Refund diproses</option>
								</select>
							</Field>
							<Field label="Alasan dan referensi">
								<textarea className={inputClass} name="reason" required />
							</Field>
						</FormPanel>
					</div>
				</Dialog>
			)}
		</>
	);
}

const auditRows = [
	{
		id: "AU-231",
		date: "18 Jan 2027",
		hour: "16.20 WIB",
		venue: venueName,
		actor: "Admin platform",
		action: "Tinjau pembayaran",
		object: "RC-240",
		before: "Belum ada kasus",
		after: "Belum ditangani",
		reason: "Pembayaran terlambat",
	},
	{
		id: "AU-230",
		date: "18 Jan 2027",
		hour: "11.35 WIB",
		venue: venueName,
		actor: "Pemilik venue",
		action: "Catat pembayaran",
		object: "SP-1042",
		before: "Rp0",
		after: "Rp66.000",
		reason: "DP diterima",
	},
	{
		id: "AU-229",
		date: "17 Jan 2027",
		hour: "14.10 WIB",
		venue: "Baseline Padel Club",
		actor: "Admin platform",
		action: "Verifikasi invoice",
		object: "INV-2027-01",
		before: "Belum aktif",
		after: "Menunggu transfer",
		reason: "Menunggu referensi pembayaran",
	},
];

export function AuditPage({
	venue,
	denied,
}: {
	venue?: string;
	denied: boolean;
}) {
	const [detail, setDetail] = useState<(typeof auditRows)[number]>();
	const list = venue
		? auditRows.filter((row) => row.venue === venue)
		: auditRows;
	if (denied)
		return (
			<Surface>
				<Empty
					title="Akses audit dibatasi"
					description="Gunakan akun yang memiliki izin melihat log audit."
					action={
						<ActionLink href="/platform/venue">
							Kembali ke daftar venue
						</ActionLink>
					}
				/>
			</Surface>
		);
	return (
		<>
			<PageTitle
				title="Audit aktivitas"
				description={
					venue
						? `Histori perubahan untuk ${venue}.`
						: "Lihat pelaku, waktu, objek, dan alasan perubahan operasional."
				}
				action={
					venue ? (
						<ActionLink href="/platform/audit" variant="neutral">
							Semua venue
						</ActionLink>
					) : undefined
				}
			/>
			<Records
				columns={["Waktu", "Venue", "Pelaku", "Aksi", "Objek", "Detail"]}
				search="Cari pelaku atau objek"
				filters={[
					{
						key: "date",
						label: "Semua tanggal",
						values: [...new Set(auditRows.map((item) => item.date))],
					},
					{
						key: "venue",
						label: "Semua venue",
						values: [...new Set(auditRows.map((item) => item.venue))],
					},
					{
						key: "actor",
						label: "Semua pelaku",
						values: [...new Set(auditRows.map((item) => item.actor))],
					},
					{
						key: "action",
						label: "Semua aksi",
						values: [...new Set(auditRows.map((item) => item.action))],
					},
				]}
				rows={list.map((item) => ({
					id: item.id,
					search: `${item.id} ${item.actor} ${item.object} ${item.action}`,
					filters: {
						date: item.date,
						venue: item.venue,
						actor: item.actor,
						action: item.action,
					},
					cells: [
						`${item.date} · ${item.hour}`,
						item.venue,
						item.actor,
						item.action,
						item.object,
						<Button
							key="detail"
							variant="neutral"
							onClick={() => setDetail(item)}
						>
							Lihat perubahan
						</Button>,
					],
				}))}
			/>
			{detail && (
				<Dialog
					title={detail.action}
					description={`${detail.id} · ${detail.venue}`}
					onClose={() => setDetail(undefined)}
				>
					<KeyValues
						rows={[
							{ label: "Pelaku", value: detail.actor },
							{ label: "Waktu", value: `${detail.date} · ${detail.hour}` },
							{ label: "Objek", value: detail.object },
							{ label: "Sebelumnya", value: detail.before },
							{ label: "Sesudah", value: detail.after },
							{ label: "Alasan", value: detail.reason },
						]}
					/>
				</Dialog>
			)}
		</>
	);
}

"use client";

import { ArrowUpRight, MailPlus, QrCode, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { rupiah, toneFor, venueHref, venueName } from "@/features/demo/data";
import { Dialog, FormPanel, Records } from "@/ui/interactive";
import {
	ActionLink,
	Badge,
	Button,
	Field,
	inputClass,
	KeyValues,
	Notice,
	PageTitle,
	SectionTitle,
	Surface,
} from "@/ui/primitives";

export function VenueSettings({ view }: { view?: string }) {
	const [published, setPublished] = useState(view !== "draft");
	return (
		<>
			<PageTitle
				title="Pengaturan venue"
				description="Kelola informasi publik, kontak, dan aturan booking."
				action={
					<ActionLink href={venueHref} variant="neutral">
						Pratinjau halaman <ArrowUpRight size={16} aria-hidden="true" />
					</ActionLink>
				}
			/>
			{!published && (
				<div className="mb-4">
					<Notice tone="warning">Perubahan profil belum dipublikasikan.</Notice>
				</div>
			)}
			<div className="grid items-start gap-4 lg:grid-cols-[1.1fr_1fr]">
				<Surface className="p-5">
					<div className="mb-4">
						<SectionTitle
							title="Profil publik"
							action={
								<Badge tone={published ? "success" : "warning"}>
									{published ? "Dipublikasikan" : "Draf"}
								</Badge>
							}
						/>
					</div>
					<FormPanel
						submit="Simpan profil"
						onSubmit={() => {
							setPublished(false);
							return "Draf profil tersimpan di pratinjau.";
						}}
					>
						<Field label="Nama venue">
							<input className={inputClass} defaultValue={venueName} required />
						</Field>
						<Field label="Deskripsi">
							<textarea
								className={inputClass}
								rows={3}
								defaultValue="Lapangan indoor dan outdoor di Kemang."
							/>
						</Field>
						<Field label="Alamat">
							<input
								className={inputClass}
								defaultValue="Kemang, Jakarta Selatan"
								required
							/>
						</Field>
						<Field label="Tautan peta">
							<input
								className={inputClass}
								type="url"
								placeholder="https://maps.google.com/…"
							/>
						</Field>
						<Field label="Fasilitas">
							<input
								className={inputClass}
								defaultValue="Parkir, ruang ganti, sewa raket"
							/>
						</Field>
						<div className="grid grid-cols-2 gap-3">
							<Field label="Jam buka">
								<input
									type="time"
									className={inputClass}
									defaultValue="07:00"
									required
								/>
							</Field>
							<Field label="Jam tutup">
								<input
									type="time"
									className={inputClass}
									defaultValue="23:00"
									required
								/>
							</Field>
						</div>
						<Field label="Foto halaman venue">
							<input className={inputClass} type="file" accept="image/*" />
						</Field>
						<Field label="WhatsApp publik">
							<input className={inputClass} type="tel" placeholder="+62" />
						</Field>
					</FormPanel>
					{!published && (
						<Button
							variant="neutral"
							className="mt-3"
							onClick={() => setPublished(true)}
						>
							Publikasikan profil
						</Button>
					)}
				</Surface>
				<Surface className="p-5">
					<div className="mb-4">
						<SectionTitle title="Kebijakan booking" />
					</div>
					<FormPanel submit="Simpan kebijakan">
						<div className="grid grid-cols-2 gap-3">
							<Field label="DP (%)">
								<input
									className={inputClass}
									type="number"
									min={0}
									max={100}
									defaultValue={30}
									required
								/>
							</Field>
							<Field label="Batas perubahan (jam)">
								<input
									className={inputClass}
									type="number"
									min={0}
									defaultValue={24}
									required
								/>
							</Field>
						</div>
						<Field label="Pindah jadwal">
							<textarea
								className={inputClass}
								rows={3}
								defaultValue="Pindah jadwal paling lambat 24 jam sebelum sesi, sesuai slot yang tersedia."
							/>
						</Field>
						<Field label="Pembatalan dan refund">
							<textarea
								className={inputClass}
								rows={3}
								defaultValue="Pengembalian dana mengikuti batas pembatalan dan pembayaran yang diterima."
							/>
						</Field>
					</FormPanel>
				</Surface>
			</div>
		</>
	);
}

const seedTeam = [
	{
		id: "1",
		name: "Sarah Mahendra",
		email: "sarah@example.test",
		role: "Pemilik",
		status: "Aktif",
	},
	{
		id: "2",
		name: "Rizky Ramadhan",
		email: "rizky@example.test",
		role: "Staf",
		status: "Aktif",
	},
	{
		id: "3",
		name: "Ayu Wicaksono",
		email: "ayu@example.test",
		role: "Staf",
		status: "Menunggu undangan",
	},
];

export function TeamPage() {
	const [team, setTeam] = useState(seedTeam);
	const [edit, setEdit] = useState<(typeof seedTeam)[number] | "new">();
	const [remove, setRemove] = useState<(typeof seedTeam)[number]>();
	const [notice, setNotice] = useState("");
	const [error, setError] = useState("");
	const selected = edit !== "new" ? edit : undefined;
	function open(value: (typeof seedTeam)[number] | "new") {
		setError("");
		setEdit(value);
	}
	return (
		<>
			<PageTitle
				title="Staf dan undangan"
				description="Atur siapa yang bisa menangani kalender, pembayaran, dan pengaturan venue."
				action={
					<Button onClick={() => open("new")}>
						<MailPlus size={17} aria-hidden="true" /> Undang staf
					</Button>
				}
			/>
			{notice && (
				<div className="mb-4">
					<Notice tone="success">{notice}</Notice>
				</div>
			)}
			<Records
				columns={["Nama", "Email", "Peran", "Status", "Aksi"]}
				search="Cari nama atau email"
				filters={[
					{ key: "role", label: "Semua peran", values: ["Pemilik", "Staf"] },
				]}
				rows={team.map((person) => ({
					id: person.id,
					search: `${person.name} ${person.email}`,
					filters: { role: person.role },
					cells: [
						person.name,
						person.email,
						person.role,
						<Badge key="status" tone={toneFor(person.status)}>
							{person.status}
						</Badge>,
						person.id === "1" ? (
							<span key="owner" className="text-xs text-muted">
								Pemilik utama
							</span>
						) : (
							<div key="actions" className="flex flex-wrap gap-1">
								{person.status === "Menunggu undangan" && (
									<Button
										variant="neutral"
										onClick={() =>
											setNotice(
												"Undangan ulang dicatat di pratinjau. Email tidak dikirim.",
											)
										}
									>
										Kirim ulang
									</Button>
								)}
								<Button variant="neutral" onClick={() => open(person)}>
									Ubah akses
								</Button>
								<Button variant="ghost" onClick={() => setRemove(person)}>
									Cabut
								</Button>
							</div>
						),
					],
				}))}
			/>
			{edit && (
				<Dialog
					title={selected ? "Ubah akses staf" : "Undang staf"}
					description="Staf mengelola operasional. Pemilik juga mengelola pengaturan venue dan langganan."
					onClose={() => setEdit(undefined)}
				>
					<FormPanel
						submit={selected ? "Simpan akses" : "Buat undangan"}
						onSubmit={(data) => {
							const email = String(data.get("email")).trim();
							if (
								team.some(
									(person) =>
										person.id !== selected?.id &&
										person.email.toLowerCase() === email.toLowerCase(),
								)
							) {
								setError("Email ini sudah terdaftar.");
								return "";
							}
							const next = {
								id: selected?.id ?? String(Date.now()),
								name: String(data.get("name")).trim(),
								email,
								role: String(data.get("role")),
								status: selected?.status ?? "Menunggu undangan",
							};
							setTeam(
								selected
									? team.map((person) =>
											person.id === selected.id ? next : person,
										)
									: [...team, next],
							);
							setEdit(undefined);
							setNotice(
								selected
									? "Akses diperbarui di pratinjau."
									: "Undangan dicatat di pratinjau. Email tidak dikirim.",
							);
						}}
					>
						<Field label="Nama staf">
							<input
								name="name"
								className={inputClass}
								defaultValue={selected?.name}
								required
							/>
						</Field>
						<Field label="Email">
							<input
								type="email"
								name="email"
								className={inputClass}
								defaultValue={selected?.email}
								required
							/>
						</Field>
						<Field label="Peran">
							<select
								name="role"
								className={inputClass}
								defaultValue={selected?.role ?? "Staf"}
							>
								<option>Staf</option>
								<option>Pemilik</option>
							</select>
						</Field>
						{error && <Notice tone="danger">{error}</Notice>}
					</FormPanel>
				</Dialog>
			)}
			{remove && (
				<Dialog
					title="Cabut akses staf?"
					description={`${remove.name} tidak dapat lagi membuka dashboard venue.`}
					onClose={() => setRemove(undefined)}
				>
					<Button
						variant="danger"
						onClick={() => {
							setTeam(team.filter((person) => person.id !== remove.id));
							setRemove(undefined);
							setNotice("Akses dicabut di pratinjau.");
						}}
					>
						Cabut akses
					</Button>
				</Dialog>
			)}
		</>
	);
}

const seedPayments = [
	{
		id: "PAY-1052",
		ref: "SP-1042",
		type: "DP booking",
		amount: 66000,
		status: "Lunas",
		method: "QRIS",
	},
	{
		id: "PAY-1053",
		ref: "PKT-203",
		type: "Paket member",
		amount: 1200000,
		status: "Menunggu verifikasi",
		method: "Transfer",
	},
	{
		id: "PAY-1054",
		ref: "SP-1040",
		type: "Pembayaran sewa",
		amount: 180000,
		status: "Perlu tindak lanjut",
		method: "QRIS",
	},
];

export function VenuePayments() {
	const [rows, setRows] = useState(seedPayments);
	const [review, setReview] = useState<(typeof seedPayments)[number]>();
	const [notice, setNotice] = useState("");
	return (
		<>
			<PageTitle
				title="Pembayaran venue"
				description="Atur metode bayar dan cocokkan transaksi dengan reservasi."
			/>
			<div className="mb-4 grid items-start gap-4 lg:grid-cols-[1fr_1fr]">
				<Surface className="p-5">
					<div className="mb-4">
						<SectionTitle title="Pembayaran di venue" />
					</div>
					<FormPanel submit="Simpan metode">
						<label className="flex min-h-10 items-center gap-2 text-sm font-medium">
							<input
								type="checkbox"
								className="accent-primary"
								defaultChecked
							/>{" "}
							Terima pembayaran di venue
						</label>
						<Field label="DP minimum (%)">
							<input
								type="number"
								min={0}
								max={100}
								className={inputClass}
								defaultValue={30}
								required
							/>
						</Field>
						<Field label="Rekening transfer">
							<input
								className={inputClass}
								placeholder="Nama bank dan nomor rekening"
							/>
						</Field>
					</FormPanel>
				</Surface>
				<Surface className="p-5">
					<SectionTitle
						title="QRIS"
						action={<Badge tone="info">Sandbox</Badge>}
					/>
					<p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-muted">
						<QrCode
							className="shrink-0 text-primary"
							size={21}
							aria-hidden="true"
						/>{" "}
						Aktivasi QRIS produksi membutuhkan konfigurasi penyedia pembayaran.
					</p>
					<div className="mt-2">
						<KeyValues
							rows={[
								{ label: "Status penyedia", value: "Belum dikonfigurasi" },
								{
									label: "Rekonsiliasi",
									value: `${rows.filter((item) => item.status === "Perlu tindak lanjut").length} kasus`,
								},
							]}
						/>
					</div>
				</Surface>
			</div>
			{notice && (
				<div className="mb-4">
					<Notice tone="success">{notice}</Notice>
				</div>
			)}
			<Records
				columns={["Referensi", "Pesanan", "Metode", "Jumlah", "Status", "Aksi"]}
				search="Cari kode transaksi atau booking"
				filters={[
					{
						key: "status",
						label: "Semua status",
						values: [
							"Lunas",
							"Menunggu verifikasi",
							"Perlu tindak lanjut",
							"Refund diproses",
						],
					},
					{
						key: "type",
						label: "Jenis transaksi",
						values: ["DP booking", "Paket member", "Pembayaran sewa"],
					},
				]}
				rows={rows.map((row) => ({
					id: row.id,
					search: `${row.id} ${row.ref} ${row.method}`,
					filters: { status: row.status, type: row.type },
					cells: [
						row.id,
						`${row.ref} · ${row.type}`,
						row.method,
						rupiah(row.amount),
						<Badge key="status" tone={toneFor(row.status)}>
							{row.status}
						</Badge>,
						<Button
							key="detail"
							variant="neutral"
							onClick={() => setReview(row)}
						>
							Lihat detail
						</Button>,
					],
				}))}
			/>
			{review && (
				<Dialog
					title={review.id}
					description={`${review.ref} · ${review.type}`}
					onClose={() => setReview(undefined)}
				>
					<KeyValues
						rows={[
							{ label: "Jumlah", value: rupiah(review.amount) },
							{ label: "Metode", value: review.method },
							{ label: "Status", value: review.status },
						]}
					/>
					<div className="mt-3">
						<FormPanel
							submit="Simpan penanganan"
							onSubmit={(data) => {
								const status = String(data.get("next"));
								setRows(
									rows.map((row) =>
										row.id === review.id ? { ...row, status } : row,
									),
								);
								setNotice("Penanganan transaksi disimpan di pratinjau.");
								setReview(undefined);
							}}
						>
							<Field label="Tindakan">
								<select
									className={inputClass}
									name="next"
									defaultValue={review.status}
								>
									<option>Lunas</option>
									<option>Menunggu verifikasi</option>
									<option>Perlu tindak lanjut</option>
									<option>Refund diproses</option>
								</select>
							</Field>
							<Field label="Referensi atau alasan">
								<input className={inputClass} required />
							</Field>
						</FormPanel>
					</div>
				</Dialog>
			)}
		</>
	);
}

export function SubscriptionPage({ view }: { view?: string }) {
	const [action, setAction] = useState<
		"Ubah siklus" | "Akhiri langganan" | "Downgrade"
	>();
	const [cycle, setCycle] = useState("Tahunan");
	const [notice, setNotice] = useState("");
	const expired = view === "kedaluwarsa";
	const basic = view === "basic";
	const invoiceStatus =
		view === "transfer"
			? "Menunggu transfer"
			: view === "gagal"
				? "Gagal"
				: "Lunas";
	return (
		<>
			<PageTitle
				title="Langganan venue"
				description="Paket, siklus tagihan, dan invoice SuperPadel."
				action={
					<ActionLink
						href={`/checkout/langganan?paket=${basic ? "Basic" : "Pro"}`}
					>
						Perpanjang langganan <ArrowUpRight size={16} aria-hidden="true" />
					</ActionLink>
				}
			/>
			{expired && (
				<div className="mb-4">
					<Notice tone="warning">
						Langganan sudah berakhir. Perpanjang untuk membuka booking baru dan
						pengingat otomatis.
					</Notice>
				</div>
			)}
			{notice && (
				<div className="mb-4">
					<Notice tone="success">{notice}</Notice>
				</div>
			)}
			<div className="grid items-start gap-4 lg:grid-cols-[1fr_1fr]">
				<Surface className="p-5">
					<SectionTitle
						title={`SuperPadel ${basic ? "Basic" : "Pro"}`}
						action={
							<Badge tone={expired ? "danger" : "success"}>
								{expired ? "Kedaluwarsa" : "Aktif"}
							</Badge>
						}
					/>
					<p className="mt-4 text-3xl font-bold tracking-tight tabular-nums">
						{rupiah(basic ? 150000 : 275000)}
						<span className="text-sm font-normal text-muted"> /bulan</span>
					</p>
					<KeyValues
						rows={[
							{ label: "Siklus aktif", value: "Bulanan" },
							{ label: "Tanggal akhir", value: "31 Januari 2027" },
							{ label: "Cakupan", value: "Seluruh lapangan venue" },
							{
								label: "Perubahan berikutnya",
								value: notice || "Belum dijadwalkan",
							},
						]}
					/>
					<div className="mt-3 flex flex-wrap gap-2">
						<Button variant="neutral" onClick={() => setAction("Ubah siklus")}>
							Ubah siklus
						</Button>
						{basic ? (
							<ActionLink
								href="/checkout/langganan?paket=Pro&state=upgrade"
								variant="neutral"
							>
								Upgrade ke Pro
							</ActionLink>
						) : (
							<Button variant="neutral" onClick={() => setAction("Downgrade")}>
								Downgrade ke Basic
							</Button>
						)}
						<Button
							variant="ghost"
							onClick={() => setAction("Akhiri langganan")}
						>
							Akhiri langganan
						</Button>
					</div>
				</Surface>
				<Surface className="p-5">
					<SectionTitle
						title="Biaya dan ketentuan"
						action={
							<ShieldCheck
								size={20}
								className="text-primary"
								aria-hidden="true"
							/>
						}
					/>
					<KeyValues
						rows={[
							{ label: "Basic tahunan", value: rupiah(1530000) },
							{ label: "Pro tahunan", value: rupiah(2805000) },
							{ label: "Hemat tahunan", value: "15%" },
							{
								label: "Perubahan paket",
								value: basic
									? "Upgrade proporsional sejak pembayaran terverifikasi"
									: "Downgrade efektif di akhir periode",
							},
						]}
					/>
				</Surface>
			</div>
			<div className="mt-4">
				<Records
					columns={["Invoice", "Periode", "Total", "Status", "Aksi"]}
					search="Cari invoice"
					rows={[
						{
							id: "INV-2027-01",
							search: "INV-2027-01 January Januari",
							cells: [
								"INV-2027-01",
								"Januari 2027",
								rupiah(basic ? 150000 : 275000),
								<Badge key="status" tone={toneFor(invoiceStatus)}>
									{invoiceStatus}
								</Badge>,
								<ActionLink
									key="invoice"
									href={`/checkout/langganan/status?paket=${basic ? "Basic" : "Pro"}&status=${invoiceStatus === "Lunas" ? "berhasil" : invoiceStatus === "Gagal" ? "gagal" : "menunggu"}`}
									variant="neutral"
								>
									Lihat invoice
								</ActionLink>,
							],
						},
					]}
				/>
			</div>
			{action && (
				<Dialog
					title={action}
					description="Perubahan ini berlaku setelah periode aktif berakhir."
					onClose={() => setAction(undefined)}
				>
					{action === "Ubah siklus" && (
						<div className="mb-4">
							<Field label="Siklus baru">
								<select
									className={inputClass}
									value={cycle}
									onChange={(event) => setCycle(event.target.value)}
								>
									<option>Tahunan</option>
									<option>Bulanan</option>
								</select>
							</Field>
						</div>
					)}
					<Button
						variant={action === "Akhiri langganan" ? "danger" : "primary"}
						onClick={() => {
							setNotice(
								action === "Ubah siklus"
									? `Siklus ${cycle.toLowerCase()} dijadwalkan.`
									: action === "Downgrade"
										? "Basic dijadwalkan pada akhir periode."
										: "Penghentian dijadwalkan pada akhir periode.",
							);
							setAction(undefined);
						}}
					>
						Konfirmasi
					</Button>
				</Dialog>
			)}
		</>
	);
}

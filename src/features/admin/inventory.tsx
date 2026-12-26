"use client";

import { Plus } from "lucide-react";
import Image from "next/image";
import { type FormEvent, useState } from "react";
import { courts, products, rupiah } from "@/features/demo/data";
import { Dialog, FormPanel, Records } from "@/ui/interactive";
import {
	Badge,
	Button,
	Empty,
	Field,
	inputClass,
	Notice,
	PageTitle,
	Surface,
} from "@/ui/primitives";

type Court = (typeof courts)[number] & { duration?: number; lead?: number };
type Product = (typeof products)[number];

export function CourtsPage({ view }: { view?: string }) {
	const [list, setList] = useState<Court[]>(view === "kosong" ? [] : courts);
	const [editing, setEditing] = useState<Court | "new">();
	const [toggle, setToggle] = useState<Court>();
	const [notice, setNotice] = useState("");
	const selected = editing !== "new" ? editing : undefined;
	return (
		<>
			<PageTitle
				title="Lapangan"
				description="Kelola inventaris lapangan, jam buka, dan aturan pemesanan."
				action={
					<Button onClick={() => setEditing("new")}>
						<Plus size={17} aria-hidden="true" /> Tambah lapangan
					</Button>
				}
			/>
			{notice && (
				<div className="mb-4">
					<Notice tone="success">{notice}</Notice>
				</div>
			)}
			{!list.length && (
				<Surface>
					<Empty
						title="Belum ada lapangan"
						description="Tambahkan lapangan pertama untuk mulai menerima booking."
						action={
							<Button onClick={() => setEditing("new")}>Tambah lapangan</Button>
						}
					/>
				</Surface>
			)}
			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
				{list.map((court) => (
					<Surface key={court.id} className="overflow-hidden">
						<div className="relative aspect-[16/8] bg-[#17382e]">
							<Image
								src={court.image}
								alt={`Lapangan ${court.type.toLowerCase()}`}
								fill
								sizes="(max-width: 640px) 95vw, 420px"
								className="object-cover"
							/>
						</div>
						<div className="p-4">
							<div className="flex items-center justify-between gap-2">
								<h2 className="text-lg font-bold">{court.name}</h2>
								<Badge tone={court.active ? "success" : "neutral"}>
									{court.active ? "Aktif" : "Nonaktif"}
								</Badge>
							</div>
							<p className="mt-2 text-sm text-muted">
								{court.type} · {court.hours} WIB
							</p>
							<p className="mt-1 text-sm text-muted">
								Durasi minimum {court.duration ?? 60} menit · jeda{" "}
								{court.lead ?? 0} menit
							</p>
							<div className="mt-4 flex flex-wrap gap-2">
								<Button variant="neutral" onClick={() => setEditing(court)}>
									Edit
								</Button>
								<Button variant="ghost" onClick={() => setToggle(court)}>
									{court.active ? "Nonaktifkan" : "Aktifkan"}
								</Button>
							</div>
						</div>
					</Surface>
				))}
			</div>
			{editing && (
				<Dialog
					title={selected ? "Edit lapangan" : "Tambah lapangan"}
					onClose={() => setEditing(undefined)}
				>
					<FormPanel
						onSubmit={(values) => {
							const type = String(values.get("type"));
							const result = {
								id: selected?.id ?? `court-${Date.now()}`,
								name: String(values.get("name")).trim(),
								type,
								price: selected?.price ?? 220000,
								image:
									type === "Indoor"
										? "/courts/indoor.webp"
										: "/courts/outdoor.webp",
								hours:
									`${values.get("open")}–${values.get("close")}`.replaceAll(
										":",
										".",
									),
								active: selected?.active ?? true,
								duration: Number(values.get("duration")),
								lead: Number(values.get("lead")),
							};
							setList(
								selected
									? list.map((court) =>
											court.id === selected.id ? result : court,
										)
									: [...list, result],
							);
							setEditing(undefined);
							setNotice("Lapangan disimpan di pratinjau.");
						}}
					>
						<Field label="Nama lapangan">
							<input
								className={inputClass}
								name="name"
								defaultValue={selected?.name}
								required
							/>
						</Field>
						<Field label="Tipe">
							<select
								className={inputClass}
								name="type"
								defaultValue={selected?.type}
							>
								<option>Indoor</option>
								<option>Outdoor</option>
							</select>
						</Field>
						<div className="grid grid-cols-2 gap-3">
							<Field label="Jam buka">
								<input
									className={inputClass}
									name="open"
									type="time"
									defaultValue={
										selected?.hours.split("–")[0].replace(".", ":") ?? "07:00"
									}
									required
								/>
							</Field>
							<Field label="Jam tutup">
								<input
									className={inputClass}
									name="close"
									type="time"
									defaultValue={
										selected?.hours.split("–")[1].replace(".", ":") ?? "23:00"
									}
									required
								/>
							</Field>
						</div>
						<div className="grid grid-cols-2 gap-3">
							<Field label="Durasi min. (menit)">
								<input
									className={inputClass}
									type="number"
									name="duration"
									min={15}
									defaultValue={selected?.duration ?? 60}
									required
								/>
							</Field>
							<Field label="Jeda (menit)">
								<input
									className={inputClass}
									type="number"
									name="lead"
									min={0}
									defaultValue={selected?.lead ?? 0}
									required
								/>
							</Field>
						</div>
						<Field
							label="Foto lapangan"
							hint="Foto contoh digunakan di pratinjau."
						>
							<input
								name="photo"
								type="file"
								accept="image/*"
								className={inputClass}
							/>
						</Field>
					</FormPanel>
				</Dialog>
			)}
			{toggle && (
				<Dialog
					title={`${toggle.active ? "Nonaktifkan" : "Aktifkan"} ${toggle.name}?`}
					description={
						toggle.active
							? "Booking mendatang tetap tersedia untuk ditinjau. Lapangan tidak menerima booking baru."
							: "Lapangan bisa ditawarkan setelah jadwal dan tarif disiapkan."
					}
					onClose={() => setToggle(undefined)}
				>
					<Button
						variant={toggle.active ? "danger" : "primary"}
						onClick={() => {
							setList(
								list.map((court) =>
									court.id === toggle.id
										? { ...court, active: !court.active }
										: court,
								),
							);
							setToggle(undefined);
							setNotice("Status lapangan diperbarui di pratinjau.");
						}}
					>
						Konfirmasi
					</Button>
				</Dialog>
			)}
		</>
	);
}

type Rate = {
	id: string;
	name: string;
	court: string;
	kind: string;
	day: string;
	from: string;
	to: string;
	price: number;
};
const defaultRates: Rate[] = [
	{
		id: "1",
		name: "Tarif dasar",
		court: "Semua lapangan",
		kind: "Dasar",
		day: "Setiap hari",
		from: "07:00",
		to: "23:00",
		price: 140000,
	},
	{
		id: "2",
		name: "Prime time indoor",
		court: "Court 1",
		kind: "Peak",
		day: "Hari kerja",
		from: "17:00",
		to: "23:00",
		price: 220000,
	},
	{
		id: "3",
		name: "Akhir pekan outdoor",
		court: "Court 2",
		kind: "Akhir pekan",
		day: "Akhir pekan",
		from: "08:00",
		to: "20:00",
		price: 180000,
	},
];
const rateKinds = [
	"Dasar",
	"Off-peak",
	"Peak",
	"Akhir pekan",
	"Tanggal khusus",
];

export function RatesPage() {
	const [list, setList] = useState(defaultRates);
	const [editing, setEditing] = useState<Rate | "new">();
	const [price, setPrice] = useState(0);
	const [kind, setKind] = useState("Dasar");
	const [error, setError] = useState("");
	const selected = editing !== "new" ? editing : undefined;
	function open(rate: Rate | "new") {
		setEditing(rate);
		setPrice(rate === "new" ? 0 : rate.price);
		setKind(rate === "new" ? "Dasar" : rate.kind);
		setError("");
	}
	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const values = new FormData(event.currentTarget);
		const rate: Rate = {
			id: selected?.id ?? String(Date.now()),
			price,
			from: String(values.get("from")),
			to: String(values.get("to")),
			kind,
			name: String(values.get("name")),
			court: String(values.get("court")),
			day: String(values.get(kind === "Tanggal khusus" ? "date" : "day")),
		};
		if (rate.from >= rate.to) {
			setError("Jam akhir harus sesudah jam mulai.");
			return;
		}
		if (
			list.some(
				(entry) =>
					entry.id !== rate.id &&
					entry.kind === rate.kind &&
					(entry.court === rate.court ||
						[entry.court, rate.court].includes("Semua lapangan")) &&
					(entry.day === rate.day ||
						[entry.day, rate.day].includes("Setiap hari")) &&
					entry.from < rate.to &&
					rate.from < entry.to,
			)
		) {
			setError("Aturan ini bertumpuk dengan tarif berprioritas sama.");
			return;
		}
		setList(
			selected
				? list.map((row) => (row.id === rate.id ? rate : row))
				: [...list, rate],
		);
		setEditing(undefined);
	}
	return (
		<>
			<PageTitle
				title="Tarif lapangan"
				description="Atur harga dasar, peak, off-peak, akhir pekan, dan tanggal khusus."
				action={
					<Button onClick={() => open("new")}>
						<Plus size={17} aria-hidden="true" /> Tambah tarif
					</Button>
				}
			/>
			<div className="mb-4">
				<Notice>
					Prioritas tarif dimulai dari tanggal khusus, lalu aturan hari dan jam,
					kemudian tarif dasar. Perubahan berlaku untuk booking baru.
				</Notice>
			</div>
			<Records
				columns={[
					"Aturan",
					"Lapangan",
					"Jenis",
					"Hari dan waktu",
					"Per jam",
					"Aksi",
				]}
				search="Cari aturan tarif"
				filters={[{ key: "kind", label: "Semua jenis", values: rateKinds }]}
				rows={list.map((rate) => ({
					id: rate.id,
					search: `${rate.name} ${rate.court} ${rate.kind}`,
					filters: { kind: rate.kind },
					cells: [
						rate.name,
						rate.court,
						<Badge key="kind">{rate.kind}</Badge>,
						`${rate.day} · ${rate.from}–${rate.to}`,
						rupiah(rate.price),
						<Button key="edit" variant="neutral" onClick={() => open(rate)}>
							Edit
						</Button>,
					],
				}))}
			/>
			{editing && (
				<Dialog
					title={selected ? "Edit aturan tarif" : "Tambah aturan tarif"}
					description="Harga yang disimpan berlaku untuk booking berikutnya."
					onClose={() => setEditing(undefined)}
				>
					<form className="grid gap-3" onSubmit={submit}>
						<Field label="Nama aturan">
							<input
								name="name"
								className={inputClass}
								defaultValue={selected?.name}
								required
							/>
						</Field>
						<div className="grid grid-cols-2 gap-3">
							<Field label="Jenis">
								<select
									className={inputClass}
									value={kind}
									onChange={(event) => setKind(event.target.value)}
								>
									{rateKinds.map((value) => (
										<option key={value}>{value}</option>
									))}
								</select>
							</Field>
							<Field label="Lapangan">
								<select
									className={inputClass}
									name="court"
									defaultValue={selected?.court}
								>
									<option>Semua lapangan</option>
									{courts.map((court) => (
										<option key={court.id}>{court.name}</option>
									))}
								</select>
							</Field>
						</div>
						{kind === "Tanggal khusus" ? (
							<Field label="Tanggal">
								<input
									type="date"
									name="date"
									className={inputClass}
									defaultValue={
										selected?.kind === kind ? selected?.day : undefined
									}
									required
								/>
							</Field>
						) : (
							<Field label="Hari">
								<select
									className={inputClass}
									name="day"
									defaultValue={selected?.day}
								>
									<option>Setiap hari</option>
									<option>Hari kerja</option>
									<option>Akhir pekan</option>
								</select>
							</Field>
						)}
						<div className="grid grid-cols-2 gap-3">
							<Field label="Mulai">
								<input
									type="time"
									name="from"
									className={inputClass}
									defaultValue={selected?.from ?? "07:00"}
									required
								/>
							</Field>
							<Field label="Selesai">
								<input
									type="time"
									name="to"
									className={inputClass}
									defaultValue={selected?.to ?? "22:00"}
									required
								/>
							</Field>
						</div>
						<Field label="Tarif per jam (Rp)">
							<input
								type="number"
								min={1}
								className={inputClass}
								value={price || ""}
								onChange={(event) => setPrice(Number(event.target.value))}
								required
							/>
						</Field>
						<p className="text-sm font-semibold text-primary">
							Pratinjau · {rupiah(price)} per jam
						</p>
						{error && <Notice tone="danger">{error}</Notice>}
						<Button type="submit">Simpan tarif</Button>
					</form>
				</Dialog>
			)}
		</>
	);
}

export function ProductsPage() {
	const [list, setList] = useState(products);
	const [editing, setEditing] = useState<Product | "new">();
	const [toggle, setToggle] = useState<Product>();
	const [price, setPrice] = useState(0);
	const selected = editing !== "new" ? editing : undefined;
	function open(item: Product | "new") {
		setEditing(item);
		setPrice(item === "new" ? 0 : item.price);
	}
	return (
		<>
			<PageTitle
				title="Katalog paket"
				description="Atur paket jam yang dapat dibeli pemain."
				action={
					<Button onClick={() => open("new")}>
						<Plus size={17} aria-hidden="true" /> Buat paket
					</Button>
				}
			/>
			<Records
				columns={[
					"Paket",
					"Kredit",
					"Masa aktif",
					"Harga",
					"Member",
					"Status",
					"Aksi",
				]}
				search="Cari paket"
				filters={[
					{
						key: "status",
						label: "Semua status",
						values: ["Aktif", "Nonaktif"],
					},
				]}
				rows={list.map((item) => ({
					id: item.id,
					search: `${item.name} ${item.rule}`,
					filters: { status: item.active ? "Aktif" : "Nonaktif" },
					cells: [
						<span key="name">
							<strong>{item.name}</strong>
							<small className="mt-1 block text-muted">{item.rule}</small>
						</span>,
						`${item.hours} jam`,
						`${item.days} hari`,
						rupiah(item.price),
						item.members,
						<Badge key="active" tone={item.active ? "success" : "neutral"}>
							{item.active ? "Aktif" : "Nonaktif"}
						</Badge>,
						<span key="action" className="flex flex-wrap gap-1">
							<Button variant="neutral" onClick={() => open(item)}>
								Edit
							</Button>
							<Button variant="ghost" onClick={() => setToggle(item)}>
								{item.active ? "Nonaktifkan" : "Aktifkan"}
							</Button>
						</span>,
					],
				}))}
			/>
			{editing && (
				<Dialog
					title={selected ? "Edit paket" : "Buat paket member"}
					onClose={() => setEditing(undefined)}
				>
					<FormPanel
						onSubmit={(values) => {
							const item: Product = {
								id: selected?.id ?? `paket-${Date.now()}`,
								name: String(values.get("name")),
								hours: Number(values.get("hours")),
								days: Number(values.get("days")),
								price,
								rule: String(values.get("rule")),
								active: selected?.active ?? true,
								members: selected?.members ?? 0,
							};
							setList(
								selected
									? list.map((row) => (row.id === item.id ? item : row))
									: [...list, item],
							);
							setEditing(undefined);
						}}
					>
						<Field label="Nama paket">
							<input
								name="name"
								className={inputClass}
								defaultValue={selected?.name}
								required
							/>
						</Field>
						<div className="grid grid-cols-2 gap-3">
							<Field label="Kredit jam">
								<input
									type="number"
									min={1}
									name="hours"
									className={inputClass}
									defaultValue={selected?.hours ?? 10}
									required
								/>
							</Field>
							<Field label="Masa aktif (hari)">
								<input
									type="number"
									min={1}
									name="days"
									className={inputClass}
									defaultValue={selected?.days ?? 30}
									required
								/>
							</Field>
						</div>
						<Field label="Harga (Rp)">
							<input
								type="number"
								min={1}
								className={inputClass}
								value={price || ""}
								onChange={(event) => setPrice(Number(event.target.value))}
								required
							/>
						</Field>
						<Field label="Syarat lapangan dan waktu">
							<textarea
								name="rule"
								className={inputClass}
								defaultValue={selected?.rule}
								required
							/>
						</Field>
						<Surface className="bg-canvas p-3">
							<p className="text-xs font-semibold text-muted">
								Pratinjau harga paket
							</p>
							<p className="mt-1 text-lg font-bold tabular-nums">
								{rupiah(price)}
							</p>
						</Surface>
					</FormPanel>
				</Dialog>
			)}
			{toggle && (
				<Dialog
					title={`${toggle.active ? "Nonaktifkan" : "Aktifkan"} ${toggle.name}?`}
					description={
						toggle.active
							? "Penjualan baru dihentikan. Paket yang telah dibeli tetap tercatat."
							: "Paket akan ditawarkan kembali."
					}
					onClose={() => setToggle(undefined)}
				>
					<Button
						variant={toggle.active ? "danger" : "primary"}
						onClick={() => {
							setList(
								list.map((item) =>
									item.id === toggle.id
										? { ...item, active: !item.active }
										: item,
								),
							);
							setToggle(undefined);
						}}
					>
						Konfirmasi
					</Button>
				</Dialog>
			)}
		</>
	);
}

"use client";

import { MessageCircle, Pause, Play, QrCode } from "lucide-react";
import { useState } from "react";
import { toneFor } from "@/features/demo/data";
import { Dialog, Records } from "@/ui/interactive";
import {
	ActionLink,
	Badge,
	Button,
	KeyValues,
	Metric,
	Notice,
	PageTitle,
	SectionTitle,
	Surface,
} from "@/ui/primitives";
import { adminHref } from "./shell";

type Connection = "Terputus" | "Menunggu scan" | "Tersambung" | "Dijeda";
const reminderSamples = [
	{
		id: "WA-042",
		name: "Dimas Pratama",
		date: "18 Jan, 10.00 WIB",
		type: "H−7",
		status: "Terkirim",
		detail: "Perpanjangan terlacak",
	},
	{
		id: "WA-043",
		name: "Nadia Putri",
		date: "19 Jan, 10.00 WIB",
		type: "H−1",
		status: "Antre",
		detail: "Menunggu waktu kirim",
	},
	{
		id: "WA-044",
		name: "Raka Dewantara",
		date: "17 Jan, 10.00 WIB",
		type: "H−7",
		status: "Dilewati",
		detail: "Member sudah memperpanjang",
	},
	{
		id: "WA-045",
		name: "Farah Anindya",
		date: "18 Jan, 10.00 WIB",
		type: "H−1",
		status: "Dicoba",
		detail: "Hasil pengiriman belum diketahui",
	},
];

export function WhatsappPage({ view }: { view?: string }) {
	const initial: Connection =
		view === "putus" || view === "offline"
			? "Terputus"
			: view === "jeda"
				? "Dijeda"
				: "Tersambung";
	const [connection, setConnection] = useState<Connection>(initial);
	const [dialog, setDialog] = useState<"qr" | "putus">();
	const quota = view === "kuota" ? 100 : 42;
	const basic = view === "basic";
	const offline = view === "offline";
	return (
		<>
			<PageTitle
				title="WhatsApp Pro"
				description="Kelola koneksi, pengingat paket member, dan kuota pengiriman."
				action={
					<ActionLink
						href={`${adminHref}/member${quota === 100 ? "?state=kuota" : connection === "Dijeda" ? "?state=jeda" : ""}`}
						variant="neutral"
					>
						<MessageCircle size={17} aria-hidden="true" /> Daftar member
					</ActionLink>
				}
			/>
			{basic ? (
				<Surface className="max-w-2xl p-6">
					<SectionTitle
						title="Pengingat otomatis tersedia di Pro"
						description="Jadwalkan pesan perpanjangan, lihat hasil pengiriman, dan pantau sisa kuota."
					/>
					<ActionLink
						href={`${adminHref}/langganan?state=basic`}
						className="mt-4"
					>
						Lihat Pro
					</ActionLink>
				</Surface>
			) : (
				<>
					{(quota === 100 || offline || connection === "Dijeda") && (
						<div className="mb-4">
							<Notice tone="warning">
								{offline
									? "Worker WhatsApp belum tersedia di lingkungan ini."
									: quota === 100
										? "Kuota bulan ini habis. Pengingat otomatis dilanjutkan saat kuota reset dan tanggal pengingat masih berlaku."
										: "Pengiriman otomatis dijeda."}{" "}
								Pengingat manual tersedia dari daftar member yang menyetujui.
							</Notice>
						</div>
					)}
					<div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
						<Metric
							label="Percobaan terpakai"
							value={`${quota}/100`}
							detail="Per venue per bulan kalender"
						/>
						<Metric
							label="Sisa kuota"
							value={100 - quota}
							detail="Reset 1 Feb pukul 00.00 WIB"
						/>
						<Metric
							label="Perpanjangan terlacak"
							value={8}
							detail="Contoh laporan bulan ini"
						/>
						<Metric
							label="Jadwal pengingat"
							value="H−7 · H−1"
							detail="Pukul 10.00 waktu venue"
						/>
					</div>
					<div className="my-4 grid items-start gap-4 lg:grid-cols-2">
						<Surface className="p-5">
							<SectionTitle
								title="Koneksi WhatsApp Web"
								action={<Badge tone={toneFor(connection)}>{connection}</Badge>}
							/>
							<KeyValues
								rows={[
									{
										label: "Nomor venue",
										value:
											connection === "Terputus"
												? "Belum tertaut"
												: "Nomor operasional contoh",
									},
									{
										label: "Kuota bulanan",
										value: `${quota} dari 100 percobaan`,
									},
									{ label: "Reset", value: "Tanggal 1 · waktu venue" },
								]}
							/>
							<div className="mt-3 flex flex-wrap gap-2">
								{(connection === "Terputus" ||
									connection === "Menunggu scan") && (
									<Button
										disabled={offline}
										onClick={() => {
											setConnection("Menunggu scan");
											setDialog("qr");
										}}
									>
										<QrCode size={16} aria-hidden="true" /> Tautkan via QR
									</Button>
								)}
								{connection === "Tersambung" && (
									<Button
										variant="neutral"
										onClick={() => setConnection("Dijeda")}
									>
										<Pause size={16} aria-hidden="true" /> Jeda otomatisasi
									</Button>
								)}
								{connection === "Dijeda" && (
									<Button
										variant="neutral"
										onClick={() => setConnection("Tersambung")}
									>
										<Play size={16} aria-hidden="true" /> Lanjutkan
									</Button>
								)}
								{["Tersambung", "Dijeda"].includes(connection) && (
									<Button variant="ghost" onClick={() => setDialog("putus")}>
										Putus koneksi
									</Button>
								)}
							</div>
						</Surface>
						<Surface className="p-5">
							<SectionTitle
								title="Aturan pengiriman"
								description="Pengingat dikirim kepada member yang sudah menyetujui."
							/>
							<KeyValues
								rows={[
									{ label: "Maksimum", value: "2 pengingat per periode" },
									{ label: "Satu kanal", value: "1 nomor pengirim per venue" },
									{
										label: "Kondisi berhenti",
										value: "Sesi terputus, akun dibatasi, atau kuota habis",
									},
								]}
							/>
							<p className="mt-2 text-xs leading-relaxed text-muted">
								Kuota internal SuperPadel tidak menghilangkan risiko pembatasan
								dari WhatsApp.
							</p>
						</Surface>
					</div>
					<Records
						columns={["Member", "Jadwal", "Jenis", "Status", "Catatan"]}
						search="Cari nama atau kode pengingat"
						filters={[
							{
								key: "status",
								label: "Semua status",
								values: ["Terkirim", "Antre", "Dilewati", "Dicoba", "Gagal"],
							},
						]}
						rows={reminderSamples.map((item) => ({
							id: item.id,
							search: `${item.name} ${item.id}`,
							filters: { status: item.status },
							cells: [
								item.name,
								item.date,
								item.type,
								<Badge key="status" tone={toneFor(item.status)}>
									{item.status}
								</Badge>,
								item.detail,
							],
						}))}
					/>
				</>
			)}
			{dialog === "qr" && (
				<Dialog
					title="Tautkan WhatsApp Web"
					description="Buka Perangkat tertaut di ponsel dan pilih tautkan perangkat."
					onClose={() => setDialog(undefined)}
				>
					<div className="grid justify-items-center gap-2 rounded-lg bg-canvas p-5">
						<QrCode size={112} aria-hidden="true" />
						<span className="text-xs font-semibold text-muted">
							Placeholder QR · pratinjau
						</span>
					</div>
					<Button
						className="mt-4"
						onClick={() => {
							setConnection("Tersambung");
							setDialog(undefined);
						}}
					>
						Simulasikan tersambung
					</Button>
				</Dialog>
			)}
			{dialog === "putus" && (
				<Dialog
					title="Putus koneksi WhatsApp?"
					description="Pengingat otomatis berhenti. Pemakaian kuota bulan ini tetap tercatat."
					onClose={() => setDialog(undefined)}
				>
					<Button
						variant="danger"
						onClick={() => {
							setConnection("Terputus");
							setDialog(undefined);
						}}
					>
						Putuskan koneksi
					</Button>
				</Dialog>
			)}
		</>
	);
}

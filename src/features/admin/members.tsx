"use client";

import { ArrowLeft, MessageCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { dateLabel, members, rupiah, toneFor } from "@/features/demo/data";
import { Dialog, FormPanel, Records } from "@/ui/interactive";
import {
	ActionLink,
	Badge,
	Button,
	Empty,
	Field,
	inputClass,
	KeyValues,
	Notice,
	PageTitle,
	SectionTitle,
	Surface,
} from "@/ui/primitives";
import { adminHref } from "./shell";

export function MembersPage({ view }: { view?: string }) {
	const [manual, setManual] = useState<(typeof members)[number]>();
	return (
		<>
			<PageTitle
				title="Member"
				description="Cek paket, saldo jam, masa aktif, dan status pengingat."
			/>
			{(view === "kuota" || view === "jeda") && (
				<div className="mb-4">
					<Notice tone="warning">
						{view === "kuota"
							? "Kuota pengingat otomatis habis bulan ini."
							: "Pengingat otomatis dijeda."}{" "}
						Daftar member tetap bisa ditinjau untuk pengiriman manual.
					</Notice>
				</div>
			)}
			<Records
				columns={[
					"Member",
					"Paket",
					"Saldo",
					"Akhir aktif",
					"Persetujuan",
					"Perpanjangan",
					"Aksi",
				]}
				search="Cari nama atau email member"
				filters={[
					{
						key: "package",
						label: "Semua paket",
						values: ["Paket 10 Jam", "Paket 5 Jam"],
					},
					{
						key: "expires",
						label: "Masa aktif",
						values: ["Segera berakhir", "Masih aktif"],
					},
					{
						key: "renewal",
						label: "Perpanjangan",
						values: ["Belum perpanjang", "Sudah perpanjang"],
					},
				]}
				rows={members.map((member) => ({
					id: member.id,
					search: `${member.name} ${member.contact}`,
					filters: {
						package: member.product,
						expires:
							member.expiry <= "2027-01-25" ? "Segera berakhir" : "Masih aktif",
						renewal: member.renewed,
					},
					cells: [
						<Link
							className="font-bold text-primary hover:underline"
							key="name"
							href={`${adminHref}/member/${member.id}`}
						>
							{member.name}
							<small className="block text-muted">{member.contact}</small>
						</Link>,
						member.product,
						`${member.remaining} jam`,
						dateLabel(member.expiry),
						<Badge key="consent" tone={toneFor(member.consent)}>
							{member.consent}
						</Badge>,
						member.renewed,
						<Button
							key="manual"
							variant="neutral"
							disabled={member.consent !== "Aktif"}
							onClick={() => setManual(member)}
						>
							<MessageCircle size={15} aria-hidden="true" /> WA manual
						</Button>,
					],
				}))}
			/>
			{manual && (
				<Dialog
					title="Tinjau pengingat manual"
					description={`${manual.name} · ${manual.product}`}
					onClose={() => setManual(undefined)}
				>
					<p className="rounded-lg bg-canvas p-3 text-sm leading-relaxed">
						Halo {manual.name}, paket lo berlaku sampai{" "}
						{dateLabel(manual.expiry)} dengan saldo {manual.remaining} jam. Buka
						dashboard pemain untuk memperpanjang.
					</p>
					<div className="mt-4">
						<Notice>
							Pesan ini hanya contoh. Nomor di pratinjau belum terhubung.
						</Notice>
					</div>
				</Dialog>
			)}
		</>
	);
}

export function MemberDetail({ id }: { id: string }) {
	const member = members.find((item) => item.id === id);
	const [balance, setBalance] = useState(member?.remaining ?? 0);
	const [verification, setVerification] = useState("Menunggu verifikasi");
	const [action, setAction] = useState<"saldo" | "transfer">();
	const [note, setNote] = useState("");
	const [error, setError] = useState("");
	if (!member)
		return (
			<Surface>
				<Empty
					title="Member tidak ditemukan"
					action={
						<ActionLink href={`${adminHref}/member`}>Daftar member</ActionLink>
					}
				/>
			</Surface>
		);
	return (
		<>
			<PageTitle
				title={member.name}
				description={member.contact}
				action={
					<Button
						onClick={() => {
							setError("");
							setAction("saldo");
						}}
					>
						Sesuaikan saldo
					</Button>
				}
			>
				<Link
					href={`${adminHref}/member`}
					className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-primary"
				>
					<ArrowLeft size={16} aria-hidden="true" /> Member
				</Link>
			</PageTitle>
			{note && (
				<div className="mb-4">
					<Notice tone="success">{note}</Notice>
				</div>
			)}
			<div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.7fr)]">
				<Surface className="p-5">
					<SectionTitle title="Paket dan riwayat saldo" />
					<KeyValues
						rows={[
							{ label: "Paket aktif", value: member.product },
							{ label: "Sisa kredit", value: `${balance} jam` },
							{ label: "Kedaluwarsa", value: dateLabel(member.expiry) },
							{
								label: "Persetujuan WA",
								value: (
									<Badge tone={toneFor(member.consent)}>{member.consent}</Badge>
								),
							},
							{ label: "Perpanjangan", value: member.renewed },
							{
								label: "Catatan terakhir",
								value: note || "Saldo dari pemakaian booking",
							},
						]}
					/>
				</Surface>
				<div className="grid gap-4">
					<Surface className="p-5">
						<SectionTitle title="Pembelian paket" />
						<KeyValues
							rows={[
								{
									label: "Nilai transfer",
									value: rupiah(
										member.product === "Paket 10 Jam" ? 1200000 : 650000,
									),
								},
								{
									label: "Status",
									value: (
										<Badge tone={toneFor(verification)}>{verification}</Badge>
									),
								},
							]}
						/>
						{verification !== "Lunas" && (
							<Button variant="neutral" onClick={() => setAction("transfer")}>
								Verifikasi transfer
							</Button>
						)}
					</Surface>
					<Surface className="p-5">
						<SectionTitle
							title="Riwayat pengingat"
							description={
								member.consent === "Aktif"
									? "Pengingat H−7 masuk antrean demo."
									: "Pengingat otomatis menunggu persetujuan pemain."
							}
						/>
						<ActionLink
							href={`${adminHref}/whatsapp`}
							variant="neutral"
							className="mt-3"
						>
							Buka WhatsApp Pro
						</ActionLink>
					</Surface>
				</div>
			</div>
			{action && (
				<Dialog
					title={action === "saldo" ? "Sesuaikan saldo" : "Verifikasi transfer"}
					description={member.name}
					onClose={() => setAction(undefined)}
				>
					<FormPanel
						onSubmit={(data) => {
							const reason = String(data.get("reason"));
							if (action === "saldo") {
								const difference = Number(data.get("hours"));
								if (balance + difference < 0) {
									setError("Saldo tidak boleh kurang dari nol.");
									return "";
								}
								setBalance(balance + difference);
								setNote(`Saldo diperbarui · ${reason}`);
							} else {
								setVerification("Lunas");
								setNote(`Transfer diverifikasi · ${reason}`);
							}
							setAction(undefined);
						}}
					>
						{action === "saldo" && (
							<Field
								label="Penyesuaian jam"
								hint="Gunakan angka negatif untuk mengurangi saldo."
							>
								<input
									className={inputClass}
									name="hours"
									type="number"
									required
								/>
							</Field>
						)}
						<Field
							label={
								action === "saldo" ? "Alasan penyesuaian" : "Referensi transfer"
							}
						>
							<input className={inputClass} name="reason" required />
						</Field>
						{error && <Notice tone="danger">{error}</Notice>}
					</FormPanel>
				</Dialog>
			)}
		</>
	);
}

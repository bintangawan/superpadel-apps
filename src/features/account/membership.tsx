"use client";

import { ArrowLeft, ArrowRight, Bell, Copy, Ticket } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
	products,
	rupiah,
	toneFor,
	venueHref,
	venueName,
} from "@/features/demo/data";
import { useDemo } from "@/features/demo/store";
import { Dialog, FormPanel, Tabs } from "@/ui/interactive";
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

const product = products[0];

export function AccountPackages({ view }: { view?: string }) {
	const { state } = useDemo();
	const [tab, setTab] = useState("Aktif");
	const active = tab === "Aktif";
	const none = view === "kosong";
	return (
		<>
			<PageTitle
				title="Paket saya"
				description="Lihat saldo jam main, masa aktif, dan perpanjangan paket."
				action={
					<ActionLink href={`${venueHref}/paket`}>
						Beli paket <ArrowRight size={16} aria-hidden="true" />
					</ActionLink>
				}
			/>
			<div className="mb-4">
				<Tabs options={["Aktif", "Riwayat"]} value={tab} onChange={setTab} />
			</div>
			{none ? (
				<Surface>
					<Empty
						title="Belum ada paket member"
						description="Pilih paket untuk menambah saldo jam main."
						action={
							<ActionLink href={`${venueHref}/paket`}>
								Lihat paket venue
							</ActionLink>
						}
					/>
				</Surface>
			) : (
				<div className="grid max-w-5xl gap-4 sm:grid-cols-2">
					<Surface className="overflow-hidden">
						<div className="bg-[#123d33] p-5 text-white sm:p-6">
							<div className="flex justify-between gap-3">
								<span className="flex items-center gap-1.5 text-sm font-semibold text-lime">
									<Ticket size={17} aria-hidden="true" /> {venueName}
								</span>
								<Badge tone={active ? "warning" : "neutral"}>
									{active ? "Mendekati akhir" : "Kedaluwarsa"}
								</Badge>
							</div>
							<h2 className="mt-4 text-2xl font-bold tracking-tight">
								{active ? product.name : "Paket 5 Jam"}
							</h2>
							<p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">
								{active ? state.credit : 0} jam
							</p>
							<p className="mt-1 text-sm text-white/75">
								Sisa saldo ·{" "}
								{active ? "hingga 25 Jan 2027" : "berakhir 3 Jan 2027"}
							</p>
						</div>
						<div className="flex flex-wrap gap-2 p-4">
							<ActionLink
								href={`/akun/paket/${product.id}${active ? "" : "?state=kedaluwarsa"}`}
								variant="neutral"
							>
								Detail paket
							</ActionLink>
							{active && (
								<ActionLink href={`${venueHref}/jadwal`} variant="neutral">
									Pakai paket
								</ActionLink>
							)}
							<ActionLink href={`/checkout/paket?produk=${product.id}`}>
								Perpanjang
							</ActionLink>
						</div>
					</Surface>
					{active && state.renewal && (
						<Surface className="p-5">
							<Badge tone="info">Dijadwalkan</Badge>
							<h2 className="mt-3 text-xl font-bold">Periode berikutnya</h2>
							<KeyValues
								rows={[
									{ label: "Mulai", value: "26 Januari 2027" },
									{ label: "Paket", value: product.name },
									{ label: "Kredit", value: "10 jam" },
								]}
							/>
						</Surface>
					)}
				</div>
			)}
		</>
	);
}

export function PackageDetail({ id, view }: { id: string; view?: string }) {
	const { state } = useDemo();
	const item = products.find((candidate) => candidate.id === id);
	if (!item)
		return (
			<Surface>
				<Empty
					title="Paket tidak ditemukan"
					action={<ActionLink href="/akun/paket">Paket saya</ActionLink>}
				/>
			</Surface>
		);
	const expired = view === "kedaluwarsa";
	const low = view === "saldo" || view === "habis";
	const balance = expired || low ? 0 : state.credit;
	return (
		<>
			<PageTitle
				title={item.name}
				description={venueName}
				action={
					<Badge tone={expired ? "neutral" : "success"}>
						{expired ? "Kedaluwarsa" : "Aktif"}
					</Badge>
				}
			>
				<Link
					href="/akun/paket"
					className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary"
				>
					<ArrowLeft size={15} aria-hidden="true" /> Paket saya
				</Link>
			</PageTitle>
			<div className="grid max-w-5xl items-start gap-4 md:grid-cols-[minmax(0,1fr)_340px]">
				<div className="grid gap-4">
					{(low || view === "transfer") && (
						<Notice tone={low ? "warning" : "info"}>
							{low
								? "Saldo tidak cukup untuk slot yang dipilih. Perpanjang paket untuk menambah saldo periode berikutnya."
								: "Pembelian menunggu verifikasi transfer."}
						</Notice>
					)}
					<Surface className="p-5">
						<SectionTitle title="Saldo dan masa aktif" />
						<p className="mt-4 text-4xl font-bold tracking-tight text-primary tabular-nums">
							{balance} jam <span className="text-lg text-muted">00 menit</span>
						</p>
						<KeyValues
							rows={[
								{
									label: "Masa berlaku",
									value: expired
										? "Berakhir 3 Januari 2027"
										: "Sampai 25 Januari 2027",
								},
								{
									label: "Periode berikutnya",
									value: state.renewal
										? "Mulai 26 Januari 2027"
										: "Belum diperpanjang",
								},
								{ label: "Aturan", value: item.rule },
							]}
						/>
					</Surface>
					<Surface className="p-5">
						<SectionTitle title="Riwayat kredit" />
						<KeyValues
							rows={[
								{ label: "Kredit pembelian", value: `+${item.hours} jam` },
								{ label: "Sesi latihan", value: "−2 jam" },
								{
									label: "Booking sebelumnya",
									value: `−${Math.max(0, item.hours - balance - 2)} jam`,
								},
							]}
						/>
					</Surface>
				</div>
				<Surface className="p-5">
					<SectionTitle
						title="Perpanjangan"
						description="Paket baru mulai setelah periode lama berakhir."
					/>
					<div className="my-4">
						<KeyValues
							rows={[
								{ label: "Harga paket", value: rupiah(item.price) },
								{ label: "Kredit", value: `${item.hours} jam` },
							]}
						/>
					</div>
					<div className="grid gap-2">
						<ActionLink href={`/checkout/paket?produk=${item.id}`}>
							Perpanjang paket
						</ActionLink>
						<ActionLink href={`${venueHref}/jadwal`} variant="neutral">
							Cek jadwal
						</ActionLink>
					</div>
				</Surface>
			</div>
		</>
	);
}

export function ProfilePage() {
	const { state, update } = useDemo();
	return (
		<>
			<PageTitle
				title="Profil saya"
				description="Ubah identitas dan nomor WhatsApp akun pemain."
			/>
			<div className="grid max-w-5xl items-start gap-4 md:grid-cols-[minmax(0,1fr)_310px]">
				<Surface className="p-5 sm:p-6">
					<FormPanel
						key={state.profile.email}
						onSubmit={(data) => {
							const name = String(data.get("name")).trim();
							const phone = String(data.get("phone")).trim();
							const changed = phone !== state.profile.phone;
							update((previous) => ({
								...previous,
								consent: changed ? "Nonaktif" : previous.consent,
								profile: { ...previous.profile, name, phone },
							}));
							return changed
								? "Profil tersimpan. Verifikasi nomor baru dari menu Pengingat."
								: "Profil tersimpan di pratinjau ini.";
						}}
					>
						<Field label="Nama lengkap">
							<input
								name="name"
								className={inputClass}
								defaultValue={state.profile.name}
								required
							/>
						</Field>
						<Field label="Email terverifikasi">
							<input
								name="email"
								type="email"
								className={inputClass}
								value={state.profile.email}
								readOnly
							/>
						</Field>
						<Field
							label="Nomor WhatsApp"
							hint="Gunakan kode negara, misalnya +62."
						>
							<input
								name="phone"
								type="tel"
								className={inputClass}
								defaultValue={state.profile.phone}
								pattern="[+]?[0-9]{8,16}"
								placeholder="+62"
							/>
						</Field>
					</FormPanel>
				</Surface>
				<Surface className="p-5">
					<SectionTitle
						title="Pengingat membership"
						description="Kelola persetujuan WhatsApp untuk masing-masing venue."
					/>
					<ActionLink href="/akun/pengingat" variant="neutral" className="mt-4">
						<Bell size={16} aria-hidden="true" /> Kelola pengingat
					</ActionLink>
				</Surface>
			</div>
		</>
	);
}

export function AccountReminders({ view }: { view?: string }) {
	const { state, update } = useDemo();
	const [panel, setPanel] = useState<"aktifkan" | "hentikan">();
	const [copied, setCopied] = useState(false);
	return (
		<>
			<PageTitle
				title="Pengingat WhatsApp"
				description="Lo bisa memilih ingin diingatkan sebelum paket berakhir."
			/>
			<Surface className="max-w-3xl p-5 sm:p-6">
				<SectionTitle
					title={venueName}
					description="Pengingat paket di H−7 dan H−1 pukul 10.00 WIB."
					action={<Badge tone={toneFor(state.consent)}>{state.consent}</Badge>}
				/>
				<KeyValues
					rows={[
						{
							label: "Nomor",
							value: state.profile.phone || "Belum dicantumkan",
						},
						{ label: "Persetujuan", value: state.consent },
						{ label: "Paket", value: product.name },
					]}
				/>
				{view === "offline" ? (
					<Notice tone="warning">Koneksi WhatsApp venue belum tersedia.</Notice>
				) : state.consent === "Aktif" ? (
					<Button
						variant="neutral"
						className="mt-3"
						onClick={() => setPanel("hentikan")}
					>
						Berhenti menerima pengingat
					</Button>
				) : !state.profile.phone ? (
					<ActionLink href="/akun/profil" variant="neutral" className="mt-3">
						Isi nomor WhatsApp
					</ActionLink>
				) : (
					<Button
						className="mt-3"
						onClick={() => {
							setCopied(false);
							setPanel("aktifkan");
						}}
					>
						{state.consent === "Menunggu verifikasi"
							? "Lihat kode verifikasi"
							: "Aktifkan pengingat"}
					</Button>
				)}
			</Surface>
			{panel === "hentikan" && (
				<Dialog
					title="Berhenti menerima pengingat?"
					description="Booking dan paket lo tetap bisa diakses dari dashboard."
					onClose={() => setPanel(undefined)}
				>
					<Button
						variant="danger"
						onClick={() => {
							update((previous) => ({ ...previous, consent: "Nonaktif" }));
							setPanel(undefined);
						}}
					>
						Berhenti menerima
					</Button>
				</Dialog>
			)}
			{panel === "aktifkan" && (
				<Dialog
					title="Verifikasi nomor WhatsApp"
					description="Kirim kode dari nomor lo ke kontak venue. Pratinjau ini hanya menyimulasikan verifikasi."
					onClose={() => setPanel(undefined)}
				>
					{view === "kedaluwarsa" && (
						<Notice tone="warning">
							Kode sebelumnya kedaluwarsa. Pakai kode baru di bawah.
						</Notice>
					)}
					<div className="my-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-canvas p-3">
						<code className="text-lg font-semibold">AKTIF 42816</code>
						<Button
							variant="neutral"
							onClick={async () => {
								try {
									await navigator.clipboard.writeText("AKTIF 42816");
									setCopied(true);
								} catch {
									setCopied(false);
								}
							}}
						>
							<Copy size={16} aria-hidden="true" />{" "}
							{copied ? "Disalin" : "Salin kode"}
						</Button>
					</div>
					<div className="flex flex-wrap gap-2">
						<Button
							variant="neutral"
							onClick={() => {
								update((previous) => ({
									...previous,
									consent: "Menunggu verifikasi",
								}));
								setPanel(undefined);
							}}
						>
							Simpan sebagai tertunda
						</Button>
						<Button
							onClick={() => {
								update((previous) => ({ ...previous, consent: "Aktif" }));
								setPanel(undefined);
							}}
						>
							Simulasikan verifikasi
						</Button>
					</div>
				</Dialog>
			)}
		</>
	);
}

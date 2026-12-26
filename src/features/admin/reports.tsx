"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import {
	courts,
	dateAt,
	dateLabel,
	demoDate,
	paymentLabel,
	rupiah,
} from "@/features/demo/data";
import { useDemo } from "@/features/demo/store";
import { downloadText } from "@/ui/interactive";
import {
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

function csvCell(value: string | number) {
	const text = String(value);
	const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
	return `"${safe.replaceAll('"', '""')}"`;
}

export function ReportsPage() {
	const { state } = useDemo();
	const [range, setRange] = useState("7 hari terakhir");
	const [court, setCourt] = useState("");
	const [type, setType] = useState("Semua transaksi");
	const [exported, setExported] = useState(false);
	const cutoff = dateAt(
		range === "Hari ini" ? 0 : range === "7 hari terakhir" ? -6 : -29,
	);
	const selected = state.bookings.filter(
		(item) =>
			item.date >= cutoff &&
			item.date <= demoDate &&
			(!court || item.court === court),
	);
	const bookings = selected.filter(
		(item) =>
			type === "Semua transaksi" ||
			(type === "Booking aktif" &&
				["Terkonfirmasi", "Menunggu bayar"].includes(item.status)) ||
			(type === "Pembayaran diterima" && item.paid > 0) ||
			(type === "Refund" && item.note?.startsWith("Refund")),
	);
	const active = bookings.filter(
		(item) => item.status !== "Dibatalkan" && item.status !== "Kedaluwarsa",
	);
	const total = active.reduce((sum, item) => sum + item.total, 0);
	const paid = bookings.reduce((sum, item) => sum + item.paid, 0);
	const owed = active.reduce(
		(sum, item) => sum + Math.max(0, item.total - item.paid),
		0,
	);
	const dates = Array.from(
		{ length: range === "Hari ini" ? 1 : 7 },
		(_, index) => dateAt(index - (range === "Hari ini" ? 0 : 6)),
	);
	const bars = dates.map((date) => ({
		date,
		total: bookings
			.filter((item) => item.date === date)
			.reduce((sum, item) => sum + item.paid, 0),
	}));
	const max = Math.max(1, ...bars.map((item) => item.total));
	function exportCsv() {
		const rows = [
			[
				"Kode",
				"Pelanggan",
				"Tanggal",
				"Lapangan",
				"Total",
				"Dibayar",
				"Status pembayaran",
			],
			...bookings.map((item) => [
				item.id,
				item.name,
				item.date,
				item.court,
				item.total,
				item.paid,
				paymentLabel(item),
			]),
		];
		downloadText(
			"superpadel-laporan.csv",
			rows.map((row) => row.map(csvCell).join(",")).join("\r\n"),
			"text/csv;charset=utf-8",
		);
		setExported(true);
	}
	return (
		<>
			<PageTitle
				title="Laporan venue"
				description="Pantau okupansi, nilai booking, dan penerimaan pembayaran."
				action={
					<Button onClick={exportCsv} disabled={!bookings.length}>
						<Download size={16} aria-hidden="true" /> Ekspor CSV
					</Button>
				}
			/>
			{exported && (
				<div className="mb-4">
					<Notice tone="success">
						CSV dibuat dari filter yang sedang aktif.
					</Notice>
				</div>
			)}
			<Surface className="mb-4 grid gap-3 p-4 sm:grid-cols-3">
				<Field label="Periode">
					<select
						className={inputClass}
						value={range}
						onChange={(event) => setRange(event.target.value)}
					>
						<option>Hari ini</option>
						<option>7 hari terakhir</option>
						<option>30 hari terakhir</option>
					</select>
				</Field>
				<Field label="Lapangan">
					<select
						className={inputClass}
						value={court}
						onChange={(event) => setCourt(event.target.value)}
					>
						<option value="">Semua lapangan</option>
						{courts.map((item) => (
							<option key={item.id}>{item.name}</option>
						))}
					</select>
				</Field>
				<Field label="Jenis transaksi">
					<select
						className={inputClass}
						value={type}
						onChange={(event) => setType(event.target.value)}
					>
						<option>Semua transaksi</option>
						<option>Booking aktif</option>
						<option>Pembayaran diterima</option>
						<option>Refund</option>
					</select>
				</Field>
			</Surface>
			<div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
				<Metric label="Nilai booking" value={rupiah(total)} />
				<Metric label="Pemasukan diterima" value={rupiah(paid)} />
				<Metric label="Pelunasan tertunda" value={rupiah(owed)} />
				<Metric
					label="Refund tercatat"
					value={
						bookings.filter((item) => item.note?.startsWith("Refund")).length
					}
				/>
			</div>
			<div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
				<Surface className="p-5">
					<SectionTitle
						title="Penerimaan harian"
						description="Tren 7 hari terakhir dalam periode yang dipilih."
					/>
					{!bookings.length ? (
						<Empty title="Tidak ada transaksi yang cocok" />
					) : (
						<ul className="mt-5 grid gap-2.5">
							{bars.map((bar) => (
								<li
									key={bar.date}
									className="grid grid-cols-[76px_minmax(0,1fr)_100px] items-center gap-2 text-xs"
								>
									<span className="text-muted">
										{dateLabel(bar.date).replace(" 2027", "")}
									</span>
									<span className="h-4 overflow-hidden rounded bg-canvas">
										<span
											className="block h-full rounded bg-primary"
											style={{ width: `${(bar.total / max) * 100}%` }}
										/>
									</span>
									<span className="text-right font-semibold tabular-nums">
										{rupiah(bar.total)}
									</span>
								</li>
							))}
						</ul>
					)}
				</Surface>
				<Surface className="p-5">
					<SectionTitle title="Ringkasan aktivitas" />
					<KeyValues
						rows={[
							{
								label: "Jam terpesan",
								value: `${active.reduce((sum, item) => sum + item.duration, 0)} jam`,
							},
							{ label: "Reservasi aktif", value: active.length },
							{
								label: "Sewa lunas",
								value: bookings.filter((item) => item.paid >= item.total)
									.length,
							},
							{
								label: "Penjualan paket",
								value: state.renewal
									? "1 perpanjangan demo"
									: "Belum ada penjualan demo",
							},
						]}
					/>
				</Surface>
			</div>
		</>
	);
}

"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { Input, useSlug, Loading } from "@/ui/live";
import {
	Notice,
	Button,
	Empty,
	Metric,
	PageTitle,
	Surface,
} from "@/ui/primitives";
import { downloadText } from "@/ui/interactive";
import { dateAt, rupiah } from "@/lib/display";
import { useVenueDay } from "./use-operations";

export function ReportsPage() {
	const slug = useSlug(),
		t = useTRPC();
	const [to, setTo] = useState(useVenueDay().today),
		[from, setFrom] = useState(() => dateAt(-29, to));
	const q = useQuery({
		...t.management.report.queryOptions({ slug, from, to }),
		enabled: !!from && !!to && from <= to,
		retry: false,
	});
	const rows = q.data ?? [];
	const totals = new Map<string, number>();
	for (const row of rows)
		totals.set(row.court, (totals.get(row.court) ?? 0) + Number(row.minutes));
	const utilization = [...totals].sort((a, b) => b[1] - a[1]);
	const columns = [
		"Tanggal",
		"Lapangan",
		"Booking",
		"Menit",
		"Nilai sewa",
		"Diterima",
	];
	function download() {
		const csv = [
			columns,
			...rows.map((r) => [
				r.date,
				r.court,
				r.count,
				r.minutes,
				r.total,
				r.paid,
			]),
		]
			.map((row) =>
				row
					.map((cell) => {
						const text = String(cell).replaceAll('"', '""');
						return `"${/^\s*[=+@-]/.test(text) ? "'" : ""}${text}"`;
					})
					.join(","),
			)
			.join("\r\n");
		downloadText(`${slug}-${from}-${to}.csv`, csv, "text/csv");
	}
	return (
		<>
			<PageTitle
				title="Laporan venue"
				description="Reservasi menurut tanggal main dalam zona waktu venue."
				action={
					<Button disabled={!rows.length} onClick={download}>
						Unduh CSV
					</Button>
				}
			/>
			<div className="mb-5 flex flex-wrap gap-3">
				<Input
					label="Mulai"
					type="date"
					value={from}
					onChange={(e) => setFrom(e.target.value)}
				/>
				<Input
					label="Sampai"
					type="date"
					value={to}
					onChange={(e) => setTo(e.target.value)}
				/>
			</div>
			{!from || !to || from > to ? (
				<Notice tone="warning">
					Pilih tanggal mulai dan akhir secara berurutan.
				</Notice>
			) : !q.data ? (
				<Loading error={q.isError} />
			) : !rows.length ? (
				<Empty title="Tidak ada reservasi pada periode ini" />
			) : (
				<>
					<div className="mb-5 grid gap-3 sm:grid-cols-3">
						<Metric
							label="Reservasi"
							value={rows.reduce((n, r) => n + r.count, 0)}
						/>
						<Metric
							label="Nilai sewa"
							value={rupiah(rows.reduce((n, r) => n + r.total, 0))}
						/>
						<Metric
							label="Pembayaran diterima"
							value={rupiah(rows.reduce((n, r) => n + r.paid, 0))}
						/>
					</div>
					<Surface className="mb-5 p-5">
						<h2 className="font-bold">Waktu main per lapangan</h2>
						<p className="mt-1 mb-4 text-sm text-muted">
							Urutan berdasarkan total jam reservasi pada periode yang dipilih.
						</p>
						<div className="grid gap-4">
							{utilization.map(([court, minutes]) => (
								<div key={court}>
									<div className="flex flex-wrap justify-between gap-2 text-sm">
										<span>{court}</span>
										<strong>
											{Math.floor(minutes / 60)} jam{" "}
											{minutes % 60 > 0 && `${minutes % 60} menit`}
										</strong>
									</div>
									<progress
										className="occupancy-progress h-2 w-full"
										aria-label={court}
										max={utilization[0][1] || 1}
										value={minutes}
									/>
								</div>
							))}
						</div>
					</Surface>
					<Surface className="overflow-x-auto p-4">
						<table className="responsive-table w-full text-left text-sm">
							<thead>
								<tr>
									{columns.map((c) => (
										<th className="p-2" key={c}>
											{c}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{rows.map((r) => (
									<tr key={r.date + r.court} className="border-t border-border">
										{[
											r.date,
											r.court,
											r.count,
											r.minutes,
											rupiah(r.total),
											rupiah(r.paid),
										].map((value, i) => (
											<td
												data-label={columns[i]}
												key={columns[i]}
												className="p-2"
											>
												{value}
											</td>
										))}
									</tr>
								))}
							</tbody>
						</table>
					</Surface>
				</>
			)}
		</>
	);
}

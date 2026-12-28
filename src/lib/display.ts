const idr = new Intl.NumberFormat("id-ID");
export const rupiah = (value: number) => `Rp${idr.format(value)}`;
export const timeLabel = (hour: number) =>
	`${String(hour).padStart(2, "0")}.00`;
export const dateLabel = (date: string, long = false) =>
	new Intl.DateTimeFormat("id-ID", {
		day: "numeric",
		month: long ? "long" : "short",
		year: "numeric",
		timeZone: "UTC",
		...(long ? { weekday: "long" } : {}),
	}).format(new Date(`${date}T12:00:00Z`));
export function dateAt(offset: number, reference: string) {
	const date = new Date(`${reference}T12:00:00Z`);
	date.setUTCDate(date.getUTCDate() + offset);
	return date.toISOString().slice(0, 10);
}
export const toneFor = (status: string) => {
	if (
		/Terkonfirmasi|Lunas|Aktif|Terkirim|Tersambung|Selesai|Sudah perpanjang/.test(
			status,
		)
	)
		return "success";
	if (/Kedaluwarsa|Gagal|Terputus|Dibatalkan|No-show/.test(status))
		return "danger";
	if (/Menunggu|DP|Tindak lanjut|Kuota|Tertunda/.test(status)) return "warning";
	return "neutral";
};

export const demoSlug = "rally-padel-kemang";
export const venueName = "Rally Padel Kemang";
export const venueHref = `/venue/${demoSlug}`;
export const demoDate = "2027-01-18";
export const holdDurationMs = 15 * 60_000;

export const courts = [
	{
		id: "court-1",
		name: "Court 1",
		type: "Indoor",
		price: 220000,
		image: "/courts/indoor.webp",
		hours: "07.00–23.00",
		active: true,
	},
	{
		id: "court-2",
		name: "Court 2",
		type: "Outdoor",
		price: 180000,
		image: "/courts/outdoor.webp",
		hours: "07.00–22.00",
		active: true,
	},
];

export const plans = [
	{
		name: "Basic",
		monthly: 150000,
		yearly: 1530000,
		saving: 270000,
		description: "Booking dan operasional venue sehari-hari.",
		features: [
			"Halaman booking dan kalender lapangan",
			"Pembayaran, DP, dan bukti transaksi",
			"Paket member, laporan, dan ekspor CSV",
			"Pengingat member manual",
		],
	},
	{
		name: "Pro",
		monthly: 275000,
		yearly: 2805000,
		saving: 495000,
		description: "Operasional lengkap dengan pengingat member otomatis.",
		features: [
			"Semua fitur Basic",
			"Pengingat WhatsApp H−7 dan H−1",
			"100 percobaan kirim per venue per bulan",
			"Riwayat kirim dan pelacakan perpanjangan",
		],
	},
] as const;

export const products = [
	{
		id: "paket-10-jam",
		name: "Paket 10 Jam",
		hours: 10,
		days: 30,
		price: 1200000,
		rule: "Court 1 dan Court 2 · setiap hari",
		members: 24,
		active: true,
	},
	{
		id: "paket-5-jam",
		name: "Paket 5 Jam",
		hours: 5,
		days: 30,
		price: 650000,
		rule: "Court 2 · Senin–Jumat sebelum 17.00",
		members: 12,
		active: true,
	},
];

export type BookingStatus =
	| "Terkonfirmasi"
	| "Menunggu bayar"
	| "Selesai"
	| "Dibatalkan"
	| "No-show"
	| "Kedaluwarsa";
export type Booking = {
	id: string;
	name: string;
	contact: string;
	date: string;
	start: number;
	duration: number;
	court: string;
	total: number;
	paid: number;
	status: BookingStatus;
	source: string;
	note?: string;
	holdExpiresAt?: number;
	pendingMethod?: "qris" | "dp";
};
export const seedBookings: Booking[] = [
	{
		id: "SP-1042",
		name: "Dimas Pratama",
		contact: "dimas@example.test",
		court: "Court 1",
		date: demoDate,
		start: 17,
		duration: 1,
		total: 220000,
		paid: 66000,
		status: "Terkonfirmasi",
		source: "Web",
	},
	{
		id: "SP-1043",
		name: "Nadia Putri",
		contact: "nadia@example.test",
		court: "Court 2",
		date: demoDate,
		start: 18,
		duration: 2,
		total: 360000,
		paid: 0,
		status: "Menunggu bayar",
		source: "WhatsApp",
	},
	{
		id: "SP-1044",
		name: "Raka Dewantara",
		contact: "raka@example.test",
		court: "Court 1",
		date: demoDate,
		start: 20,
		duration: 1,
		total: 220000,
		paid: 220000,
		status: "Terkonfirmasi",
		source: "Walk-in",
	},
	{
		id: "SP-1030",
		name: "Dimas Pratama",
		contact: "dimas@example.test",
		court: "Court 2",
		date: "2027-01-14",
		start: 17,
		duration: 1,
		total: 180000,
		paid: 180000,
		status: "Selesai",
		source: "Web",
	},
];
export const members = [
	{
		id: "dimas",
		name: "Dimas Pratama",
		contact: "dimas@example.test",
		product: "Paket 10 Jam",
		remaining: 4,
		expiry: "2027-01-25",
		consent: "Aktif",
		renewed: "Belum perpanjang",
	},
	{
		id: "nadia",
		name: "Nadia Putri",
		contact: "nadia@example.test",
		product: "Paket 5 Jam",
		remaining: 2,
		expiry: "2027-02-04",
		consent: "Menunggu verifikasi",
		renewed: "Belum perpanjang",
	},
	{
		id: "raka",
		name: "Raka Dewantara",
		contact: "raka@example.test",
		product: "Paket 10 Jam",
		remaining: 8,
		expiry: "2027-02-11",
		consent: "Nonaktif",
		renewed: "Sudah perpanjang",
	},
];

export const rupiah = (value: number) =>
	`Rp${new Intl.NumberFormat("id-ID").format(value)}`;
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
export function dateAt(offset: number, reference = demoDate) {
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
export const paymentLabel = (booking: Booking) =>
	booking.paid >= booking.total
		? "Lunas"
		: booking.paid
			? "DP diterima"
			: "Belum lunas";

export function slotPrice(
	court: (typeof courts)[number],
	hour: number,
	duration: number,
) {
	return Array.from(
		{ length: duration },
		(_, index) => court.price - (hour + index < 17 ? 40000 : 0),
	).reduce((total, price) => total + price, 0);
}

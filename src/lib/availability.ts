type Booking = { status: string; id: string; holdExpiresAt?: number };

type Slot = { date: string; court: string; start: number; duration: number };
type Calendar = {
	blocks: readonly Slot[];
	bookings: readonly (Slot &
		Pick<Booking, "id" | "status" | "holdExpiresAt">)[];
};

export function overlaps(
	start: number,
	duration: number,
	other: { start: number; duration: number },
) {
	return start < other.start + other.duration && other.start < start + duration;
}

export function isHoldExpired(
	booking: Pick<Booking, "status" | "holdExpiresAt">,
	now = Date.now(),
) {
	return (
		booking.status === "Menunggu bayar" &&
		booking.holdExpiresAt !== undefined &&
		booking.holdExpiresAt <= now
	);
}

export function slotStatus(
	state: Calendar,
	date: string,
	court: string,
	start: number,
	duration: number,
	skipId?: string,
	now = Date.now(),
) {
	const block = state.blocks.some(
		(item) =>
			item.date === date &&
			item.court === court &&
			overlaps(start, duration, item),
	);
	if (block) return "Diblokir";
	const booking = state.bookings.find(
		(item) =>
			item.id !== skipId &&
			!isHoldExpired(item, now) &&
			item.date === date &&
			item.court === court &&
			["Terkonfirmasi", "Menunggu bayar", "Selesai"].includes(item.status) &&
			overlaps(start, duration, item),
	);
	return booking?.status === "Menunggu bayar"
		? "Ditahan"
		: booking
			? "Penuh"
			: "Tersedia";
}

import assert from "node:assert/strict";
import test from "node:test";
import { slotStatus } from "../src/features/demo/availability.ts";

test("hold berakhir tepat pada batas waktu dan slot berurutan tidak bentrok", () => {
	const booking = {
		id: "a",
		date: "2027-01-01",
		court: "1",
		start: 10,
		duration: 1,
		status: "Menunggu bayar",
		holdExpiresAt: 100,
	};
	const state = { blocks: [], bookings: [booking] };
	const status = (start, now) =>
		slotStatus(state, booking.date, booking.court, start, 1, undefined, now);
	assert.equal(status(10, 99), "Ditahan");
	assert.equal(status(10, 100), "Tersedia");
	assert.equal(status(11, 99), "Tersedia");
});

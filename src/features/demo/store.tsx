"use client";

import {
	createContext,
	type ReactNode,
	useContext,
	useEffect,
	useState,
} from "react";
import { type Booking, seedBookings } from "./data";

type DemoState = {
	bookings: Booking[];
	blocks: {
		id: string;
		date: string;
		court: string;
		start: number;
		duration: number;
		reason: string;
	}[];
	profile: { name: string; email: string; phone: string };
	consent: "Aktif" | "Nonaktif" | "Menunggu verifikasi";
	credit: number;
	renewal: boolean;
};

const initial: DemoState = {
	bookings: seedBookings,
	blocks: [
		{
			id: "perawatan-1",
			date: "2027-01-18",
			court: "Court 2",
			start: 16,
			duration: 1,
			reason: "Perawatan lapangan",
		},
	],
	profile: { name: "Dimas Pratama", email: "dimas@example.test", phone: "" },
	consent: "Aktif",
	credit: 4,
	renewal: false,
};
const key = "superpadel-ui-preview-v1";
const Demo = createContext<{
	state: DemoState;
	update: (change: (previous: DemoState) => DemoState) => void;
} | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
	const [state, setState] = useState(initial);
	const [ready, setReady] = useState(false);
	useEffect(() => {
		try {
			const saved = localStorage.getItem(key);
			if (saved) setState({ ...initial, ...JSON.parse(saved) });
		} catch {
			// A restricted browser can still use in-memory demo state.
		}
		setReady(true);
	}, []);
	useEffect(() => {
		if (!ready) return;
		try {
			localStorage.setItem(key, JSON.stringify(state));
		} catch {
			// Persistence is optional for the demo.
		}
	}, [state, ready]);
	return (
		<Demo.Provider value={{ state, update: setState }}>
			{children}
		</Demo.Provider>
	);
}

export function useDemo() {
	const context = useContext(Demo);
	if (!context) throw new Error("DemoProvider is missing.");
	return context;
}

export function overlaps(
	start: number,
	duration: number,
	other: { start: number; duration: number },
) {
	return start < other.start + other.duration && other.start < start + duration;
}

export function slotStatus(
	state: DemoState,
	date: string,
	court: string,
	start: number,
	duration: number,
	skipId?: string,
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

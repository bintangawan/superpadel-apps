"use client";

import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useRef,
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
	const current = useRef(initial);
	useEffect(() => {
		try {
			const saved = localStorage.getItem(key);
			if (saved) {
				const restored = { ...initial, ...JSON.parse(saved) } as DemoState;
				current.current = restored;
				setState(restored);
			}
		} catch {
			// A restricted browser can still use in-memory demo state.
		}
	}, []);
	const update = useCallback((change: (previous: DemoState) => DemoState) => {
		const next = change(current.current);
		current.current = next;
		setState(next);
		try {
			localStorage.setItem(key, JSON.stringify(next));
		} catch {
			// Persistence is optional for the demo.
		}
	}, []);
	return <Demo.Provider value={{ state, update }}>{children}</Demo.Provider>;
}

export function useDemo() {
	const context = useContext(Demo);
	if (!context) throw new Error("DemoProvider is missing.");
	return context;
}

export { overlaps, isHoldExpired, slotStatus } from "./availability";

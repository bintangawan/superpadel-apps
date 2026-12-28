"use client";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useTRPC } from "@/app/providers";
import { label } from "@/features/account/detail";

import { useContext } from "react";
import { VenueZone } from "./shell";
export function useVenueDay() {
	const timeZone = useContext(VenueZone);
	return {
		timeZone,
		today: new Intl.DateTimeFormat("sv-SE", { timeZone }).format(new Date()),
	};
}
const channel: Record<string, string> = {
	web: "Web",
	phone: "Telepon",
	"walk-in": "Walk-in",
	whatsapp: "WhatsApp",
};
export function useOperations(date: string, mode: "list" | "day" | "week") {
	const trpc = useTRPC();
	const { venueSlug: slug } = useParams<{ venueSlug: string }>();
	const list = useQuery({
		...trpc.venueCalendar.list.queryOptions({
			slug,
			date: mode === "day" ? date : undefined,
		}),
		refetchInterval: 30000,
		retry: 1,
	});
	const blocks = useQuery({
		...trpc.venueCalendar.blocks.queryOptions({ slug, date }),
		enabled: mode !== "list",
		refetchInterval: 30000,
		retry: 1,
	});
	const schedule = useQuery({
		...trpc.venueCalendar.schedule.queryOptions({ slug, date, duration: 1 }),
		retry: 1,
		refetchInterval: 30000,
	});
	const bookings =
		list.data?.map((b) => ({
			...b,
			total: b.amount,
			name: b.customer ?? "Pemain",
			source: channel[b.source] ?? b.source,
			contact: b.contact ?? "",
			status: label(b.status),
		})) ?? [];
	return {
		slug,
		activePlan: schedule.data?.active,
		adminHref: `/admin/${slug}`,
		courts: schedule.data?.courts ?? [],
		state: { bookings, blocks: blocks.data ?? [] },
		error: list.isError || blocks.isError || schedule.isError,
		pending:
			list.isPending ||
			schedule.isPending ||
			(mode !== "list" && blocks.isPending),
	};
}

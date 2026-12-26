import {
	courts,
	demoDate,
	plans,
	products,
	slotPrice,
	venueName,
} from "@/features/demo/data";

export type CheckoutSearch = Record<string, string | string[] | undefined>;

export function queryValue(search: CheckoutSearch, key: string) {
	const value = search[key];
	return typeof value === "string" ? value : undefined;
}

export function checkoutData(draftId: string, search: CheckoutSearch) {
	const get = (key: string) => queryValue(search, key);
	const court = courts.find((item) => item.id === get("lapangan")) ?? courts[0];
	const selectedDate = get("tanggal") ?? demoDate;
	const date =
		/^\d{4}-\d{2}-\d{2}$/.test(selectedDate) &&
		!Number.isNaN(Date.parse(selectedDate))
			? selectedDate
			: demoDate;
	const end = court.type === "Indoor" ? 23 : 22;
	const duration = Math.min(
		3,
		Math.max(1, Math.trunc(Number(get("durasi")) || 1)),
	);
	const start = Math.min(
		end - duration,
		Math.max(7, Math.trunc(Number(get("jam")) || 17)),
	);
	const product =
		products.find((item) => item.id === get("produk")) ?? products[0];
	const plan = plans.find((item) => item.name === get("paket")) ?? plans[0];
	const yearly = get("siklus") === "tahunan";
	const kind =
		draftId === "paket" || draftId === "langganan" ? draftId : "sewa";
	const total =
		kind === "paket"
			? product.price
			: kind === "langganan"
				? yearly
					? plan.yearly
					: plan.monthly
				: slotPrice(court, start, duration);
	const title =
		kind === "paket"
			? product.name
			: kind === "langganan"
				? `Langganan ${plan.name}`
				: court.name;
	return {
		kind,
		title,
		court,
		date,
		start,
		duration,
		product,
		plan,
		yearly,
		total,
		venue: kind === "langganan" ? get("venue") || venueName : venueName,
		changed: get("state") === "berubah",
	} as const;
}

export type CheckoutOrder = ReturnType<typeof checkoutData>;

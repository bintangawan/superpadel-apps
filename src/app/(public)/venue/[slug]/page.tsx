import { notFound } from "next/navigation";
import { demoSlug } from "@/features/demo/data";
import { VenuePage } from "@/features/public/venue";
import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
export default async function Page({
	params,
	searchParams,
}: {
	params: Promise<{ slug: string }>;
	searchParams: Promise<CheckoutSearch>;
}) {
	const [{ slug }, search] = await Promise.all([params, searchParams]);
	if (slug !== demoSlug) notFound();
	return <VenuePage closed={queryValue(search, "state") === "tutup"} />;
}

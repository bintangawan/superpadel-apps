import { WhatsappPage } from "@/features/admin/whatsapp";
import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
export default async function Page({
	searchParams,
}: {
	searchParams: Promise<CheckoutSearch>;
}) {
	return <WhatsappPage view={queryValue(await searchParams, "state")} />;
}

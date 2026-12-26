import { CalendarPage } from "@/features/admin/operations";
import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
export default async function Page({
	searchParams,
}: {
	searchParams: Promise<CheckoutSearch>;
}) {
	const action = queryValue(await searchParams, "aksi");
	return <CalendarPage action={action} />;
}

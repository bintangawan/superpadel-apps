import { Register } from "@/features/public/auth";
import {
	type CheckoutSearch,
	queryValue,
} from "@/features/public/checkout-data";
export const metadata = { title: "Daftar pemain | SuperPadel" };
export default async function Page({
	searchParams,
}: {
	searchParams: Promise<CheckoutSearch>;
}) {
	return <Register next={queryValue(await searchParams, "next")} />;
}

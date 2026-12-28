import { ReservationDetail } from "@/features/admin/operations";

export default async function Page({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;

	return <ReservationDetail id={id} />;
}

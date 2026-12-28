import { VenuePage } from "@/features/public/venue";
export default async function Page({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	return (
		<VenuePage
			slug={(await params).slug}
			today={new Intl.DateTimeFormat("sv-SE", {
				timeZone: "Asia/Jakarta",
			}).format(new Date())}
		/>
	);
}

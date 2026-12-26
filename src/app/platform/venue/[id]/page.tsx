import { PlatformVenueDetail } from "@/features/platform/dashboard";
export default async function Page({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	return <PlatformVenueDetail id={(await params).id} />;
}

import { PublicPackages } from "@/features/public/catalog";
export default async function Page({
	params,
}: {
	params: Promise<{ slug: string }>;
}) {
	return <PublicPackages slug={(await params).slug} />;
}

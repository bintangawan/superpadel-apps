import { ProfilePage } from "@/features/account/membership";
export default async function Page({
	searchParams,
}: {
	searchParams: Promise<{ undangan?: string }>;
}) {
	return <ProfilePage token={(await searchParams).undangan} />;
}

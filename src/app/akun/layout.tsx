import { requirePlayer } from "@/server/access";
import type { ReactNode } from "react";
import { AccountShell } from "@/features/account/shell";
export default async function Layout({ children }: { children: ReactNode }) {
	const profile = await requirePlayer("/akun/booking");
	return <AccountShell name={profile.displayName}>{children}</AccountShell>;
}

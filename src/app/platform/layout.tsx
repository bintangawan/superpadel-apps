import { redirect } from "next/navigation";
import { requirePlayer } from "@/server/access";
import type { ReactNode } from "react";
import { AdminShell } from "@/features/admin/shell";
export default async function Layout({ children }: { children: ReactNode }) {
	if (!(await requirePlayer("/platform")).platformAdmin) redirect("/akses");
	return <AdminShell area="platform">{children}</AdminShell>;
}

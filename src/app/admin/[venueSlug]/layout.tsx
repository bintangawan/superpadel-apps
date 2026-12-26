import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { demoSlug } from "@/features/demo/data";
import { AdminShell } from "@/features/admin/shell";
export default async function Layout({
	children,
	params,
}: {
	children: ReactNode;
	params: Promise<{ venueSlug: string }>;
}) {
	if ((await params).venueSlug !== demoSlug) notFound();
	return <AdminShell>{children}</AdminShell>;
}

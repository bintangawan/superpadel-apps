"use client";

import { Bell, CalendarDays, Ticket, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { venueHref } from "@/features/demo/data";
import { useDemo } from "@/features/demo/store";
import { Brand } from "@/ui/brand";
import { ActionLink } from "@/ui/primitives";

const links = [
	{ href: "/akun/booking", label: "Booking", icon: CalendarDays },
	{ href: "/akun/paket", label: "Paket", icon: Ticket },
	{ href: "/akun/profil", label: "Profil", icon: UserRound },
	{ href: "/akun/pengingat", label: "Pengingat", icon: Bell },
];

export function AccountShell({ children }: { children: ReactNode }) {
	const path = usePathname();
	const { state } = useDemo();
	return (
		<div className="min-h-dvh">
			<header className="border-b border-border bg-surface">
				<div className="site-width flex min-h-[66px] items-center justify-between gap-2">
					<Brand />
					<div className="flex items-center gap-2 sm:gap-4">
						<ActionLink
							href={`${venueHref}/jadwal`}
							variant="neutral"
							className="!px-3"
						>
							Booking baru
						</ActionLink>
						<Link
							href="/akun/profil"
							aria-label="Buka profil"
							className="grid size-10 shrink-0 place-items-center rounded-full bg-success-surface text-sm font-bold text-primary"
						>
							{state.profile.name.trim().slice(0, 2).toUpperCase() || "SP"}
						</Link>
					</div>
				</div>
				<nav
					className="site-width flex gap-2 sm:gap-6"
					aria-label="Dashboard pemain"
				>
					{links.map(({ href, label, icon: Icon }) => {
						const active = path === href || path.startsWith(`${href}/`);
						return (
							<Link
								key={href}
								aria-current={active ? "page" : undefined}
								href={href}
								className={`flex min-h-11 min-w-0 items-center justify-center gap-1.5 border-b-2 px-1.5 text-xs font-semibold transition-colors sm:px-3 sm:text-sm ${active ? "border-primary text-primary" : "border-transparent text-muted hover:text-primary"}`}
							>
								<Icon
									size={15}
									className="hidden shrink-0 min-[350px]:block"
									aria-hidden="true"
								/>
								{label}
							</Link>
						);
					})}
				</nav>
			</header>
			<main className="site-width py-6 sm:py-9">{children}</main>
		</div>
	);
}

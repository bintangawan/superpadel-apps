"use client";

import {
	ArrowUpRight,
	BarChart3,
	Building2,
	CalendarDays,
	CircleHelp,
	ClipboardList,
	CreditCard,
	FileClock,
	LayoutDashboard,
	Menu,
	MessageCircle,
	ReceiptText,
	Settings,
	SlidersHorizontal,
	Square,
	Ticket,
	UsersRound,
	X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, type ReactNode, useState } from "react";

import { Brand } from "@/ui/brand";
import { ActionLink, Button } from "@/ui/primitives";

const venueGroups = [
	{
		title: "Operasional",
		links: [
			{ path: "", name: "Ringkasan", icon: LayoutDashboard },
			{ path: "/kalender", name: "Kalender", icon: CalendarDays },
			{ path: "/booking", name: "Reservasi", icon: ClipboardList },
			{ path: "/lapangan", name: "Lapangan", icon: Square },
			{ path: "/tarif", name: "Tarif", icon: SlidersHorizontal },
		],
	},
	{
		title: "Member & laporan",
		links: [
			{ path: "/paket", name: "Katalog paket", icon: Ticket },
			{ path: "/member", name: "Member", icon: UsersRound },
			{ path: "/laporan", name: "Laporan", icon: BarChart3 },
		],
	},
	{
		title: "Pengaturan",
		links: [
			{ path: "/pengaturan", name: "Profil venue", icon: Settings },
			{ path: "/staf", name: "Staf dan undangan", icon: UsersRound },
			{ path: "/pembayaran", name: "Pembayaran", icon: CreditCard },
			{ path: "/langganan", name: "Langganan venue", icon: ReceiptText },
			{ path: "/whatsapp", name: "WhatsApp Pro", icon: MessageCircle },
		],
	},
];
const platformGroups = [
	{
		title: "Admin platform",
		links: [
			{ path: "/venue", name: "Venue", icon: Building2 },
			{ path: "/rekonsiliasi", name: "Rekonsiliasi", icon: ReceiptText },
			{ path: "/audit", name: "Audit", icon: FileClock },
		],
	},
];

export const VenueZone = createContext<string | undefined>(undefined);
export function AdminShell({
	area = "venue",
	staff = false,
	timezone,
	slug,
	name,
	children,
}: {
	staff?: boolean;
	timezone?: string;
	slug?: string;
	name?: string;
	area?: "venue" | "platform";
	children: ReactNode;
}) {
	const path = usePathname();
	const [open, setOpen] = useState(false);
	const platform = area === "platform";
	const base = platform ? "/platform" : `/admin/${slug}`;
	const groups = platform
		? platformGroups
		: staff
			? venueGroups.slice(0, 2).map((group) => ({
					...group,
					links: group.links.filter((link) =>
						["", "/kalender", "/booking", "/member"].includes(link.path),
					),
				}))
			: venueGroups;
	const active = groups
		.flatMap((group) => group.links)
		.find((entry) =>
			entry.path
				? path === base + entry.path || path.startsWith(`${base}${entry.path}/`)
				: path === base,
		);
	const display = platform ? "Admin platform" : (name ?? slug);
	return (
		<div className="min-h-dvh lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
			<aside
				id="dashboard-navigation"
				className={`dashboard-nav text-white lg:sticky lg:top-0 lg:block lg:h-dvh lg:overflow-y-auto ${open ? "block" : "hidden"}`}
			>
				<div className="px-4 pb-5 pt-5 lg:px-5">
					<div className="mb-5 flex items-center justify-between">
						<Brand light />
						<Button
							aria-label="Tutup navigasi"
							variant="ghost"
							className="!px-2 !text-white lg:hidden"
							onClick={() => setOpen(false)}
						>
							<X size={20} />
						</Button>
					</div>
					<div className="mb-5 rounded-lg border border-white/15 bg-white/5 p-2.5">
						<p className="text-xs text-white/65">
							{platform ? "Ruang kerja" : "Venue"}
						</p>
						<p className="mt-1 text-sm font-semibold">{display}</p>
					</div>
					<nav
						aria-label={platform ? "Navigasi platform" : "Navigasi venue"}
						className="grid gap-5"
					>
						{groups.map((group) => (
							<div key={group.title}>
								<p className="mb-1.5 px-2 text-[11px] font-semibold tracking-[.13em] uppercase text-[#bad5d3]">
									{group.title}
								</p>
								<div className="grid gap-0.5">
									{group.links.map(({ path: suffix, name, icon: Icon }) => (
										<Link
											key={name}
											prefetch={false}
											href={base + suffix}
											onClick={() => setOpen(false)}
											aria-current={active?.name === name ? "page" : undefined}
											className={`flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-[13px] font-semibold transition-colors ${active?.name === name ? "bg-apricot text-[#122e2f]" : "text-white/90 hover:bg-white/10"}`}
										>
											<Icon size={17} className="shrink-0" aria-hidden="true" />
											{name}
										</Link>
									))}
								</div>
							</div>
						))}
					</nav>
					<Link
						href={"/akun/booking"}
						onClick={() => setOpen(false)}
						className="mt-5 flex items-center gap-2 border-t border-white/20 px-2 pt-4 text-xs font-semibold text-white/80 hover:text-apricot"
					>
						<CircleHelp size={15} aria-hidden="true" /> {"Akun pemain"}
					</Link>
				</div>
			</aside>
			<div className="min-w-0">
				<header className="flex min-h-[70px] flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border bg-surface px-3 py-2 sm:px-7">
					<div className="flex min-w-0 items-center gap-2 sm:gap-3">
						<Button
							type="button"
							variant="ghost"
							className="!px-2 lg:hidden"
							aria-controls="dashboard-navigation"
							aria-expanded={open}
							aria-label={open ? "Tutup menu" : "Buka menu"}
							onClick={() => setOpen(!open)}
						>
							<Menu size={21} aria-hidden="true" />
						</Button>
						<p className="min-w-0 text-sm font-semibold text-ink">
							{active?.name ?? display}
						</p>
						<span className="hidden text-sm text-muted sm:block">
							/ {display}
						</span>
					</div>
					<div className="flex gap-2">
						<ActionLink
							href={platform ? "/venue" : `/venue/${slug}`}
							variant="neutral"
							className="!px-2.5 sm:!px-3"
						>
							{platform ? "Cari venue" : "Halaman venue"}{" "}
							<ArrowUpRight size={14} aria-hidden="true" />
						</ActionLink>
					</div>
				</header>
				<main className="mx-auto max-w-[96rem] min-w-0 px-3 py-5 sm:p-7 lg:p-8">
					<VenueZone.Provider value={timezone}>{children}</VenueZone.Provider>
				</main>
			</div>
		</div>
	);
}

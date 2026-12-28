import { PublicFooter } from "./footer";
import { MenuButton } from "./menu";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { Brand } from "@/ui/brand";
import { ActionLink } from "@/ui/primitives";

export function PublicShell({ children }: { children: ReactNode }) {
	return (
		<>
			<header
				id="awal"
				className="relative z-30 border-b border-border bg-surface"
			>
				<div className="site-width flex min-h-[72px] sm:min-h-20 items-center justify-between gap-3">
					<Brand />
					<nav
						aria-label="Navigasi publik"
						className="hidden items-center gap-7 text-sm font-semibold text-muted md:flex"
					>
						<Link href="/venue" className="hover:text-primary">
							Cari venue
						</Link>
						<Link href="/#cara-kerja" className="hover:text-primary">
							Cara kerja
						</Link>
						<Link href="/#harga" className="hover:text-primary">
							Harga
						</Link>
					</nav>
					<div className="flex items-center gap-2.5 sm:gap-4">
						<Link
							href="/masuk"
							className="rounded-md text-sm font-semibold hover:text-primary"
						>
							Masuk
						</Link>
						<ActionLink
							href="/daftar"
							className="!hidden md:!inline-flex !rounded-full !px-5"
						>
							Daftar{" "}
							<ArrowUpRight
								size={15}
								className="hidden sm:block"
								aria-hidden="true"
							/>
						</ActionLink>
						<MenuButton />
					</div>
				</div>
			</header>
			{children}
			<PublicFooter />
		</>
	);
}

"use client";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
export function MenuButton() {
	const [open, setOpen] = useState(false);
	return (
		<div className="md:hidden">
			<button
				type="button"
				aria-label="Menu utama"
				aria-expanded={open}
				onClick={() => setOpen(!open)}
				className="grid size-11 place-items-center rounded-xl bg-canvas"
			>
				{open ? <X /> : <Menu />}
			</button>
			{open && (
				<nav
					aria-label="Navigasi seluler"
					className="absolute inset-x-0 top-full z-40 grid border-t border-border bg-white p-4 shadow-xl"
				>
					{[
						["/daftar", "Daftar pemain"],
						["/venue", "Cari venue"],
						["/#cara-kerja", "Cara kerja"],
						["/#harga", "Harga"],
						["/daftar-venue", "Daftar venue"],
					].map(([path, label]) => (
						<Link
							key={path}
							onClick={() => setOpen(false)}
							href={path}
							className="rounded-xl p-3 font-semibold hover:bg-canvas"
						>
							{label}
						</Link>
					))}
				</nav>
			)}
		</div>
	);
}

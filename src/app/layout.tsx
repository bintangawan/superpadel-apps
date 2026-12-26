import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";

import { DemoProvider } from "@/features/demo/store";

import { AppProviders } from "./providers";

import "./globals.css";

const inter = Inter({
	subsets: ["latin"],
	variable: "--font-inter",
	display: "swap",
});

export const metadata: Metadata = {
	title: "SuperPadel",
	description: "Booking lapangan dan pengelolaan venue padel.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="id" className={inter.variable}>
			<body className="min-h-dvh bg-canvas font-sans text-ink antialiased">
				<AppProviders>
					<DemoProvider>{children}</DemoProvider>
				</AppProviders>
			</body>
		</html>
	);
}

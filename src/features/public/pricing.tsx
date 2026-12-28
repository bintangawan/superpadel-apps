"use client";
import { useDirectory, Loading } from "@/ui/live";

import { ArrowUpRight, Check } from "lucide-react";
import { useState } from "react";
import { rupiah } from "@/lib/display";
import { Tabs } from "@/ui/interactive";
import { ActionLink } from "@/ui/primitives";

export function Pricing() {
	const [period, setPeriod] = useState("Bulanan");
	const q = useDirectory();
	const plans = q.data?.plans ?? [];
	const yearly = period === "Tahunan";
	return (
		<section
			id="harga"
			className="scroll-mt-8 border-t border-border bg-canvas py-16 sm:py-24"
		>
			<div className="site-width grid items-start gap-9 lg:grid-cols-[.82fr_1.55fr] lg:gap-16">
				<div>
					<p className="mb-3 text-sm font-semibold text-primary">
						Langganan venue
					</p>
					<h2 className="headline-balance text-4xl font-bold leading-[1.08] tracking-[-0.055em] sm:text-5xl">
						Pilih paket untuk venue kamu.
					</h2>
					<p className="mt-4 max-w-sm leading-relaxed text-muted">
						Satu langganan mencakup semua lapangan di satu venue.
					</p>
					<div className="mt-6">
						<Tabs
							options={["Bulanan", "Tahunan"]}
							value={period}
							onChange={setPeriod}
						/>
					</div>
				</div>
				<div className="grid gap-3 sm:grid-cols-2">
					{!q.data && <Loading error={q.isError} />}
					{plans.map((plan) => {
						const pro = plan.quota > 0;
						return (
							<article
								key={plan.name}
								className={`flex min-w-0 flex-col rounded-xl border p-5 sm:p-7 ${pro ? "border-[#143e33] bg-[#123d33] text-white" : "border-border bg-surface"}`}
							>
								<h3 className="text-xl font-bold tracking-tight">
									{plan.name}
								</h3>
								<p
									className={`mt-2 min-h-11 text-sm leading-relaxed ${pro ? "text-[#d4e7df]" : "text-muted"}`}
								>
									{plan.description}
								</p>
								<div className="mt-4 flex flex-wrap items-baseline gap-1">
									<strong className="text-[clamp(1.75rem,3vw,2.6rem)] tracking-[-0.065em] tabular-nums">
										{rupiah(yearly ? plan.yearly : plan.monthly)}
									</strong>
									<span
										className={`text-sm ${pro ? "text-[#d4e7df]" : "text-muted"}`}
									>
										/{yearly ? "tahun" : "bulan"}
									</span>
								</div>
								<p
									className={`mt-1 text-xs ${pro ? "text-[#d4e7df]" : "text-muted"}`}
								>
									{yearly
										? `Hemat ${rupiah(plan.monthly * 12 - plan.yearly)} · dibayar di muka`
										: "Per venue · termasuk semua lapangan"}
								</p>
								<ul
									className={`my-6 grid flex-1 content-start gap-3 border-t pt-5 text-sm ${pro ? "border-white/20" : "border-border"}`}
								>
									{[
										...plan.features,
										...(plan.quota
											? [`${plan.quota} pengingat per bulan`]
											: []),
									].map((feature) => (
										<li key={feature} className="flex items-start gap-2">
											<Check
												size={16}
												className={`mt-0.5 shrink-0 ${pro ? "text-lime" : "text-primary"}`}
												aria-hidden="true"
											/>
											{feature}
										</li>
									))}
								</ul>
								<ActionLink
									href={`/daftar-venue?paket=${plan.name}&siklus=${yearly ? "tahunan" : "bulanan"}`}
									variant={pro ? "lime" : "neutral"}
								>
									Pilih {plan.name}{" "}
									<ArrowUpRight size={16} aria-hidden="true" />
								</ActionLink>
							</article>
						);
					})}
				</div>
			</div>
		</section>
	);
}

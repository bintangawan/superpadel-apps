"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { rupiah } from "@/lib/display";
import { Form, Input, val, Card, Loading, useDirectory } from "@/ui/live";
import {
	ActionLink,
	Field,
	Notice,
	PageTitle,
	inputClass,
} from "@/ui/primitives";

export function Subscription({
	slug,
	initialPlan,
	initialCycle,
}: {
	slug?: string;
	initialPlan?: string;
	initialCycle?: string;
}) {
	const t = useTRPC(),
		q = useDirectory(),
		router = useRouter();
	const register = useMutation(t.commerce.register.mutationOptions()),
		subscribe = useMutation(t.commerce.subscribe.mutationOptions());
	const [name, setName] = useState(initialPlan),
		[yearly, setYearly] = useState(initialCycle === "tahunan");
	const key = useRef("");
	if (!q.data) return <Loading error={q.isError} />;
	const plan = q.data.plans.find((p) => p.name === name) ?? q.data.plans[0];
	if (!plan) return <Notice>Belum ada paket langganan.</Notice>;
	const expectedAmount = yearly ? plan.yearly : plan.monthly;
	return (
		<Card title={slug ? "Buat invoice langganan" : "Daftarkan venue"}>
			<Form
				submit="Buat invoice"
				save={async (f) => {
					key.current ||= crypto.randomUUID();
					const common = {
						plan: plan.name,
						yearly,
						expectedAmount,
						key: key.current,
					};
					const id = slug
						? await subscribe.mutateAsync({ ...common, slug })
						: await register.mutateAsync({
								...common,
								slug: val(f, "slug"),
								name: val(f, "name"),
								address: val(f, "address"),
								timezone: val(f, "timezone"),
							});
					router.push(`/checkout/langganan/status?order=${id}`);
				}}
			>
				{!slug && (
					<>
						<Input label="Nama venue" name="name" required />
						<Input
							label="Alamat halaman venue"
							name="slug"
							placeholder="nama-venue"
							pattern="[a-z0-9\-]+"
							required
						/>
						<Input label="Alamat" name="address" required />
						<Field label="Zona waktu">
							<select
								className={inputClass}
								name="timezone"
								defaultValue={Intl.DateTimeFormat().resolvedOptions().timeZone}
							>
								{Intl.supportedValuesOf("timeZone").map((z) => (
									<option key={z}>{z}</option>
								))}
							</select>
						</Field>
					</>
				)}
				<Field label="Paket">
					<select
						className={inputClass}
						value={plan.name}
						onChange={(e) => setName(e.target.value)}
					>
						{q.data.plans.map((p) => (
							<option key={p.name}>{p.name}</option>
						))}
					</select>
				</Field>
				<Field label="Siklus">
					<select
						className={inputClass}
						value={yearly ? "annual" : "monthly"}
						onChange={(e) => setYearly(e.target.value === "annual")}
					>
						<option value="monthly">Bulanan</option>
						<option value="annual">Tahunan</option>
					</select>
				</Field>
				<strong>Total {rupiah(expectedAmount)}</strong>
				<Notice>
					Langganan aktif setelah platform memverifikasi pembayaran.
				</Notice>
			</Form>
		</Card>
	);
}
export function VenueSignup(props: {
	initialPlan?: string;
	initialCycle?: string;
}) {
	return (
		<main className="mx-auto max-w-xl px-4 py-10">
			<Subscription {...props} />
		</main>
	);
}
export function PackageCheckout({
	slug,
	productId,
}: {
	slug: string;
	productId: string;
}) {
	const t = useTRPC(),
		router = useRouter(),
		key = useRef("");
	const q = useQuery(t.catalog.packages.queryOptions({ slug })),
		buy = useMutation(t.commerce.buy.mutationOptions());
	if (!q.data) return <Loading error={q.isError} />;
	const p = q.data.products.find((p) => p.id === productId);
	if (!p) return <Notice>Paket tidak tersedia.</Notice>;
	return (
		<Card title={p.name}>
			<p>
				{q.data.venue} · {p.minutes} menit · {p.validDays} hari
			</p>
			<strong>{rupiah(p.amount)}</strong>
			<Form
				submit="Buat tagihan paket"
				save={async () => {
					key.current ||= crypto.randomUUID();
					const id = await buy.mutateAsync({
						productId,
						expectedAmount: p.amount,
						key: key.current,
					});
					router.push(`/checkout/paket/status?order=${id}`);
				}}
			/>
		</Card>
	);
}
export function OrderStatus({ id }: { id: string }) {
	const t = useTRPC(),
		q = useQuery({
			...t.commerce.order.queryOptions({ id }),
			retry: false,
			refetchInterval: (query) =>
				query.state.data?.status === "pending" ? 30000 : false,
		});
	if (!q.data) return <Loading error={q.isError} />;
	const o = q.data;
	return (
		<>
			<PageTitle
				title={
					o.status === "paid"
						? "Pembayaran terverifikasi"
						: `Tagihan ${o.terms.name}`
				}
				description={o.venue}
			/>
			<Card title={rupiah(o.amount)}>
				<p>Referensi {o.id}</p>
				<p>
					{o.terms.name} · {o.status}
				</p>
				{o.status === "pending" && (
					<Notice>
						{o.terms.instructions ||
							"Instruksi transfer belum tersedia. Hubungi pengelola sebelum membayar."}
					</Notice>
				)}
				<ActionLink
					href={
						o.kind === "saas" ? `/admin/${o.slug}/langganan` : "/akun/paket"
					}
				>
					Lihat paket
				</ActionLink>
			</Card>
		</>
	);
}

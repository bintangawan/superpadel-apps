"use client";

import { ArrowLeft, ArrowRight, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useEffect } from "react";
import { plans, rupiah } from "@/features/demo/data";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
	ActionLink,
	Button,
	Field,
	inputClass,
	Notice,
	PageTitle,
	Surface,
} from "@/ui/primitives";

function safeNext(next?: string) {
	const path = next?.split("?")[0];
	return path &&
		/^\/(checkout|akun|admin|platform)(\/|$)/.test(path) &&
		!next?.includes("\\")
		? next
		: "/akun/booking";
}

export function SignIn({ next }: { next?: string }) {
	const router = useRouter();
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const email = String(new FormData(event.currentTarget).get("email")).trim();
		setBusy(true);
		setError("");
		try {
			sessionStorage.setItem("otp-email", email);
			const { error } = await createSupabaseBrowserClient().auth.signInWithOtp({
				email,
			});
			if (error) throw error;
			router.push(
				`/verifikasi?next=${encodeURIComponent(safeNext(next) ?? "/akun/booking")}`,
			);
		} catch {
			setError(
				"Kode belum terkirim. Periksa email atau tunggu sebentar sebelum mencoba lagi.",
			);
		} finally {
			setBusy(false);
		}
	}
	return (
		<main className="site-width grid min-h-[68vh] place-items-center py-9 sm:py-14">
			<Surface className="w-full max-w-md p-5 sm:p-8">
				<span className="mb-5 grid size-11 place-items-center rounded-lg bg-success-surface text-primary">
					<Mail size={21} aria-hidden="true" />
				</span>
				<PageTitle
					title="Masuk ke SuperPadel"
					description={
						next?.startsWith("/checkout")
							? "Verifikasi email untuk melanjutkan pilihan booking lo."
							: "Akses booking, paket, dan pengaturan akun lo."
					}
				/>
				<form onSubmit={submit} className="grid gap-4">
					<Field label="Email">
						<input
							className={inputClass}
							type="email"
							name="email"
							placeholder="nama@email.com"
							autoComplete="email"
							required
						/>
					</Field>
					{error && <Notice tone="danger">{error}</Notice>}
					<Button disabled={busy} type="submit" className="w-full">
						Lanjut dengan email <ArrowRight size={16} aria-hidden="true" />
					</Button>
					<p className="text-xs leading-relaxed text-muted">
						Kami akan mengirim kode sekali pakai ke email lo.
					</p>
				</form>
				<div className="mt-5 border-t border-border pt-4 text-sm text-muted">
					Punya venue?{" "}
					<Link
						className="font-semibold text-cobalt underline underline-offset-4"
						href="/daftar-venue"
					>
						Daftarkan venue
					</Link>
				</div>
			</Surface>
		</main>
	);
}

export function Verify({ next, view }: { next?: string; view?: string }) {
	const [email, setEmail] = useState("");
	const [busy, setBusy] = useState(false);
	useEffect(() => {
		try {
			setEmail(sessionStorage.getItem("otp-email") ?? "");
		} catch {}
	}, []);
	const [message, setMessage] = useState(
		view === "kedaluwarsa"
			? "Kode sudah kedaluwarsa. Minta kode baru untuk lanjut."
			: "",
	);
	const [error, setError] = useState(view === "kedaluwarsa");
	async function verify(code?: string) {
		if (!email || busy) return;
		setBusy(true);
		setMessage("");
		try {
			const { auth } = createSupabaseBrowserClient();
			if (!code) {
				const { error } = await auth.signInWithOtp({ email });
				if (error) throw error;
				setMessage("Kode baru sudah dikirim.");
				setError(false);
			} else {
				const { error } = await auth.verifyOtp({
					email,
					token: code,
					type: "email",
				});
				if (error) throw error;
				sessionStorage.removeItem("otp-email");
				window.location.replace(safeNext(next) ?? "/akun/booking");
			}
		} catch {
			setError(true);
			setMessage(
				code
					? "Kode tidak valid atau sudah kedaluwarsa."
					: "Tunggu sebentar sebelum meminta kode baru.",
			);
		} finally {
			setBusy(false);
		}
	}
	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		void verify(String(new FormData(event.currentTarget).get("code")));
	}
	return (
		<main className="site-width grid min-h-[68vh] place-items-center py-8">
			<Surface className="w-full max-w-md p-5 sm:p-8">
				<span className="mb-5 grid size-11 place-items-center rounded-lg bg-success-surface text-primary">
					<ShieldCheck size={22} aria-hidden="true" />
				</span>
				<PageTitle
					title={
						view === "undangan" ? "Terima undangan staf" : "Verifikasi email"
					}
					description={
						email
							? `Masukkan kode yang dikirim ke ${email}`
							: "Mulai dari halaman masuk untuk meminta kode."
					}
				/>
				<form onSubmit={submit} className="grid gap-4">
					<Field label="Kode verifikasi" hint="Cek juga folder spam.">
						<input
							className={inputClass}
							maxLength={10}
							minLength={6}
							pattern="[0-9]{6,10}"
							inputMode="numeric"
							autoComplete="one-time-code"
							name="code"
							placeholder="Kode email"
							required
						/>
					</Field>
					{message && (
						<Notice tone={error ? "danger" : "success"}>{message}</Notice>
					)}
					<Button type="submit" disabled={busy || !email}>
						Verifikasi dan lanjut <ArrowRight size={16} aria-hidden="true" />
					</Button>
					<div className="flex flex-wrap justify-between gap-1 text-sm">
						<Link
							className="my-auto font-semibold text-cobalt underline underline-offset-4"
							href={`/masuk?next=${encodeURIComponent(safeNext(next) ?? "/akun/booking")}`}
						>
							Ganti email
						</Link>
						<Button
							variant="ghost"
							disabled={busy || !email}
							onClick={() => verify()}
						>
							Kirim ulang
						</Button>
					</div>
				</form>
			</Surface>
		</main>
	);
}

export function VenueSignup({
	initialPlan,
	initialCycle,
}: {
	initialPlan?: string;
	initialCycle?: string;
}) {
	const [step, setStep] = useState(1);
	const [details, setDetails] = useState({
		name: "",
		email: "",
		venue: "",
		location: "",
		timezone: "WIB",
		plan: initialPlan === "Pro" ? "Pro" : "Basic",
		cycle: initialCycle === "tahunan" ? "tahunan" : "bulanan",
	});
	const plan = plans.find((item) => item.name === details.plan) ?? plans[0];
	function assign(key: keyof typeof details, value: string) {
		setDetails({ ...details, [key]: value });
	}
	return (
		<main className="site-width py-8 sm:py-12">
			<PageTitle
				title="Daftarkan venue"
				description="Buat profil, pilih paket, lalu siapkan lapangan pertama."
			/>
			<div className="grid max-w-5xl gap-4 md:grid-cols-[1fr_310px]">
				<Surface className="p-5 sm:p-7">
					<ol className="mb-7 grid grid-cols-3 gap-2 text-xs font-semibold sm:text-sm">
						{["Pemilik", "Venue", "Paket"].map((label, index) => (
							<li
								key={label}
								aria-current={step === index + 1 ? "step" : undefined}
								className={`border-b-2 pb-2 ${step === index + 1 ? "border-primary text-primary" : "border-border text-muted"}`}
							>
								{index + 1}. {label}
							</li>
						))}
					</ol>
					<form
						className="grid gap-4"
						onSubmit={(event) => {
							event.preventDefault();
							if (step < 3) setStep(step + 1);
						}}
					>
						{step === 1 && (
							<>
								<Field label="Nama pemilik">
									<input
										className={inputClass}
										value={details.name}
										onChange={(event) => assign("name", event.target.value)}
										required
									/>
								</Field>
								<Field label="Email">
									<input
										type="email"
										className={inputClass}
										value={details.email}
										onChange={(event) => assign("email", event.target.value)}
										required
									/>
								</Field>
							</>
						)}
						{step === 2 && (
							<>
								<Field label="Nama venue">
									<input
										className={inputClass}
										value={details.venue}
										onChange={(event) => assign("venue", event.target.value)}
										required
									/>
								</Field>
								<Field label="Lokasi">
									<input
										className={inputClass}
										value={details.location}
										onChange={(event) => assign("location", event.target.value)}
										required
									/>
								</Field>
								<Field label="Zona waktu">
									<select
										className={inputClass}
										value={details.timezone}
										onChange={(event) => assign("timezone", event.target.value)}
									>
										<option>WIB</option>
										<option>WITA</option>
										<option>WIT</option>
									</select>
								</Field>
							</>
						)}
						{step === 3 && (
							<>
								<Field label="Paket venue">
									<select
										className={inputClass}
										value={details.plan}
										onChange={(event) => assign("plan", event.target.value)}
									>
										<option>Basic</option>
										<option>Pro</option>
									</select>
								</Field>
								<Field label="Siklus langganan">
									<select
										className={inputClass}
										value={details.cycle}
										onChange={(event) => assign("cycle", event.target.value)}
									>
										<option value="bulanan">Bulanan</option>
										<option value="tahunan">Tahunan · hemat 15%</option>
									</select>
								</Field>
							</>
						)}
						<div className="mt-2 flex flex-wrap gap-2">
							{step > 1 && (
								<Button variant="neutral" onClick={() => setStep(step - 1)}>
									<ArrowLeft size={16} aria-hidden="true" /> Kembali
								</Button>
							)}
							{step < 3 ? (
								<Button type="submit">
									Lanjut <ArrowRight size={16} aria-hidden="true" />
								</Button>
							) : (
								<ActionLink
									href={`/checkout/langganan?${new URLSearchParams({ paket: details.plan, siklus: details.cycle, venue: details.venue })}`}
								>
									Lihat invoice <ArrowRight size={16} aria-hidden="true" />
								</ActionLink>
							)}
						</div>
					</form>
				</Surface>
				<Surface className="h-fit p-5">
					<h2 className="font-bold">Ringkasan paket</h2>
					<p className="mt-3 text-sm text-muted">
						{details.venue || "Venue baru"} · {plan.name}
					</p>
					<p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">
						{rupiah(details.cycle === "tahunan" ? plan.yearly : plan.monthly)}
					</p>
					<p className="mt-2 text-sm leading-relaxed text-muted">
						Biaya per venue. Setelah invoice terverifikasi, tambahkan lapangan
						dari dashboard.
					</p>
				</Surface>
			</div>
		</main>
	);
}

"use client";

import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useEffect } from "react";

import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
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
		/^\/(checkout|akun|admin|platform|daftar-venue)(\/|$)/.test(path) &&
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
		<main className="auth-stage site-width grid min-h-[68vh] place-items-center py-9 sm:py-14">
			<Surface className="w-full max-w-md p-5 sm:p-8">
				<span className="mb-5 grid size-11 place-items-center rounded-lg bg-success-surface text-primary">
					<Mail size={21} aria-hidden="true" />
				</span>
				<PageTitle
					title="Masuk ke SuperPadel"
					description={
						next?.startsWith("/checkout")
							? "Verifikasi email untuk melanjutkan pilihan booking kamu."
							: "Akses booking, paket, dan pengaturan akun kamu."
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
						Kami akan mengirim kode sekali pakai ke email kamu.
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

export function Verify({ next }: { next?: string }) {
	const [email, setEmail] = useState("");
	const [busy, setBusy] = useState(false);
	useEffect(() => {
		try {
			setEmail(sessionStorage.getItem("otp-email") ?? "");
		} catch {}
	}, []);
	const [message, setMessage] = useState("");
	const [error, setError] = useState(false);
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
		<main className="auth-stage site-width grid min-h-[68vh] place-items-center py-8">
			<Surface className="w-full max-w-md p-5 sm:p-8">
				<span className="mb-5 grid size-11 place-items-center rounded-lg bg-success-surface text-primary">
					<ShieldCheck size={22} aria-hidden="true" />
				</span>
				<PageTitle
					title="Verifikasi email"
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

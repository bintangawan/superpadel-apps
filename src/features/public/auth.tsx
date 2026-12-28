"use client";

import { ArrowRight, Mail, ShieldCheck, UserRoundPlus } from "lucide-react";
import Link from "next/link";
import { Password } from "./password";
import { registerPlayer } from "@/server/register-player";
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
		/^\/(checkout|akun|admin|platform)(\/|$)/.test(path) &&
		!next?.includes("\\")
		? next
		: "/akun/booking";
}

function authHref(path: string, next?: string) {
	return `${path}?next=${encodeURIComponent(safeNext(next) ?? "/akun/booking")}`;
}
function requestVerification(email: string, signup: boolean, next?: string) {
	sessionStorage.setItem("otp-email", email);
	window.location.assign(
		authHref("/verifikasi", next) + (signup ? "&mode=daftar" : ""),
	);
}
function Email({
	register = false,
	error,
}: {
	register?: boolean;
	error?: string;
}) {
	return (
		<Field label="Email" markRequired={register} error={error}>
			<input
				className={inputClass}
				type="email"
				name="email"
				autoComplete="email"
				maxLength={254}
				placeholder="nama@email.com"
				required
			/>
		</Field>
	);
}
export function Register({ next }: { next?: string }) {
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [busy, setBusy] = useState(false),
		[error, setError] = useState("");
	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (busy) return;
		const form = event.currentTarget;
		setBusy(true);
		setError("");
		try {
			const result = await registerPlayer(new FormData(form));
			if (result.state === "invalid" || result.state === "error") {
				if (result.state === "error") setError(result.message);
				if (result.state === "invalid") {
					setErrors({ [result.field]: result.message });
					const input = form.elements.namedItem(result.field);
					if (input instanceof HTMLInputElement) input.focus();
				}
				return;
			}
			if (result.state === "signed-in")
				window.location.replace(safeNext(next) ?? "/akun/booking");
			else requestVerification(result.email, true, next);
		} catch {
			setError("Pendaftaran belum selesai. Periksa email dan koneksi kamu.");
		} finally {
			setBusy(false);
		}
	}
	return (
		<main className="auth-stage site-width grid min-h-[68vh] place-items-center py-8">
			<Surface className="w-full max-w-lg p-5 sm:p-8">
				<div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
					<UserRoundPlus size={18} /> Akun pemain
				</div>
				<PageTitle
					title="Daftar SuperPadel"
					description={
						next?.startsWith("/checkout")
							? "Buat akun untuk melanjutkan booking pilihanmu."
							: "Simpan jadwal main, kelola booking, dan cek saldo paket."
					}
				/>
				<form
					method="post"
					onSubmit={submit}
					className="grid min-w-0 gap-4"
					onInvalid={(event) => {
						event.preventDefault();
						const field = event.target;
						if (!(field instanceof HTMLInputElement)) return;
						const message = field.validity.valueMissing
							? "Kolom ini wajib diisi."
							: field.type === "email"
								? "Periksa alamat email kamu."
								: field.validity.tooShort
									? "Kata sandi minimal 8 karakter."
									: "Periksa kembali isian.";
						setErrors((current) => ({ ...current, [field.name]: message }));
						if (field === event.currentTarget.querySelector(":invalid"))
							field.focus();
					}}
					onChange={(event) => {
						setError("");
						const field = event.target;
						if (field instanceof HTMLInputElement)
							setErrors((current) => ({
								...current,
								[field.name]: "",
								...(field.name === "password" ? { confirmPassword: "" } : {}),
							}));
					}}
				>
					<p className="text-xs text-muted">
						<span className="font-bold text-danger" aria-hidden="true">
							*
						</span>{" "}
						Semua kolom wajib diisi.
					</p>
					<Field label="Nama lengkap" markRequired error={errors.displayName}>
						<input
							className={inputClass}
							name="displayName"
							autoComplete="name"
							maxLength={120}
							required
							placeholder="Nama kamu"
						/>
					</Field>
					<Email register error={errors.email} />
					<Field
						markRequired
						error={errors.phone}
						label="Nomor WhatsApp"
						hint="Gunakan awalan 08 atau +62."
					>
						<input
							type="tel"
							inputMode="tel"
							className={inputClass}
							name="phone"
							autoComplete="tel"
							required
							maxLength={32}
							placeholder="0812 3456 7890"
						/>
					</Field>
					<Password error={errors.password} />
					<Password name="confirmPassword" error={errors.confirmPassword} />
					{error && <Notice tone="danger">{error}</Notice>}
					<Button type="submit" disabled={busy}>
						{busy ? "Mendaftarkan…" : "Buat akun"}
						<ArrowRight size={17} />
					</Button>
					<p className="text-center text-xs text-muted">
						Kode verifikasi akan dikirim ke email kamu.
					</p>
				</form>
				<p className="mt-5 border-t border-border pt-4 text-center text-sm text-muted">
					Sudah punya akun?{" "}
					<Link
						className="font-bold text-primary underline underline-offset-4"
						href={authHref("/masuk", next)}
					>
						Masuk
					</Link>
				</p>
			</Surface>
		</main>
	);
}
export function SignIn({ next }: { next?: string }) {
	const [busy, setBusy] = useState(false),
		[otp, setOtp] = useState(false),
		[error, setError] = useState("");
	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (busy) return;
		const form = new FormData(event.currentTarget);
		const email = String(form.get("email")).trim();
		setBusy(true);
		setError("");
		try {
			const { auth } = createSupabaseBrowserClient();
			if (otp) {
				const { error } = await auth.signInWithOtp({
					email,
					options: { shouldCreateUser: false },
				});
				if (error) throw error;
				requestVerification(email, false, next);
			} else {
				const { error } = await auth.signInWithPassword({
					email,
					password: String(form.get("password")),
				});
				if (error?.code === "email_not_confirmed") {
					const resent = await auth.resend({ type: "signup", email });
					if (resent.error) {
						setError(
							"Email belum terverifikasi. Cek kotak masuk atau coba lagi sebentar lagi.",
						);
						return;
					}
					requestVerification(email, true, next);
					return;
				}
				if (error) {
					setError(
						"Email atau kata sandi belum sesuai. Kamu juga bisa masuk dengan kode email.",
					);
					return;
				}
				window.location.replace(safeNext(next) ?? "/akun/booking");
			}
		} catch {
			setError(
				otp
					? "Kode belum terkirim. Pastikan akun sudah terdaftar dan coba lagi."
					: "Gagal terhubung. Periksa koneksi lalu coba lagi.",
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
							? "Masuk untuk melanjutkan booking pilihanmu."
							: "Akses booking, paket, dan pengaturan akun kamu."
					}
				/>
				<form method="post" onSubmit={submit} className="grid gap-4">
					<Email />
					{otp ? (
						<p className="text-sm text-muted">
							Kami akan mengirim kode sekali pakai ke email terdaftar.
						</p>
					) : (
						<Password login />
					)}
					{error && <Notice tone="danger">{error}</Notice>}
					<Button disabled={busy} type="submit">
						{busy ? "Memproses…" : otp ? "Lanjut dengan email" : "Masuk"}{" "}
						<ArrowRight size={16} aria-hidden="true" />
					</Button>
					<Button
						variant="neutral"
						disabled={busy}
						onClick={() => {
							setOtp(!otp);
							setError("");
						}}
					>
						{otp ? "Gunakan kata sandi" : "Masuk dengan kode email"}
					</Button>
				</form>
				<p className="mt-5 border-t border-border pt-4 text-center text-sm text-muted">
					Belum punya akun?{" "}
					<Link
						className="font-bold text-primary underline underline-offset-4"
						href={authHref("/daftar", next)}
					>
						Daftar sekarang
					</Link>
				</p>
			</Surface>
		</main>
	);
}
export function Verify({ next, signup }: { next?: string; signup?: boolean }) {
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
				const { error } = signup
					? await auth.resend({ type: "signup", email })
					: await auth.signInWithOtp({
							email,
							options: { shouldCreateUser: false },
						});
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
					title={signup ? "Verifikasi akun" : "Verifikasi email"}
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
							href={authHref(signup ? "/daftar" : "/masuk", next)}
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

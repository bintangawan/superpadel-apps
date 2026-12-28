"use server";
import { registration } from "@/lib/player-registration";
import { createSupabaseServerClient } from "./integrations/supabase/server";

export async function registerPlayer(form: FormData) {
	const parsed = registration.safeParse(Object.fromEntries(form));
	if (!parsed.success) {
		const issue = parsed.error.issues[0];
		return {
			state: "invalid",
			field: String(issue.path[0]),
			message: issue.message,
		} as const;
	}
	const { displayName, phone, email, password } = parsed.data;
	try {
		const client = await createSupabaseServerClient();
		if (!client) throw new Error();
		const { data, error } = await client.auth.signUp({
			email,
			password,
			options: { data: { displayName, phone } },
		});
		if (error) {
			const message =
				error.status === 429
					? "Terlalu banyak permintaan. Tunggu sebentar sebelum mencoba lagi."
					: error.code === "weak_password"
						? "Pilih kata sandi yang lebih kuat."
						: "Pendaftaran belum berhasil. Periksa data atau masuk jika sudah punya akun.";
			return { state: "error", message } as const;
		}
		return { state: data.session ? "signed-in" : "verify", email } as const;
	} catch {
		return {
			state: "error",
			message:
				"Layanan pendaftaran belum tersedia. Periksa koneksi dan coba lagi.",
		} as const;
	}
}

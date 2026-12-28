import { z } from "zod";

const displayName = z
	.string()
	.trim()
	.min(1, "Masukkan nama lengkap.")
	.max(120, "Nama maksimal 120 karakter.")
	.regex(/\p{L}/u, "Masukkan nama yang valid.");
const phone = z
	.string()
	.trim()
	.max(32)
	.transform((value) =>
		value
			.replace(/[\s()-]/g, "")
			.replace(/^08/, "+628")
			.replace(/^62/, "+62"),
	)
	.pipe(
		z
			.string()
			.regex(
				/^\+628\d{8,11}$/,
				"Gunakan nomor WhatsApp Indonesia, misalnya 081234567890.",
			),
	);

const details = z.object({ displayName, phone });
export const registration = details
	.extend({
		email: z
			.string()
			.trim()
			.max(254)
			.pipe(z.email("Periksa alamat email kamu.")),
		password: z
			.string()
			.min(8, "Kata sandi minimal 8 karakter.")
			.max(128, "Kata sandi maksimal 128 karakter.")
			.refine((v) => v.trim().length > 0, "Kata sandi tidak boleh kosong."),
		confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi."),
	})
	.refine((v) => v.password === v.confirmPassword, {
		path: ["confirmPassword"],
		message: "Konfirmasi kata sandi belum cocok.",
	});

export function playerDetails(metadata: unknown) {
	const parsed = details.safeParse(metadata);
	return parsed.success ? parsed.data : null;
}

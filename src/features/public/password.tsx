"use client";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Field, inputClass } from "@/ui/primitives";
export function Password({
	name = "password",
	login = false,
	error,
}: {
	name?: "password" | "confirmPassword";
	login?: boolean;
	error?: string;
}) {
	const [visible, setVisible] = useState(false);
	const label = name === "password" ? "Kata sandi" : "Konfirmasi kata sandi";
	return (
		<div className="relative min-w-0">
			<Field label={label} markRequired={!login} error={error}>
				<input
					type={visible ? "text" : "password"}
					name={name}
					autoComplete={login ? "current-password" : "new-password"}
					className={`${inputClass} pr-12`}
					placeholder={
						login
							? "Masukkan kata sandi"
							: name === "password"
								? "Minimal 8 karakter"
								: "Ulangi kata sandi"
					}
					minLength={login ? undefined : 8}
					maxLength={login ? undefined : 128}
					required
				/>
			</Field>
			<button
				className="absolute top-[1.625rem] right-0 grid size-11 place-items-center rounded-lg text-muted hover:text-primary"
				type="button"
				aria-label={
					(visible ? "Sembunyikan " : "Tampilkan ") + label.toLowerCase()
				}
				aria-pressed={visible}
				onClick={() => setVisible(!visible)}
			>
				{visible ? <EyeOff size={18} /> : <Eye size={18} />}
			</button>
		</div>
	);
}

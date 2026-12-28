"use client";
import { useState, type ReactNode, type InputHTMLAttributes } from "react";
import { useParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import { Field, Button, Notice, Surface, inputClass } from "./primitives";
export function useSlug() {
	return useParams<{ venueSlug: string }>().venueSlug;
}
export function useDirectory() {
	const t = useTRPC();
	return useQuery(
		t.catalog.directory.queryOptions(undefined, { staleTime: 60000 }),
	);
}
export function useInventory() {
	const t = useTRPC();
	const slug = useSlug();
	return useQuery(t.catalog.inventory.queryOptions({ slug }));
}
export function Loading({ error }: { error: boolean }) {
	const cache = useQueryClient();
	return (
		<Notice tone={error ? "danger" : "info"}>
			<div>
				{error
					? "Data gagal dimuat. Periksa akses atau coba lagi."
					: "Memuat data…"}
				{error && (
					<button
						type="button"
						className="ml-2 font-bold underline"
						onClick={() =>
							void cache.refetchQueries({
								type: "active",
								predicate: (q) => q.state.status === "error",
							})
						}
					>
						Coba lagi
					</button>
				)}
			</div>
		</Notice>
	);
}
export function Input({
	label,
	...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
	return (
		<Field label={label}>
			<input className={inputClass} {...props} />
		</Field>
	);
}
export function Check({
	label,
	...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
	return (
		<label className="flex items-center gap-2 text-sm font-semibold">
			<input type="checkbox" {...props} />
			{label}
		</label>
	);
}
export const val = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
export const stamp = (value: string) =>
	`${new Date(value).toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "medium", timeStyle: "short" })} WIB`;
export function Form({
	children,
	save,
	submit = "Simpan",
	reset = false,
}: {
	children?: ReactNode;
	save: (f: FormData) => Promise<unknown>;
	submit?: string;
	reset?: boolean;
}) {
	const cache = useQueryClient();
	const [busy, setBusy] = useState(false),
		[error, setError] = useState(""),
		[done, setDone] = useState(false);
	return (
		<form
			className="grid gap-4"
			onChange={() => setDone(false)}
			onSubmit={async (e) => {
				e.preventDefault();
				if (busy) return;
				const form = e.currentTarget;
				setBusy(true);
				setDone(false);
				setError("");
				try {
					await save(new FormData(form));
					await cache.invalidateQueries();
					if (reset) form.reset();
					setDone(true);
				} catch (e) {
					setError(
						e instanceof Error && !e.message.startsWith("[")
							? e.message
							: "Periksa kembali isian formulir.",
					);
				} finally {
					setBusy(false);
				}
			}}
		>
			{children}
			{error && <Notice tone="danger">{error}</Notice>}
			{done && <Notice tone="success">Perubahan tersimpan.</Notice>}
			<Button disabled={busy} type="submit">
				{busy ? "Menyimpan…" : submit}
			</Button>
		</form>
	);
}
export function Card({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<Surface className="grid min-w-0 content-start gap-4 break-words p-5 sm:p-6">
			<h2 className="border-b border-border pb-3 text-lg font-bold tracking-tight">
				{title}
			</h2>
			{children}
		</Surface>
	);
}
export function Grid({ children }: { children: ReactNode }) {
	return (
		<div className="grid items-start gap-4 lg:grid-cols-2">{children}</div>
	);
}

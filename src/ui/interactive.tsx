"use client";

import { Search, X } from "lucide-react";
import {
	type FormEvent,
	type ReactNode,
	useEffect,
	useId,
	useRef,
	useState,
} from "react";
import { Button, Empty, inputClass, Notice, Surface } from "./primitives";

export function Dialog({
	title,
	description,
	children,
	onClose,
}: {
	title: string;
	description?: string;
	children: ReactNode;
	onClose: () => void;
}) {
	const ref = useRef<HTMLDialogElement>(null);
	const titleId = useId();
	useEffect(() => {
		const modal = ref.current;
		if (!modal) return;
		modal.showModal();
		return () => modal.close();
	}, []);
	return (
		<dialog
			ref={ref}
			aria-labelledby={titleId}
			onCancel={onClose}
			className="fixed inset-x-0 bottom-0 mt-auto max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-border bg-surface p-5 text-ink shadow-xl backdrop:bg-ink/45 sm:inset-0 sm:m-auto sm:rounded-2xl sm:p-7"
		>
			<div className="mb-5 flex items-start justify-between gap-4">
				<div>
					<h2 id={titleId} className="text-xl font-bold tracking-tight">
						{title}
					</h2>
					{description && (
						<p className="mt-1 text-sm text-muted">{description}</p>
					)}
				</div>
				<Button
					onClick={onClose}
					variant="ghost"
					className="!min-h-10 !px-2.5"
					aria-label="Tutup"
				>
					<X size={19} />
				</Button>
			</div>
			{children}
		</dialog>
	);
}

export function FormPanel({
	children,
	submit = "Simpan perubahan",
	onSubmit,
}: {
	children: ReactNode;
	submit?: string;
	onSubmit?: (data: FormData) => string | undefined;
}) {
	const [notice, setNotice] = useState("");
	function save(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const result = onSubmit?.(new FormData(event.currentTarget));
		setNotice(result ?? "Perubahan tersimpan di pratinjau ini.");
	}
	return (
		<form className="grid gap-4" onSubmit={save}>
			{children}
			{notice && <Notice tone="success">{notice}</Notice>}
			<Button type="submit" className="justify-self-start">
				{submit}
			</Button>
		</form>
	);
}

export type DisplayRow = {
	id: string;
	search: string;
	filters?: Record<string, string>;
	cells: ReactNode[];
};
export type RecordFilter = { key: string; label: string; values: string[] };

export function Records({
	columns,
	rows,
	filters = [],
	search = "Cari",
	empty = "Belum ada hasil",
}: {
	columns: string[];
	rows: DisplayRow[];
	filters?: RecordFilter[];
	search?: string;
	empty?: string;
}) {
	const [query, setQuery] = useState("");
	const [active, setActive] = useState<Record<string, string>>({});
	const visible = rows.filter(
		(row) =>
			row.search.toLowerCase().includes(query.trim().toLowerCase()) &&
			filters.every(
				({ key }) => !active[key] || row.filters?.[key] === active[key],
			),
	);
	return (
		<Surface className="min-w-0 overflow-hidden">
			<div className="flex flex-wrap gap-2 border-b border-border p-4">
				<label className="relative min-w-0 flex-[1_1_220px] text-sm sm:max-w-80">
					<span className="sr-only">{search}</span>
					<Search
						size={16}
						className="pointer-events-none absolute left-3 top-3.5 text-muted"
						aria-hidden="true"
					/>
					<input
						className={`${inputClass} pl-9`}
						type="search"
						value={query}
						onChange={(event) => setQuery(event.target.value)}
						placeholder={search}
					/>
				</label>
				{filters.map(({ key, label, values }) => (
					<select
						key={key}
						className={`${inputClass} max-w-52 flex-[1_1_144px]`}
						aria-label={label}
						value={active[key] ?? ""}
						onChange={(event) =>
							setActive({ ...active, [key]: event.target.value })
						}
					>
						<option value="">{label}</option>
						{values.map((value) => (
							<option key={value}>{value}</option>
						))}
					</select>
				))}
			</div>
			{visible.length ? (
				<table className="responsive-table w-full text-left text-sm">
					<thead className="bg-canvas text-xs text-muted">
						<tr>
							{columns.map((title) => (
								<th key={title} scope="col" className="px-4 py-3 font-semibold">
									{title}
								</th>
							))}
						</tr>
					</thead>
					<tbody className="divide-y divide-border">
						{visible.map((row) => (
							<tr key={row.id} className="transition-colors hover:bg-canvas/65">
								{row.cells.map((cell, index) => (
									<td
										key={columns[index]}
										data-label={columns[index]}
										className="px-4 py-3.5 align-middle"
									>
										{cell}
									</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			) : (
				<Empty
					title={empty}
					description="Coba ubah kata kunci atau filter."
					action={
						<Button
							variant="neutral"
							onClick={() => {
								setQuery("");
								setActive({});
							}}
						>
							Reset filter
						</Button>
					}
				/>
			)}
			<p className="border-t border-border px-4 py-3 text-xs text-muted">
				{visible.length} dari {rows.length} hasil
			</p>
		</Surface>
	);
}

export function Tabs({
	options,
	value,
	onChange,
}: {
	options: string[];
	value: string;
	onChange: (value: string) => void;
}) {
	return (
		<div className="flex w-fit max-w-full flex-wrap gap-1 rounded-lg border border-border bg-neutral-surface p-1">
			{options.map((option) => (
				<button
					key={option}
					type="button"
					aria-pressed={value === option}
					onClick={() => onChange(option)}
					className={`min-h-10 rounded-md px-3.5 text-sm font-semibold transition-colors ${value === option ? "bg-surface text-ink shadow-sm" : "text-muted hover:bg-surface/65"}`}
				>
					{option}
				</button>
			))}
		</div>
	);
}

export function downloadText(name: string, value: string, type = "text/plain") {
	const url = URL.createObjectURL(new Blob([value], { type }));
	const link = document.createElement("a");
	link.href = url;
	link.download = name;
	link.click();
	window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

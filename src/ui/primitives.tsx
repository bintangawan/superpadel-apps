import { ArrowDown, ArrowUpRight, CircleAlert, Inbox } from "lucide-react";
import Link from "next/link";
import {
	type ButtonHTMLAttributes,
	cloneElement,
	type ReactElement,
	type ReactNode,
	useId,
} from "react";

const buttonStyles = {
	primary: "bg-primary text-white hover:bg-primary-hover",
	neutral:
		"border border-border bg-surface text-ink hover:border-primary hover:bg-canvas",
	apricot: "bg-apricot text-ink hover:bg-[#ffcc91]",
	ghost: "text-ink hover:bg-neutral-surface",
	danger: "bg-danger text-white hover:bg-[#7c1930]",
};

type Variant = keyof typeof buttonStyles;

function buttonClass(variant: Variant, className: string) {
	return `action inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${buttonStyles[variant]} ${className}`;
}

export function ActionLink({
	href,
	children,
	variant = "primary",
	className = "",
}: {
	href: string;
	children: ReactNode;
	variant?: Variant;
	className?: string;
}) {
	return (
		<Link href={href} className={buttonClass(variant, className)}>
			{children}
		</Link>
	);
}

export function Button({
	variant = "primary",
	className = "",
	type = "button",
	...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
	return (
		<button
			{...props}
			type={type}
			className={buttonClass(variant, className)}
		/>
	);
}

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const tones: Record<Tone, string> = {
	success: "bg-success-surface text-success",
	warning: "bg-warning-surface text-warning",
	danger: "bg-danger-surface text-danger",
	info: "bg-info-surface text-info",
	neutral: "bg-neutral-surface text-muted",
};

export function Badge({
	children,
	tone = "neutral",
}: {
	children: ReactNode;
	tone?: Tone;
}) {
	return (
		<span
			className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}
		>
			<span
				className="size-1.5 shrink-0 rounded-full bg-current"
				aria-hidden="true"
			/>
			{children}
		</span>
	);
}

export function Notice({
	children,
	tone = "info",
}: {
	children: ReactNode;
	tone?: Tone;
}) {
	return (
		<div
			role="status"
			className={`flex items-start gap-2.5 rounded-lg px-4 py-3 text-sm leading-relaxed ${tones[tone]}`}
		>
			<CircleAlert size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
			{children}
		</div>
	);
}

export function Surface({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<section
			className={`panel rounded-2xl border border-border bg-surface ${className}`}
		>
			{children}
		</section>
	);
}

export function PageTitle({
	title,
	description,
	action,
	children,
}: {
	title: string;
	description?: string;
	action?: ReactNode;
	children?: ReactNode;
}) {
	return (
		<header className="mb-6 flex flex-wrap items-end justify-between gap-4">
			<div className="min-w-0">
				{children}
				<h1 className="text-[clamp(1.75rem,3.5vw,2.4rem)] font-bold leading-tight tracking-[-0.045em]">
					{title}
				</h1>
				{description && (
					<p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
						{description}
					</p>
				)}
			</div>
			{action && <div className="flex flex-wrap gap-2">{action}</div>}
		</header>
	);
}

export function SectionTitle({
	title,
	description,
	action,
}: {
	title: string;
	description?: string;
	action?: ReactNode;
}) {
	return (
		<div className="flex flex-wrap items-start justify-between gap-3">
			<div>
				<h2 className="text-lg font-bold tracking-tight">{title}</h2>
				{description && (
					<p className="mt-1 text-sm text-muted">{description}</p>
				)}
			</div>
			{action}
		</div>
	);
}

export function Empty({
	title,
	description,
	action,
}: {
	title: string;
	description?: string;
	action?: ReactNode;
}) {
	return (
		<div className="flex min-h-52 flex-col items-center justify-center gap-3 p-6 text-center">
			<span className="grid size-11 place-items-center rounded-lg bg-canvas text-muted">
				<Inbox size={21} aria-hidden="true" />
			</span>
			<div>
				<h2 className="font-bold">{title}</h2>
				{description && (
					<p className="mt-1 max-w-sm text-sm text-muted">{description}</p>
				)}
			</div>
			{action}
		</div>
	);
}

export function Metric({
	label,
	value,
	detail,
	trend,
}: {
	label: string;
	value: ReactNode;
	detail?: string;
	trend?: "up" | "down";
}) {
	return (
		<Surface className="metric min-w-0 p-4 sm:p-5">
			<p className="text-sm font-medium text-muted">{label}</p>
			<p className="mt-2 break-words text-[clamp(1.15rem,3vw,1.8rem)] font-bold leading-tight tracking-tight tabular-nums">
				{value}
			</p>
			{detail && (
				<p className="mt-2 flex items-center gap-1.5 text-xs leading-relaxed text-muted">
					{trend === "up" && (
						<ArrowUpRight
							size={14}
							className="text-success"
							aria-hidden="true"
						/>
					)}
					{trend === "down" && (
						<ArrowDown size={14} className="text-warning" aria-hidden="true" />
					)}
					{detail}
				</p>
			)}
		</Surface>
	);
}

export function KeyValues({
	rows,
}: {
	rows: { label: string; value: ReactNode }[];
}) {
	return (
		<dl className="divide-y divide-border">
			{rows.map(({ label, value }) => (
				<div
					key={label}
					className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-3 py-3 text-sm"
				>
					<dt className="text-muted">{label}</dt>
					<dd className="break-words text-right font-medium tabular-nums">
						{value}
					</dd>
				</div>
			))}
		</dl>
	);
}

export function Field({
	label,
	error,
	markRequired,
	children,
	hint,
}: {
	label: string;
	error?: string;
	markRequired?: boolean;
	children: ReactElement<{
		id?: string;
		"aria-describedby"?: string;
		"aria-invalid"?: boolean;
	}>;
	hint?: string;
}) {
	const generatedId = useId();
	const id = children.props.id ?? generatedId;
	return (
		<div className="grid gap-1.5 text-sm font-semibold">
			<label htmlFor={id}>
				{label}
				{markRequired && (
					<span aria-hidden="true" className="ml-1 text-danger">
						*
					</span>
				)}
			</label>
			{cloneElement(children, {
				id,
				"aria-invalid": error ? true : children.props["aria-invalid"],
				"aria-describedby":
					[
						children.props["aria-describedby"],
						hint && `${id}-hint`,
						error && `${id}-error`,
					]
						.filter(Boolean)
						.join(" ") || undefined,
			})}
			{error && (
				<span id={`${id}-error`} className="text-xs font-medium text-danger">
					{error}
				</span>
			)}
			{hint && (
				<span
					id={`${id}-hint`}
					className="text-xs font-normal leading-relaxed text-muted"
				>
					{hint}
				</span>
			)}
		</div>
	);
}

export const inputClass =
	"min-h-11 w-full min-w-0 rounded-lg border border-control/65 bg-surface px-3 py-2 text-sm font-normal text-ink placeholder:text-muted/80 disabled:bg-neutral-surface";

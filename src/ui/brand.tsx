import Link from "next/link";

export function Brand({ light = false }: { light?: boolean }) {
	return (
		<Link
			href="/"
			aria-label="SuperPadel beranda"
			className={`inline-flex w-fit items-center gap-1.5 ${light ? "text-white" : "text-ink"}`}
		>
			<svg
				className={light ? "text-apricot" : "text-primary"}
				width="36"
				height="36"
				viewBox="0 0 36 36"
				fill="none"
				aria-hidden="true"
			>
				<circle cx="18" cy="18" r="17" fill="currentColor" />
				<path
					d="M4 19C16 22 20 10 18 3M32 17C20 14 16 26 18 33"
					stroke={light ? "#0a3536" : "#ffb56e"}
					strokeWidth="3"
					strokeLinecap="round"
					transform="rotate(16 18 18)"
				/>
			</svg>
			<span className="text-[1.3rem] font-extrabold italic tracking-[-0.075em]">
				SuperPadel
				<span className={light ? "text-apricot" : "text-primary"}>.</span>
			</span>
		</Link>
	);
}

import Link from "next/link";

export function Brand({ light = false }: { light?: boolean }) {
	return (
		<Link
			href="/"
			aria-label="SuperPadel beranda"
			className={`inline-flex w-fit items-center gap-2.5 ${light ? "text-white" : "text-ink"}`}
		>
			<span
				className={`relative grid size-8 shrink-0 place-items-center rounded-[7px] ${light ? "bg-lime text-[#102921]" : "bg-primary text-white"}`}
				aria-hidden="true"
			>
				<span className="absolute h-4 w-[1.2rem] rounded-[2px] border-[1.5px] border-current" />
				<span className="absolute h-4 w-px bg-current" />
				<span className="absolute h-[5px] w-3 border-x border-t border-current" />
			</span>
			<span className="text-[1.17rem] font-bold tracking-[-0.075em]">
				SuperPadel
				<span className={light ? "text-lime" : "text-primary"}>.</span>
			</span>
		</Link>
	);
}

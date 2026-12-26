export default function Loading() {
	return (
		<main className="site-width min-h-[65vh] py-9" aria-busy="true">
			<p role="status" className="text-sm font-medium text-muted">
				Memuat halaman…
			</p>
			<div
				className="mt-5 grid gap-4 motion-safe:animate-pulse"
				aria-hidden="true"
			>
				<div className="h-9 w-52 max-w-full rounded-lg bg-neutral-surface" />
				<div className="h-36 rounded-xl border border-border bg-surface" />
				<div className="h-24 rounded-xl border border-border bg-surface" />
			</div>
		</main>
	);
}

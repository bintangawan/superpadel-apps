"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { inferRouterOutputs } from "@trpc/server";
import type { AppRouter } from "@/server/trpc/router";
import { useTRPC } from "@/app/providers";
import {
	ActionLink,
	Button,
	Field,
	inputClass,
	KeyValues,
	PageTitle,
	Surface,
	Notice,
	Badge,
} from "@/ui/primitives";
import { dateLabel, rupiah, timeLabel, toneFor } from "@/lib/display";
import { downloadText } from "@/ui/interactive";

type Row = inferRouterOutputs<AppRouter>["booking"]["detail"];
const labels: Record<string, string> = {
	confirmed: "Terkonfirmasi",
	pending: "Menunggu bayar",
	expired: "Kedaluwarsa",
	cancelled: "Dibatalkan",
	completed: "Selesai",
	no_show: "No-show",
	paid: "Lunas",
	partial: "DP diterima",
	credit: "Kredit paket",
	unpaid: "Belum lunas",
};
export function label(value: string) {
	return labels[value] ?? value;
}

export function BookingDetail({ id, slug }: { id: string; slug?: string }) {
	const trpc = useTRPC();
	const mine = useQuery({
		...trpc.booking.detail.queryOptions({ id }),
		enabled: !slug,
		retry: false,
		refetchInterval: 15000,
	});
	const staff = useQuery({
		...trpc.venueCalendar.list.queryOptions({ slug: slug ?? "", id }),
		enabled: !!slug,
		retry: false,
		refetchInterval: 15000,
	});
	const b = slug ? staff.data?.[0] : mine.data;
	if ((slug ? staff : mine).isPending) return <Notice>Memuat booking…</Notice>;
	if (!b)
		return (
			<Notice tone="warning">
				Booking tidak ditemukan atau tidak bisa diakses.
			</Notice>
		);
	return (
		<Receipt
			b={b}
			staff={!!slug}
			key={b.id + b.status + b.date + b.start + b.payment}
		/>
	);
}
function Receipt({ b, staff }: { b: Row; staff: boolean }) {
	const trpc = useTRPC(),
		cache = useQueryClient();
	const [action, setAction] = useState<
		"cancel" | "move" | "paid" | "no_show" | "completed"
	>();
	const [reason, setReason] = useState("");
	const [date, setDate] = useState(b.date);
	const [target, setTarget] = useState("");
	const { id, slug, duration } = b;
	const schedule = useQuery({
		...trpc.publicVenue.availability.queryOptions({ slug, date, duration }),
		enabled: action === "move" && !!date,
	});
	const choices =
		schedule.data?.courts.flatMap((c) =>
			c.slots
				.filter((s) => s.status === "Tersedia")
				.map((s) => ({
					courtId: c.id,
					name: c.name,
					start: s.start,
					total: s.total,
				})),
		) ?? [];
	const selected = choices.find((c) => `${c.courtId}:${c.start}` === target);
	const cancel = useMutation(trpc.booking.cancel.mutationOptions()),
		move = useMutation(trpc.booking.reschedule.mutationOptions()),
		update = useMutation(trpc.venueCalendar.update.mutationOptions()),
		moveStaff = useMutation(trpc.venueCalendar.reschedule.mutationOptions());
	const [error, setError] = useState("");
	const busy = [cancel, move, update, moveStaff].some((m) => m.isPending);
	const back = staff ? `/admin/${slug}/booking` : "/akun/booking";
	const active = ["confirmed", "pending"].includes(b.status);
	const session = `${dateLabel(b.date, true)} · ${timeLabel(b.start)}–${timeLabel(b.start + duration)} ${b.timezone}`;
	const rows = [
		{ label: "Kode", value: b.code },
		...(staff && b.contact ? [{ label: "Kontak", value: b.contact }] : []),
		{ label: "Venue", value: b.venue },
		{ label: "Lapangan", value: b.court },
		{ label: "Jadwal", value: session },
		{ label: "Pembayaran", value: label(b.payment) },
		{ label: "Total", value: rupiah(b.amount) },
		{
			label: "Dibayar",
			value:
				b.payment === "credit" ? `${b.duration * 60} menit` : rupiah(b.paid),
		},
		{
			label: "Sisa tagihan",
			value: rupiah(
				b.payment === "credit" ||
					b.payment === "paid" ||
					["expired", "cancelled"].includes(b.status)
					? 0
					: b.amount - b.paid,
			),
		},
		{ label: "Batas perubahan", value: `${b.cutoff} jam sebelum sesi` },
	];
	async function confirm() {
		setError("");
		try {
			if (action === "move" && selected) {
				const input = {
					slug,
					id,
					date,
					courtId: selected.courtId,
					start: selected.start,
					duration,
					expectedAmount: selected.total,
				};
				if (staff) await moveStaff.mutateAsync(input);
				else await move.mutateAsync(input);
			} else if (action && action !== "move" && staff)
				await update.mutateAsync({ slug, id, action, reason });
			else if (action === "cancel") await cancel.mutateAsync({ id, reason });
			else return;
			setAction(undefined);
			await cache.invalidateQueries();
		} catch (e) {
			setError(e instanceof Error ? e.message : "Perubahan gagal.");
		}
	}
	return (
		<>
			<PageTitle
				title="Detail booking"
				description={b.venue}
				action={
					<ActionLink href={back} variant="neutral">
						Daftar booking
					</ActionLink>
				}
			/>
			<div className="grid items-start gap-4 lg:grid-cols-[1.5fr_1fr]">
				<Surface className="p-5">
					<Badge tone={toneFor(label(b.status))}>{label(b.status)}</Badge>
					{staff && (
						<p className="mt-3">
							{b.customer} · {b.source}
						</p>
					)}
					<KeyValues rows={rows} />
					<Button
						variant="neutral"
						onClick={() =>
							downloadText(
								`${b.code}.txt`,
								[
									label(b.status),
									...rows.map((r) => `${r.label} ${r.value}`),
								].join("\n"),
							)
						}
					>
						Unduh rincian
					</Button>
				</Surface>
				<Surface className="grid gap-3 p-5">
					{b.instructions && b.expires && (
						<Notice>
							{b.instructions} · Batas verifikasi{" "}
							{new Date(b.expires).toLocaleString("id-ID", {
								timeZone: b.timezone,
							})}{" "}
							{b.timezone}
						</Notice>
					)}
					{active && b.payment === "partial" && staff && (
						<Button onClick={() => setAction("paid")}>Catat pelunasan</Button>
					)}
					{active && b.payment !== "paid" && b.payment !== "partial" && (
						<>
							{b.status === "confirmed" && b.payment !== "credit" && (
								<Button onClick={() => setAction("move")}>Pindah jadwal</Button>
							)}
							<Button variant="neutral" onClick={() => setAction("cancel")}>
								Batalkan booking
							</Button>
							{staff && b.payment !== "credit" && (
								<Button onClick={() => setAction("paid")}>
									Catat pelunasan
								</Button>
							)}
						</>
					)}
					{staff && b.status === "confirmed" && (
						<>
							<Button variant="neutral" onClick={() => setAction("completed")}>
								Selesai
							</Button>
							<Button variant="neutral" onClick={() => setAction("no_show")}>
								No-show
							</Button>
						</>
					)}
					{action && (
						<div className="grid gap-3">
							{action === "move" ? (
								<>
									<Field label="Tanggal baru">
										<input
											type="date"
											value={date}
											className={inputClass}
											onChange={(e) => {
												setTarget("");
												setDate(e.target.value);
											}}
										/>
									</Field>
									<Field label="Jadwal dan harga baru">
										<select
											className={inputClass}
											value={target}
											onChange={(e) => setTarget(e.target.value)}
										>
											<option value="">Pilih slot</option>
											{choices.map((c) => (
												<option
													key={`${c.courtId}:${c.start}`}
													value={`${c.courtId}:${c.start}`}
												>
													{c.name} · {timeLabel(c.start)} · {rupiah(c.total)}
												</option>
											))}
										</select>
									</Field>
									{schedule.isError && <Notice>Gagal memuat slot.</Notice>}
								</>
							) : (
								<Field
									label={
										action === "paid"
											? "Catatan bukti pelunasan"
											: "Alasan atau catatan"
									}
								>
									<input
										className={inputClass}
										required
										value={reason}
										maxLength={200}
										onChange={(e) => setReason(e.target.value)}
									/>
								</Field>
							)}
							<Button
								disabled={
									busy || (action === "move" ? !selected : !reason.trim())
								}
								onClick={confirm}
							>
								Konfirmasi{" "}
								{action === "move"
									? "perubahan jadwal"
									: action === "cancel"
										? "pembatalan"
										: label(action)}
							</Button>
							<Button
								variant="ghost"
								onClick={() => {
									setAction(undefined);
									setError("");
								}}
							>
								Kembali
							</Button>
						</div>
					)}
					{error && <Notice tone="danger">{error}</Notice>}
					<ActionLink variant="neutral" href={`/venue/${slug}/jadwal`}>
						Lihat jadwal venue
					</ActionLink>
				</Surface>
			</div>
		</>
	);
}

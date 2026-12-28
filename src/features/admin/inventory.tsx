"use client";
import { useMutation } from "@tanstack/react-query";
import { useTRPC } from "@/app/providers";
import {
	Card,
	Grid,
	Input,
	Check,
	Form,
	val,
	Loading,
	useInventory,
	useSlug,
} from "@/ui/live";
import { PageTitle, Field, inputClass, Notice, Empty } from "@/ui/primitives";
import { rupiah, timeLabel } from "@/lib/display";
const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
export function CourtsPage() {
	const q = useInventory(),
		t = useTRPC(),
		save = useMutation(t.catalog.court.mutationOptions()),
		slug = useSlug();
	if (!q.data) return <Loading error={q.isError} />;
	return (
		<>
			<PageTitle
				title="Lapangan"
				description="Kelola tarif dasar dan hari operasional. Perubahan berlaku untuk booking baru."
			/>
			<Grid>
				{[...q.data.courts, null].map((c) => {
					const times = q.data.hours.filter((h) => h.courtId === c?.id),
						first = times[0];
					return (
						<Card key={c?.id ?? "new"} title={c?.name ?? "Tambah lapangan"}>
							<Form
								reset={!c}
								save={(f) =>
									save.mutateAsync({
										slug,
										id: c?.id,
										name: val(f, "name"),
										type: val(f, "type"),
										baseRate: Number(val(f, "rate")),
										image: val(f, "image"),
										active: f.has("active"),
										weekdays: f.getAll("weekday").map(Number),
										from: Number(val(f, "open")),
										to: Number(val(f, "close")),
									})
								}
							>
								<Input
									label="Nama"
									name="name"
									defaultValue={c?.name}
									required
								/>
								<Input
									label="Tipe"
									name="type"
									defaultValue={c?.type}
									required
								/>
								<Input
									label="Foto HTTPS atau path /courts/"
									name="image"
									defaultValue={c?.image ?? ""}
								/>
								<Input
									label="Tarif dasar per jam (Rp)"
									name="rate"
									type="number"
									min={1}
									defaultValue={c?.baseRate}
									required
								/>
								<div className="flex flex-wrap gap-3">
									{days.map((day, i) => (
										<Check
											key={day}
											label={day}
											name="weekday"
											value={i}
											defaultChecked={times.some((h) => h.weekday === i)}
										/>
									))}
								</div>
								<div className="grid grid-cols-2 gap-2">
									<Input
										label="Jam buka"
										type="number"
										min={0}
										max={23}
										name="open"
										defaultValue={first ? first.opens / 60 : undefined}
										required
									/>
									<Input
										label="Jam tutup"
										type="number"
										min={1}
										max={24}
										name="close"
										defaultValue={first ? first.closes / 60 : undefined}
										required
									/>
								</div>
								<Check
									label="Aktif"
									name="active"
									defaultChecked={c?.active ?? true}
								/>
							</Form>
						</Card>
					);
				})}
			</Grid>
		</>
	);
}
export function RatesPage() {
	const q = useInventory(),
		t = useTRPC(),
		save = useMutation(t.catalog.rate.mutationOptions()),
		remove = useMutation(t.catalog.removeRate.mutationOptions()),
		slug = useSlug();
	if (!q.data) return <Loading error={q.isError} />;
	const { courts, rates } = q.data;
	return (
		<>
			<PageTitle
				title="Aturan tarif"
				description="Tarif tanggal khusus diprioritaskan, kemudian hari atau jam, lalu tarif dasar."
			/>
			<Grid>
				<Card title="Tarif berlaku">
					{!rates.length && <Empty title="Belum ada tarif khusus" />}
					{rates.map((r) => {
						const rule = r.rule as {
							date?: string;
							weekday?: number;
							from: number;
							to: number;
						};
						return (
							<div
								className="grid gap-2 border-b border-border pb-4"
								key={r.id}
							>
								<strong>
									{courts.find((c) => c.id === r.courtId)?.name} ·{" "}
									{rupiah(r.amount)}
								</strong>
								<p>
									{rule.date ??
										(rule.weekday === undefined
											? "Setiap hari"
											: days[rule.weekday])}{" "}
									· {timeLabel(rule.from)}–{timeLabel(rule.to)}
								</p>
								<Form
									submit="Hapus aturan"
									save={() => remove.mutateAsync({ slug, id: r.id })}
								/>
							</div>
						);
					})}
				</Card>
				<Card title="Tambah tarif">
					{!courts.length ? (
						<Notice>Tambahkan lapangan terlebih dahulu.</Notice>
					) : (
						<Form
							reset
							save={(f) =>
								save.mutateAsync({
									slug,
									courtId: val(f, "court"),
									date: val(f, "date") || undefined,
									weekday: val(f, "day") ? Number(val(f, "day")) : undefined,
									from: Number(val(f, "from")),
									to: Number(val(f, "to")),
									amount: Number(val(f, "amount")),
								})
							}
						>
							<Field label="Lapangan">
								<select name="court" className={inputClass}>
									{courts.map((c) => (
										<option key={c.id} value={c.id}>
											{c.name}
										</option>
									))}
								</select>
							</Field>
							<Field label="Hari">
								<select className={inputClass} name="day">
									<option value="">Semua hari atau tanggal khusus</option>
									{days.map((day, i) => (
										<option key={day} value={i}>
											{day}
										</option>
									))}
								</select>
							</Field>
							<Input
								label="Tanggal khusus (opsional)"
								type="date"
								name="date"
							/>
							<Input
								label="Jam mulai"
								type="number"
								name="from"
								min={0}
								max={23}
								required
							/>
							<Input
								label="Jam akhir"
								type="number"
								name="to"
								min={1}
								max={24}
								required
							/>
							<Input
								label="Harga per jam (Rp)"
								type="number"
								name="amount"
								min={1}
								required
							/>
						</Form>
					)}
				</Card>
			</Grid>
		</>
	);
}
export function ProductsPage() {
	const q = useInventory(),
		t = useTRPC(),
		save = useMutation(t.catalog.product.mutationOptions()),
		slug = useSlug();
	if (!q.data) return <Loading error={q.isError} />;
	return (
		<>
			<PageTitle title="Katalog paket" />
			<Grid>
				{[...q.data.products, null].map((p) => (
					<Card key={p?.id ?? "create"} title={p?.name ?? "Tambah paket"}>
						<Form
							reset={!p}
							save={(f) =>
								save.mutateAsync({
									slug,
									id: p?.id,
									name: val(f, "name"),
									minutes: Number(val(f, "minutes")),
									validDays: Number(val(f, "days")),
									amount: Number(val(f, "amount")),
									description: val(f, "description"),
									active: f.has("active"),
								})
							}
						>
							<Input label="Nama" name="name" defaultValue={p?.name} required />
							<Input
								label="Kredit menit"
								name="minutes"
								type="number"
								min={1}
								defaultValue={p?.minutes}
								required
							/>
							<Input
								label="Masa berlaku (hari)"
								name="days"
								type="number"
								min={1}
								defaultValue={p?.validDays}
								required
							/>
							<Input
								label="Harga (Rp)"
								name="amount"
								type="number"
								min={1}
								defaultValue={p?.amount}
								required
							/>
							<Input
								label="Deskripsi dan ketentuan"
								name="description"
								defaultValue={
									(p?.rules as { description?: string })?.description
								}
							/>
							<Check
								label="Tampilkan di katalog"
								name="active"
								defaultChecked={p?.active ?? true}
							/>
						</Form>
					</Card>
				))}
			</Grid>
		</>
	);
}

CREATE TABLE "app"."plans" (
	"name" text PRIMARY KEY NOT NULL,
	"monthly" integer NOT NULL,
	"yearly" integer NOT NULL,
	"description" text NOT NULL,
	"features" text[] NOT NULL,
	"quota" integer NOT NULL,
	"instructions" text,
	CONSTRAINT "plan_terms" CHECK ("app"."plans"."monthly">0 and "app"."plans"."yearly">0 and "app"."plans"."quota" between 0 and 100)
);
--> statement-breakpoint
ALTER TABLE "app"."whatsapp_consents" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "app"."courts" ADD COLUMN "image" text;--> statement-breakpoint
ALTER TABLE "app"."orders" ADD COLUMN "terms" jsonb;--> statement-breakpoint
ALTER TABLE "app"."membership_products" ADD COLUMN "active" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "app"."venues" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "app"."venues" ADD COLUMN "facilities" text;--> statement-breakpoint
ALTER TABLE "app"."venues" ADD COLUMN "rules" text;--> statement-breakpoint
ALTER TABLE "app"."venues" ADD COLUMN "phone" text;--> statement-breakpoint
ALTER TABLE "app"."venues" ADD COLUMN "cover" text;
--> statement-breakpoint
INSERT INTO app.plans(name,monthly,yearly,description,features,quota) VALUES
('Basic',150000,1530000,'Booking dan operasional venue sehari-hari.',ARRAY['Halaman booking dan kalender lapangan','Pembayaran, DP, dan bukti transaksi','Paket member, laporan, dan ekspor CSV','Pengingat member manual'],0),
('Pro',275000,2805000,'Operasional lengkap dengan pengingat member otomatis.',ARRAY['Semua fitur Basic','Pengingat WhatsApp H-7 dan H-1','Riwayat kirim dan pelacakan perpanjangan'],100);
--> statement-breakpoint
UPDATE app.venues SET cover='/courts/indoor.webp',description='Lapangan indoor dan outdoor untuk sesi santai, latihan, dan pertandingan bareng teman.',rules='Datang 15 menit sebelum sesi. Gunakan sepatu olahraga dengan sol bersih.',facilities='Ruang ganti, parkir, sewa raket' WHERE slug='rally-padel-kemang' AND name='Rally Padel Kemang';
--> statement-breakpoint
UPDATE app.courts SET image=case type when 'Outdoor' then '/courts/outdoor.webp' else '/courts/indoor.webp' end WHERE venue_id IN (select id from app.venues where slug='rally-padel-kemang' and name='Rally Padel Kemang');

ALTER TABLE "app"."courts" ADD COLUMN "type" text DEFAULT 'Indoor' NOT NULL;--> statement-breakpoint
ALTER TABLE "app"."venues" ADD COLUMN "trial_ends_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "app"."venues" ADD COLUMN "pay_at_venue" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "app"."venues" ADD COLUMN "transfer_instructions" text;--> statement-breakpoint
ALTER TABLE "app"."venues" ADD COLUMN "change_cutoff_hours" integer DEFAULT 24 NOT NULL;
CREATE TABLE "app"."court_allocations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"court_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"kind" text NOT NULL,
	"booking_id" uuid,
	"reason" text,
	"expires_at" timestamp with time zone,
	"released_at" timestamp with time zone,
	CONSTRAINT "allocation_period" CHECK ("app"."court_allocations"."starts_at"<"app"."court_allocations"."ends_at"),
	CONSTRAINT "allocation_kind" CHECK (("app"."court_allocations"."kind"='block' and "app"."court_allocations"."booking_id" is null and "app"."court_allocations"."expires_at" is null) or ("app"."court_allocations"."kind"='hold' and "app"."court_allocations"."booking_id" is not null and "app"."court_allocations"."expires_at" is not null) or ("app"."court_allocations"."kind"='booking' and "app"."court_allocations"."booking_id" is not null and "app"."court_allocations"."expires_at" is null))
);
--> statement-breakpoint
CREATE TABLE "app"."reminder_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"job_id" uuid NOT NULL,
	"status" text NOT NULL,
	"idempotency_key" text NOT NULL,
	CONSTRAINT "reminder_attempts_venue_id_idempotency_key_unique" UNIQUE("venue_id","idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "app"."audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"details" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"court_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"code" text NOT NULL,
	"player_id" uuid,
	"source" text NOT NULL,
	"status" text NOT NULL,
	"snapshot" jsonb NOT NULL,
	"amount_idr" integer NOT NULL,
	CONSTRAINT "bookings_venue_id_code_unique" UNIQUE("venue_id","code"),
	CONSTRAINT "bookings_venue_id_id_unique" UNIQUE("venue_id","id"),
	CONSTRAINT "bookings_venue_id_court_id_id_unique" UNIQUE("venue_id","court_id","id"),
	CONSTRAINT "valid_booking" CHECK ("app"."bookings"."starts_at"<"app"."bookings"."ends_at" and "app"."bookings"."amount_idr">=0)
);
--> statement-breakpoint
CREATE TABLE "app"."reconciliation_cases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"payment_id" uuid NOT NULL,
	"reason" text NOT NULL,
	"status" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."subscription_changes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"effective_at" timestamp with time zone NOT NULL,
	"change" jsonb NOT NULL,
	"status" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."whatsapp_connections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"status" text NOT NULL,
	"session_ref" text,
	CONSTRAINT "whatsapp_connections_venue_id_unique" UNIQUE("venue_id")
);
--> statement-breakpoint
CREATE TABLE "app"."whatsapp_consents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"player_id" uuid NOT NULL,
	"status" text NOT NULL,
	"token_hash" text,
	"expires_at" timestamp with time zone,
	"verified_at" timestamp with time zone,
	CONSTRAINT "whatsapp_consents_token_hash_unique" UNIQUE("token_hash"),
	CONSTRAINT "whatsapp_consents_venue_id_player_id_unique" UNIQUE("venue_id","player_id")
);
--> statement-breakpoint
CREATE TABLE "app"."courts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"base_rate_idr" integer NOT NULL,
	CONSTRAINT "courts_venue_id_id_unique" UNIQUE("venue_id","id"),
	CONSTRAINT "courts_venue_id_name_unique" UNIQUE("venue_id","name"),
	CONSTRAINT "base_rate" CHECK ("app"."courts"."base_rate_idr">=0)
);
--> statement-breakpoint
CREATE TABLE "app"."credit_ledger" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"membership_id" uuid NOT NULL,
	"booking_id" uuid,
	"delta_minutes" integer NOT NULL,
	"idempotency_key" text NOT NULL,
	CONSTRAINT "credit_ledger_venue_id_idempotency_key_unique" UNIQUE("venue_id","idempotency_key"),
	CONSTRAINT "credit_delta" CHECK ("app"."credit_ledger"."delta_minutes"<>0)
);
--> statement-breakpoint
CREATE TABLE "app"."entitlements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"plan" text NOT NULL,
	CONSTRAINT "entitlements_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "entitlement_period" CHECK ("app"."entitlements"."starts_at"<"app"."entitlements"."ends_at")
);
--> statement-breakpoint
CREATE TABLE "app"."payment_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"payment_id" uuid NOT NULL,
	"idempotency_key" text NOT NULL,
	"payload" jsonb NOT NULL,
	CONSTRAINT "payment_events_venue_id_idempotency_key_unique" UNIQUE("venue_id","idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "app"."files" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"object_path" text NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	CONSTRAINT "files_object_path_unique" UNIQUE("object_path"),
	CONSTRAINT "file_visibility" CHECK ("app"."files"."kind"='photo' or ("app"."files"."kind"='export' and not "app"."files"."published"))
);
--> statement-breakpoint
CREATE TABLE "app"."booking_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"booking_id" uuid NOT NULL,
	"status" text NOT NULL,
	"reason" text
);
--> statement-breakpoint
CREATE TABLE "app"."opening_hours" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"court_id" uuid NOT NULL,
	"weekday" integer NOT NULL,
	"opens_minute" integer NOT NULL,
	"closes_minute" integer NOT NULL,
	CONSTRAINT "valid_hours" CHECK ("app"."opening_hours"."weekday" between 0 and 6 and "app"."opening_hours"."opens_minute">=0 and "app"."opening_hours"."opens_minute"<"app"."opening_hours"."closes_minute" and "app"."opening_hours"."closes_minute"<=1440)
);
--> statement-breakpoint
CREATE TABLE "app"."staff_invitations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"email" text NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"accepted_at" timestamp with time zone,
	CONSTRAINT "staff_invitations_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "app"."billing_invoices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"plan" text NOT NULL,
	"status" text NOT NULL,
	CONSTRAINT "billing_invoices_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "billing_period" CHECK ("app"."billing_invoices"."starts_at"<"app"."billing_invoices"."ends_at")
);
--> statement-breakpoint
CREATE TABLE "app"."memberships" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"player_id" uuid NOT NULL,
	"status" text NOT NULL,
	CONSTRAINT "memberships_venue_id_id_unique" UNIQUE("venue_id","id"),
	CONSTRAINT "memberships_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "membership_period" CHECK ("app"."memberships"."starts_at"<"app"."memberships"."ends_at")
);
--> statement-breakpoint
CREATE TABLE "app"."orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"booking_id" uuid,
	"product_id" uuid,
	"player_id" uuid,
	"amount_idr" integer NOT NULL,
	"status" text NOT NULL,
	"idempotency_key" text NOT NULL,
	CONSTRAINT "orders_venue_id_id_unique" UNIQUE("venue_id","id"),
	CONSTRAINT "orders_venue_id_idempotency_key_unique" UNIQUE("venue_id","idempotency_key"),
	CONSTRAINT "order_terms" CHECK ("app"."orders"."amount_idr">=0 and "app"."orders"."kind" in ('rental','membership','saas') and ("app"."orders"."kind"='rental')=("app"."orders"."booking_id" is not null) and ("app"."orders"."kind"='membership')=("app"."orders"."product_id" is not null))
);
--> statement-breakpoint
CREATE TABLE "app"."outbox_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"idempotency_key" text NOT NULL,
	"status" text NOT NULL,
	"run_at" timestamp with time zone NOT NULL,
	"lease_until" timestamp with time zone,
	"topic" text NOT NULL,
	"payload" jsonb NOT NULL,
	CONSTRAINT "outbox_jobs_venue_id_idempotency_key_unique" UNIQUE("venue_id","idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "app"."payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"order_id" uuid NOT NULL,
	"provider" text NOT NULL,
	"reference" text,
	"idempotency_key" text NOT NULL,
	"amount_idr" integer NOT NULL,
	"status" text NOT NULL,
	CONSTRAINT "payments_venue_id_id_unique" UNIQUE("venue_id","id"),
	CONSTRAINT "payments_provider_reference_unique" UNIQUE("provider","reference"),
	CONSTRAINT "payments_venue_id_idempotency_key_unique" UNIQUE("venue_id","idempotency_key"),
	CONSTRAINT "payment_amount" CHECK ("app"."payments"."amount_idr">0)
);
--> statement-breakpoint
CREATE TABLE "app"."membership_products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"name" text NOT NULL,
	"minutes" integer NOT NULL,
	"valid_days" integer NOT NULL,
	"amount_idr" integer NOT NULL,
	"rules" jsonb NOT NULL,
	CONSTRAINT "membership_products_venue_id_id_unique" UNIQUE("venue_id","id"),
	CONSTRAINT "product_terms" CHECK ("app"."membership_products"."minutes">0 and "app"."membership_products"."valid_days">0 and "app"."membership_products"."amount_idr">=0)
);
--> statement-breakpoint
CREATE TABLE "app"."profiles" (
	"id" uuid PRIMARY KEY NOT NULL,
	"display_name" text NOT NULL,
	"phone" text,
	"platform_admin" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."reminder_quota" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"local_month" text NOT NULL,
	"used" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "reminder_quota_venue_id_local_month_unique" UNIQUE("venue_id","local_month"),
	CONSTRAINT "quota_limit" CHECK ("app"."reminder_quota"."used" between 0 and 100 and "app"."reminder_quota"."local_month" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$')
);
--> statement-breakpoint
CREATE TABLE "app"."rate_rules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"court_id" uuid NOT NULL,
	"rule" jsonb NOT NULL,
	"amount_idr" integer NOT NULL,
	CONSTRAINT "rate_price" CHECK ("app"."rate_rules"."amount_idr">=0)
);
--> statement-breakpoint
CREATE TABLE "app"."refunds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"payment_id" uuid NOT NULL,
	"amount_idr" integer NOT NULL,
	"idempotency_key" text NOT NULL,
	"status" text NOT NULL,
	CONSTRAINT "refunds_venue_id_idempotency_key_unique" UNIQUE("venue_id","idempotency_key"),
	CONSTRAINT "refund_amount" CHECK ("app"."refunds"."amount_idr">0)
);
--> statement-breakpoint
CREATE TABLE "app"."reminder_jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"idempotency_key" text NOT NULL,
	"status" text NOT NULL,
	"run_at" timestamp with time zone NOT NULL,
	"lease_until" timestamp with time zone,
	"membership_id" uuid NOT NULL,
	CONSTRAINT "reminder_jobs_venue_id_idempotency_key_unique" UNIQUE("venue_id","idempotency_key"),
	CONSTRAINT "reminder_jobs_venue_id_id_unique" UNIQUE("venue_id","id")
);
--> statement-breakpoint
CREATE TABLE "app"."booking_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"booking_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"status" text NOT NULL,
	"details" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."venue_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"venue_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"role" text NOT NULL,
	CONSTRAINT "venue_members_venue_id_user_id_unique" UNIQUE("venue_id","user_id"),
	CONSTRAINT "member_role" CHECK ("app"."venue_members"."role" in ('owner','staff'))
);
--> statement-breakpoint
CREATE TABLE "app"."venues" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"timezone" text DEFAULT 'Asia/Jakarta' NOT NULL,
	"address" text,
	"status" text NOT NULL,
	CONSTRAINT "venues_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "app"."court_allocations" ADD CONSTRAINT "court_allocations_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."court_allocations" ADD CONSTRAINT "court_allocations_venue_id_court_id_courts_venue_id_id_fk" FOREIGN KEY ("venue_id","court_id") REFERENCES "app"."courts"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."court_allocations" ADD CONSTRAINT "allocation_booking_fk" FOREIGN KEY ("venue_id","court_id","booking_id") REFERENCES "app"."bookings"("venue_id","court_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."reminder_attempts" ADD CONSTRAINT "reminder_attempts_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."reminder_attempts" ADD CONSTRAINT "reminder_attempts_venue_id_job_id_reminder_jobs_venue_id_id_fk" FOREIGN KEY ("venue_id","job_id") REFERENCES "app"."reminder_jobs"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."audit_log" ADD CONSTRAINT "audit_log_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."audit_log" ADD CONSTRAINT "audit_log_actor_id_profiles_id_fk" FOREIGN KEY ("actor_id") REFERENCES "app"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."bookings" ADD CONSTRAINT "bookings_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."bookings" ADD CONSTRAINT "bookings_player_id_profiles_id_fk" FOREIGN KEY ("player_id") REFERENCES "app"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."bookings" ADD CONSTRAINT "bookings_venue_id_court_id_courts_venue_id_id_fk" FOREIGN KEY ("venue_id","court_id") REFERENCES "app"."courts"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."reconciliation_cases" ADD CONSTRAINT "reconciliation_cases_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."reconciliation_cases" ADD CONSTRAINT "case_payment_fk" FOREIGN KEY ("venue_id","payment_id") REFERENCES "app"."payments"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."subscription_changes" ADD CONSTRAINT "subscription_changes_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."whatsapp_connections" ADD CONSTRAINT "whatsapp_connections_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."whatsapp_consents" ADD CONSTRAINT "whatsapp_consents_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."whatsapp_consents" ADD CONSTRAINT "whatsapp_consents_player_id_profiles_id_fk" FOREIGN KEY ("player_id") REFERENCES "app"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."courts" ADD CONSTRAINT "courts_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."credit_ledger" ADD CONSTRAINT "credit_ledger_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."credit_ledger" ADD CONSTRAINT "credit_ledger_venue_id_booking_id_bookings_venue_id_id_fk" FOREIGN KEY ("venue_id","booking_id") REFERENCES "app"."bookings"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."credit_ledger" ADD CONSTRAINT "credit_ledger_venue_id_membership_id_memberships_venue_id_id_fk" FOREIGN KEY ("venue_id","membership_id") REFERENCES "app"."memberships"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."entitlements" ADD CONSTRAINT "entitlements_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."entitlements" ADD CONSTRAINT "entitlements_venue_id_order_id_orders_venue_id_id_fk" FOREIGN KEY ("venue_id","order_id") REFERENCES "app"."orders"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."payment_events" ADD CONSTRAINT "payment_events_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."payment_events" ADD CONSTRAINT "payment_events_venue_id_payment_id_payments_venue_id_id_fk" FOREIGN KEY ("venue_id","payment_id") REFERENCES "app"."payments"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."files" ADD CONSTRAINT "files_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."booking_history" ADD CONSTRAINT "booking_history_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."booking_history" ADD CONSTRAINT "booking_history_venue_id_booking_id_bookings_venue_id_id_fk" FOREIGN KEY ("venue_id","booking_id") REFERENCES "app"."bookings"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."opening_hours" ADD CONSTRAINT "opening_hours_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."opening_hours" ADD CONSTRAINT "opening_hours_venue_id_court_id_courts_venue_id_id_fk" FOREIGN KEY ("venue_id","court_id") REFERENCES "app"."courts"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."staff_invitations" ADD CONSTRAINT "staff_invitations_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."billing_invoices" ADD CONSTRAINT "billing_invoices_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."billing_invoices" ADD CONSTRAINT "billing_invoices_venue_id_order_id_orders_venue_id_id_fk" FOREIGN KEY ("venue_id","order_id") REFERENCES "app"."orders"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."memberships" ADD CONSTRAINT "memberships_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."memberships" ADD CONSTRAINT "memberships_player_id_profiles_id_fk" FOREIGN KEY ("player_id") REFERENCES "app"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."memberships" ADD CONSTRAINT "memberships_venue_id_order_id_orders_venue_id_id_fk" FOREIGN KEY ("venue_id","order_id") REFERENCES "app"."orders"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_player_id_profiles_id_fk" FOREIGN KEY ("player_id") REFERENCES "app"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_venue_id_booking_id_bookings_venue_id_id_fk" FOREIGN KEY ("venue_id","booking_id") REFERENCES "app"."bookings"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_venue_id_product_id_membership_products_venue_id_id_fk" FOREIGN KEY ("venue_id","product_id") REFERENCES "app"."membership_products"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."outbox_jobs" ADD CONSTRAINT "outbox_jobs_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."payments" ADD CONSTRAINT "payments_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."payments" ADD CONSTRAINT "payments_venue_id_order_id_orders_venue_id_id_fk" FOREIGN KEY ("venue_id","order_id") REFERENCES "app"."orders"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."membership_products" ADD CONSTRAINT "membership_products_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."reminder_quota" ADD CONSTRAINT "reminder_quota_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."rate_rules" ADD CONSTRAINT "rate_rules_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."rate_rules" ADD CONSTRAINT "rate_rules_venue_id_court_id_courts_venue_id_id_fk" FOREIGN KEY ("venue_id","court_id") REFERENCES "app"."courts"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."refunds" ADD CONSTRAINT "refunds_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."refunds" ADD CONSTRAINT "refunds_venue_id_payment_id_payments_venue_id_id_fk" FOREIGN KEY ("venue_id","payment_id") REFERENCES "app"."payments"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."reminder_jobs" ADD CONSTRAINT "reminder_jobs_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."reminder_jobs" ADD CONSTRAINT "reminder_jobs_venue_id_membership_id_memberships_venue_id_id_fk" FOREIGN KEY ("venue_id","membership_id") REFERENCES "app"."memberships"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."booking_requests" ADD CONSTRAINT "booking_requests_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."booking_requests" ADD CONSTRAINT "booking_requests_venue_id_booking_id_bookings_venue_id_id_fk" FOREIGN KEY ("venue_id","booking_id") REFERENCES "app"."bookings"("venue_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."venue_members" ADD CONSTRAINT "venue_members_venue_id_venues_id_fk" FOREIGN KEY ("venue_id") REFERENCES "app"."venues"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."venue_members" ADD CONSTRAINT "venue_members_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "hold_expiry" ON "app"."court_allocations" USING btree ("expires_at") WHERE "app"."court_allocations"."released_at" is null;--> statement-breakpoint
CREATE INDEX "outbox_due" ON "app"."outbox_jobs" USING btree ("status","run_at");
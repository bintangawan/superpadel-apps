import { sql } from "drizzle-orm";
import {
	type AnyPgColumn,
	pgSchema,
	uuid,
	text,
	integer,
	timestamp,
	jsonb,
	unique,
	foreignKey,
	check,
	index,
	boolean,
} from "drizzle-orm/pg-core";

export const appSchema = pgSchema("app");
const table = appSchema.table.bind(appSchema);
const time = (name: string) => timestamp(name, { withTimezone: true });
const base = () => ({
	id: uuid("id").defaultRandom().primaryKey(),
	createdAt: time("created_at").defaultNow().notNull(),
});
const period = () => ({
	startsAt: time("starts_at").notNull(),
	endsAt: time("ends_at").notNull(),
});
const status = () => text("status").notNull();
const amount = () => integer("amount_idr").notNull();
const key = () => text("idempotency_key").notNull();
export const profiles = table("profiles", {
	id: uuid("id").primaryKey(),
	displayName: text("display_name").notNull(),
	phone: text("phone"),
	platformAdmin: boolean("platform_admin").default(false).notNull(),
});
const player = () =>
	uuid("player_id")
		.notNull()
		.references(() => profiles.id);
export const venues = table("venues", {
	...base(),
	slug: text("slug").unique().notNull(),
	name: text("name").notNull(),
	timezone: text("timezone").notNull().default("Asia/Jakarta"),
	address: text("address"),
	description: text("description"),
	facilities: text("facilities"),
	rules: text("rules"),
	phone: text("phone"),
	cover: text("cover"),
	trialEndsAt: time("trial_ends_at"),
	payAtVenue: boolean("pay_at_venue").notNull().default(false),
	transferInstructions: text("transfer_instructions"),
	changeCutoffHours: integer("change_cutoff_hours").notNull().default(24),
	status: status(),
});
const tenant = () => ({
	...base(),
	venueId: uuid("venue_id")
		.notNull()
		.references(() => venues.id),
});
export const venueMembers = table(
	"venue_members",
	{
		...tenant(),
		userId: uuid("user_id")
			.notNull()
			.references(() => profiles.id),
		role: text("role").notNull(),
	},
	(t) => [
		unique().on(t.venueId, t.userId),
		check("member_role", sql`${t.role} in ('owner','staff')`),
	],
);
export const invitations = table("staff_invitations", {
	...tenant(),
	email: text("email").notNull(),
	tokenHash: text("token_hash").unique().notNull(),
	expiresAt: time("expires_at").notNull(),
	acceptedAt: time("accepted_at"),
});
export const courts = table(
	"courts",
	{
		...tenant(),
		name: text("name").notNull(),
		active: boolean("active").default(true).notNull(),
		image: text("image"),
		type: text("type").default("Indoor").notNull(),
		baseRate: integer("base_rate_idr").notNull(),
	},
	(t) => [
		unique().on(t.venueId, t.id),
		unique().on(t.venueId, t.name),
		check("base_rate", sql`${t.baseRate}>=0`),
	],
);
const court = () => ({ ...tenant(), courtId: uuid("court_id").notNull() });
type TenantRef = { venueId: AnyPgColumn };
const courtFK = (t: TenantRef & { courtId: AnyPgColumn }) =>
	foreignKey({
		columns: [t.venueId, t.courtId],
		foreignColumns: [courts.venueId, courts.id],
	});
export const hours = table(
	"opening_hours",
	{
		...court(),
		weekday: integer("weekday").notNull(),
		opens: integer("opens_minute").notNull(),
		closes: integer("closes_minute").notNull(),
	},
	(t) => [
		courtFK(t),
		check(
			"valid_hours",
			sql`${t.weekday} between 0 and 6 and ${t.opens}>=0 and ${t.opens}<${t.closes} and ${t.closes}<=1440`,
		),
	],
);
export const rates = table(
	"rate_rules",
	{ ...court(), rule: jsonb("rule").notNull(), amount: amount() },
	(t) => [courtFK(t), check("rate_price", sql`${t.amount}>=0`)],
);
export const bookings = table(
	"bookings",
	{
		...court(),
		...period(),
		code: text("code").notNull(),
		playerId: uuid("player_id").references(() => profiles.id),
		source: text("source").notNull(),
		status: status(),
		snapshot: jsonb("snapshot").notNull(),
		amount: amount(),
	},
	(t) => [
		courtFK(t),
		unique().on(t.venueId, t.code),
		unique().on(t.venueId, t.id),
		unique().on(t.venueId, t.courtId, t.id),
		check("valid_booking", sql`${t.startsAt}<${t.endsAt} and ${t.amount}>=0`),
	],
);
const booking = () => ({
	...tenant(),
	bookingId: uuid("booking_id").notNull(),
});
const bookingFK = (t: TenantRef & { bookingId: AnyPgColumn }) =>
	foreignKey({
		columns: [t.venueId, t.bookingId],
		foreignColumns: [bookings.venueId, bookings.id],
	});
export const history = table(
	"booking_history",
	{ ...booking(), status: status(), reason: text("reason") },
	(t) => [bookingFK(t)],
);
export const requests = table(
	"booking_requests",
	{
		...booking(),
		kind: text("kind").notNull(),
		status: status(),
		details: jsonb("details").notNull(),
	},
	(t) => [bookingFK(t)],
);
export const allocations = table(
	"court_allocations",
	{
		...court(),
		...period(),
		kind: text("kind").notNull(),
		bookingId: uuid("booking_id"),
		reason: text("reason"),
		expiresAt: time("expires_at"),
		releasedAt: time("released_at"),
	},
	(t) => [
		courtFK(t),
		foreignKey({
			name: "allocation_booking_fk",
			columns: [t.venueId, t.courtId, t.bookingId],
			foreignColumns: [bookings.venueId, bookings.courtId, bookings.id],
		}),
		check("allocation_period", sql`${t.startsAt}<${t.endsAt}`),
		check(
			"allocation_kind",
			sql`(${t.kind}='block' and ${t.bookingId} is null and ${t.expiresAt} is null) or (${t.kind}='hold' and ${t.bookingId} is not null and ${t.expiresAt} is not null) or (${t.kind}='booking' and ${t.bookingId} is not null and ${t.expiresAt} is null)`,
		),
		index("hold_expiry").on(t.expiresAt).where(sql`${t.releasedAt} is null`),
	],
);

export const products = table(
	"membership_products",
	{
		...tenant(),
		name: text("name").notNull(),
		active: boolean("active").notNull().default(true),
		minutes: integer("minutes").notNull(),
		validDays: integer("valid_days").notNull(),
		amount: amount(),
		rules: jsonb("rules").notNull(),
	},
	(t) => [
		unique().on(t.venueId, t.id),
		check(
			"product_terms",
			sql`${t.minutes}>0 and ${t.validDays}>0 and ${t.amount}>=0`,
		),
	],
);
export const orders = table(
	"orders",
	{
		...tenant(),
		kind: text("kind").notNull(),
		bookingId: uuid("booking_id"),
		terms: jsonb("terms"),
		productId: uuid("product_id"),
		playerId: uuid("player_id").references(() => profiles.id),
		amount: amount(),
		status: status(),
		key: key(),
	},
	(t) => [
		unique().on(t.venueId, t.id),
		unique().on(t.venueId, t.key),
		bookingFK(t),
		foreignKey({
			columns: [t.venueId, t.productId],
			foreignColumns: [products.venueId, products.id],
		}),
		check(
			"order_terms",
			sql`${t.amount}>=0 and ${t.kind} in ('rental','membership','saas') and (${t.kind}='rental')=(${t.bookingId} is not null) and (${t.kind}='membership')=(${t.productId} is not null)`,
		),
	],
);
const order = () => ({ ...tenant(), orderId: uuid("order_id").notNull() });
const orderFK = (t: TenantRef & { orderId: AnyPgColumn }) =>
	foreignKey({
		columns: [t.venueId, t.orderId],
		foreignColumns: [orders.venueId, orders.id],
	});
export const payments = table(
	"payments",
	{
		...order(),
		provider: text("provider").notNull(),
		reference: text("reference"),
		key: key(),
		amount: amount(),
		status: status(),
	},
	(t) => [
		orderFK(t),
		unique().on(t.venueId, t.id),
		unique().on(t.provider, t.reference),
		unique().on(t.venueId, t.key),
		check("payment_amount", sql`${t.amount}>0`),
	],
);
const payment = () => ({
	...tenant(),
	paymentId: uuid("payment_id").notNull(),
});
const paymentFK = (t: TenantRef & { paymentId: AnyPgColumn }, name?: string) =>
	foreignKey({
		name,
		columns: [t.venueId, t.paymentId],
		foreignColumns: [payments.venueId, payments.id],
	});
export const refunds = table(
	"refunds",
	{ ...payment(), amount: amount(), key: key(), status: status() },
	(t) => [
		paymentFK(t),
		unique().on(t.venueId, t.key),
		check("refund_amount", sql`${t.amount}>0`),
	],
);
export const events = table(
	"payment_events",
	{ ...payment(), key: key(), payload: jsonb("payload").notNull() },
	(t) => [paymentFK(t), unique().on(t.venueId, t.key)],
);
export const cases = table(
	"reconciliation_cases",
	{ ...payment(), reason: text("reason").notNull(), status: status() },
	(t) => [paymentFK(t, "case_payment_fk")],
);
export const memberships = table(
	"memberships",
	{ ...order(), ...period(), playerId: player(), status: status() },
	(t) => [
		orderFK(t),
		unique().on(t.venueId, t.id),
		unique().on(t.orderId),
		check("membership_period", sql`${t.startsAt}<${t.endsAt}`),
	],
);
export const credits = table(
	"credit_ledger",
	{
		...tenant(),
		membershipId: uuid("membership_id").notNull(),
		bookingId: uuid("booking_id"),
		delta: integer("delta_minutes").notNull(),
		key: key(),
	},
	(t) => [
		bookingFK(t),
		foreignKey({
			columns: [t.venueId, t.membershipId],
			foreignColumns: [memberships.venueId, memberships.id],
		}),
		unique().on(t.venueId, t.key),
		check("credit_delta", sql`${t.delta}<>0`),
	],
);
export const invoices = table(
	"billing_invoices",
	{ ...order(), ...period(), plan: text("plan").notNull(), status: status() },
	(t) => [
		orderFK(t),
		unique().on(t.orderId),
		check("billing_period", sql`${t.startsAt}<${t.endsAt}`),
	],
);
export const entitlements = table(
	"entitlements",
	{ ...order(), ...period(), plan: text("plan").notNull() },
	(t) => [
		orderFK(t),
		unique().on(t.orderId),
		check("entitlement_period", sql`${t.startsAt}<${t.endsAt}`),
	],
);
export const changes = table("subscription_changes", {
	...tenant(),
	effectiveAt: time("effective_at").notNull(),
	change: jsonb("change").notNull(),
	status: status(),
});
export const connections = table(
	"whatsapp_connections",
	{ ...tenant(), status: status(), sessionRef: text("session_ref") },
	(t) => [unique().on(t.venueId)],
);
export const consents = table(
	"whatsapp_consents",
	{
		...tenant(),
		playerId: player(),
		status: status(),
		tokenHash: text("token_hash").unique(),
		expiresAt: time("expires_at"),
		phone: text("phone"),
		verifiedAt: time("verified_at"),
	},
	(t) => [unique().on(t.venueId, t.playerId)],
);
const job = () => ({
	...tenant(),
	key: key(),
	status: status(),
	runAt: time("run_at").notNull(),
	leaseUntil: time("lease_until"),
});
export const reminders = table(
	"reminder_jobs",
	{ ...job(), membershipId: uuid("membership_id").notNull() },
	(t) => [
		foreignKey({
			columns: [t.venueId, t.membershipId],
			foreignColumns: [memberships.venueId, memberships.id],
		}),
		unique().on(t.venueId, t.key),
		unique().on(t.venueId, t.id),
	],
);
export const attempts = table(
	"reminder_attempts",
	{
		...tenant(),
		jobId: uuid("job_id").notNull(),
		status: status(),
		key: key(),
	},
	(t) => [
		foreignKey({
			columns: [t.venueId, t.jobId],
			foreignColumns: [reminders.venueId, reminders.id],
		}),
		unique().on(t.venueId, t.key),
	],
);
export const quota = table(
	"reminder_quota",
	{
		...tenant(),
		month: text("local_month").notNull(),
		used: integer("used").default(0).notNull(),
	},
	(t) => [
		unique().on(t.venueId, t.month),
		check(
			"quota_limit",
			sql`${t.used} between 0 and 100 and ${t.month} ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'`,
		),
	],
);
export const audit = table("audit_log", {
	...tenant(),
	actorId: uuid("actor_id").references(() => profiles.id),
	action: text("action").notNull(),
	details: jsonb("details").notNull(),
});
export const outbox = table(
	"outbox_jobs",
	{
		...job(),
		topic: text("topic").notNull(),
		payload: jsonb("payload").notNull(),
	},
	(t) => [
		unique().on(t.venueId, t.key),
		index("outbox_due").on(t.status, t.runAt),
	],
);
export const files = table(
	"files",
	{
		...tenant(),
		kind: text("kind").notNull(),
		objectPath: text("object_path").unique().notNull(),
		published: boolean("published").notNull().default(false),
	},
	(t) => [
		check(
			"file_visibility",
			sql`${t.kind}='photo' or (${t.kind}='export' and not ${t.published})`,
		),
	],
);

export const plans = table(
	"plans",
	{
		name: text("name").primaryKey(),
		monthly: integer("monthly").notNull(),
		yearly: integer("yearly").notNull(),
		description: text("description").notNull(),
		features: text("features").array().notNull(),
		quota: integer("quota").notNull(),
		instructions: text("instructions"),
	},
	(t) => [
		check(
			"plan_terms",
			sql`${t.monthly}>0 and ${t.yearly}>0 and ${t.quota} between 0 and 100`,
		),
	],
);

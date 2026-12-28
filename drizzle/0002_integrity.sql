-- Supabase owns auth.users. Only the UUID primary key is referenced.
ALTER TABLE app.profiles ADD CONSTRAINT profiles_auth_user_fk
  FOREIGN KEY (id) REFERENCES auth.users(id);
--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
ALTER TABLE app.court_allocations ADD CONSTRAINT no_active_overlap
  EXCLUDE USING gist (
    court_id WITH =,
    tstzrange(starts_at, ends_at, '[)') WITH &&
  ) WHERE (released_at IS NULL);
--> statement-breakpoint
REVOKE ALL ON SCHEMA app FROM PUBLIC;

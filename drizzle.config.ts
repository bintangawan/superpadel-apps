import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

loadEnvConfig(process.cwd(), process.env.NODE_ENV !== "production");
const migrationUrl = process.env.DATABASE_MIGRATION_URL?.trim();

export default defineConfig({
  dialect: "postgresql",
  schemaFilter: ["app"],
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
  ...(migrationUrl ? { dbCredentials: { url: migrationUrl } } : {}),
});

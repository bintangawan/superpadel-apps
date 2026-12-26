import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { readSupabaseConfig } from "@/lib/supabase/config";

export async function createSupabaseServerClient() {
  const config = readSupabaseConfig();
  if (!config) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(config.url, config.publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch (error) {
          // Server Components can read cookies. Next.js Proxy refreshes their sessions.
          if (
            !(error instanceof Error) ||
            !error.message.startsWith("Cookies can only be modified")
          ) {
            throw error;
          }
        }
      },
    },
  });
}

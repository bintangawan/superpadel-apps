import "server-only";
import { createSupabaseServerClient } from "./server";

export async function loadVerifiedUser() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  return error || !user?.email_confirmed_at ? null : { id: user.id };
}

import { playerDetails } from "@/lib/player-registration";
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

	return error || !user?.email_confirmed_at || !user.email
		? null
		: {
				id: user.id,
				email: user.email,
				details: playerDetails(user.user_metadata),
			};
}

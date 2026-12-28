"use client";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Button } from "@/ui/primitives";
export function SignOut() {
	const [failed, setFailed] = useState(false);
	return (
		<Button
			variant="ghost"
			className="!px-2"
			onClick={async () => {
				try {
					const { error } = await createSupabaseBrowserClient().auth.signOut({
						scope: "local",
					});
					if (error) throw error;
					window.location.replace("/masuk");
				} catch {
					setFailed(true);
				}
			}}
		>
			{failed ? "Coba keluar lagi" : "Keluar"}
		</Button>
	);
}

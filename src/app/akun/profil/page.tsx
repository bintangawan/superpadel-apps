import { requirePlayer } from "@/server/access";
import { loadVerifiedUser } from "@/server/integrations/supabase/identity";
import { PageTitle, Surface } from "@/ui/primitives";
export default async function Page() {
	const profile = await requirePlayer("/akun/profil");
	const user = await loadVerifiedUser();
	return (
		<Surface>
			<PageTitle title="Profil" description={profile.displayName} />
			<p>{user?.email}</p>
			<p className="text-sm text-muted">Email terverifikasi</p>
		</Surface>
	);
}

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { ProfileForm } from '@/app/components/ProfileForm';

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);

  const { data: user } = await supabase
    .from('users')
    .select('email, display_name, avatar_emoji')
    .eq('id', session.user.id)
    .single();

  return (
    <main className="min-h-screen bg-paper px-gutter py-stack flex flex-col items-center">
      <div className="w-full max-w-reading flex flex-col gap-stack">
        <div>
          <h1 className="font-editorial text-display text-ink">Profile</h1>
          <p className="font-editorial text-body text-ink-2 max-w-measure mt-2">
            How you show up to people you invite on a trip.
          </p>
        </div>

        <ProfileForm
          email={user?.email}
          initialDisplayName={user?.display_name}
          initialAvatarEmoji={user?.avatar_emoji}
        />
      </div>
    </main>
  );
}

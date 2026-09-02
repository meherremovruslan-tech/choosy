import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { TabBar } from '@/app/components/TabBar';

async function resolveCurrentTripHref(userId) {
  if (!userId) return '/trips/new';

  const { data: trip } = await supabase
    .from('trips')
    .select('id, participants(token, is_owner)')
    .eq('owner_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  const ownerParticipant = trip?.participants?.find((p) => p.is_owner);
  return trip && ownerParticipant ? `/t/${trip.id}/${ownerParticipant.token}` : '/trips/new';
}

export default async function OwnerLayout({ children }) {
  const session = await getServerSession(authOptions);
  const currentTripHref = await resolveCurrentTripHref(session?.user?.id);

  return (
    <>
      <div className="pb-16">{children}</div>
      <TabBar currentTripHref={currentTripHref} />
    </>
  );
}

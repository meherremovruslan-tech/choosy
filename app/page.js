import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export default async function Home() {
  const session = await getServerSession(authOptions);

  return (
    <main className="min-h-screen bg-paper flex flex-col items-center justify-center px-gutter text-center">
      <p className="font-ui text-label uppercase tracking-[0.09em] text-ink-3 mb-2">
        A city guide with opinions
      </p>
      <h1 className="font-editorial text-display text-ink">Choosy</h1>
      <p className="font-editorial text-body text-ink-2 max-w-measure mt-3">
        The shortlist, and what didn&apos;t make it.
      </p>
      <div className="mt-8 flex flex-col items-center gap-3">
        {session ? (
          <Link
            href="/trips/new"
            className="min-h-tap px-5 rounded-md bg-action text-action-fg border border-action font-ui text-ui font-medium inline-flex items-center"
          >
            Start a trip
          </Link>
        ) : (
          <Link
            href="/login"
            className="min-h-tap px-5 rounded-md bg-action text-action-fg border border-action font-ui text-ui font-medium inline-flex items-center"
          >
            Sign in to start a trip
          </Link>
        )}
      </div>
    </main>
  );
}

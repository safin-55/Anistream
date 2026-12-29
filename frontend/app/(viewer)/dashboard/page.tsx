import Link from 'next/link';

import {
  currentUser,
  page,
  serverApi
} from '@/lib/server-api';

import { formatTime } from '@/lib/format';

import type {
  ProgressItem,
  WatchlistItem
} from '@/lib/types';

import {
  EmptyState,
  SectionHeading
} from '@/components/ui';

export default async function DashboardPage() {
  const user = await currentUser();

  const [saved, progress] = await Promise.all([
    serverApi<any>('/me/watchlist?limit=6')
      .then(page<WatchlistItem>),

    serverApi<any>('/me/progress?limit=6')
      .then(page<ProgressItem>)
  ]);

  return (
    <div>
      <p className="eyebrow">Your space</p>

      <h1 className="mt-2 text-4xl font-black">
        Good to see you, {user?.username}
      </h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link
          href="/my-list"
          className="surface surface-hover p-5"
        >
          <p className="text-3xl font-black text-[var(--lime)]">
            {saved.meta.total}
          </p>

          <p className="muted mt-1">Saved titles</p>
        </Link>

        <Link
          href="/history"
          className="surface surface-hover p-5"
        >
          <p className="text-3xl font-black text-[var(--lime)]">
            {progress.meta.total}
          </p>

          <p className="muted mt-1">Viewing history</p>
        </Link>

        <Link
          href="/creator/access"
          className="surface surface-hover p-5"
        >
          <p className="text-3xl font-black text-[var(--lime)]">
            {user?.isVerifiedUploader ||
            user?.role === 'admin'
              ? 'ON'
              : '—'}
          </p>

          <p className="muted mt-1">Creator access</p>
        </Link>
      </div>

      <section className="mt-12">
        <SectionHeading
          title="Continue watching"
          href="/history"
        />

        {progress.data.length ? (
          <div className="space-y-3">
            {progress.data
              .slice(0, 3)
              .map((item) => (
                <Link
                  key={item.episodeId}
                  href={`/watch/${item.episodeId}`}
                  className="surface surface-hover flex items-center justify-between p-4"
                >
                  <span>
                    <strong>{item.episodeTitle}</strong>

                    <span className="muted ml-3 text-sm">
                      {formatTime(item.lastPositionSeconds)} /{' '}
                      {formatTime(item.durationSeconds)}
                    </span>
                  </span>

                  <span className="text-sm text-[var(--lime)]">
                    Resume →
                  </span>
                </Link>
              ))}
          </div>
        ) : (
          <EmptyState
            title="Your queue is empty"
            detail="Start a title and your progress will appear here."
          />
        )}
      </section>
    </div>
  );
}

import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { page, serverApi } from '@/lib/server-api';
import { formatTime } from '@/lib/format';
import {
  pageHref,
  pageNumber,
  type SearchValue
} from '@/lib/paging';
import type { ProgressItem } from '@/lib/types';
import { EmptyState, Pagination } from '@/components/ui';
import { DeleteButton } from '@/components/client-actions';
import { DayGroups } from '@/components/day-groups';
import { HistorySkeleton } from '@/components/skeletons';

const PATH = '/history';

async function WatchedEpisodes({ current }: { current: number }) {
  const history = await serverApi<any>(
    `/me/progress?limit=10&page=${current}`
  ).then(page<ProgressItem>);

  // Clearing the last episode on a page leaves that page empty.
  if (history.data.length === 0 && history.meta.total > 0) {
    redirect(pageHref(PATH, {}, history.meta.totalPages));
  }

  if (history.data.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState
          title="No viewing history"
          detail="Watch an episode and your saved position will appear here."
        />
      </div>
    );
  }

  return (
    <>
      <DayGroups
        now={Date.now()}
        items={history.data.map((item) => ({
          id: item.episodeId,
          date: item.updatedAt,
          content: (
            <div className="surface flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <Link
                  className="font-bold hover:text-[var(--lime)]"
                  href={`/watch/${item.episodeId}`}
                >
                  {item.episodeTitle}
                </Link>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#263229]">
                  <div
                    className="h-full bg-[var(--lime)]"
                    style={{
                      width: `${Math.min(
                        100,
                        (item.lastPositionSeconds /
                          item.durationSeconds) *
                          100
                      )}%`
                    }}
                  />
                </div>

                <p className="muted mt-2 text-xs">
                  {item.isCompleted
                    ? 'Completed'
                    : `${formatTime(item.lastPositionSeconds)} of ${formatTime(item.durationSeconds)}`}
                </p>
              </div>

              <Link
                className="lime-button px-4 py-2 text-sm"
                href={`/watch/${item.episodeId}`}
              >
                Resume
                <span className="sr-only"> {item.episodeTitle}</span>
              </Link>

              <DeleteButton
                path={`/me/progress/${item.episodeId}`}
                label="Clear"
                name={item.episodeTitle}
                success="Viewing position cleared"
                undo={{
                  lastPositionSeconds: item.lastPositionSeconds
                }}
              />
            </div>
          )
        }))}
      />

      <Pagination meta={history.meta} path={PATH} />
    </>
  );
}

export default async function HistoryPage({
  searchParams
}: {
  searchParams: Promise<{ page?: SearchValue }>;
}) {
  const current = pageNumber((await searchParams).page);

  return (
    <div>
      <p className="eyebrow">Keep going</p>

      <h1 className="mt-2 text-4xl font-black">
        Viewing history
      </h1>

      <Suspense key={current} fallback={<HistorySkeleton />}>
        <WatchedEpisodes current={current} />
      </Suspense>
    </div>
  );
}

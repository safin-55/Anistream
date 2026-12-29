import Link from 'next/link';

import { page, serverApi } from '@/lib/server-api';
import type { ProgressItem } from '@/lib/types';
import { EmptyState } from '@/components/ui';
import { DeleteButton } from '@/components/client-actions';

export default async function HistoryPage() {
  const history = await serverApi<any>('/me/progress?limit=50')
    .then(page<ProgressItem>);

  return (
    <div>
      <p className="eyebrow">Keep going</p>

      <h1 className="mt-2 text-4xl font-black">
        Viewing history
      </h1>

      <div className="mt-8 space-y-3">
        {history.data.length === 0 ? (
          <EmptyState
            title="No viewing history"
            detail="Watch an episode and your saved position will appear here."
          />
        ) : (
          history.data.map((item) => (
            <div
              key={item.episodeId}
              className="surface flex flex-wrap items-center gap-4 p-4"
            >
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
                    : `${item.lastPositionSeconds}s of ${item.durationSeconds}s`}
                </p>
              </div>

              <Link
                className="lime-button px-4 py-2 text-sm"
                href={`/watch/${item.episodeId}`}
              >
                Resume
              </Link>

              <DeleteButton
                path={`/me/progress/${item.episodeId}`}
                label="Clear"
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

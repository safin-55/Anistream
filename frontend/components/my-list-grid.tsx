'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { clientApi } from '@/lib/api';
import type { WatchlistItem } from '@/lib/types';
import { DeleteButton } from '@/components/client-actions';
import { toast } from '@/components/toast';
import { PosterCard } from '@/components/ui';

const titles = (count: number) =>
  `${count} ${count === 1 ? 'title' : 'titles'}`;

export function MyListGrid({ items }: { items: WatchlistItem[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  // Skips titles that have been removed since they were ticked.
  const chosen = items.filter((item) =>
    selected.includes(item.animeId)
  );

  async function restore(removed: WatchlistItem[]) {
    try {
      // Oldest first, so the titles come back in the same order.
      for (const item of [...removed].reverse()) {
        await clientApi(`/me/watchlist/${item.animeId}`, {
          method: 'PUT'
        });
      }

      toast(`${titles(removed.length)} restored`);
    } catch (e) {
      toast(
        e instanceof Error ? e.message : 'Unable to restore',
        'error'
      );
    }

    router.refresh();
  }

  async function removeChosen() {
    setBusy(true);

    const results = await Promise.allSettled(
      chosen.map((item) =>
        clientApi(`/me/watchlist/${item.animeId}`, {
          method: 'DELETE'
        })
      )
    );

    const removed = chosen.filter(
      (_, index) => results[index].status === 'fulfilled'
    );
    const failed = chosen.filter(
      (item) => !removed.includes(item)
    );

    if (removed.length > 0) {
      toast(`${titles(removed.length)} removed`, 'success', {
        label: 'Undo',
        run: () => void restore(removed)
      });
    }

    if (failed.length > 0) {
      toast(`${titles(failed.length)} not removed`, 'error');
    }

    setSelected(failed.map((item) => item.animeId));
    setBusy(false);
    router.refresh();
  }

  return (
    <>
      {items.length > 1 && (
        <div className="mt-6 flex min-h-12 flex-wrap items-center gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              disabled={busy}
              checked={chosen.length === items.length}
              onChange={(event) =>
                setSelected(
                  event.target.checked
                    ? items.map((item) => item.animeId)
                    : []
                )
              }
            />
            Select all
          </label>

          {chosen.length > 0 && (
            <button
              className="ghost-button"
              disabled={busy}
              onClick={removeChosen}
            >
              {busy
                ? 'Removing…'
                : `Remove ${titles(chosen.length)}`}
            </button>
          )}
        </div>
      )}

      <div
        className={`grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-5 ${
          items.length > 1 ? 'mt-4' : 'mt-8'
        }`}
      >
        {items.map((item) => (
          <div key={item.animeId}>
            <PosterCard
              anime={{
                id: item.animeId,
                title: item.title,
                posterUrl: item.posterUrl,
                kind: 'anime',
                synopsis: '',
                createdAt: '',
                detailPath: ''
              }}
            />

            <div className="mt-2 flex items-center justify-center gap-4">
              {items.length > 1 && (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    disabled={busy}
                    checked={selected.includes(item.animeId)}
                    onChange={(event) =>
                      setSelected((current) =>
                        event.target.checked
                          ? [...current, item.animeId]
                          : current.filter(
                              (id) => id !== item.animeId
                            )
                      )
                    }
                  />
                  Select
                  <span className="sr-only"> {item.title}</span>
                </label>
              )}

              <DeleteButton
                path={`/me/watchlist/${item.animeId}`}
                label="Remove"
                name={item.title}
                success="Removed from My List"
                undo={{}}
              />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

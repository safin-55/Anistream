import { page, serverApi } from '@/lib/server-api';
import type { WatchlistItem } from '@/lib/types';
import { EmptyState, PosterCard } from '@/components/ui';
import { DeleteButton } from '@/components/client-actions';

export default async function MyListPage() {
  const list = await serverApi<any>('/me/watchlist?limit=50')
    .then(page<WatchlistItem>);

  return (
    <div>
      <p className="eyebrow">Your library</p>

      <h1 className="mt-2 text-4xl font-black">My List</h1>

      {list.data.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No saved titles yet"
            detail="Use the Save button on an anime detail page to build your list."
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-5">
          {list.data.map((item) => (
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

              <div className="mt-2 text-center">
                <DeleteButton
                  path={`/me/watchlist/${item.animeId}`}
                  label="Remove"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

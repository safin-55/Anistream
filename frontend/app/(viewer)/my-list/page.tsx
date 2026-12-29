import { Suspense } from 'react';
import { redirect } from 'next/navigation';

import { page, serverApi } from '@/lib/server-api';
import {
  pageHref,
  pageNumber,
  type SearchValue
} from '@/lib/paging';
import type { WatchlistItem } from '@/lib/types';
import { EmptyState, Pagination } from '@/components/ui';
import { MyListGrid } from '@/components/my-list-grid';
import { PosterSkeleton } from '@/components/skeletons';

const PATH = '/my-list';

async function SavedTitles({ current }: { current: number }) {
  const list = await serverApi<any>(
    `/me/watchlist?limit=20&page=${current}`
  ).then(page<WatchlistItem>);

  // Removing the last title on a page leaves that page empty.
  if (list.data.length === 0 && list.meta.total > 0) {
    redirect(pageHref(PATH, {}, list.meta.totalPages));
  }

  if (list.data.length === 0) {
    return (
      <div className="mt-8">
        <EmptyState
          title="No saved titles yet"
          detail="Use the Save button on an anime detail page to build your list."
        />
      </div>
    );
  }

  return (
    <>
      <MyListGrid items={list.data} />

      <Pagination meta={list.meta} path={PATH} />
    </>
  );
}

export default async function MyListPage({
  searchParams
}: {
  searchParams: Promise<{ page?: SearchValue }>;
}) {
  const current = pageNumber((await searchParams).page);

  return (
    <div>
      <p className="eyebrow">Your library</p>

      <h1 className="mt-2 text-4xl font-black">My List</h1>

      <Suspense key={current} fallback={<PosterSkeleton />}>
        <SavedTitles current={current} />
      </Suspense>
    </div>
  );
}

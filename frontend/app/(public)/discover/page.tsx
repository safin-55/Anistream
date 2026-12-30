import Link from 'next/link';
import { serverApi, page } from '@/lib/server-api';
import type { CatalogueItem, Genre, Page } from '@/lib/types';
import { PosterCard, EmptyState } from '@/components/ui';
import { DiscoverFilters } from '@/components/discover-filters';

export default async function DiscoverPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q.trim() : '';
  const kind = params.kind === 'anime' || params.kind === 'upload' ? params.kind : '';
  const genreId = typeof params.genreId === 'string' ? params.genreId : '';
  const currentPage = Math.max(1, Number(typeof params.page === 'string' ? params.page : 1) || 1);
  const query = new URLSearchParams({ page: String(currentPage), limit: '20' });
  if (q) query.set('q', q);
  if (kind) query.set('kind', kind);
  if (genreId) query.set('genreId', genreId);
  const [results, genres] = await Promise.all([
    serverApi<Page<CatalogueItem> | CatalogueItem[]>('/catalog?' + query).then(page<CatalogueItem>),
    serverApi<Page<Genre> | Genre[]>('/genres?limit=50').then(page<Genre>),
  ]);
  function pageLink(number: number) {
    const next = new URLSearchParams(query);
    next.delete('limit');
    next.set('page', String(number));
    return '/discover?' + next;
  }
  return (
    <main className="container-wide py-10">
      <div className="mb-8 max-w-2xl">
        <p className="eyebrow">Find something new</p>
        <h1 className="mt-2 text-4xl font-black">Discover the catalogue</h1>
        <p className="muted mt-3">Search published anime and original creator clips from one place.</p>
      </div>
      <DiscoverFilters key={q + '|' + kind + '|' + genreId} genres={genres.data} initial={{ q, kind, genreId }} />
      <p className="muted mt-6 text-sm">{results.meta.total} results</p>
      {results.data.length === 0 ? (
        <div className="mt-4"><EmptyState title="No results found" detail="Try a different title, genre or content type." /><Link className="ghost-button mt-4 inline-block" href="/discover">Clear filters</Link></div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {results.data.map(item => <PosterCard key={item.kind + '-' + item.id} anime={item} />)}
        </div>
      )}
      {results.meta.totalPages > 1 && <nav aria-label="Results pages" className="mt-8 flex flex-wrap items-center justify-center gap-4">
        {currentPage > 1 && <Link className="ghost-button" href={pageLink(currentPage - 1)}>Previous</Link>}
        <span className="muted text-sm">Page {currentPage} of {results.meta.totalPages}</span>
        {currentPage < results.meta.totalPages && <Link className="lime-button" href={pageLink(currentPage + 1)}>Next</Link>}
      </nav>}
    </main>
  );
}

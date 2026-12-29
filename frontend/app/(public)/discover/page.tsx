import { serverApi, page } from '@/lib/server-api';
import type { Genre, Page } from '@/lib/types';
import { DiscoverFilters } from '@/components/discover-filters';
export default async function DiscoverPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const q = typeof params.q === 'string' ? params.q : '';
  const kind = params.kind === 'anime' || params.kind === 'upload' ? params.kind : '';
  const genreId = typeof params.genreId === 'string' ? params.genreId : '';
  const genres = await serverApi<Page<Genre> | Genre[]>('/genres?limit=50').then(page<Genre>);
  return <main className="container-wide py-10"><p className="eyebrow">Find something new</p><h1 className="mt-2 mb-6 text-4xl font-black">Discover the catalogue</h1><DiscoverFilters key={q + '|' + kind + '|' + genreId} genres={genres.data} initial={{ q, kind, genreId }} /></main>;
}

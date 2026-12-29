import Link from 'next/link';
import { serverApi, page } from '@/lib/server-api';
import type { Anime, Season, Page } from '@/lib/types';
import { CatalogueNav, SeasonAdminPanel } from '@/components/catalogue-admin';

export default async function AdminSeasonsPage({ searchParams }: { searchParams: Promise<{ animeId?: string }> }) {
  const { animeId } = await searchParams;
  if (!animeId) {
    const anime = await serverApi<Page<Anime> | Anime[]>('/admin/anime?limit=50').then(page<Anime>);
    return <div><CatalogueNav /><p className="eyebrow">Catalogue control</p><h1 className="mt-2 text-4xl font-black">Select an anime</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">{anime.data.map(item => <Link key={item.id} className="surface surface-hover p-5" href={'/admin/catalog/seasons?animeId=' + item.id}>{item.title}</Link>)}</div>
      {!anime.data.length && <p className="muted mt-5">Create an anime before adding seasons.</p>}</div>;
  }
  const [anime, seasons] = await Promise.all([
    serverApi<Anime>('/admin/anime/' + animeId),
    serverApi<Page<Season> | Season[]>('/admin/seasons?animeId=' + encodeURIComponent(animeId) + '&limit=50').then(page<Season>),
  ]);
  return <SeasonAdminPanel key={anime.id} anime={anime} seasons={seasons.data} />;
}

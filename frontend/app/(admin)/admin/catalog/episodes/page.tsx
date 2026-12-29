import Link from 'next/link';
import { serverApi, page } from '@/lib/server-api';
import type { Episode, Season, Upload, Page } from '@/lib/types';
import { CatalogueNav, EpisodeAdminPanel } from '@/components/catalogue-admin';

export default async function AdminEpisodesPage({ searchParams }: { searchParams: Promise<{ seasonId?: string }> }) {
  const { seasonId } = await searchParams;
  if (!seasonId) {
    const seasons = await serverApi<Page<Season> | Season[]>('/admin/seasons?limit=50').then(page<Season>);
    return <div><CatalogueNav /><p className="eyebrow">Catalogue control</p><h1 className="mt-2 text-4xl font-black">Select a season</h1>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">{seasons.data.map(item => <Link key={item.id} className="surface surface-hover p-5" href={'/admin/catalog/episodes?seasonId=' + item.id}>{item.title} · #{item.seasonNumber}</Link>)}</div>
      {!seasons.data.length && <p className="muted mt-5">Create a season before adding episodes.</p>}</div>;
  }
  const [season, episodes, uploads] = await Promise.all([
    serverApi<Season>('/admin/seasons/' + seasonId),
    serverApi<Page<Episode> | Episode[]>('/admin/episodes?seasonId=' + encodeURIComponent(seasonId) + '&limit=50').then(page<Episode>),
    serverApi<Page<Upload> | Upload[]>('/admin/uploads?limit=50').then(page<Upload>),
  ]);
  return <EpisodeAdminPanel key={season.id} season={season} episodes={episodes.data} uploads={uploads.data} />;
}

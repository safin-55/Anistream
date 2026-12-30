import { serverApi, page } from '@/lib/server-api';
import type { Anime, Genre, Page } from '@/lib/types';
import { AnimeAdminPanel } from '@/components/catalogue-admin';

export default async function AdminAnimePage() {
  const [anime, genres] = await Promise.all([
    serverApi<Page<Anime> | Anime[]>('/admin/anime?limit=50').then(page<Anime>),
    serverApi<Page<Genre> | Genre[]>('/admin/genres?limit=50').then(page<Genre>),
  ]);
  return <AnimeAdminPanel anime={anime.data} genres={genres.data} />;
}

import { serverApi, page } from '@/lib/server-api';
import type { Genre, Page } from '@/lib/types';
import { GenreAdmin } from '@/components/genre-admin';

export default async function AdminGenresPage() {
  const genres = await serverApi<Page<Genre> | Genre[]>('/admin/genres?limit=50').then(page<Genre>);
  return <GenreAdmin genres={genres.data} />;
}

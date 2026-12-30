'use client';
import { useRouter } from 'next/navigation';
import type { Genre } from '@/lib/types';

export function DiscoverFilters({ genres, initial }: {
  genres: Genre[];
  initial: { q: string; kind: string; genreId: string };
}) {
  const router = useRouter();
  return (
    <form className="surface grid gap-3 p-4 md:grid-cols-[1fr_180px_180px_auto]" onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const params = new URLSearchParams();
      for (const key of ['q', 'kind', 'genreId']) {
        const value = data.get(key)?.toString().trim();
        if (value) params.set(key, value);
      }
      router.push('/discover' + (params.size ? '?' + params : ''));
    }}>
      <input className="field" name="q" aria-label="Search title" defaultValue={initial.q} placeholder="Search anime or creator clips" />
      <select className="field" name="kind" aria-label="Content type" defaultValue={initial.kind}>
        <option value="">All content</option><option value="anime">Anime</option><option value="upload">Creator clips</option>
      </select>
      <select className="field" name="genreId" aria-label="Genre" defaultValue={initial.genreId}>
        <option value="">All genres</option>
        {genres.map(genre => <option key={genre.id} value={genre.id}>{genre.name}</option>)}
      </select>
      <button className="lime-button self-center" type="submit">Search</button>
    </form>
  );
}

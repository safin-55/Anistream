import Link from 'next/link';
import { serverApi } from '@/lib/server-api';
import type { Anime } from '@/lib/types';
import { publicPoster } from '@/lib/constants';

export default async function AnimePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const anime = await serverApi<Anime>('/anime/' + id);
  return <main className="container-wide py-10">
    <Link href="/discover" className="text-sm text-[var(--lime)]">← Discover</Link>
    <section className="surface mt-5 grid gap-8 p-6 md:grid-cols-[230px_1fr] md:p-8">
      <img className="poster mx-auto max-w-56" src={anime.posterUrl || publicPoster} alt={anime.title}/>
      <div className="self-center">
        <p className="eyebrow">{anime.status} · {anime.releaseYear}</p>
        <h1 className="mt-2 text-4xl font-black">{anime.title}</h1>
        <div className="mt-4 flex flex-wrap gap-2">{anime.genres?.map(genre => <Link href={'/discover?genreId=' + genre.id} className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--lime)]" key={genre.id}>{genre.name}</Link>)}</div>
        <p className="muted mt-5 leading-7">{anime.synopsis}</p>
      </div>
    </section>
  </main>;
}

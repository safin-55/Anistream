import Link from 'next/link';
import { serverApi, page, currentUser } from '@/lib/server-api';
import type { Anime, Episode, Season, Page, WatchlistItem } from '@/lib/types';
import { EpisodeRow, SectionHeading, EmptyState } from '@/components/ui';
import { WatchlistButton } from '@/components/client-actions';
import { publicPoster } from '@/lib/constants';

export default async function AnimePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [anime, seasons, user] = await Promise.all([
    serverApi<Anime>('/anime/' + id),
    serverApi<Page<Season> | Season[]>('/anime/' + id + '/seasons?limit=50').then(page<Season>),
    currentUser(),
  ]);
  const ordered = [...seasons.data].sort((a, b) => a.seasonNumber - b.seasonNumber);
  const hierarchy = await Promise.all(ordered.map(async season => ({
    season,
    episodes: (await serverApi<Page<Episode> | Episode[]>('/seasons/' + season.id + '/episodes?limit=100').then(page<Episode>)).data
      .sort((a, b) => a.episodeNumber - b.episodeNumber),
  })));
  const watchlist = user ? await serverApi<Page<WatchlistItem> | WatchlistItem[]>('/me/watchlist?limit=100').then(page<WatchlistItem>) : null;
  const saved = watchlist?.data.some(item => item.animeId === id) ?? false;
  const firstEpisode = hierarchy.find(section => section.episodes.length)?.episodes[0];
  return (
    <main className="container-wide py-10">
      <Link className="text-sm text-[var(--lime)]" href="/discover">← Discover</Link>
      <section className="surface mt-5 grid gap-8 p-6 md:grid-cols-[230px_1fr] md:p-8">
        <img className="poster mx-auto max-w-56" src={anime.posterUrl || publicPoster} alt={anime.title} />
        <div className="self-center">
          <p className="eyebrow">{anime.status} · {anime.releaseYear}{anime.ageRating ? ' · ' + anime.ageRating : ''}</p>
          <h1 className="mt-2 text-4xl font-black">{anime.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            {anime.genres?.map(genre => <Link href={'/discover?genreId=' + genre.id} className="rounded-full border border-[var(--line)] px-3 py-1 text-xs text-[var(--lime)]" key={genre.id}>{genre.name}</Link>)}
          </div>
          <p className="muted mt-5 max-w-2xl leading-7">{anime.synopsis}</p>
          <div className="mt-6 flex flex-wrap items-start gap-3">
            {firstEpisode && <Link className="lime-button" href={'/watch/' + firstEpisode.id}>Watch first episode</Link>}
            {user ? <WatchlistButton key={id} animeId={id} saved={saved} /> : <Link className="ghost-button" href={'/login?next=' + encodeURIComponent('/anime/' + id)}>Sign in to save</Link>}
          </div>
        </div>
      </section>
      <section className="mt-12 space-y-8 pb-10">
        <SectionHeading title="Seasons & episodes" />
        {!hierarchy.length && <EmptyState title="No published seasons" detail="Check back when episodes are available." />}
        {hierarchy.map(({ season, episodes }) => (
          <div key={season.id}>
            <SectionHeading title={'Season ' + season.seasonNumber + ' · ' + season.title} />
            {episodes.length ? <div className="space-y-3">{episodes.map(episode => <EpisodeRow key={episode.id} episode={episode} />)}</div>
              : <EmptyState title="No published episodes" detail="Episodes will appear when they are published." />}
          </div>
        ))}
      </section>
    </main>
  );
}

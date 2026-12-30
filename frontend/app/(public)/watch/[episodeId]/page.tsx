import Link from 'next/link';
import { serverApi, currentUser } from '@/lib/server-api';
import type { Episode, Season, Playback, ProgressItem } from '@/lib/types';
import { VideoPlayer } from '@/components/video-player';

export default async function WatchPage({ params }: { params: Promise<{ episodeId: string }> }) {
  const { episodeId } = await params;
  const [episode, user] = await Promise.all([
    serverApi<Episode>('/episodes/' + episodeId),
    currentUser(),
  ]);
  const season = await serverApi<Season>('/seasons/' + episode.seasonId);
  let playback: Playback | null = null;
  let playbackError = '';
  try { playback = await serverApi<Playback>('/episodes/' + episodeId + '/playback'); }
  catch (error) { playbackError = error instanceof Error ? error.message : 'Playback is not available.'; }
  let progress: ProgressItem | null = null;
  if (user) {
    try { progress = await serverApi<ProgressItem>('/me/progress/' + episodeId); }
    catch { /* A viewer may not have saved a position yet. */ }
  }
  return (
    <main className="container-wide py-8">
      <Link className="text-sm text-[var(--lime)]" href={'/anime/' + season.animeId}>← Back to episodes</Link>
      <div className="mb-6 mt-4"><p className="eyebrow">{season.title}</p><h1 className="mt-2 text-3xl font-black">Episode {episode.episodeNumber}: {episode.title}</h1><p className="muted mt-2">{episode.synopsis}</p></div>
      {playback ? <VideoPlayer playback={playback} episodeId={episodeId} duration={episode.durationSeconds} initialPosition={progress?.lastPositionSeconds || 0} signedIn={Boolean(user)} /> :
        <div className="surface p-8"><p className="font-bold">Playback unavailable</p><p className="muted mt-2">{playbackError}</p></div>}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="muted">{Math.round(episode.durationSeconds / 60)} min · {progress?.isCompleted ? 'Completed' : progress ? 'Resume position saved' : user ? 'Ready to watch' : 'Sign in to save progress'}</span>
        <div className="flex gap-3">
          {playback?.previousEpisodeId && <Link className="ghost-button" href={'/watch/' + playback.previousEpisodeId}>Previous</Link>}
          {playback?.nextEpisodeId && <Link className="lime-button" href={'/watch/' + playback.nextEpisodeId}>Next episode</Link>}
        </div>
      </div>
    </main>
  );
}

'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { clientApi } from '@/lib/api';
import type { Anime, Episode, Genre, Season, Upload } from '@/lib/types';
import { AnimeForm, SeasonForm } from './admin-forms';
import { DeleteButton } from './client-actions';

export function CatalogueNav() {
  return <nav aria-label="Catalogue administration" className="mb-6 flex flex-wrap gap-2 text-sm">
    <Link href="/admin/catalog/anime" className="ghost-button">Anime</Link>
    <Link href="/admin/catalog/genres" className="ghost-button">Genres</Link>
    <Link href="/admin/catalog/seasons" className="ghost-button">Seasons</Link>
    <Link href="/admin/catalog/episodes" className="ghost-button">Episodes</Link>
  </nav>;
}

export function AnimeAdminPanel({ anime, genres }: { anime: Anime[]; genres: Genre[] }) {
  const [selected, setSelected] = useState<Anime | undefined>();
  const [formVersion, setFormVersion] = useState(0);
  function choose(item?: Anime) { setSelected(item); setFormVersion(v => v + 1); }
  return (
    <div>
      <CatalogueNav />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Administration</p><h1 className="mt-2 text-4xl font-black">Anime catalogue</h1>
          <p className="muted mt-3">Create and manage anime titles for AniStream.</p></div>
        <button className="lime-button" onClick={() => choose()}>New anime</button>
      </div>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <AnimeForm key={(selected?.id || 'new') + ':' + formVersion} anime={selected} genres={genres} />
        <div className="space-y-3">
          {anime.length === 0 && <div className="surface muted p-8 text-center">No anime titles have been added yet.</div>}
          {anime.map(item => <article key={item.id} className="surface flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="min-w-0"><h2 className="font-bold">{item.title}</h2><p className="muted mt-1 text-xs">{item.releaseYear} · {item.status} · {item.isPublished ? 'Published' : 'Draft'}</p></div>
            <div className="flex flex-wrap items-center gap-3">
              <button className="text-sm text-[var(--lime)]" onClick={() => choose(item)}>Edit</button>
              <Link className="text-sm text-[var(--lime)]" href={'/admin/catalog/seasons?animeId=' + item.id}>Manage seasons</Link>
              <Link className="text-sm muted" href={'/admin/catalog/anime/' + item.id}>Details</Link>
              <DeleteButton path={'/admin/anime/' + item.id} />
            </div>
          </article>)}
        </div>
      </div>
    </div>
  );
}

export function SeasonAdminPanel({ anime, seasons }: { anime: Anime; seasons: Season[] }) {
  const [selected, setSelected] = useState<Season | undefined>();
  const [formVersion, setFormVersion] = useState(0);
  function choose(item?: Season) { setSelected(item); setFormVersion(v => v + 1); }
  return (
    <div>
      <CatalogueNav />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">Catalogue control</p><h1 className="mt-2 text-4xl font-black">{anime.title}: seasons</h1>
          <p className="muted mt-3">Add, edit and publish seasons, then manage their episodes.</p></div>
        <button className="lime-button" onClick={() => choose()}>New season</button>
      </div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <div><p className="eyebrow">{selected ? 'Edit season' : 'Add season'}</p><SeasonForm key={(selected?.id || 'new') + ':' + formVersion} animeId={anime.id} season={selected} /></div>
        <div className="space-y-3">
          {seasons.length === 0 && <div className="surface muted p-6">No seasons yet. Create the first season.</div>}
          {[...seasons].sort((a, b) => a.seasonNumber - b.seasonNumber).map(season => <article key={season.id} className="surface flex flex-wrap items-center justify-between gap-3 p-4">
            <div><strong>#{season.seasonNumber} · {season.title}</strong><p className="muted mt-1 text-xs">{season.isPublished ? 'Published' : 'Draft'}</p></div>
            <div className="flex flex-wrap gap-3">
              <button className="text-sm text-[var(--lime)]" onClick={() => choose(season)}>Edit</button>
              <Link className="text-sm text-[var(--lime)]" href={'/admin/catalog/episodes?seasonId=' + season.id}>Episodes</Link>
              <DeleteButton path={'/admin/seasons/' + season.id} />
            </div>
          </article>)}
        </div>
      </div>
    </div>
  );
}

export function EpisodeForm({ seasonId, uploads, episode, onSaved }: {
  seasonId: string; uploads: Upload[]; episode?: Episode; onSaved: () => void;
}) {
  const router = useRouter();
  const [values, setValues] = useState({
    episodeNumber: episode?.episodeNumber ?? 1, title: episode?.title ?? '',
    synopsis: episode?.synopsis ?? '', durationSeconds: episode?.durationSeconds ?? 60,
    uploadId: '', isPublished: episode?.isPublished ?? false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const payload = {
        ...(episode ? {} : { seasonId }),
        episodeNumber: values.episodeNumber, title: values.title.trim(),
        synopsis: values.synopsis.trim(), durationSeconds: values.durationSeconds,
        isPublished: values.isPublished,
        ...(values.uploadId ? { playback: { type: 'upload', uploadId: values.uploadId } } : episode ? {} : { playback: null }),
      };
      await clientApi(episode ? '/admin/episodes/' + episode.id : '/admin/episodes', {
        method: episode ? 'PATCH' : 'POST', body: JSON.stringify(payload),
      });
      onSaved(); router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to save episode'); }
    finally { setBusy(false); }
  }
  return (
    <form className="surface space-y-4 p-6" onSubmit={submit}>
      <p className="eyebrow">{episode ? 'Edit episode' : 'New episode'}</p>
      <h2 className="text-xl font-black">{episode?.title || 'Add an episode'}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">Episode number<input required min="1" className="field" type="number" value={values.episodeNumber} onChange={e => setValues({ ...values, episodeNumber: Number(e.target.value) })} /></label>
        <label className="text-sm">Duration (seconds)<input required min="1" className="field" type="number" value={values.durationSeconds} onChange={e => setValues({ ...values, durationSeconds: Number(e.target.value) })} /></label>
      </div>
      <label className="block text-sm">Title<input required className="field" value={values.title} onChange={e => setValues({ ...values, title: e.target.value })} /></label>
      <label className="block text-sm">Synopsis<textarea required className="field" value={values.synopsis} onChange={e => setValues({ ...values, synopsis: e.target.value })} /></label>
      <label className="block text-sm">Public uploaded video
        <select className="field" value={values.uploadId} onChange={e => setValues({ ...values, uploadId: e.target.value })}>
          <option value="">{episode ? 'Keep current playback source' : 'No playback source'}</option>
          {uploads.filter(upload => upload.visibility === 'public').map(upload => <option value={upload.id} key={upload.id}>{upload.title}</option>)}
        </select>
      </label>
      {!uploads.some(upload => upload.visibility === 'public') && <p className="muted text-sm">No public uploads are available. Add an authorized public MP4 first.</p>}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={values.isPublished} onChange={e => setValues({ ...values, isPublished: e.target.checked })} /> Publish episode</label>
      {error && <p role="alert" className="rounded-xl border border-red-400/30 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}
      <button className="lime-button w-full" disabled={busy} type="submit">{busy ? 'Saving…' : episode ? 'Save episode' : 'Create episode'}</button>
    </form>
  );
}

export function EpisodeAdminPanel({ season, episodes, uploads }: { season: Season; episodes: Episode[]; uploads: Upload[] }) {
  const [selected, setSelected] = useState<Episode | undefined>();
  const [formVersion, setFormVersion] = useState(0);
  function choose(item?: Episode) { setSelected(item); setFormVersion(v => v + 1); }
  return (
    <div>
      <CatalogueNav />
      <Link className="text-sm text-[var(--lime)]" href={'/admin/catalog/seasons?animeId=' + season.animeId}>← Back to seasons</Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div><p className="eyebrow">Catalogue control</p><h1 className="mt-2 text-4xl font-black">{season.title}: episodes</h1>
          <p className="muted mt-3">Link an authorized public upload and publish playable episodes.</p></div>
        <button className="lime-button" onClick={() => choose()}>New episode</button>
      </div>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        <EpisodeForm key={(selected?.id || 'new') + ':' + formVersion} seasonId={season.id} uploads={uploads} episode={selected} onSaved={() => choose()} />
        <div className="space-y-3">
          {!episodes.length && <div className="surface muted p-6">No episodes yet.</div>}
          {[...episodes].sort((a, b) => a.episodeNumber - b.episodeNumber).map(episode => <article key={episode.id} className="surface flex flex-wrap items-center justify-between gap-3 p-4">
            <div><strong>Episode {episode.episodeNumber}: {episode.title}</strong><p className="muted mt-1 text-xs">{episode.isPublished ? 'Published' : 'Draft'}</p></div>
            <div className="flex flex-wrap gap-3">
              <button className="text-sm text-[var(--lime)]" onClick={() => choose(episode)}>Edit</button>
              {episode.isPublished && <Link className="text-sm text-[var(--lime)]" href={'/watch/' + episode.id}>Preview</Link>}
              <DeleteButton path={'/admin/episodes/' + episode.id} />
            </div>
          </article>)}
        </div>
      </div>
    </div>
  );
}

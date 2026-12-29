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


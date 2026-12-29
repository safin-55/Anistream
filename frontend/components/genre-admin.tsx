'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { clientApi } from '@/lib/api';
import type { Genre } from '@/lib/types';
import { DeleteButton } from './client-actions';
import { CatalogueNav } from './catalogue-admin';

export function GenreAdmin({ genres }: { genres: Genre[] }) {
  const router = useRouter();
  const [id, setId] = useState<string | undefined>();
  const [name, setName] = useState('');
  const [published, setPublished] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  function edit(genre?: Genre) {
    setId(genre?.id); setName(genre?.name || ''); setPublished(genre?.isPublished ?? true); setError('');
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      await clientApi(id ? '/admin/genres/' + id : '/admin/genres', { method: id ? 'PATCH' : 'POST', body: JSON.stringify({ name: name.trim(), isPublished: published }) });
      edit(); router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to save genre.'); }
    finally { setBusy(false); }
  }
  return (
    <div>
      <CatalogueNav />
      <p className="eyebrow">Catalogue control</p><h1 className="mt-2 text-4xl font-black">Genres</h1>
      <p className="muted mt-3">Create, update and publish genres for catalogue filters.</p>
      <form className="surface mt-8 space-y-4 p-6" onSubmit={submit}>
        <h2 className="font-bold">{id ? 'Edit genre' : 'New genre'}</h2>
        <label className="block text-sm">Genre name<input className="field max-w-md" required value={name} onChange={e => setName(e.target.value)} placeholder="Genre name" /></label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} /> Published</label>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <div className="flex flex-wrap gap-3"><button className="lime-button" disabled={busy || !name.trim()}>{busy ? 'Saving…' : id ? 'Save genre' : 'Add genre'}</button>
          {id && <button className="ghost-button" type="button" onClick={() => edit()}>Cancel</button>}</div>
      </form>
      {!genres.length && <div className="surface muted mt-5 p-6">No genres yet.</div>}
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {genres.map(genre => <div key={genre.id} className="surface flex flex-wrap items-center justify-between gap-3 p-4">
          <span><strong>{genre.name}</strong><span className="muted ml-2 text-xs">{genre.isPublished ? 'Published' : 'Draft'}</span></span>
          <div className="flex gap-3"><button className="text-sm text-[var(--lime)]" onClick={() => edit(genre)}>Edit</button><DeleteButton path={'/admin/genres/' + genre.id} /></div>
        </div>)}
      </div>
    </div>
  );
}

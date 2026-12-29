'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { clientApi } from '@/lib/api';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function logout() {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/session/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Could not sign out. Try again.');
      router.push('/'); router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Could not sign out.'); }
    finally { setBusy(false); }
  }
  return <div><button className="ghost-button" disabled={busy} onClick={logout}>{busy ? 'Signing out…' : 'Sign out'}</button>{error && <p role="alert" className="mt-2 text-xs text-red-300">{error}</p>}</div>;
}

export function WatchlistButton({ animeId, saved }: { animeId: string; saved: boolean }) {
  const [active, setActive] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function toggle() {
    setBusy(true); setError('');
    try {
      await clientApi('/me/watchlist/' + animeId, { method: active ? 'DELETE' : 'PUT' });
      setActive(!active);
    } catch (error) { setError(error instanceof Error ? error.message : 'Could not update watchlist.'); }
    finally { setBusy(false); }
  }
  return <div><button className={active ? 'lime-button' : 'ghost-button'} disabled={busy} onClick={toggle}>{busy ? 'Saving…' : active ? 'Saved to My List' : '+ Add to My List'}</button>{error && <p role="alert" className="mt-2 text-xs text-red-300">{error}</p>}</div>;
}

export function DeleteButton({ path, label = 'Delete' }: { path: string; label?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function remove() {
    if (!confirm('Delete this item?')) return;
    setBusy(true); setError('');
    try {
      await clientApi(path, { method: 'DELETE' }); router.refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Unable to delete.'); }
    finally { setBusy(false); }
  }
  return <span><button className="text-sm text-red-300" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : label}</button>{error && <span role="alert" className="block mt-1 text-xs text-red-300">{error}</span>}</span>;
}

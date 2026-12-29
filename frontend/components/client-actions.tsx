'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { clientApi } from '@/lib/api';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);

    await fetch('/api/session/logout', {
      method: 'POST'
    });

    router.push('/');
    router.refresh();
  }

  return (
    <button
      className="ghost-button"
      disabled={busy}
      onClick={logout}
    >
      {busy ? 'Signing out…' : 'Sign out'}
    </button>
  );
}

export function WatchlistButton({
  animeId,
  saved
}: {
  animeId: string;
  saved: boolean;
}) {
  const [active, setActive] = useState(saved);
  const [busy, setBusy] = useState(false);

  async function toggleWatchlist() {
    setBusy(true);

    try {
      if (active) {
        await clientApi(`/me/watchlist/${animeId}`, {
          method: 'DELETE'
        });
      } else {
        await clientApi(`/me/watchlist/${animeId}`, {
          method: 'PUT'
        });
      }

      setActive(!active);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      className={active ? 'lime-button' : 'ghost-button'}
      disabled={busy}
      onClick={toggleWatchlist}
    >
      {busy
        ? 'Saving…'
        : active
          ? 'Saved to My List'
          : '+ Add to My List'}
    </button>
  );
}

export function DeleteButton({
  path,
  label = 'Delete',
  redirectTo
}: {
  path: string;
  label?: string;
  redirectTo?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function deleteItem() {
    if (!confirm('Delete this item?')) {
      return;
    }

    setBusy(true);
    setError('');

    try {
      await clientApi(path, {
        method: 'DELETE'
      });

      if (redirectTo) {
        router.push(redirectTo);
      } else {
        router.refresh();
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to delete'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button
        className="text-sm text-red-300"
        disabled={busy}
        onClick={deleteItem}
      >
        {busy ? 'Deleting…' : label}
      </button>

      {error && (
        <p className="text-xs text-red-300">{error}</p>
      )}
    </>
  );
}
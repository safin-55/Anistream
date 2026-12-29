'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { clientApi } from '@/lib/api';
import { removeAllDrafts } from '@/lib/drafts';
import { toast } from '@/components/toast';

export function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    setBusy(true);

    await fetch('/api/session/logout', {
      method: 'POST'
    });

    removeAllDrafts();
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
      toast(
        active ? 'Removed from My List' : 'Added to My List'
      );
    } catch (e) {
      toast(
        e instanceof Error
          ? e.message
          : 'Unable to update My List',
        'error'
      );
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
  name,
  success = 'Deleted',
  redirectTo,
  undo
}: {
  path: string;
  label?: string;
  // Tells screen readers which item the button belongs to.
  name?: string;
  success?: string;
  redirectTo?: string;
  // Body for the PUT request that restores the item.
  undo?: Record<string, unknown>;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function restore() {
    try {
      await clientApi(path, {
        method: 'PUT',
        body: JSON.stringify(undo)
      });

      toast('Restored');
      router.refresh();
    } catch (e) {
      toast(
        e instanceof Error ? e.message : 'Unable to restore',
        'error'
      );
    }
  }

  async function deleteItem() {
    // Anything that can be undone does not need a warning first.
    if (!undo && !confirm('Delete this item?')) {
      return;
    }

    setBusy(true);

    try {
      await clientApi(path, {
        method: 'DELETE'
      });

      toast(
        success,
        'success',
        undo && {
          label: 'Undo',
          run: () => void restore()
        }
      );

      if (redirectTo) {
        router.push(redirectTo);
      } else {
        router.refresh();
      }
    } catch (e) {
      toast(
        e instanceof Error ? e.message : 'Unable to delete',
        'error'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      className="text-sm text-red-300"
      disabled={busy}
      onClick={deleteItem}
    >
      {busy ? 'Deleting…' : label}
      {name && <span className="sr-only"> {name}</span>}
    </button>
  );
}

export function CopyLinkButton({
  path,
  className = 'ghost-button'
}: {
  path: string;
  className?: string;
}) {
  async function copy() {
    const link = new URL(path, window.location.origin).href;

    try {
      await navigator.clipboard.writeText(link);
      toast('Share link copied');
    } catch {
      toast(`Copy this link: ${link}`, 'error');
    }
  }

  return (
    <button className={className} onClick={copy}>
      Copy share link
    </button>
  );
}
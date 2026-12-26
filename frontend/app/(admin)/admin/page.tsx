import Link from 'next/link';

import {
  page,
  serverApi
} from '@/lib/server-api';

import type {
  Anime,
  Upload,
  UploaderRequest
} from '@/lib/types';

export default async function AdminPage() {
  const [anime, requests, uploads] =
    await Promise.all([
      serverApi<any>('/admin/anime?limit=1')
        .then(page<Anime>),

      serverApi<any>('/admin/uploader-requests?limit=1')
        .then(page<UploaderRequest>),

      serverApi<any>('/admin/uploads?limit=1')
        .then(page<Upload>)
    ]);

  return (
    <div>
      <p className="eyebrow">Administration</p>

      <h1 className="mt-2 text-4xl font-black">
        Workspace overview
      </h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link
          className="surface surface-hover p-5"
          href="/admin/catalog/anime"
        >
          <p className="text-3xl font-black text-[var(--lime)]">
            {anime.meta.total}
          </p>

          <p className="muted mt-1">Anime titles</p>
        </Link>

        <Link
          className="surface surface-hover p-5"
          href="/admin/requests"
        >
          <p className="text-3xl font-black text-[var(--lime)]">
            {requests.meta.total}
          </p>

          <p className="muted mt-1">
            Uploader requests
          </p>
        </Link>

        <Link
          className="surface surface-hover p-5"
          href="/admin/uploads"
        >
          <p className="text-3xl font-black text-[var(--lime)]">
            {uploads.meta.total}
          </p>

          <p className="muted mt-1">
            Uploaded files
          </p>
        </Link>
      </div>

      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        <Link
          className="surface surface-hover p-5 font-bold"
          href="/admin/catalog/anime"
        >
          Manage anime, seasons and episodes →
        </Link>

        <Link
          className="surface surface-hover p-5 font-bold"
          href="/admin/audit"
        >
          Review audit history →
        </Link>
      </div>
    </div>
  );
}
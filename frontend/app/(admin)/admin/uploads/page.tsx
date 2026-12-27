import Link from 'next/link';

import {
  page,
  serverApi
} from '@/lib/server-api';

import type { Upload } from '@/lib/types';

import { EmptyState } from '@/components/ui';

export default async function AdminUploadsPage() {
  const uploads = await serverApi<any>(
    '/admin/uploads?limit=50'
  ).then(page<Upload>);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Administration</p>

          <h1 className="mt-2 text-4xl font-black">
            Video inventory
          </h1>

          <p className="muted mt-3">
            Manage uploaded MP4 videos for AniStream.
          </p>
        </div>

        <Link
          href="/admin/uploads/new"
          className="lime-button"
        >
          Upload MP4
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {uploads.data.length ? (
          uploads.data.map((upload) => (
            <div
              className="surface flex flex-wrap items-center justify-between gap-3 p-5"
              key={upload.id}
            >
              <div>
                <strong>{upload.title}</strong>

                <p className="muted mt-1 text-sm">
                  {upload.visibility} · {upload.sizeBytes} bytes
                </p>
              </div>

              <div className="flex items-center gap-4">
                <Link
                  className="text-[var(--lime)]"
                  href={`/clips/${upload.id}`}
                >
                  Preview →
                </Link>
              </div>
            </div>
          ))
        ) : (
          <EmptyState
            title="No uploads"
            detail="Upload an authorized MP4 video."
          />
        )}
      </div>
    </div>
  );
}
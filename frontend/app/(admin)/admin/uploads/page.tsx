import {
  page,
  serverApi
} from '@/lib/server-api';

import type { Upload } from '@/lib/types';

import {
  EmptyState
} from '@/components/ui';

export default async function AdminUploadsPage() {
  const uploads = await serverApi<any>(
    '/admin/uploads?limit=50'
  ).then(page<Upload>);

  return (
    <div>
      <p className="eyebrow">Administration</p>

      <h1 className="mt-2 text-4xl font-black">
        Video inventory
      </h1>

      <p className="muted mt-3">
        These uploaded MP4 files can be linked to published episodes.
      </p>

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

              <a
                className="text-[var(--lime)]"
                href={`/clips/${upload.id}`}
              >
                Preview →
              </a>
            </div>
          ))
        ) : (
          <EmptyState
            title="No uploads"
            detail="Upload an authorized MP4 from Creator Studio."
          />
        )}
      </div>
    </div>
  );
}
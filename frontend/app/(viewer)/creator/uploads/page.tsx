import Link from 'next/link';

import {
  currentUser,
  page,
  serverApi
} from '@/lib/server-api';
import type { Upload } from '@/lib/types';
import { EmptyState } from '@/components/ui';
import { DeleteButton } from '@/components/client-actions';

export default async function UploadsPage() {
  const [user, uploads] = await Promise.all([
    currentUser(),
    serverApi<any>('/uploads/me?limit=50')
      .then(page<Upload>)
  ]);

  const canUpload =
    user?.role === 'admin' || user?.isVerifiedUploader;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Creator studio</p>

          <h1 className="mt-2 text-4xl font-black">
            My uploads
          </h1>
        </div>

        <Link
          className="lime-button"
          href={
            canUpload
              ? '/creator/uploads/new'
              : '/creator/access'
          }
        >
          {canUpload ? 'Upload a clip' : 'Request access'}
        </Link>
      </div>

      {uploads.data.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Your studio is empty"
            detail={
              canUpload
                ? 'Upload an original MP4 to get started.'
                : 'Upload an original MP4 after creator access is approved.'
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {uploads.data.map((upload) => (
            <div className="surface p-5" key={upload.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="break-words text-lg font-bold">
                    {upload.title}
                  </h2>

                  <p className="muted mt-1 text-sm">
                    {upload.visibility} ·{' '}
                    {Math.round(upload.sizeBytes / 1024)} KB
                  </p>
                </div>

                <span className="rounded-full bg-[#243022] px-3 py-1 text-xs text-[var(--lime)]">
                  {upload.visibility}
                </span>
              </div>

              <p className="muted mt-4 line-clamp-2 text-sm">
                {upload.synopsis}
              </p>

              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                <Link
                  className="text-[var(--lime)]"
                  href={`/creator/uploads/${upload.id}/edit`}
                >
                  Edit
                </Link>

                <Link
                  className="text-[var(--lime)]"
                  href={`/clips/${upload.id}`}
                >
                  Open clip
                </Link>

                <DeleteButton path={`/uploads/${upload.id}`} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

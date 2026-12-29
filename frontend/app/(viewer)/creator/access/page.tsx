import Link from 'next/link';

import {
  currentUser,
  page,
  serverApi
} from '@/lib/server-api';
import type { UploaderRequest } from '@/lib/types';
import { CreatorRequestForm } from '@/components/creator-forms';

export default async function CreatorAccessPage() {
  const [user, requests] = await Promise.all([
    currentUser(),
    serverApi<any>('/uploader-requests?limit=20')
      .then(page<UploaderRequest>)
  ]);

  const latest = requests.data[0];
  const canUpload =
    user?.role === 'admin' || user?.isVerifiedUploader;

  return (
    <div className="max-w-3xl">
      <p className="eyebrow">Creator studio</p>

      <h1 className="mt-2 text-4xl font-black">
        Request creator access
      </h1>

      <p className="muted mt-3">
        Tell the team what original work you want to share.
        Approval unlocks MP4 uploads.
      </p>

      {latest && (
        <div className="surface mt-8 p-6">
          <p className="muted text-sm">Latest request</p>

          <p className="mt-2 text-xl font-bold capitalize">
            {latest.status}
          </p>

          <p className="muted mt-3">{latest.reason}</p>

          {latest.reviewNote && (
            <p className="mt-3 text-sm text-[var(--lime)]">
              Review note: {latest.reviewNote}
            </p>
          )}
        </div>
      )}

      {canUpload ? (
        <div className="surface mt-8 p-6">
          <p className="text-xl font-bold">
            Creator access is on
          </p>

          <p className="muted mt-2">
            You can upload original or permissioned MP4 files.
          </p>

          <Link
            className="lime-button mt-5 inline-block"
            href="/creator/uploads/new"
          >
            Upload a clip
          </Link>
        </div>
      ) : (
        latest?.status !== 'pending' && <CreatorRequestForm />
      )}
    </div>
  );
}

import { notFound } from 'next/navigation';

import { serverApi } from '@/lib/server-api';

export default async function UploadPreviewPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let result: any;

  try {
    result = await serverApi<any>(
      `/admin/uploads/${id}`
    );
  } catch {
    notFound();
  }

  const upload = result?.data || result;

  const videoSource =
    upload.videoUrl ||
    upload.fileUrl ||
    upload.url ||
    `/api/backend/admin/uploads/${id}/stream`;

  return (
    <div className="max-w-5xl">
      <p className="eyebrow">Administration</p>

      <h1 className="mt-2 text-4xl font-black">
        {upload.title || 'Video preview'}
      </h1>

      <p className="muted mt-3">
        Preview the uploaded video before linking it to an episode.
      </p>

      <div className="surface mt-8 overflow-hidden p-3">
        <video
          className="aspect-video w-full rounded-xl bg-black"
          controls
          preload="metadata"
          src={videoSource}
        >
          Your browser does not support video playback.
        </video>
      </div>

      <div className="surface mt-5 grid gap-4 p-5 sm:grid-cols-3">
        <div>
          <p className="muted text-sm">Visibility</p>
          <p className="mt-1 font-semibold">
            {upload.visibility || 'Private'}
          </p>
        </div>

        <div>
          <p className="muted text-sm">File size</p>
          <p className="mt-1 font-semibold">
            {upload.sizeBytes
              ? `${upload.sizeBytes} bytes`
              : 'Unknown'}
          </p>
        </div>

        <div>
          <p className="muted text-sm">Upload ID</p>
          <p className="mt-1 break-all font-semibold">
            {upload.id || id}
          </p>
        </div>
      </div>
    </div>
  );
}
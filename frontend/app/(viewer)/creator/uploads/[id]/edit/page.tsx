import { notFound } from 'next/navigation';

import {
  currentUser,
  page,
  serverApi
} from '@/lib/server-api';
import type { Genre, Upload } from '@/lib/types';
import { UploadForm } from '@/components/creator-forms';
import { DeleteButton } from '@/components/client-actions';

export default async function EditUploadPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let upload: Upload;

  try {
    upload = await serverApi<Upload>(`/uploads/${id}`);
  } catch {
    notFound();
  }

  // The API only returns ownerId to people who may manage the upload.
  if (!upload.ownerId) {
    notFound();
  }

  const [user, genres] = await Promise.all([
    currentUser(),
    serverApi<any>('/genres?limit=50').then(page<Genre>)
  ]);

  return (
    <div className="max-w-3xl">
      <p className="eyebrow">Creator studio</p>

      <h1 className="mt-2 text-4xl font-black">
        Edit upload
      </h1>

      <UploadForm
        userId={user?.id || ''}
        genres={genres.data}
        upload={upload}
      />

      <div className="mt-5">
        <DeleteButton
          path={`/uploads/${upload.id}`}
          label="Delete clip"
          success="Clip deleted"
          redirectTo="/creator/uploads"
        />
      </div>
    </div>
  );
}

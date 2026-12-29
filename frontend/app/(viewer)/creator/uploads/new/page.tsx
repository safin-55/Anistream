import { redirect } from 'next/navigation';

import {
  currentUser,
  page,
  serverApi
} from '@/lib/server-api';
import type { Genre } from '@/lib/types';
import { UploadForm } from '@/components/creator-forms';

export default async function NewUploadPage() {
  const user = await currentUser();

  if (user?.role !== 'admin' && !user?.isVerifiedUploader) {
    redirect('/creator/access');
  }

  const genres = await serverApi<any>('/genres?limit=50')
    .then(page<Genre>);

  return (
    <div className="max-w-3xl">
      <p className="eyebrow">Creator studio</p>

      <h1 className="mt-2 text-4xl font-black">
        Upload a clip
      </h1>

      <UploadForm userId={user.id} genres={genres.data} />
    </div>
  );
}

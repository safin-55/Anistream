import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { UploadForm } from '@/components/upload-form';

export default function NewUploadPage() {
  return (
    <div className="mx-auto w-full max-w-5xl">
      <Link
        href="/admin/uploads"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#b7f36b] transition hover:text-white"
      >
        <ArrowLeft size={17} />
        Back to uploads
      </Link>

      <UploadForm />
    </div>
  );
}
import Link from 'next/link';
import { serverApi } from '@/lib/server-api';
import type { Upload } from '@/lib/types';
export default async function ClipPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const upload = await serverApi<Upload>('/uploads/' + id);
  return <main className="container-wide py-8">
    <Link className="text-sm text-[var(--lime)]" href="/discover?kind=upload">← Creator clips</Link>
    <h1 className="mt-6 text-3xl font-black">{upload.title}</h1>
    <p className="muted my-4">{upload.synopsis}</p>
    <div className="surface overflow-hidden"><video className="aspect-video w-full bg-black" src={'/api/backend/uploads/' + encodeURIComponent(id) + '/stream'} controls playsInline preload="metadata" /></div>
  </main>;
}

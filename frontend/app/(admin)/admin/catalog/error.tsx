'use client';
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <div className="surface p-8"><h1 className="text-2xl font-black">Unable to load catalogue</h1><p className="muted mt-3">Check your permissions and backend connection, then try again.</p><button className="lime-button mt-5" onClick={reset}>Try again</button></div>;
}

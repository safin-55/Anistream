'use client';
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return <main className="container-wide py-10"><div className="surface p-8">
    <h1 className="text-2xl font-black">Unable to load this page</h1>
    <p className="muted mt-3">The catalogue service could not be reached, or this item is unavailable.</p>
    <button className="lime-button mt-5" onClick={reset}>Try again</button>
  </div></main>;
}

import { AnimeForm } from '@/components/admin-forms';

export default function NewAnimePage() {
  return (
    <div className="max-w-3xl">
      <p className="eyebrow">Administration</p>

      <h1 className="mt-2 text-4xl font-black">
        Add anime
      </h1>

      <p className="muted mt-3">
        Add a new anime title to the AniStream catalogue.
      </p>

      <AnimeForm genres={[]} />
    </div>
  );
}
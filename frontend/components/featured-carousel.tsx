'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

import type { Anime } from '@/lib/types';

export function FeaturedCarousel({
  items,
}: {
  items: Anime[];
}) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (items.length < 2) return;

    const timer = window.setInterval(() => {
      setActive((current) => (
        current + 1
      ) % items.length);
    }, 5000);

    return () => {
      window.clearInterval(timer);
    };
  }, [items.length]);

  function moveTo(index: number) {
    setActive(
      (index + items.length) % items.length,
    );
  }

  if (!items.length) {
    return (
      <section className="container-wide py-8">
        <div className="surface min-h-[390px] rounded-3xl p-8 md:p-14">
          <div className="flex min-h-[300px] items-center">
            <div>
              <p className="eyebrow">
                Featured series
              </p>

              <h1 className="mt-3 text-4xl font-black md:text-6xl">
                Discover your next story
              </h1>

              <p className="mt-4 max-w-lg text-[#cbd6cb]">
                Find anime, save your favourites
                and continue watching in one place.
              </p>

              <Link
                className="lime-button mt-7 inline-flex"
                href="/discover"
              >
                Browse catalogue
              </Link>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="container-wide py-8">
      <div className="surface relative overflow-hidden rounded-3xl">
        <div
          className="flex transition-transform duration-700 ease-in-out"
          style={{
            transform: `translate3d(-${
              active * 100
            }%, 0, 0)`,
          }}
        >
          {items.map((hero) => (
            <article
              key={hero.id}
              className="relative min-h-[390px] min-w-full overflow-hidden p-8 md:p-14"
            >
              {hero.posterUrl && (
                <img
                  src={hero.posterUrl}
                  alt=""
                  className="absolute inset-0 -z-20 h-full w-full object-cover object-right"
                />
              )}

              <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_75%_25%,rgba(216,255,54,.17),transparent_34%),linear-gradient(90deg,#101d15_4%,rgba(16,29,21,.92)_45%,rgba(16,29,21,.40))]" />

              <div className="relative max-w-xl py-12">
                <p className="eyebrow">
                  Featured series
                </p>

                <h1 className="mt-3 text-4xl font-black tracking-tight md:text-6xl">
                  {hero.title}
                </h1>

                <p className="mt-4 line-clamp-3 max-w-lg text-[#cbd6cb]">
                  {hero.synopsis}
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    className="lime-button"
                    href={`/anime/${hero.id}`}
                  >
                    Explore series
                  </Link>

                  <Link
                    className="ghost-button"
                    href="/discover"
                  >
                    Browse catalogue
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {items.length > 1 && (
          <>
            <div className="absolute right-6 top-6 z-20 flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous featured series"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/40 text-2xl text-white backdrop-blur transition hover:bg-[var(--lime)] hover:text-black"
                onClick={() =>
                  moveTo(active - 1)
                }
              >
                ←
              </button>

              <button
                type="button"
                aria-label="Next featured series"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/40 text-2xl text-white backdrop-blur transition hover:bg-[var(--lime)] hover:text-black"
                onClick={() =>
                  moveTo(active + 1)
                }
              >
                →
              </button>
            </div>

            <div className="absolute bottom-6 left-8 z-20 flex items-center gap-2">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Show featured series ${index + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    index === active
                      ? 'w-8 bg-[var(--lime)]'
                      : 'w-2 bg-white/50'
                  }`}
                  onClick={() =>
                    moveTo(index)
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
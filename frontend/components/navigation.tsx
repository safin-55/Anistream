import Link from 'next/link';
import { Search, UserRound } from 'lucide-react';

import { Brand } from './brand';
import type { User } from '@/lib/types';

export function Navigation({
  user
}: {
  user?: User | null;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[#070b09]/90 backdrop-blur-xl">
      <div className="container-wide flex min-h-16 flex-wrap items-center gap-4 py-3">
        <Brand />

        <nav className="flex flex-wrap items-center gap-2 text-sm text-[#c8d0c8]">
          <Link
            href="/discover"
            className="rounded-full border border-[var(--line)] px-3 py-2 hover:text-[var(--lime)]"
          >
            Discover
          </Link>

          <Link
            href="/my-list"
            className="rounded-full border border-[var(--line)] px-3 py-2 hover:text-[var(--lime)]"
          >
            My List
          </Link>

          {user?.isVerifiedUploader && (
            <Link
              href="/creator/uploads"
              className="rounded-full border border-[var(--line)] px-3 py-2 hover:text-[var(--lime)]"
            >
              Creator Studio
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link
              href="/admin"
              className="rounded-full border border-[var(--lime)] px-3 py-2 text-[var(--lime)]"
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/discover"
            aria-label="Search"
            className="rounded-full border border-[var(--line)] p-2 hover:text-[var(--lime)]"
          >
            <Search size={16} />
          </Link>

          {user ? (
            <Link
              href="/account"
              className="flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-2 text-sm hover:text-[var(--lime)]"
            >
              <UserRound size={15} />
              <span>{user.username}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              className="lime-button px-4 py-2 text-sm"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
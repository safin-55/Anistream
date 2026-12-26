import Link from 'next/link';
import { Search, UserRound } from 'lucide-react';

import { Brand } from './brand';
import { ThemeToggle } from '@/components/theme-toggle';
import type { User } from '@/lib/types';

export function Navigation({
  user
}: {
  user?: User | null;
}) {
  return (
<header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--surface)]/90 backdrop-blur-xl">
      <div className="container-wide flex h-16 items-center gap-7">
        <Brand />

<nav className="hidden gap-5 text-sm text-[var(--muted)] md:flex">
          <Link href="/discover">
            Discover
          </Link>

          <Link href="/my-list">
            My List
          </Link>

          {user?.isVerifiedUploader && (
            <Link href="/creator/uploads">
              Creator Studio
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link href="/admin">
              Admin
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle />

          <Link
            href="/discover"
            aria-label="Search"
            className="rounded-full border border-[var(--line)] p-2"
          >
            <Search size={16} />
          </Link>

          {user ? (
            <Link
              href="/account"
              className="flex items-center gap-2 rounded-full border border-[var(--line)] px-3 py-2 text-sm"
            >
              <UserRound size={15} />
              {user.username}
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
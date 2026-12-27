import Link from 'next/link';
import { Play } from 'lucide-react';

export function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 font-black tracking-tight"
    >
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--lime)] text-[#13200f]">
        <Play size={15} fill="currentColor" />
      </span>

      <span>
        Ani<span className="text-[var(--lime)]">Stream</span>
      </span>
    </Link>
  );
}
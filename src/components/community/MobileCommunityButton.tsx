'use client';

import Link from 'next/link';
import { useSections } from '@/hooks/useCommunity';

const canBrowse = (state?: string) => state === 'ON' || state === 'READ_ONLY';

/**
 * Community entry on phones and tablets, where the desktop category bar
 * (and its Community menu) is hidden. Shown only while a section is open.
 */
export function MobileCommunityButton() {
  const { data: sections } = useSections();
  const stateOf = (key: string) =>
    sections?.find((section) => section.key === key)?.state;
  const anythingOpen =
    canBrowse(stateOf('event_notices')) ||
    canBrowse(stateOf('lost_found')) ||
    stateOf('dating') === 'ON';

  if (!anythingOpen) return null;

  return (
    <Link
      href="/community"
      className="flex items-center gap-3 rounded-xl border border-border-custom bg-background-primary/50 px-3 py-2 transition-colors hover:border-primary"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primaryLight text-primary">
        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 20h5v-2a4 4 0 0 0-4-4h-1M9 20H4v-2a4 4 0 0 1 4-4h1m4-4a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6 0a3 3 0 1 0 0-6"
          />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-text">Community</span>
        <span className="block truncate text-[11px] text-text-light-gray">
          Events &amp; notices, lost &amp; found
        </span>
      </span>
      <svg className="h-4 w-4 text-text-light-gray" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </Link>
  );
}

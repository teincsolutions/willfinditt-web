'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSections } from '@/hooks/useCommunity';
import { useCommunityNav } from '@/hooks/useCommunityNav';

const canBrowse = (state?: string) => state === 'ON' || state === 'READ_ONLY';

const linkClass =
  'block rounded-lg px-3 py-2 text-sm font-medium text-text hover:bg-background-primary hover:text-primary';

/** Sections that open to their types, like parent categories in the menu. */
function SectionLinks({ onNavigate }: { onNavigate: () => void }) {
  const sections = useCommunityNav();
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  return (
    <>
      {sections.map((section) => {
        if (section.types.length === 0) {
          return (
            <Link
              key={section.key}
              href={section.href}
              onClick={onNavigate}
              className={linkClass}
            >
              {section.title}
            </Link>
          );
        }
        const isExpanded = expandedKey === section.key;
        return (
          <div key={section.key}>
            <button
              type="button"
              onClick={() => setExpandedKey(isExpanded ? null : section.key)}
              aria-expanded={isExpanded}
              className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium text-text hover:bg-background-primary hover:text-primary"
            >
              {section.title}
              <svg
                className={`h-4 w-4 text-text-light-gray transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="m9 5 7 7-7 7"
                />
              </svg>
            </button>
            {isExpanded ? (
              <div className="ml-3 border-l border-border-custom pl-2">
                <Link
                  href={section.href}
                  onClick={onNavigate}
                  className={`${linkClass} font-semibold text-primary`}
                >
                  All in {section.title}
                </Link>
                {section.types.map((type) => (
                  <Link
                    key={type.href}
                    href={type.href}
                    onClick={onNavigate}
                    className={linkClass}
                  >
                    {type.label}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </>
  );
}

/**
 * Mobile-web Community block: one expandable menu item instead of several
 * separate drawer links.
 */
export function CommunityDrawerSection({ onNavigate }: { onNavigate?: () => void }) {
  const { data: sections } = useSections();
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);

  const stateOf = (key: string) =>
    sections?.find((section) => section.key === key)?.state;
  const notices = stateOf('event_notices');
  const lostFound = stateOf('lost_found');
  const dating = stateOf('dating');
  const anythingOpen = canBrowse(notices) || canBrowse(lostFound) || dating === 'ON';

  if (!anythingOpen) return null;

  const close = () => {
    setOpen(false);
    onNavigate?.();
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="drawer-community-links"
        className="flex w-full items-center gap-4 rounded-2xl p-3 text-left transition-all hover:bg-background-primary"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primaryLight text-primary">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 20h5v-2a4 4 0 0 0-4-4h-1M9 20H4v-2a4 4 0 0 1 4-4h1m4-4a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6 0a3 3 0 1 0 0-6"
            />
          </svg>
        </div>
        <div className="min-w-0 flex-1">
          <span className="block font-bold text-text">Community</span>
          <span className="text-[11px] font-medium text-text-light-gray">
            Notices, lost &amp; found, my profile
          </span>
        </div>
        <svg
          className={`h-4 w-4 text-text-light-gray transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="m19 9-7 7-7-7" />
        </svg>
      </button>

      {open ? (
        <div id="drawer-community-links" className="ml-6 space-y-1 border-l border-border-custom pl-3 pb-1">
          <SectionLinks onNavigate={close} />
          {isAuthenticated ? (
            <Link
              href="/account/community"
              onClick={close}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-text hover:bg-background-primary hover:text-primary"
            >
              My community
            </Link>
          ) : (
            <Link
              href="/auth/login?redirect=/account/community"
              onClick={close}
              className="block rounded-lg px-3 py-2 text-sm font-medium text-primary hover:bg-background-primary"
            >
              Sign in to post
            </Link>
          )}
        </div>
      ) : null}
    </div>
  );
}

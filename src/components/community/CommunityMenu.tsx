'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useSections } from '@/hooks/useCommunity';
import {
  useCommunityNav,
  type CommunityNavSection,
} from '@/hooks/useCommunityNav';

const canBrowse = (state?: string) => state === 'ON' || state === 'READ_ONLY';
const canPost = (state?: string) => state === 'ON';

function NoticesIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3M4 11h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

function LostFoundIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m21 21-4.35-4.35M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z" />
    </svg>
  );
}

function PeopleIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a4 4 0 0 0-4-4h-1M9 20H4v-2a4 4 0 0 1 4-4h1m4-4a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6 0a3 3 0 1 0 0-6" />
    </svg>
  );
}

const SECTION_ICONS: Record<CommunityNavSection['key'], ReactNode> = {
  event_notices: <NoticesIcon />,
  lost_found: <LostFoundIcon />,
  dating: <PeopleIcon />,
};

/**
 * Sections on the left and the types of the active one on the right, the
 * same arrangement as All Categories. Rendered only while the menu is open.
 */
function BrowsePanel({ onNavigate }: { onNavigate: () => void }) {
  const sections = useCommunityNav();
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const active =
    sections.find((section) => section.key === activeKey) ?? sections[0];

  if (!active) return null;

  return (
    <>
      <div className="w-60 flex-shrink-0 border-r border-border-custom bg-background-primary/40 p-3">
        <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-text-light-gray">
          Community
        </p>
        <ul className="space-y-1">
          {sections.map((section) => {
            const isActive = section.key === active.key;
            return (
              <li key={section.key}>
                <Link
                  href={section.href}
                  onClick={onNavigate}
                  onMouseEnter={() => setActiveKey(section.key)}
                  onFocus={() => setActiveKey(section.key)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition-colors ${
                    isActive
                      ? 'bg-background text-primary shadow-sm ring-1 ring-border-custom'
                      : 'text-text-gray hover:text-text'
                  }`}
                >
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primaryLight text-primary">
                    {SECTION_ICONS[section.key]}
                  </span>
                  <span className="flex-1">{section.title}</span>
                  <svg
                    className={`h-4 w-4 ${isActive ? 'opacity-100' : 'opacity-0'}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2.5}
                      d="m9 5 7 7-7 7"
                    />
                  </svg>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link
          href="/community"
          onClick={onNavigate}
          className="mt-2 block border-t border-border-custom px-3 pt-3 text-sm font-semibold text-text hover:text-primary"
        >
          Community home
        </Link>
      </div>

      <div className="min-w-0 flex-1 p-5">
        <div className="mb-4 flex items-start justify-between gap-4 border-b border-border-custom pb-4">
          <div>
            <p className="text-xl font-black text-text">{active.title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-text-gray">
              {active.description}
            </p>
          </div>
          <Link
            href={active.href}
            onClick={onNavigate}
            className="flex-shrink-0 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white hover:opacity-90"
          >
            View all
          </Link>
        </div>
        {active.types.length > 0 ? (
          <div className="grid grid-cols-2 gap-2">
            {active.types.map((type) => (
              <Link
                key={type.href}
                href={type.href}
                onClick={onNavigate}
                className="rounded-xl border border-border-custom/50 px-3 py-3 text-sm font-semibold text-text transition-colors hover:border-primary/40 hover:bg-background-primary hover:text-primary"
              >
                {type.label}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </>
  );
}

/**
 * Desktop Community entry: a primary nav button with a mega menu. Hidden
 * entirely until at least one community section is open.
 */
export function CommunityMenu() {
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

  const close = () => setOpen(false);

  return (
    // Not `relative`: the panel hangs from the nav bar, like All Categories,
    // so it stays on screen at every desktop width.
    <div
      className="py-2"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="true"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-lg border border-border-custom bg-background-primary/50 px-4 py-2 font-medium text-text shadow-sm transition-all hover:border-primary hover:shadow-md"
      >
        <PeopleIcon className="h-5 w-5 text-primary" />
        <span>Community</span>
        <svg
          className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="m19 9-7 7-7-7" />
        </svg>
      </button>

      {open ? (
        <div className="absolute right-0 top-full z-50 -mt-2 w-[860px] max-w-full xl:left-0 xl:right-auto overflow-hidden rounded-2xl border border-border-custom bg-background shadow-2xl">
          <div className="flex">
            <BrowsePanel onNavigate={close} />

            <div className="w-52 flex-shrink-0 border-l border-border-custom bg-background-primary/30 p-3">
              <p className="px-1 pb-2 text-[11px] font-bold uppercase tracking-wider text-text-light-gray">
                My community
              </p>
              {isAuthenticated ? (
                <>
                  <Link
                    href="/account/community"
                    onClick={close}
                    className="block rounded-lg px-3 py-2 text-sm font-semibold text-text hover:bg-background hover:text-primary"
                  >
                    My posts & profile
                  </Link>
                  {canPost(notices) ? (
                    <Link
                      href="/post/notice"
                      onClick={close}
                      className="block rounded-lg px-3 py-2 text-sm text-text-gray hover:bg-background hover:text-primary"
                    >
                      Post Events & Notices
                    </Link>
                  ) : null}
                  {canPost(lostFound) ? (
                    <Link
                      href="/post/lost-found"
                      onClick={close}
                      className="block rounded-lg px-3 py-2 text-sm text-text-gray hover:bg-background hover:text-primary"
                    >
                      Post lost or found
                    </Link>
                  ) : null}
                </>
              ) : (
                <Link
                  href="/auth/login?redirect=/account/community"
                  onClick={close}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-background"
                >
                  Sign in to post
                </Link>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

import {
  useLostFoundFormConfig,
  useNoticeFormConfig,
  useSections,
} from '@/hooks/useCommunity';

const canBrowse = (state?: string) => state === 'ON' || state === 'READ_ONLY';

export interface CommunityNavSection {
  key: 'event_notices' | 'lost_found' | 'dating';
  title: string;
  description: string;
  href: string;
  /** Admin-managed types, the section's "subcategories". */
  types: { label: string; href: string }[];
}

/**
 * The open Community sections with their types, shaped like parent
 * categories and subcategories. Types load only while a menu shows them.
 */
export function useCommunityNav(): CommunityNavSection[] {
  const { data: sections } = useSections();
  const { data: noticeConfig } = useNoticeFormConfig();
  const { data: lostConfig } = useLostFoundFormConfig();
  const stateOf = (key: string) =>
    sections?.find((section) => section.key === key)?.state;

  const nav: CommunityNavSection[] = [];
  if (canBrowse(stateOf('event_notices'))) {
    nav.push({
      key: 'event_notices',
      title: 'Events & Notices',
      description:
        'Weddings, funerals, memorials, obituaries and other events and notices.',
      href: '/notices',
      types: (noticeConfig?.eventTypes ?? []).map((type) => ({
        label: type.label,
        href: `/notices?type=${encodeURIComponent(type.value)}`,
      })),
    });
  }
  if (canBrowse(stateOf('lost_found'))) {
    nav.push({
      key: 'lost_found',
      title: 'Lost & Found',
      description: 'Lost something? Found something? Help it get home.',
      href: '/lost-and-found',
      types: (lostConfig?.categories ?? []).map((category) => ({
        label: category.label,
        href: `/lost-and-found?category=${encodeURIComponent(category.value)}`,
      })),
    });
  }
  if (stateOf('dating') === 'ON') {
    nav.push({
      key: 'dating',
      title: 'Dating',
      description: 'A private, verified space. Login required.',
      href: '/dating',
      types: [],
    });
  }
  return nav;
}

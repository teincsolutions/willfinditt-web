import { usePathname, useSearchParams } from 'next/navigation';

/** A list filter kept in the URL (?name=value), so menus can link to it. */
export function useUrlFilter(name: string): [string, (value: string) => void] {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setValue = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(name, value);
    else params.delete(name);
    const query = params.toString();
    // Next syncs useSearchParams with the history API. Unlike router.replace,
    // this does not re-render the page on the server for every filter click.
    window.history.replaceState(
      null,
      '',
      query ? `${pathname}?${query}` : pathname
    );
  };

  return [searchParams.get(name) ?? '', setValue];
}

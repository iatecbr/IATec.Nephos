import { useMemo } from 'react';
import { useLocation } from 'react-router';
import { useMessages } from '../messages/use-messages';
import { NAVIGATION_ITEMS } from './navigation-items';
/** One level of the trail: the last one is the current page and has no `href`. */
export interface BreadcrumbLevel {
  readonly label: string;
  readonly href?: string;
}
/** The trail of the current page: the home, then the page of the menu the path belongs to. */
export function useBreadcrumbs(): { readonly levels: readonly BreadcrumbLevel[]; readonly title: string } {
  const messages = useMessages();
  const { pathname } = useLocation();
  return useMemo(() => {
    const item = NAVIGATION_ITEMS.find((candidate) => pathname === candidate.path || pathname.startsWith(`${candidate.path}/`));
    const title = item ? item.label(messages) : '';
    const levels: readonly BreadcrumbLevel[] = title === '' ? [] : [{ label: messages.navigation.home, href: '/' }, { label: title }];
    return { levels, title };
  }, [pathname, messages]);
}

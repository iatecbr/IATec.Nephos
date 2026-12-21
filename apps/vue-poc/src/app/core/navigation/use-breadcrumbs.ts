import { computed, type ComputedRef } from 'vue';
import { useRoute } from 'vue-router';
import { useMessages } from '../messages/use-messages';
import { NAVIGATION_ITEMS } from './navigation-items';

/** One level of the trail: the last one is the current page and has no `href`. */
export interface BreadcrumbLevel {
  readonly label: string;
  readonly href?: string;
}

/** The trail of the current page: the home, then the page of the menu the route names in its `meta`. */
export function useBreadcrumbs(): { readonly levels: ComputedRef<readonly BreadcrumbLevel[]>; readonly title: ComputedRef<string> } {
  const messages = useMessages();
  const route = useRoute();
  const title = computed(() => {
    const item = NAVIGATION_ITEMS.find((candidate) => candidate.id === route.meta.page);
    return item ? item.label(messages) : '';
  });
  const levels = computed<readonly BreadcrumbLevel[]>(() =>
    title.value === '' ? [] : [{ label: messages.navigation.home, href: '/' }, { label: title.value }],
  );
  return { levels, title };
}

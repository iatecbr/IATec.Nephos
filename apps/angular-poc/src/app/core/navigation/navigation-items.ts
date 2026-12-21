import type { Messages } from '../messages/messages';

/** One page of the main menu. `icon` is a core name of `nph-icon`. */
export interface NavigationItem {
  readonly id: 'dashboard' | 'orders' | 'finance' | 'settings';
  readonly path: string;
  readonly icon: string;
  readonly label: (messages: Messages) => string;
}

/** The pages of the application, in the order of the menu. The same list feeds the sidebar and the command palette. */
export const NAVIGATION_ITEMS: readonly NavigationItem[] = [
  { id: 'dashboard', path: '/dashboard', icon: 'grid-2', label: (messages) => messages.navigation.dashboard },
  { id: 'orders', path: '/orders', icon: 'clipboard', label: (messages) => messages.navigation.orders },
  { id: 'finance', path: '/finance', icon: 'suitcase', label: (messages) => messages.navigation.finance },
  { id: 'settings', path: '/settings', icon: 'gear', label: (messages) => messages.navigation.settings },
];

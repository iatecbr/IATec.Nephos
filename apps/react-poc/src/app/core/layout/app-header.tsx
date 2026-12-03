import { useNphToast } from '@iatec/nephos-react';
import { NphAvatar } from '@iatec/nephos-react/nph-avatar';
import { NphButton } from '@iatec/nephos-react/nph-button';
import { NphDropdownMenu } from '@iatec/nephos-react/nph-dropdown-menu';
import type { NphDropdownMenuEntry, NphDropdownMenuHeader } from '@iatec/nephos/nph-dropdown-menu';
import { useMessages } from '../messages/use-messages';

/** The bar above the page: the button of the menu on a compact screen and the user menu. */
export function AppHeader({ compact, onMenuRequested }: { readonly compact: boolean; readonly onMenuRequested: () => void }) {
  const messages = useMessages();
  const toasts = useNphToast();
  const header: NphDropdownMenuHeader = { name: messages.user.name, status: messages.user.status };
  const items: readonly NphDropdownMenuEntry[] = [
    { value: 'profile', text: messages.user.profile, icon: 'user' },
    { type: 'separator' },
    { value: 'sign-out', text: messages.user.signOut, icon: 'right-from-bracket' },
  ];
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--nph-space-inline)', blockSize: 'var(--nph-layout-header-height)', boxSizing: 'border-box' }}>
      {compact ? (
        <NphButton id="open-menu" severity="secondary" emphasis="ghost" iconStart="bars" label={messages.header.openMenu} onClick={onMenuRequested} />
      ) : null}
      <div style={{ flex: '1 1 auto' }} />
      <button
        id="user-trigger"
        type="button"
        aria-label={messages.header.userMenu}
        style={{ display: 'inline-flex', padding: 0, border: 0, background: 'none', borderRadius: 'var(--nph-radius-full)', cursor: 'pointer' }}
      >
        <NphAvatar size="md" label={messages.user.name} />
      </button>
      <NphDropdownMenu
        for="user-trigger"
        align="end"
        header={header}
        items={items}
        onNphItemSelect={(event) => {
          if (event.detail.value !== 'sign-out') return;
          void toasts.create({ description: messages.user.signedOut, severity: 'info' }).then((toast) => toast.present());
        }}
      />
    </div>
  );
}

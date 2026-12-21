import { useNphToast } from '@iatec/nephos-react';
import { NphAppLauncher } from '@iatec/nephos-react/nph-app-launcher';
import { NphAvatar } from '@iatec/nephos-react/nph-avatar';
import { NphBreadcrumb } from '@iatec/nephos-react/nph-breadcrumb';
import { NphButton } from '@iatec/nephos-react/nph-button';
import { NphDropdownMenu } from '@iatec/nephos-react/nph-dropdown-menu';
import { NphOption } from '@iatec/nephos-react/nph-option';
import { NphPopover } from '@iatec/nephos-react/nph-popover';
import { NphSelect } from '@iatec/nephos-react/nph-select';
import { NphTopBar } from '@iatec/nephos-react/nph-top-bar';
import type { NphAppLauncherArea } from '@iatec/nephos/nph-app-launcher';
import type { NphDropdownMenuEntry, NphDropdownMenuHeader } from '@iatec/nephos/nph-dropdown-menu';
import { useMemo, useState } from 'react';
import { valueOfEvent } from '../events/event-value';
import { fillMessage, type Messages } from '../messages/messages';
import { useMessages } from '../messages/use-messages';
import { useBreadcrumbs } from '../navigation/use-breadcrumbs';
const ENTITIES = ['brazil', 'argentina', 'chile'] as const;
/** The organization select of the top bar; the choice only lives here, the proof app has no data per organization. */
function TopBarEntity() {
  const t = useMessages().topBar;
  const [entity, setEntity] = useState<string>('brazil');
  return (
    <NphSelect slot="entity" start="icon" icon="globe" label={t.entityLabel} value={entity} onChange={(event) => setEntity(valueOfEvent(event))}>
      {ENTITIES.map((key) => (
        <NphOption key={key} value={key}>
          {t.entities[key]}
        </NphOption>
      ))}
    </NphSelect>
  );
}
/** The notifications button and its popover, both in the notifications slot of the top bar. */
function TopBarNotifications() {
  const messages = useMessages();
  const t = messages.topBar;
  return (
    <>
      <NphButton id="top-bar-notifications" slot="notifications" severity="secondary" emphasis="ghost" iconStart="bell" label={t.notifications} />
      <NphPopover
        slot="notifications"
        for="top-bar-notifications"
        align="end"
        closable
        heading={t.notificationsHeading}
        description={t.notificationsDescription}
        closeLabel={messages.labels.close}
      >
        <ul
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--nph-space-stack-snug)',
            margin: 0,
            paddingInlineStart: 'var(--nph-space-inline)',
            fontSize: 'var(--nph-text-body-sm-font-size)',
            lineHeight: 'var(--nph-text-body-sm-line-height)',
          }}
        >
          {t.notificationItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </NphPopover>
    </>
  );
}
/** The areas of the app launcher. A list property of a Lit element is compared by identity: these are built once per dictionary. */
function useLauncherAreas(messages: Messages): readonly NphAppLauncherArea[] {
  return useMemo<readonly NphAppLauncherArea[]>(
    () => [
      {
        label: messages.appLauncher.areas.management,
        apps: [
          { label: messages.appLauncher.apps.nephos, href: '/', icon: 'grid-2', current: true },
          { label: messages.appLauncher.apps.accounting, href: '#accounting', icon: 'file-lines' },
          { label: messages.appLauncher.apps.purchasing, href: '#purchasing', icon: 'tag' },
        ],
      },
      {
        label: messages.appLauncher.areas.people,
        apps: [
          { label: messages.appLauncher.apps.people, href: '#people', icon: 'id-card' },
          { label: messages.appLauncher.apps.learning, href: '#learning', icon: 'trophy' },
        ],
      },
    ],
    [messages],
  );
}
/** The apps button and its launcher, both in the apps slot of the top bar. */
function TopBarApps() {
  const messages = useMessages();
  const areas = useLauncherAreas(messages);
  return (
    <>
      <NphButton id="top-bar-apps" slot="apps" severity="secondary" emphasis="ghost" iconStart="grid-2" label={messages.topBar.apps} />
      <NphAppLauncher
        slot="apps"
        for="top-bar-apps"
        heading={messages.appLauncher.heading}
        areas={areas}
        emptyHeading={messages.appLauncher.emptyHeading}
        emptyDescription={messages.appLauncher.emptyDescription}
      />
    </>
  );
}
/** The header and the items of the account menu, kept by identity for the dropdown that compares them. */
function useAccountMenu(messages: Messages) {
  const header = useMemo<NphDropdownMenuHeader>(() => ({ name: messages.user.name, status: messages.user.status }), [messages]);
  const items = useMemo<readonly NphDropdownMenuEntry[]>(
    () => [
      { value: 'profile', text: messages.user.profile, icon: 'user' },
      { value: 'command', text: messages.header.openCommand, icon: 'magnifying-glass', shortcut: 'Ctrl K' },
      { type: 'separator' },
      { value: 'sign-out', text: messages.user.signOut, icon: 'right-from-bracket' },
    ],
    [messages],
  );
  return { header, items };
}
/** The account button and its menu, both in the account slot of the top bar. */
function TopBarAccount({ onCommandRequested }: { readonly onCommandRequested: () => void }) {
  const messages = useMessages();
  const toasts = useNphToast();
  const { header, items } = useAccountMenu(messages);
  const signOut = async (): Promise<void> => {
    const toast = await toasts.create({ description: messages.user.signedOut, severity: 'info' });
    await toast.present();
  };
  return (
    <>
      <button
        id="top-bar-account"
        slot="account"
        type="button"
        aria-label={fillMessage(messages.topBar.account, { name: messages.user.name })}
        style={{ display: 'inline-flex', padding: 0, border: 0, background: 'none', borderRadius: 'var(--nph-radius-full)', cursor: 'pointer' }}
      >
        <NphAvatar size="md" aria-hidden="true" />
      </button>
      <NphDropdownMenu
        slot="account"
        for="top-bar-account"
        align="end"
        header={header}
        items={items}
        onNphItemSelect={(event) => {
          if (event.detail.value === 'command') onCommandRequested();
          if (event.detail.value === 'sign-out') void signOut();
        }}
      />
    </>
  );
}
/**
 * The top of the frame, the block `nph-top-bar`: the breadcrumb, the organization, the notifications, the apps and the account. The Shell
 * tells it when the screen is a phone and opens its drawer from the menu button; this component only fills the slots.
 */
export function AppTopBar({ onCommandRequested }: { readonly onCommandRequested: () => void }) {
  const messages = useMessages();
  const { levels, title } = useBreadcrumbs();
  return (
    <NphTopBar slot="top" pageTitle={title} menuLabel={messages.header.openMenu}>
      {levels.length >= 2 ? <NphBreadcrumb slot="breadcrumb" levels={levels} label={messages.breadcrumb.label} ellipsisLabel={messages.breadcrumb.ellipsis} /> : null}
      <TopBarEntity />
      <TopBarNotifications />
      <TopBarApps />
      <TopBarAccount onCommandRequested={onCommandRequested} />
    </NphTopBar>
  );
}

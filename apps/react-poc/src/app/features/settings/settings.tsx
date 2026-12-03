import { useNphToast } from '@iatec/nephos-react';
import { NphButton } from '@iatec/nephos-react/nph-button';
import { NphCard } from '@iatec/nephos-react/nph-card';
import { NphCheckbox } from '@iatec/nephos-react/nph-checkbox';
import { NphField } from '@iatec/nephos-react/nph-field';
import { NphInput } from '@iatec/nephos-react/nph-input';
import { NphOption } from '@iatec/nephos-react/nph-option';
import { NphRadio } from '@iatec/nephos-react/nph-radio';
import { NphSelect } from '@iatec/nephos-react/nph-select';
import { NphSkeleton } from '@iatec/nephos-react/nph-skeleton';
import { NphSlider } from '@iatec/nephos-react/nph-slider';
import { NphSwitch } from '@iatec/nephos-react/nph-switch';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { SIMULATED_LATENCY } from '../../core/data/simulated-latency';
import { useAsync } from '../../core/data/use-async';
import { fillMessage } from '../../core/messages/messages';
import { useMessages } from '../../core/messages/use-messages';
import { ErrorState } from '../../shared/components/error-state';
import { PageHeader } from '../../shared/components/page-header';
import { createInMemorySettings, type SettingsSource } from './settings-data';
import { applyTheme } from './theme';
import { BRANDS, COLOR_SCHEMES, DIGESTS, MAX_DAILY_LIMIT, type UserSettings } from './user-settings.model';

const valueOf = (event: Event): string => (event.target as unknown as { value: string }).value ?? '';
const checkedOf = (event: Event): boolean => (event.target as unknown as { checked: boolean }).checked;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[\d\s()+-]*$/;
const NON_DIGITS = /\D/g;
const MIN_NAME_LENGTH = 3;
const NOT_TOUCHED: ReadonlySet<string> = new Set();

const fieldsStyle = { display: 'flex', flexDirection: 'column', gap: 'var(--nph-space-stack)' } as const;

function Section({ heading, description, children }: { readonly heading: string; readonly description: string; readonly children: ReactNode }) {
  return (
    <NphCard heading={heading} headingLevel={2} description={description}>
      <div style={fieldsStyle}>{children}</div>
    </NphCard>
  );
}

/**
 * The settings: three sections in one form. An error shows in `nph-field` once the field was touched or a save was tried: that is a choice
 * of this application, not a rule of the library. The brand and the color scheme are written to `data-nph-brand` and `data-nph-color-scheme`
 * as they change, and the saved theme comes back when the changes are discarded.
 */
export default function Settings({ source: given }: { readonly source?: SettingsSource }) {
  const messages = useMessages();
  const toasts = useNphToast();
  const source = useMemo(() => given ?? createInMemorySettings(SIMULATED_LATENCY), [given]);
  const loaded = useAsync(() => source.load(), [source]);
  /* What is shown is derived: the settings read, or the ones last saved, with the person's edits over them. No effect copies one into the other
   * (rerender-derived-state-no-effect), so a reload that answers again cannot overwrite what is being typed. */
  const [savedOverride, setSaved] = useState<UserSettings | undefined>();
  const [edits, setDraft] = useState<UserSettings | undefined>();
  const [touched, setTouched] = useState<ReadonlySet<string>>(NOT_TOUCHED);
  const [saving, setSaving] = useState(false);
  const saved = savedOverride ?? loaded.value;
  const draft = edits ?? saved;

  /* The theme is an outside system, the attributes of the document: an effect is right here, and it depends on the two primitives. */
  const brand = draft?.appearance.brand;
  const colorScheme = draft?.appearance.colorScheme;
  useEffect(() => {
    if (brand !== undefined && colorScheme !== undefined) applyTheme({ brand, colorScheme });
  }, [brand, colorScheme]);

  const header = <PageHeader heading={messages.navigation.settings} description={messages.pages.settingsDescription} />;
  if (loaded.error !== undefined) {
    return (
      <>
        {header}
        <ErrorState heading={messages.states.errorHeading} description={messages.states.errorDescription} retryText={messages.states.retry} onRetry={loaded.reload} />
      </>
    );
  }
  if (!draft || !saved) {
    return (
      <>
        {header}
        <NphSkeleton shape="block" aria-label={messages.settings.loading} style={{ blockSize: 'var(--nph-chart-plot-height)' }} />
      </>
    );
  }

  const { profile: p, notifications: n, appearance: a } = messages.settings;
  const errors: Readonly<Record<string, string>> = {
    name: draft.profile.name.trim() === '' ? p.nameRequired : draft.profile.name.trim().length < MIN_NAME_LENGTH ? p.nameShort : '',
    email: draft.profile.email.trim() === '' ? p.emailRequired : EMAIL.test(draft.profile.email) ? '' : p.emailInvalid,
    phone: draft.profile.phone === '' || (PHONE.test(draft.profile.phone) && draft.profile.phone.replace(NON_DIGITS, '').length >= 8) ? '' : p.phoneInvalid,
    dailyLimit: draft.notifications.dailyLimit < 1 ? n.dailyLimitMin : draft.notifications.dailyLimit > MAX_DAILY_LIMIT ? n.dailyLimitMax : '',
    brand: draft.appearance.brand === '' ? a.brandRequired : '',
  };
  const message = (name: string): string => (touched.has(name) ? (errors[name] ?? '') : '');
  const touch = (name: string) => setTouched((current) => new Set(current).add(name));
  /* Functional updates (functional state updates): two events in one tick, such as `input` then `change`, both land. */
  const profile = (patch: Partial<UserSettings['profile']>) =>
    setDraft((current) => ({ ...(current ?? draft), profile: { ...(current ?? draft).profile, ...patch } }));
  const notifications = (patch: Partial<UserSettings['notifications']>) =>
    setDraft((current) => ({ ...(current ?? draft), notifications: { ...(current ?? draft).notifications, ...patch } }));
  const appearance = (patch: Partial<UserSettings['appearance']>) =>
    setDraft((current) => ({ ...(current ?? draft), appearance: { ...(current ?? draft).appearance, ...patch } }));
  const digestOff = !draft.notifications.email;

  async function save(): Promise<void> {
    if (saving || !draft) return;
    setTouched(new Set(Object.keys(errors)));
    if (Object.values(errors).some((error) => error !== '')) return;
    setSaving(true);
    try {
      const stored = await source.save(draft);
      setSaved(stored);
      setDraft(undefined);
      setTouched(NOT_TOUCHED);
      void toasts.create({ description: messages.settings.toasts.saved, severity: 'success' }).then((toast) => toast.present());
    } catch {
      void toasts.create({ description: messages.settings.toasts.failed, severity: 'error' }).then((toast) => toast.present());
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      {header}
      <form
        noValidate
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--nph-space-section)' }}
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <Section heading={p.heading} description={p.description}>
          <NphField required label={p.name} error={message('name')}>
            <NphInput autocomplete="name" value={draft.profile.name} onInput={(event) => profile({ name: valueOf(event) })} onBlur={() => touch('name')} />
          </NphField>
          <NphField required label={p.email} error={message('email')}>
            <NphInput type="email" autocomplete="email" value={draft.profile.email} onInput={(event) => profile({ email: valueOf(event) })} onBlur={() => touch('email')} />
          </NphField>
          <NphField label={p.phone} help={p.phoneHelp} error={message('phone')}>
            <NphInput type="tel" autocomplete="tel" value={draft.profile.phone} onInput={(event) => profile({ phone: valueOf(event) })} onBlur={() => touch('phone')} />
          </NphField>
        </Section>

        <Section heading={n.heading} description={n.description}>
          {/* `nph-switch` is not a form control: a choice that goes with a submission is `nph-checkbox`, so the page reads and writes it by hand. */}
          <div role="group" aria-label={n.switches} style={fieldsStyle}>
            <NphSwitch text={n.email} checked={draft.notifications.email} onChange={(event) => notifications({ email: checkedOf(event) })} />
            <NphSwitch text={n.push} checked={draft.notifications.push} onChange={(event) => notifications({ push: checkedOf(event) })} />
          </div>
          <NphField label={n.digest} help={n.digestHelp}>
            <div role="radiogroup" aria-label={n.digest} style={fieldsStyle}>
              {DIGESTS.map((digest) => (
                <NphRadio
                  key={digest}
                  name="digest"
                  value={digest}
                  text={n.digests[digest]}
                  disabled={digestOff}
                  checked={draft.notifications.digest === digest}
                  onChange={(event) => checkedOf(event) && notifications({ digest })}
                />
              ))}
            </div>
          </NphField>
          <NphField label={n.topics}>
            <NphCheckbox text={n.mentions} checked={draft.notifications.mentions} onChange={(event) => notifications({ mentions: checkedOf(event) })} />
            <NphCheckbox text={n.reports} checked={draft.notifications.reports} onChange={(event) => notifications({ reports: checkedOf(event) })} />
          </NphField>
          <NphField label={n.dailyLimit} help={fillMessage(n.dailyLimitHelp, { count: String(draft.notifications.dailyLimit) })} error={message('dailyLimit')}>
            <NphSlider
              step={1}
              min={0}
              max={MAX_DAILY_LIMIT}
              value={draft.notifications.dailyLimit}
              onInput={(event) => notifications({ dailyLimit: Number(valueOf(event)) })}
              onChange={() => touch('dailyLimit')}
            />
          </NphField>
        </Section>

        <Section heading={a.heading} description={a.description}>
          <NphField required label={a.brand} error={message('brand')}>
            <NphSelect placeholder={a.brandPlaceholder} value={draft.appearance.brand} onChange={(event) => appearance({ brand: valueOf(event) })} onBlur={() => touch('brand')}>
              {BRANDS.map((brand) => (
                <NphOption key={brand} value={brand}>
                  {a.brands[brand]}
                </NphOption>
              ))}
            </NphSelect>
          </NphField>
          <NphField required label={a.colorScheme}>
            <div role="radiogroup" aria-label={a.colorScheme} style={fieldsStyle}>
              {COLOR_SCHEMES.map((scheme) => (
                <NphRadio
                  key={scheme}
                  name="colorScheme"
                  value={scheme}
                  text={a.schemes[scheme]}
                  checked={draft.appearance.colorScheme === scheme}
                  onChange={(event) => checkedOf(event) && appearance({ colorScheme: scheme })}
                />
              ))}
            </div>
          </NphField>
        </Section>

        <div style={{ display: 'flex', gap: 'var(--nph-space-inline)', justifyContent: 'flex-end' }}>
          <NphButton
            severity="secondary"
            emphasis="outline"
            disabled={saving}
            onClick={() => {
              setDraft(undefined);
              setTouched(NOT_TOUCHED);
            }}
          >
            {messages.settings.actions.reset}
          </NphButton>
          <NphButton loading={saving} onClick={() => void save()}>{messages.settings.actions.save}</NphButton>
        </div>
      </form>
    </>
  );
}

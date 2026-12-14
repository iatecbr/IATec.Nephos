/**
 * Demonstration frame of the `nph-participant-list` Validation page.
 *
 * It lives in a file that does not end in `.stories.ts`, so Storybook's glob does not index it. The
 * scenery here (the framed figure and the width of each screen) is NOT a precedent for component CSS:
 * the block takes its measures from tokens and measures its own width, so the frame is the width the
 * page gives it.
 *
 * The functions take the visible text as arguments: this file holds none, because every visible text
 * comes from the language dictionary of the page that calls it (`participantListValidation`).
 */
import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import './nph-participant-list';
import type {
  NphParticipant,
  NphParticipantListError,
  NphParticipantListOptions,
  NphParticipantListTexts,
  NphParticipantListType,
} from './nph-participant-list';
export type Scheme = 'light' | 'dark';
/** The screens of the Figma set `tela`: wide, medium and phone. The frame decides the width of the block. */
export type ParticipantListScreen = 'wide' | 'medium' | 'phone';
/** The width of the block of each screen, as drawn in Figma: 1160, 768 and 375 px. */
const WIDTH: Record<ParticipantListScreen, string> = {
  wide: '1160px',
  medium: '768px',
  phone: '375px',
};
/** The texts and the sample data of the examples, in the language of the page: the `participantListValidation` key. */
export interface ParticipantListDemoTexts extends Omit<NphParticipantListTexts, 'title'> {
  sendTitle: string;
  accessTitle: string;
  personSendLabel: string;
  personAccessLabel: string;
  ana: string;
  anaEmail: string;
  bruno: string;
  brunoEmail: string;
  carla: string;
  carlaEmail: string;
  diego: string;
  diegoEmail: string;
  elisa: string;
  elisaEmail: string;
  owner: string;
  ownerSupport: string;
  ownerAccess: string;
  group: string;
  groupSupport: string;
  groupAccess: string;
  outsideEmail: string;
  longName: string;
  longEmail: string;
  minBadge: string;
  extraBadge: string;
  roleSigner: string;
  roleApprover: string;
  roleWitness: string;
  authEmail: string;
  authSms: string;
  authToken: string;
  deliveryEmail: string;
  deliveryWhatsapp: string;
  accessView: string;
  accessEdit: string;
  accessManage: string;
  rowError: string;
}
/** The cases of the set `estado`, plus the limits the page shows. */
export type ParticipantListCase =
  | 'items'
  | 'loading'
  | 'empty'
  | 'error'
  | 'save-error'
  | 'reorder'
  | 'row-error'
  | 'read-only'
  | 'minimum'
  | 'maximum'
  | 'many'
  | 'long';
export interface ParticipantListOptionsOfDemo {
  texts: ParticipantListDemoTexts;
  type?: NphParticipantListType;
  ordered?: boolean;
  content?: ParticipantListCase;
}
export function textsOf(t: ParticipantListDemoTexts, type: NphParticipantListType): NphParticipantListTexts {
  return { ...t, title: type === 'access' ? t.accessTitle : t.sendTitle, personLabel: type === 'access' ? t.personAccessLabel : t.personSendLabel };
}
export function optionsOf(t: ParticipantListDemoTexts): NphParticipantListOptions {
  return {
    roles: [
      { value: 'signer', label: t.roleSigner },
      { value: 'approver', label: t.roleApprover },
      { value: 'witness', label: t.roleWitness },
    ],
    authentications: [
      { value: 'email', label: t.authEmail },
      { value: 'sms', label: t.authSms },
      { value: 'token', label: t.authToken },
    ],
    deliveries: [
      { value: 'email', label: t.deliveryEmail },
      { value: 'whatsapp', label: t.deliveryWhatsapp },
    ],
    accesses: [
      { value: 'view', label: t.accessView },
      { value: 'edit', label: t.accessEdit },
      { value: 'manage', label: t.accessManage },
    ],
  };
}
function send(id: string, name: string, email: string, extra: Partial<NphParticipant> = {}): NphParticipant {
  return { id, name, support: email, role: 'signer', authentication: 'email', delivery: 'email', ...extra };
}
export function sendPeople(t: ParticipantListDemoTexts): NphParticipant[] {
  return [
    send('ana', t.ana, t.anaEmail, { badges: [t.minBadge] }),
    send('bruno', t.bruno, t.brunoEmail),
    send('carla', t.carla, t.carlaEmail, { badges: [t.extraBadge], role: 'approver' }),
  ];
}
export function accessPeople(t: ParticipantListDemoTexts): NphParticipant[] {
  return [
    { id: 'owner', name: t.owner, support: t.ownerSupport, fixed: true, accessText: t.ownerAccess },
    { id: 'group', name: t.group, support: t.groupSupport, fixed: true, accessText: t.groupAccess },
    { id: 'elisa', name: t.elisa, support: t.elisaEmail, access: 'manage' },
    { id: 'outside', name: t.outsideEmail, external: true, access: 'view' },
  ];
}
function manyPeople(t: ParticipantListDemoTexts, type: NphParticipantListType): NphParticipant[] {
  const names = [t.ana, t.bruno, t.carla, t.diego, t.elisa];
  return Array.from({ length: 10 }, (_, index) =>
    type === 'access'
      ? ({ id: `p${index}`, name: names[index % names.length] ?? '', support: t.elisaEmail, access: 'view' } as NphParticipant)
      : send(`p${index}`, names[index % names.length] ?? '', t.anaEmail),
  );
}
/** The people of a case. */
export function peopleOf(t: ParticipantListDemoTexts, type: NphParticipantListType, content: ParticipantListCase): NphParticipant[] {
  if (content === 'empty' || content === 'loading') return [];
  if (content === 'many') return manyPeople(t, type);
  const base = type === 'access' ? accessPeople(t) : sendPeople(t);
  if (content === 'row-error' && type === 'send') {
    return base.map((p) => (p.id === 'bruno' ? { ...p, role: '', error: t.rowError } : p));
  }
  if (content === 'long') {
    return base.map((p, index) => (index === 1 || (type === 'access' && p.id === 'elisa') ? { ...p, name: t.longName, support: t.longEmail } : p));
  }
  if (content === 'minimum') return base.slice(0, 1);
  return base;
}
const SUGGESTIONS = (t: ParticipantListDemoTexts) => [
  { value: 'diego', text: t.diego, secondary: t.diegoEmail },
  { value: 'elisa', text: t.elisa, secondary: t.elisaEmail },
  { value: 'group', text: t.group, secondary: t.groupSupport },
];
/** One `nph-participant-list`. The frame decides the width; the block measures it. */
export function participantList(options: ParticipantListOptionsOfDemo): TemplateResult {
  const { texts, type = 'send', ordered = true, content = 'items' } = options;
  const error: NphParticipantListError = content === 'error' ? 'load' : content === 'save-error' ? 'save' : '';
  return html`<nph-participant-list
    type=${type}
    ?ordered=${type === 'send' && ordered}
    ?loading=${content === 'loading'}
    ?readonly=${content === 'read-only'}
    ?reordering=${content === 'reorder'}
    error=${error}
    active-id=${type === 'send' ? 'bruno' : ''}
    minimum=${content === 'minimum' ? 1 : 0}
    maximum=${content === 'maximum' ? 4 : 0}
    .texts=${textsOf(texts, type)}
    .options=${optionsOf(texts)}
    .suggestions=${SUGGESTIONS(texts)}
    .participants=${content === 'maximum' && type === 'send'
      ? [...sendPeople(texts), send('diego', texts.diego, texts.diegoEmail)]
      : peopleOf(texts, type, content)}
  ></nph-participant-list>`;
}
/**
 * The same example in a color scheme of its own, on the same element that resolves the tokens (P67).
 * A story is never duplicated per mode.
 */
export function inScheme(scheme: Scheme, caption: string, content: TemplateResult, screen: ParticipantListScreen): TemplateResult {
  return html`<figure
    data-nph-color-scheme=${scheme}
    style="margin: 0; display: flex; flex-direction: column; gap: var(--nph-space-inline); padding: var(--nph-space-section); background: var(--nph-color-background); color: var(--nph-color-foreground); border: var(--nph-border-width) solid var(--nph-color-border); border-radius: var(--nph-radius-control); inline-size: calc(${WIDTH[screen]} + 2 * var(--nph-space-section)); max-inline-size: 100%; box-sizing: border-box;"
  >
    ${content}
    <figcaption style="color: var(--nph-color-muted-foreground);">${caption}</figcaption>
  </figure>`;
}
/** The same example in light and in dark mode, one below the other. */
export function bothModes(captions: { light: string; dark: string }, content: () => TemplateResult, screen: ParticipantListScreen): TemplateResult {
  return html`<div style="display: flex; flex-direction: column; gap: var(--nph-space-stack);">
    ${inScheme('light', captions.light, content(), screen)} ${inScheme('dark', captions.dark, content(), screen)}
  </div>`;
}
export function caption(text: string): TemplateResult | typeof nothing {
  return text === ''
    ? nothing
    : html`<p
        style="margin: 0; font-family: var(--nph-text-body-sm-font-family); font-size: var(--nph-text-body-sm-font-size); line-height: var(--nph-text-body-sm-line-height); color: var(--nph-color-muted-foreground);"
      >
        ${text}
      </p>`;
}

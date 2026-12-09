/**
 * `nph-folder-picker` — the Folder picker block: a modal dialog where the person chooses the folder
 * of a document in a folder tree, when sending a document (`send`, the main action `Usar pasta`) or
 * when moving it in the manage screen (`move`, the main action `Mover`). It has the entity, the
 * search and the tree in the body, and the loading, empty, error, access notice and new folder cases.
 *
 * It is a Web Component like any other, so it carries the `nph-` prefix; only its spec and its task
 * name it without it (`blocos/folder-picker`, `fichas/blocos/README.md`, section 1).
 *
 * Contract accepted in Figma (blocks file `gG4zrwvSBFOJQfZ1pC71jb`, page `1240:24158`, Root
 * `2847:6270`, documentation `2131:5846`, Annex `2131:5849`, COMPONENT_SET `2847:6475`), recorded as
 * text in the task DSA-196 and the spec `fichas/blocos/folder-picker.md`. The interface is the code
 * owner's (FP-PD13); the choices below follow the recommendation of the task:
 * - the block composes `nph-dialog` (size `md`, the two lines on, no close on the veil: P123 item 1),
 *   `nph-field` with `nph-select` for the entity, `nph-input` for the search and the name of a new
 *   folder, `nph-tree` in single selection with icons for the folders, `nph-button` for the actions,
 *   and `nph-notification` for the first load error and the access notice. It changes none of them
 *   and carries no token of its own (FP-PD3, FP-PD7, FP-PD8, FP-PD14 to FP-PD17);
 * - the screen owns the data. It passes `entities`, `entity`, `folders` (the nodes of the first level,
 *   as `nph-tree` takes them, with `children` loaded or not), `results` (the folders found, each with
 *   its path), `loading`, `load-error`, `searching`, `access-notice` and the texts; the block asks for
 *   more with events and never loads anything itself;
 * - `use` is `send` or `move`; `initial-folder` is the default folder (send) or the current folder
 *   (move). On open the block chooses it and opens its branch (FP-PD1); on move the main action is
 *   disabled while it is the chosen one (FP-PD2);
 * - every folder goes to `nph-tree` as a branch, so the folder icon shows on every node (FP-PD17);
 *   a folder with no subfolder is a folder the screen answers the load of with an empty list. In the
 *   search result, a flat list, each folder is a leaf (the file icon of the piece) and its label is
 *   the path joined by `path-separator` of the texts;
 * - a folder the person sees and cannot store in comes with `disabled: true`: dimmed, it takes focus
 *   and is not chosen, and as `nph-tree` draws it, it does not open (FP-PD14);
 * - the main action is disabled with no valid folder: on the first load, when there is no folder, on
 *   the first load error and on move on the current folder. `Nova pasta aqui` is drawn only on move
 *   and only with `can-create`; it opens the creation row in place of the search (FP-PD3, FP-PD4);
 * - the access notice (`access-notice`, FP-PD6) is drawn only while the chosen folder is not the
 *   initial one, so the screen passes the sentence for the access it works out on `choose`, and an
 *   empty sentence draws nothing;
 * - below 768 px of the window the fields and the buttons of the block are `large`, as the medium and
 *   phone screens draw them; the footer stacks by itself in `nph-dialog` (DSA-44 D1).
 *
 * Nothing the person sees is written by the block: every text comes already localized in `texts`.
 * A missing required text draws what it can and emits `console.error` only in development, once.
 */
import { LitElement, html, nothing, unsafeCSS } from 'lit';
import type { PropertyValues, TemplateResult } from 'lit';
import '../../components/nph-button/nph-button';
import '../../components/nph-dialog/nph-dialog';
import '../../components/nph-field/nph-field';
import '../../components/nph-input/nph-input';
import '../../components/nph-notification/nph-notification';
import '../../components/nph-option/nph-option';
import '../../components/nph-select/nph-select';
import '../../components/nph-tree/nph-tree';
import type { NphTreeNode } from '../../components/nph-tree/nph-tree';
import folderPickerCss from './nph-folder-picker.css?inline';

const TAG = 'nph-folder-picker';

/** The two uses of the set `uso`: send and move. */
export const NPH_FOLDER_PICKER_USES = ['send', 'move'] as const;
export type NphFolderPickerUse = (typeof NPH_FOLDER_PICKER_USES)[number];

/** The person chose a folder. */
export const NPH_FOLDER_PICKER_CHOOSE_EVENT = 'nph-folder-picker-choose';
/** The person changed the entity: the screen loads its folders. */
export const NPH_FOLDER_PICKER_ENTITY_EVENT = 'nph-folder-picker-entity';
/** The person typed in the search: the screen answers with `results`. */
export const NPH_FOLDER_PICKER_SEARCH_EVENT = 'nph-folder-picker-search';
/** The person opened a branch that is not loaded, or tried again on its error row. */
export const NPH_FOLDER_PICKER_LOAD_EVENT = 'nph-folder-picker-load';
/** The person tried again after the first load error. */
export const NPH_FOLDER_PICKER_RETRY_EVENT = 'nph-folder-picker-retry';
/** The person asked to create a folder inside the chosen one. */
export const NPH_FOLDER_PICKER_CREATE_EVENT = 'nph-folder-picker-create';
/** The person confirmed the chosen folder. Cancelable: `preventDefault` keeps the dialog open. */
export const NPH_FOLDER_PICKER_CONFIRM_EVENT = 'nph-folder-picker-confirm';
/** The dialog closes. Cancelable except after a confirmation. */
export const NPH_FOLDER_PICKER_CLOSE_EVENT = 'nph-folder-picker-close';

/** A folder as the screen passes it: a node of `nph-tree`, with `children` loaded or not. */
export type NphFolderPickerFolder = NphTreeNode;

/** An entity of the field `Entidade`. */
export interface NphFolderPickerEntity {
  readonly id: string;
  readonly label: string;
}

/** A folder found by the search, with its path from the first level to the folder itself. */
export interface NphFolderPickerResult {
  readonly id: string;
  readonly path: readonly string[];
  /** The person sees the folder and cannot store in it: it is dimmed and is not chosen. */
  readonly disabled?: boolean;
}

/** The texts of the block, already localized: it writes no word of its own. */
export interface NphFolderPickerTexts {
  /** The accessible name of the close button (required). */
  closeLabel: string;
  cancelLabel: string;
  /** The verb of the main action: `Usar pasta` on send, `Mover` on move (required). */
  confirmLabel: string;
  /** The label of the entity field. */
  entityLabel: string;
  /** The accessible name of the search (required). */
  searchLabel: string;
  searchPlaceholder?: string;
  /** The accessible name of the tree (required). */
  treeLabel: string;
  /** The single caption that explains the dimmed folders. */
  caption: string;
  /** `Nova pasta aqui`. */
  newFolderLabel: string;
  /** The accessible name of the name field of the creation row. */
  newFolderNameLabel: string;
  /** `Criar`. */
  createLabel: string;
  /** The empty state of the tree with no folder. */
  emptyHeading: string;
  emptyDescription: string;
  /** The empty state of the search with no result. */
  noResultHeading: string;
  noResultDescription: string;
  /** The error row of a branch that failed to load, and its action. */
  branchErrorText: string;
  branchRetryText: string;
  /** The sentence of the first load error and its action. */
  loadErrorText: string;
  loadRetryText: string;
  /** Between the levels of the path of a result; ` › ` when empty. */
  pathSeparator?: string;
}

/** Detail of `nph-folder-picker-choose`. */
export interface NphFolderPickerChooseDetail {
  readonly id: string;
}
/** Detail of `nph-folder-picker-entity`. */
export interface NphFolderPickerEntityDetail {
  readonly entityId: string;
}
/** Detail of `nph-folder-picker-search`: the text as typed, possibly empty. */
export interface NphFolderPickerSearchDetail {
  readonly query: string;
}
/** Detail of `nph-folder-picker-load`: the branch to load, and whether it is a retry. */
export interface NphFolderPickerLoadDetail {
  readonly id: string;
  readonly retry: boolean;
}
/** Detail of `nph-folder-picker-create`: the chosen folder and the name typed. */
export interface NphFolderPickerCreateDetail {
  readonly parentId: string;
  readonly name: string;
}
/** Detail of `nph-folder-picker-confirm`. */
export interface NphFolderPickerConfirmDetail {
  readonly folderId: string;
  readonly entityId: string;
}
export type NphFolderPickerCloseSource = 'cancel' | 'close-button' | 'escape' | 'confirm';
/** Detail of `nph-folder-picker-close`. */
export interface NphFolderPickerCloseDetail {
  readonly source: NphFolderPickerCloseSource;
}

/** The 768 px breakpoint of `design.md` (`breakpoint/md`). A media query takes no custom property. */
const WIDE_QUERY = '(min-width: 48rem)';
const DEFAULT_SEPARATOR = ' › ';

const warned = new Set<string>();
/** Development messages, once per cause; outside a bundler with `import.meta.env`, they stay silent. */
function devError(message: string): void {
  if (import.meta.env?.DEV && !warned.has(message)) {
    warned.add(message);
    console.error(`[${TAG}] ${message}`);
  }
}

const EMPTY_TEXTS: NphFolderPickerTexts = {
  closeLabel: '',
  cancelLabel: '',
  confirmLabel: '',
  entityLabel: '',
  searchLabel: '',
  treeLabel: '',
  caption: '',
  newFolderLabel: '',
  newFolderNameLabel: '',
  createLabel: '',
  emptyHeading: '',
  emptyDescription: '',
  noResultHeading: '',
  noResultDescription: '',
  branchErrorText: '',
  branchRetryText: '',
  loadErrorText: '',
  loadRetryText: '',
};

/** The required texts: without one, an element of the dialog has no name. */
const REQUIRED_TEXTS = ['closeLabel', 'cancelLabel', 'confirmLabel', 'searchLabel', 'treeLabel'] as const;

/** The folder with `id` and the ids of its ancestors, from the first level down; `null` when it is not loaded. */
export function findFolder(
  folders: readonly NphFolderPickerFolder[],
  id: string,
  trail: readonly string[] = [],
): { folder: NphFolderPickerFolder; ancestors: readonly string[] } | null {
  for (const folder of folders) {
    if (folder.id === id) return { folder, ancestors: trail };
    const inside = Array.isArray(folder.children) ? findFolder(folder.children, id, [...trail, folder.id]) : null;
    if (inside !== null) return inside;
  }
  return null;
}

/** Every folder goes to the tree as a branch, so the folder icon shows on every node (FP-PD17). */
export function asBranches(folders: readonly NphFolderPickerFolder[]): NphTreeNode[] {
  return folders.map((folder) => ({
    ...folder,
    branch: true,
    ...(Array.isArray(folder.children) ? { children: asBranches(folder.children) } : {}),
  }));
}

export class NphFolderPicker extends LitElement {
  static override styles = unsafeCSS(folderPickerCss);

  static override properties = {
    /* Reflects because the CSS and the page read the state. */
    open: { type: Boolean, reflect: true },
    use: { type: String, reflect: true },
    heading: { type: String },
    description: { type: String },
    texts: { attribute: false },
    entities: { attribute: false },
    entity: { type: String },
    folders: { attribute: false },
    results: { attribute: false },
    selected: { type: String },
    expanded: { attribute: false },
    initialFolder: { type: String, attribute: 'initial-folder' },
    query: { type: String },
    loading: { type: Boolean, reflect: true },
    loadError: { type: Boolean, attribute: 'load-error', reflect: true },
    searching: { type: Boolean, reflect: true },
    accessNotice: { type: String, attribute: 'access-notice' },
    canCreate: { type: Boolean, attribute: 'can-create', reflect: true },
    creating: { type: Boolean, reflect: true },
    createError: { type: String, attribute: 'create-error' },
    createBusy: { type: Boolean, attribute: 'create-busy', reflect: true },
    newName: { state: true },
    wide: { state: true },
  };

  /** The dialog is open. The block sets it to false itself when the person closes it. */
  declare open: boolean;
  /** `send` (the default) or `move`. */
  declare use: NphFolderPickerUse;
  /** The title, already localized: `Trocar pasta` on send, `Trocar de pasta` on move. */
  declare heading: string;
  /** The sentence below the title: it names the default folder (send) or the current folder (move). */
  declare description: string;
  /** Every text the block draws, already localized. */
  declare texts: NphFolderPickerTexts;
  /** The entities of the person. With one only, or none, the field is not drawn. */
  declare entities: readonly NphFolderPickerEntity[];
  /** The id of the chosen entity; empty means the first of `entities`. */
  declare entity: string;
  /** The nodes of the first level of the tree. */
  declare folders: readonly NphFolderPickerFolder[];
  /** The folders found by the search, drawn in place of the tree while `query` has text. */
  declare results: readonly NphFolderPickerResult[];
  /** The id of the chosen folder. Set on open to `initial-folder`; the person changes it. */
  declare selected: string;
  /** The ids of the open branches. */
  declare expanded: readonly string[];
  /** The default folder (send) or the current folder (move): chosen on open, and the one that sets the access notice. */
  declare initialFolder: string;
  /** What is in the search field. Clearing it brings the tree back with the choice kept. */
  declare query: string;
  /** The first load of the tree: skeleton rows, and the main action disabled. */
  declare loading: boolean;
  /** The first load failed: the notification with its action takes the place of the tree. */
  declare loadError: boolean;
  /** The search is waiting for the answer: the skeleton rows in the place of the results. */
  declare searching: boolean;
  /** The sentence that says who loses or gains access; empty draws nothing. Drawn only off the initial folder. */
  declare accessNotice: string;
  /** The person manages folders: `Nova pasta aqui` is drawn, on move only. */
  declare canCreate: boolean;
  /** The creation row is open, in place of the search. */
  declare creating: boolean;
  /** The error sentence of the creation (a repeated name, a failure); empty draws none. */
  declare createError: string;
  /** The creation is being made: `Criar` is loading. */
  declare createBusy: boolean;
  private declare newName: string;
  private declare wide: boolean;

  private readonly wideQuery = typeof matchMedia === 'function' ? matchMedia(WIDE_QUERY) : undefined;
  private pendingInitial = false;

  constructor() {
    super();
    this.open = false;
    this.use = 'send';
    this.heading = '';
    this.description = '';
    this.texts = EMPTY_TEXTS;
    this.entities = [];
    this.entity = '';
    this.folders = [];
    this.results = [];
    this.selected = '';
    this.expanded = [];
    this.initialFolder = '';
    this.query = '';
    this.loading = false;
    this.loadError = false;
    this.searching = false;
    this.accessNotice = '';
    this.canCreate = false;
    this.creating = false;
    this.createError = '';
    this.createBusy = false;
    this.newName = '';
    this.wide = this.wideQuery?.matches ?? true;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.wideQuery?.addEventListener('change', this.onWideChange);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.wideQuery?.removeEventListener('change', this.onWideChange);
  }

  private readonly onWideChange = (): void => {
    this.wide = this.wideQuery?.matches ?? true;
  };

  /* ----- the model ---------------------------------------------------------- */

  private get t(): NphFolderPickerTexts {
    return { ...EMPTY_TEXTS, ...(this.texts ?? {}) };
  }

  /** The id of the entity in use: the chosen one, else the first. */
  get entityId(): string {
    const list = this.entities ?? [];
    return this.entity !== '' && list.some((item) => item.id === this.entity) ? this.entity : (list[0]?.id ?? this.entity);
  }

  private get hasEntityField(): boolean {
    return (this.entities ?? []).length > 1;
  }

  private get searchActive(): boolean {
    return (this.query ?? '').trim() !== '';
  }

  private get separator(): string {
    return this.t.pathSeparator ?? DEFAULT_SEPARATOR;
  }

  /** The folder with `id`, whether the tree or the results hold it. */
  private known(id: string): { disabled: boolean } | null {
    if (id === '') return null;
    const inTree = findFolder(this.folders ?? [], id);
    if (inTree !== null) return { disabled: inTree.folder.disabled === true };
    const found = (this.results ?? []).find((result) => result.id === id);
    return found === undefined ? null : { disabled: found.disabled === true };
  }

  /** The chosen folder is one the person may confirm. */
  private get validChoice(): boolean {
    const folder = this.known(this.selected ?? '');
    return folder !== null && !folder.disabled;
  }

  private get hasFolders(): boolean {
    return (this.folders ?? []).length > 0;
  }

  /** The main action: disabled with no valid folder, and on move on the current folder (FP-PD2). */
  get confirmDisabled(): boolean {
    if (this.loading || this.loadError || !this.hasFolders || !this.validChoice) return true;
    return this.use === 'move' && this.selected === this.initialFolder;
  }

  private get showsNewFolder(): boolean {
    return this.use === 'move' && this.canCreate;
  }

  private get showsNotice(): boolean {
    return (this.accessNotice ?? '').trim() !== '' && this.validChoice && this.selected !== this.initialFolder;
  }

  private hasDimmedFolder(): boolean {
    const dimmed = (list: readonly NphFolderPickerFolder[]): boolean =>
      list.some((folder) => folder.disabled === true || (Array.isArray(folder.children) && dimmed(folder.children)));
    return dimmed(this.folders ?? []) || (this.results ?? []).some((result) => result.disabled === true);
  }

  /* ----- life cycle ---------------------------------------------------------- */

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open') && this.open) {
      /* A new opening starts from the initial folder, with no search and no creation row (FP-PD1). */
      this.pendingInitial = true;
      this.selected = this.initialFolder ?? '';
      this.query = '';
      this.creating = false;
      this.newName = '';
    }
    if (this.open && this.pendingInitial && this.initialFolder !== '' && this.hasFolders) {
      const found = findFolder(this.folders, this.initialFolder);
      if (found !== null) {
        /* Its branch opens too, so the person sees what is inside the folder they start from. */
        const own = found.folder.branch === true || (found.folder.children?.length ?? 0) > 0 ? [found.folder.id] : [];
        const opened = new Set([...(this.expanded ?? []), ...found.ancestors, ...own]);
        this.expanded = [...opened];
        this.pendingInitial = false;
      }
    }
    if (!this.hasUpdated || changed.has('texts') || changed.has('heading')) {
      const missing: string[] = [];
      if ((this.heading ?? '').trim() === '') missing.push('heading');
      for (const name of REQUIRED_TEXTS) {
        if ((this.t[name] ?? '').trim() === '') missing.push(`texts.${name}`);
      }
      if (this.open && missing.length > 0) {
        devError(`${missing.join(', ')} ${missing.length === 1 ? 'is' : 'are'} empty: the element it names has no accessible name or no text.`);
      }
    }
    if (changed.has('use') && !NPH_FOLDER_PICKER_USES.includes(this.use)) {
      devError(`use "${this.use}" does not exist. Use ${NPH_FOLDER_PICKER_USES.join(' or ')}.`);
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    /* The creation row takes the focus in place of the button that opened it, and the button gets it back. */
    if (changed.has('creating')) {
      if (this.creating) {
        const field = this.renderRoot.querySelector<HTMLElement & { updateComplete?: Promise<unknown> }>('.new-name');
        void Promise.resolve(field?.updateComplete).then(() => field?.focus());
      } else if (changed.get('creating') === true) {
        this.renderRoot.querySelector<HTMLElement>('.new-folder')?.focus();
      }
    }
  }

  /** Moves the focus to the first field of the body: the entity, or the search with no entity. */
  focusFirstField(): void {
    const selector = this.hasEntityField ? 'nph-select' : '.search';
    this.renderRoot.querySelector<HTMLElement>(selector)?.focus();
  }

  /* ----- events ---------------------------------------------------------------- */

  private emit<T>(name: string, detail: T, cancelable = false): boolean {
    return this.dispatchEvent(new CustomEvent<T>(name, { detail, bubbles: true, composed: true, cancelable }));
  }

  /** Asks to close, as Esc and the close button do. Returns whether the dialog closed. */
  private requestClose(source: NphFolderPickerCloseSource): boolean {
    const proceeds = this.emit<NphFolderPickerCloseDetail>(NPH_FOLDER_PICKER_CLOSE_EVENT, { source }, source !== 'confirm');
    if (!proceeds) return false;
    this.open = false;
    return true;
  }

  private readonly onDialogClose = (event: Event): void => {
    const detail = (event as CustomEvent<{ source?: string }>).detail;
    event.stopPropagation();
    const source: NphFolderPickerCloseSource = detail?.source === 'escape' ? 'escape' : 'close-button';
    if (!this.requestClose(source)) event.preventDefault();
  };

  private readonly onCancel = (): void => {
    this.requestClose('cancel');
  };

  private readonly onConfirm = (): void => {
    if (this.confirmDisabled) return;
    const proceeds = this.emit<NphFolderPickerConfirmDetail>(
      NPH_FOLDER_PICKER_CONFIRM_EVENT,
      { folderId: this.selected, entityId: this.entityId },
      true,
    );
    if (proceeds) this.requestClose('confirm');
  };

  private readonly onTreeSelect = (event: Event): void => {
    const { id } = (event as CustomEvent<{ id: string }>).detail;
    this.choose(id);
  };

  private choose(id: string): void {
    const folder = this.known(id);
    if (folder === null || folder.disabled) return;
    this.selected = id;
    /* A folder chosen in the list of results shows in the tree when the search is cleared: its branches open. */
    const loaded = findFolder(this.folders ?? [], id);
    if (loaded !== null && this.searchActive) this.expanded = [...new Set([...(this.expanded ?? []), ...loaded.ancestors])];
    this.emit<NphFolderPickerChooseDetail>(NPH_FOLDER_PICKER_CHOOSE_EVENT, { id });
  }

  private readonly onTreeToggle = (event: Event): void => {
    const { id, expanded } = (event as CustomEvent<{ id: string; expanded: boolean }>).detail;
    const rest = (this.expanded ?? []).filter((item) => item !== id);
    this.expanded = expanded ? [...rest, id] : rest;
  };

  private readonly onTreeLoad = (event: Event): void => {
    const { id, retry } = (event as CustomEvent<{ id: string; retry?: boolean }>).detail;
    this.emit<NphFolderPickerLoadDetail>(NPH_FOLDER_PICKER_LOAD_EVENT, { id, retry: retry === true });
  };

  private readonly onEntityChange = (event: Event): void => {
    const select = event.target as HTMLElement & { value: string };
    if (select.value === this.entityId) return;
    /* A new entity has other folders: the search and the choice go away (Annex B). */
    this.entity = select.value;
    this.selected = '';
    this.expanded = [];
    this.query = '';
    this.creating = false;
    this.newName = '';
    this.pendingInitial = false;
    this.emit<NphFolderPickerEntityDetail>(NPH_FOLDER_PICKER_ENTITY_EVENT, { entityId: this.entity });
  };

  private readonly onSearchInput = (event: Event): void => {
    const query = (event.target as HTMLElement & { value: string }).value;
    this.query = query;
    this.emit<NphFolderPickerSearchDetail>(NPH_FOLDER_PICKER_SEARCH_EVENT, { query });
  };

  private readonly onNewFolder = (): void => {
    this.creating = true;
  };

  private readonly onNameInput = (event: Event): void => {
    this.newName = (event.target as HTMLElement & { value: string }).value;
  };

  private readonly onNameKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.onCreate();
    } else if (event.key === 'Escape' && this.creating) {
      /* The first Esc closes the creation row, as it closes a list; the next one closes the dialog. */
      event.stopPropagation();
      event.preventDefault();
      this.creating = false;
    }
  };

  private readonly onCreate = (): void => {
    const name = this.newName.trim();
    if (name === '' || !this.validChoice || this.createBusy) return;
    this.emit<NphFolderPickerCreateDetail>(NPH_FOLDER_PICKER_CREATE_EVENT, { parentId: this.selected, name });
  };

  private readonly onRetry = (): void => {
    this.emit(NPH_FOLDER_PICKER_RETRY_EVENT, null);
  };

  /* ----- render ---------------------------------------------------------------- */

  private renderEntity(size: string): TemplateResult | typeof nothing {
    if (!this.hasEntityField) return nothing;
    return html`<nph-field label=${this.t.entityLabel}>
      <nph-select size=${size} .value=${this.entityId} @change=${this.onEntityChange}>
        ${this.entities.map((item) => html`<nph-option value=${item.id}>${item.label}</nph-option>`)}
      </nph-select>
    </nph-field>`;
  }

  private renderSearchOrCreate(size: string): TemplateResult {
    if (this.creating) {
      const failed = (this.createError ?? '').trim() !== '';
      return html`<div class="create-area">
        <div class="create">
          <nph-input
            class="new-name"
            size=${size}
            label=${this.t.newFolderNameLabel}
            ?invalid=${failed}
            .value=${this.newName}
            @input=${this.onNameInput}
            @keydown=${this.onNameKeydown}
          ></nph-input>
          <nph-button
            class="create-button"
            severity="secondary"
            size=${size}
            ?disabled=${this.newName.trim() === '' || !this.validChoice}
            ?loading=${this.createBusy}
            @click=${this.onCreate}
            >${this.t.createLabel}</nph-button
          >
        </div>
        ${failed
          ? html`<nph-notification
              class="create-error"
              severity="error"
              emphasis="subtle"
              layout="single-line"
              hide-close
              description=${this.createError}
            ></nph-notification>`
          : nothing}
      </div>`;
    }
    return html`<nph-input
      class="search"
      type="search"
      size=${size}
      icon-start="magnifying-glass"
      label=${this.t.searchLabel}
      placeholder=${this.t.searchPlaceholder ?? ''}
      .value=${this.query ?? ''}
      @input=${this.onSearchInput}
    ></nph-input>`;
  }

  private renderTree(): TemplateResult {
    const t = this.t;
    if (this.loadError) {
      return html`<nph-notification
        class="load-error"
        severity="error"
        emphasis="subtle"
        layout="single-line"
        hide-close
        description=${t.loadErrorText}
        action=${t.loadRetryText}
        @nph-action=${this.onRetry}
      ></nph-notification>`;
    }
    const searching = this.searchActive;
    const items: NphTreeNode[] = searching
      ? (this.results ?? []).map((result) => ({
          id: result.id,
          label: result.path.join(this.separator),
          ...(result.disabled === true ? { disabled: true } : {}),
        }))
      : asBranches(this.folders ?? []);
    return html`<nph-tree
      class="tree"
      selection="single"
      icons
      .items=${items}
      .selected=${this.selected === '' ? null : this.selected}
      .expanded=${this.expanded ?? []}
      ?loading=${searching ? this.searching : this.loading}
      label=${t.treeLabel}
      empty-heading=${searching ? t.noResultHeading : t.emptyHeading}
      empty-description=${searching ? t.noResultDescription : t.emptyDescription}
      error-text=${t.branchErrorText}
      retry-text=${t.branchRetryText}
      @nph-tree-select=${this.onTreeSelect}
      @nph-tree-toggle=${this.onTreeToggle}
      @nph-tree-load=${this.onTreeLoad}
    ></nph-tree>`;
  }

  protected override render(): TemplateResult {
    const size = this.wide ? 'default' : 'large';
    const t = this.t;
    return html`<nph-dialog
      size="md"
      heading=${(this.heading ?? '').trim()}
      description=${(this.description ?? '').trim()}
      close-label=${t.closeLabel}
      header-separator
      footer-separator
      ?open=${this.open}
      @nph-close=${this.onDialogClose}
    >
      <div class="body">
        ${this.renderEntity(size)} ${this.renderSearchOrCreate(size)} ${this.renderTree()}
        ${this.hasDimmedFolder() && t.caption !== '' && !this.loadError ? html`<p class="caption">${t.caption}</p>` : nothing}
        ${this.showsNotice
          ? html`<nph-notification
              class="notice"
              severity="info"
              emphasis="subtle"
              layout="single-line"
              hide-close
              description=${this.accessNotice}
            ></nph-notification>`
          : nothing}
      </div>
      ${this.showsNewFolder
        ? html`<nph-button
            slot="footer"
            class=${this.wide ? 'new-folder wide' : 'new-folder'}
            severity="primary"
            emphasis="ghost"
            size=${size}
            icon-start="plus"
            ?disabled=${this.loading || this.loadError || !this.validChoice || this.creating}
            @click=${this.onNewFolder}
            >${t.newFolderLabel}</nph-button
          >`
        : nothing}
      <nph-button slot="footer" class="cancel" severity="secondary" size=${size} @click=${this.onCancel}>${t.cancelLabel}</nph-button>
      <nph-button slot="footer" class="confirm" severity="primary" size=${size} ?disabled=${this.confirmDisabled} @click=${this.onConfirm}
        >${t.confirmLabel}</nph-button
      >
    </nph-dialog>`;
  }
}

if (customElements.get(TAG) === undefined) {
  customElements.define(TAG, NphFolderPicker);
}

declare global {
  interface HTMLElementTagNameMap {
    'nph-folder-picker': NphFolderPicker;
  }
}

import {
  defineComponent,
  h,
  type AllowedComponentProps,
  type ComponentCustomProps,
  type HTMLAttributes,
  type VNode,
  type VNodeProps,
} from 'vue';

/*
 * The runtime of the wrappers of @iatec/nephos-vue (P151). Every generated file calls `defineNphElement` once, with the facts of one
 * element: its tag, its writable properties, its events and its models. What the call returns is a Vue component that renders the
 * element, and nothing else: no markup, no CSS, no behavior of its own.
 *
 * - A property is set as a **property** of the element, never written as an attribute, as the other framework packages do. It is set
 *   when the vnode is created and again after each update, so Vue never sees it as an attribute to patch.
 * - A property that goes back to `undefined` is given back the default the element had, which Vue would not do.
 * - Each `nph-` event, and each native event the element fires, answers only to the element itself, never to the same event of an
 *   element inside it (`input` and `change` bubble; `nph-item-select` and `nph-close` exist in more than one piece).
 * - `v-model` is written from the table of the package (`scripts/v-model.json`): the wrapper sets the model as the property and
 *   emits `update:<name>` with what it reads from the element when the event of the model fires.
 * - A listener or an attribute that is not one of those goes to the element as Vue passes it: `class`, `style`, `id`, `aria-*`,
 *   `slot`, `@click`.
 */

/** How a model reads and writes the element: `radio` is the value of the radio that is checked, as a native radio input does. */
export type NphModelKind = 'value' | 'radio' | 'by-control';

/** One `v-model` of an element, from `scripts/v-model.json`. */
export interface NphModel<Prop extends string = string, Name extends string = string> {
  /** The prop and the update event of the model: `modelValue` is `v-model="x"`, any other is `v-model:name="x"`. */
  readonly name: Name;
  /** The property of the element that holds the value. */
  readonly prop: Prop;
  /** The event of the element that says the person changed it. */
  readonly event: string;
  /** `value` unless it says otherwise. */
  readonly kind?: NphModelKind;
}

type Pascal<Name extends string> = Name extends `${infer Head}-${infer Tail}` ? `${Capitalize<Head>}${Pascal<Tail>}` : Capitalize<Name>;
type Optional<Type> = { [Key in keyof Type]?: Type[Key] | undefined };
type ElementProps<Element, Key extends keyof Element> = Optional<Pick<Element, Key>>;
type EventProps<Events> = { [Name in keyof Events & string as `on${Pascal<Name>}`]?: (event: CustomEvent<Events[Name]>) => void };
type NativeProps<Names extends string> = { [Name in Names as `on${Pascal<Name>}`]?: (event: Event) => void };
type ModelValue<Element, Item extends NphModel> = Item['kind'] extends 'by-control'
  ? ('checked' extends keyof Element ? Element['checked' & keyof Element] : never) | ('value' extends keyof Element ? Element['value' & keyof Element] : never)
  : Item['prop'] extends keyof Element
    ? Element[Item['prop']]
    : never;
type ModelProps<Element, Models extends readonly NphModel[]> = {
  [Item in Models[number] as Item['name']]?: ModelValue<Element, Item> | null | undefined;
} & {
  [Item in Models[number] as `onUpdate:${Item['name']}`]?: (value: ModelValue<Element, Item>) => void;
};

/**
 * The type of a wrapper: a constructor, as `defineComponent` gives, so a template and `h` type its props. The properties come from the
 * class of the element, so a wrapper that lists a property the element does not have fails to compile.
 */
export type NphComponent<
  Element extends HTMLElement,
  Inputs extends readonly (keyof Element & string)[],
  Events,
  Native extends string,
  Models extends readonly NphModel[],
> = new () => {
  $props: ElementProps<Element, Inputs[number]> &
    EventProps<Events> &
    NativeProps<Native> &
    ModelProps<Element, Models> &
    Omit<HTMLAttributes, Inputs[number] | `on${Pascal<Native>}` | Models[number]['name']> &
    VNodeProps &
    AllowedComponentProps &
    ComponentCustomProps;
  $el: Element;
  $slots: { default?: () => VNode[] };
};

export interface NphElementOptions<
  Element extends HTMLElement,
  Inputs extends readonly (keyof Element & string)[],
  Events,
  Native extends readonly string[],
  Models extends readonly NphModel<keyof Element & string>[],
> {
  /** The name of the component, for the devtools: `NphButton`. */
  readonly name: string;
  readonly tag: string;
  /** The class of the element. Passing it is what loads and registers the element; the type of the props comes from it. */
  readonly elementClass: new () => Element;
  /** The writable properties of the element, from the manifest. */
  readonly inputs: Inputs;
  /** The ones of those whose type is `boolean`: a bare attribute is an empty string, and it means `true`. */
  readonly booleans: readonly string[];
  /** The `nph-` events the source fires: the names, each one a key of the `Events` interface of the wrapper, which types its `detail`. */
  readonly events: readonly (keyof Events & string)[];
  /** The native events the element fires. */
  readonly native: Native;
  readonly models: Models;
}

const MODIFIERS = /(?:Once|Passive|Capture)+$/;

/** `NphChange` becomes `nph-change`, as Vue turns the name of a listener into the name of an event. */
function hyphenate(name: string): string {
  return name.replace(/\B([A-Z])/g, '-$1').toLowerCase();
}

/** The event a listener prop names: `onNphChange` is `nph-change`, `onInputOnce` is `input`. `undefined` for a prop that is no listener. */
function eventOf(key: string): string | undefined {
  if (!/^on[A-Z]/.test(key)) return undefined;
  return hyphenate(key.slice(2).replace(MODIFIERS, ''));
}

/** The listener prop of an event: `nph-value-change` is `onNphValueChange`. */
function listenerKey(event: string): string {
  return `on${event.replace(/(?:^|-)([a-z])/g, (_, letter: string) => letter.toUpperCase())}`;
}

type Handler = (event: Event, ...rest: unknown[]) => unknown;

function handlersOf(value: unknown): Handler[] {
  if (typeof value === 'function') return [value as Handler];
  if (Array.isArray(value)) return value.flatMap(handlersOf);
  return [];
}

/** Two values are the same for a model when they are, or when they are lists with the same items: some elements return a copy on every read. */
function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, index) => Object.is(item, b[index]));
}

/** What the wrapper of an element reads of a model, once `by-control` has chosen. */
function kindOf(model: NphModel, element: Record<string, unknown>, props: Record<string, unknown>): 'value' | 'radio' {
  if (model.kind === 'radio') return 'radio';
  if (model.kind === 'by-control') return (props.control ?? element.control) === 'radio' ? 'radio' : 'value';
  return 'value';
}

/**
 * Defines the wrapper of one element. It is called in two steps, so the type of the element and the interface of its events, which the
 * generated file declares and exports by name, are given first and the rest is inferred from the options:
 *
 * ```ts
 * export const NphTabs = defineNphElement<NphTabsElement, NphTabsEvents>()({ name: 'NphTabs', tag: 'nph-tabs', ... });
 * ```
 */
export function defineNphElement<Element extends HTMLElement, Events = object>() {
  return function define<
    const Inputs extends readonly (keyof Element & string)[],
    const Native extends readonly string[],
    const Models extends readonly NphModel<keyof Element & string>[] = readonly [],
  >(options: NphElementOptions<Element, Inputs, Events, Native, Models>): NphComponent<Element, Inputs, Events, Native[number], Models> {
    return build(options) as unknown as NphComponent<Element, Inputs, Events, Native[number], Models>;
  };
}

/** What `build` reads of the options: the types of `NphElementOptions` have done their work by then. */
interface BuildOptions {
  readonly name: string;
  readonly tag: string;
  readonly inputs: readonly string[];
  readonly booleans: readonly string[];
  readonly events: readonly string[];
  readonly native: readonly string[];
  readonly models: readonly NphModel[];
}

function build(options: BuildOptions) {
  const { tag, inputs, models } = options;
  const booleans = new Set(options.booleans);
  const ownEvents = new Set<string>([...options.events, ...options.native]);
  const modelsByEvent = new Map<string, NphModel[]>();
  for (const model of models) modelsByEvent.set(model.event, [...(modelsByEvent.get(model.event) ?? []), model]);
  const propNames = [...new Set<string>([...inputs, ...models.map((model) => model.name)])];
  /* `default: undefined` on each: an absent prop is `undefined` and writes nothing, so the element keeps the default it has. */
  const propsOption = Object.fromEntries(propNames.map((name) => [name, { default: undefined }]));
  let probe: Record<string, unknown> | undefined;
  /** The value a property has on a new element: what it goes back to when the application stops giving it. */
  const defaultOf = (name: string): unknown => {
    probe ??= document.createElement(tag) as unknown as Record<string, unknown>;
    return probe[name];
  };

  const component = defineComponent({
    name: options.name,
    inheritAttrs: false,
    props: propsOption,
    emits: models.map((model) => `update:${model.name}`),
    setup(props, { attrs, slots, emit }) {
      const values = props as Record<string, unknown>;
      /** The last value given to each property that is not a model: what is not worth writing twice. */
      const applied = new Map<string, unknown>();

      const sync = (node: unknown): void => {
        const element = node as Record<string, unknown>;
        const desired = new Map<string, unknown>(inputs.map((name) => [name, values[name]]));
        const controlled = new Set<string>();
        for (const model of models) {
          const given = values[model.name];
          if (kindOf(model, element, values) === 'radio') {
            controlled.add('checked');
            if (given !== undefined) desired.set('checked', given === (values.value ?? element.value));
          } else {
            controlled.add(model.prop);
            if (given !== undefined && model.name !== model.prop) desired.set(model.prop, given);
          }
        }
        for (const [name, raw] of desired) {
          const value = raw === '' && booleans.has(name) ? true : raw;
          if (value === undefined) {
            if (applied.has(name)) {
              element[name] = defaultOf(name);
              applied.delete(name);
            }
            continue;
          }
          if (controlled.has(name)) {
            /* A model is compared with the element, not with the last write: the person may have changed it, and the model says what it is. */
            if (!same(element[name], value)) element[name] = value;
            applied.set(name, value);
          } else if (!applied.has(name) || !Object.is(applied.get(name), value)) {
            element[name] = value;
            applied.set(name, value);
          }
        }
      };

      const onModelEvent = (event: Event): void => {
        const element = event.currentTarget as unknown as Record<string, unknown>;
        for (const model of modelsByEvent.get(event.type) ?? []) {
          if (kindOf(model, element, values) === 'radio') {
            if (element.checked === true) emit(`update:${model.name}`, element.value);
          } else {
            emit(`update:${model.name}`, element[model.prop]);
          }
        }
      };

      return () => {
        const next: Record<string, unknown> = {};
        const listeners = new Map<string, Handler[]>();
        const own = (key: string, handlers: Handler[]): void => {
          listeners.set(key, [...(listeners.get(key) ?? []), ...handlers]);
        };
        /* The model handler goes first, so a listener of the application sees the model already updated. */
        for (const event of modelsByEvent.keys()) own(listenerKey(event), [onModelEvent]);
        for (const [key, value] of Object.entries(attrs)) {
          const event = eventOf(key);
          if (event !== undefined && ownEvents.has(event)) own(key, handlersOf(value));
          else next[key] = value;
        }
        for (const [key, handlers] of listeners) {
          next[key] = (event: Event, ...rest: unknown[]): void => {
            if (event.target !== event.currentTarget) return;
            for (const handler of handlers) handler(event, ...rest);
          };
        }
        next.onVnodeBeforeMount = (vnode: VNode): void => sync(vnode.el);
        next.onVnodeUpdated = (vnode: VNode): void => sync(vnode.el);
        return h(tag, next, slots.default?.());
      };
    },
  });
  return component;
}

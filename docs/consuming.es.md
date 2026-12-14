<!-- i18n: lang=es | source=docs/consuming.md | source-sha256=70927b194e5ac88321b9eb8673bf887ca390baa8560d701b2804e870364ce45b | status=rascunho -->

# Consumir Nephos

[English](consuming.md) · [Português (BR)](consuming.pt-BR.md) · **Español**

> **Borrador.** Traducción escrita por IA y aún sin revisión humana. Si difiere de la
> fuente en inglés, [`consuming.md`](consuming.md), prevalece el inglés.

Cómo una aplicación instala y usa `@iatec/nephos`, el paquete de los Web Components de
Nephos, y `@iatec/nephos-angular`, su paquete Angular. Las decisiones detrás de ellos
son la **P75** y la **P146**, en [`decisoes-tecnicas.md`](decisoes-tecnicas.md), que
existe solo en inglés.

> **Release candidate.** El paquete se publica como `5.0.0-rc.N` bajo la etiqueta npm
> `rc` en un feed privado; el pipeline nunca lo publica bajo `latest`. Instálelo
> por su versión exacta o con `@rc`, nunca sin etiqueta. Sirve para productos que
> probarán Nephos antes de una versión estable; la API todavía puede cambiar entre
> release candidates.

## Qué es el paquete

Custom elements, escritos en Lit, con el prefijo `nph-`. Blazor usa el elemento
directamente. Angular, React y Vue tienen paquetes propios, `@iatec/nephos-angular`,
`@iatec/nephos-react` y `@iatec/nephos-vue`, que adaptan los elementos al framework
(props, eventos, formularios, rutas, toasts y diálogos tipados) y no tienen markup ni
CSS propios; vea [Angular](#angular), [React](#react) y [Vue 3](#vue-3).
El paquete trae el JavaScript de cada componente, las declaraciones de TypeScript, un Custom Elements
Manifest (`custom-elements.json`), la hoja de estilos de los tokens y la de la barra de
desplazamiento nativa.

| Importación | Qué entrega |
|---|---|
| `@iatec/nephos/nph-<name>` | El componente, registrado. Una línea basta: el componente trae su propio CSS y los componentes que renderiza. |
| `@iatec/nephos/tokens.css` | Los tokens de diseño, como propiedades personalizadas de CSS. |
| `@iatec/nephos/scrollbar.css` | El color de la barra de desplazamiento nativa. Cárguelo justo después de `tokens.css`. |
| `@iatec/nephos/custom-elements.json` | El manifiesto que leen los editores y las herramientas de documentación. |

Disponibles en `5.0.0-rc.4`: todos los puntos de entrada `nph-*` que exporta el
paquete. La lista de componentes, con sus propiedades, está en
`custom-elements.json`. Las variantes y los estados de cada uno están en Storybook
(`npm run storybook`) y en su ficha, `fichas/<name>.md`.

## Instalación

El paquete y sus peers vienen de dos registries, y cada uno exige un token:

- `@iatec/nephos`, `@iatec/nephos-angular`, `@iatec/nephos-react` y
  `@iatec/nephos-vue` están en el feed `IATec.Community` de
  Azure DevOps Artifacts. Pida acceso al feed al equipo.
- `@fortawesome/pro-*` es **Font Awesome Pro**. **Todo consumidor, y toda CI que
  instala el paquete, necesita un token npm de Font Awesome Pro.** La licencia queda
  con quien instala.

Ponga las líneas de registry en el `.npmrc` de su **usuario** (`~/.npmrc`) o en el
almacén de secretos de la CI. Nunca versione un token, y nunca versione un `.npmrc` que
tenga uno.

```ini
@iatec:registry=https://sda-iatec.pkgs.visualstudio.com/_packaging/IATec.Community/npm/registry/
//sda-iatec.pkgs.visualstudio.com/_packaging/IATec.Community/npm/registry/:_authToken=<AZURE_ARTIFACTS_TOKEN>

@fortawesome:registry=https://npm.fontawesome.com/
//npm.fontawesome.com/:_authToken=<FONT_AWESOME_PRO_TOKEN>
```

Luego instale la release candidate, con los peers:

```bash
npm install @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons
```

`lit` y los dos paquetes de Font Awesome son **peer dependencies**: su aplicación es
dueña de sus versiones. Los rangos son `lit ^3.3.3` y `@fortawesome/pro-light-svg-icons`
y `pro-solid-svg-icons` `^6.7.2`. Cada release candidate tiene su propia versión
(`rc.1`, `rc.2`, ...): una versión publicada nunca se reemplaza, así que fije la que
probó.

## Tokens, marca y esquema de color

Los componentes leen las propiedades `--nph-*` desde fuera de su Shadow DOM, así que los
tokens deben cargarse una vez, para toda la página:

```js
import '@iatec/nephos/tokens.css';
import '@iatec/nephos/scrollbar.css';
```

Marca y esquema de color son dos atributos independientes en el elemento raíz:

```html
<html data-nph-brand="educacao" data-nph-color-scheme="dark">
```

`data-nph-brand` acepta `sistemas`, `gerencial`, `educacao`, `comercial`, `financeiro`,
`igrejas` o `rh` (por defecto `sistemas`). `data-nph-color-scheme` acepta `light` o
`dark` (por defecto `light`). Omitir ambos da Sistemas en modo claro. Los tokens solo
declaran las familias de fuente: cargue Noto Sans (400, 500, 600) e IBM Plex Mono (400)
en su aplicación.

## Usar un componente

```ts
import '@iatec/nephos/nph-button';
```

```html
<nph-button severity="primary">Save</nph-button>
```

El texto de un botón es su contenido, `<nph-button>Save</nph-button>`; es el nombre accesible. En los demás, el texto visible es un atributo, como `text` en `nph-togglebutton` o `heading` en `nph-dialog`.
`import '@iatec/nephos/nph-label'` tampoco pide una segunda línea: su hoja de estilos,
que no puede vivir en un Shadow DOM (P62.1), la adopta en el documento el propio
módulo.

Para usar un componente como tipo:

```ts
import { NphButton } from '@iatec/nephos/nph-button';

const button: NphButton = document.createElement('nph-button');
button.text = 'Save';
```

Toda etiqueta está declarada en `HTMLElementTagNameMap`, así que `createElement` y
`querySelector` quedan tipados. Un componente con evento, como `nph-togglebutton`
(`nph-change`, `detail: { pressed }`), lo declara en `HTMLElementEventMap`.

## Angular

Use `@iatec/nephos-angular`, que requiere Angular 22.3 o superior. Adapta los custom elements de `@iatec/nephos` a Angular y se publica
en el mismo feed y bajo la misma etiqueta `rc`, **en lockstep**: los dos paquetes tienen la misma versión, y el paquete Angular tiene una peer dependency exacta
de `@iatec/nephos`. La referencia completa es el README del paquete, [`packages/angular/README.md`](../packages/angular/README.md); esta
sección es la puerta de entrada.

### Instalación

Configure los registries y los tokens como en [Instalación](#instalación), y luego instale los dos paquetes en la misma release candidate, con las peers:

```bash
npm install @iatec/nephos-angular@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons @angular/cdk rxjs
```

`@angular/core`, `common`, `forms` y `router`, `@angular/cdk` y `rxjs` también son peer dependencies. Cargue los tokens en `angular.json`,
en `projects.<app>.architect.build.options`. Font Awesome publica cada ícono como un archivo CommonJS, y el build avisa de cada uno de ellos
(P75, "Known limit"): liste los dos paquetes en `allowedCommonJsDependencies` para silenciarlo.

```json
"allowedCommonJsDependencies": ["@fortawesome/pro-light-svg-icons", "@fortawesome/pro-solid-svg-icons"],
"styles": [
  "node_modules/@iatec/nephos/dist/tokens.css",
  "node_modules/@iatec/nephos/dist/scrollbar.css",
  "src/styles.css"
]
```

### Configuración

`provideNephos` recibe sus features como `provideRouter` recibe las suyas. Los componentes no escriben ninguna palabra propia, así que la aplicación entrega los textos que necesitan los servicios.

```ts
// src/app/app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideNephos, withLabels } from '@iatec/nephos-angular';
import { withDialogDefaults } from '@iatec/nephos-angular/dialog';
import { withRouterIntegration } from '@iatec/nephos-angular/router';
import { withToasts } from '@iatec/nephos-angular/toast';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideNephos(
      withLabels({ closeLabel: 'Close', toastRegionLabel: 'Notifications' }),
      withDialogDefaults({ size: 'md' }),
      withToasts(),
      withRouterIntegration(),
    ),
  ],
};
```

Una feature indicada dos veces lanza un error, y un servicio llamado sin su feature falla en desarrollo con un mensaje que dice qué falta.

### Elementos

Cada elemento tiene su punto de entrada, `@iatec/nephos-angular/<tag>`. Importe su componente en el componente que usa el elemento: da
inputs y outputs tipados y registra el elemento, y el componente no necesita `CUSTOM_ELEMENTS_SCHEMA`. El punto de entrada principal no registra ningún elemento, y
no hay barrel, así que la aplicación carga solo lo que importa.

```ts
import { Component, signal } from '@angular/core';
import { NphButtonComponent } from '@iatec/nephos-angular/nph-button';
import { NphTogglebuttonComponent } from '@iatec/nephos-angular/nph-togglebutton';

@Component({
  selector: 'app-example',
  imports: [NphButtonComponent, NphTogglebuttonComponent],
  template: `
    <nph-button severity="primary">Save</nph-button>
    <nph-togglebutton text="Bold" [pressed]="bold()" (nphChange)="bold.set($event.detail.pressed)" />
  `,
})
export class ExampleComponent {
  readonly bold = signal(false);
}
```

Un input es una propiedad del elemento, con su tipo, así que `strictTemplates` rechaza un valor que el elemento no acepta. Un output es un evento `nph-` en
camelCase (`nph-change` es `(nphChange)`) con el `detail` tipado; un evento nativo como `click` sigue siendo un evento nativo. Un input que no está enlazado no escribe
nada, así que el valor por defecto del elemento permanece. Con `addEventListener` en el elemento, solo los eventos que su componente declara en
`HTMLElementEventMap` están tipados, así que use el output.

### Formularios

Un elemento que participa en un formulario tiene una directiva de control, `Nph<Elemento>ControlDirective`, que responde a `[formField]` (Signal Forms), `formControl`,
`formControlName` y `ngModel`:

```ts
import { Component, computed, signal } from '@angular/core';
import { FormField, form, required } from '@angular/forms/signals';
import { NphFieldComponent } from '@iatec/nephos-angular/nph-field';
import { NphInputControlDirective } from '@iatec/nephos-angular/nph-input';

@Component({
  selector: 'app-profile',
  imports: [FormField, NphFieldComponent, NphInputControlDirective],
  template: `
    <nph-field label="E-mail" required [error]="message()">
      <nph-input type="email" [formField]="profile.email" />
    </nph-field>
  `,
})
export class ProfileComponent {
  readonly model = signal({ email: '' });
  readonly profile = form(this.model, (path) => required(path.email, { message: 'Enter an e-mail' }));
  readonly message = computed(() => (this.profile.email().touched() ? (this.profile.email().errors()[0]?.message ?? '') : ''));
}
```

`<nph-input formControlName="email" />` y `<nph-input [(ngModel)]="email" name="email" />` usan la misma directiva de control. `nph-field` es dueño de `required`, de la etiqueta y del
mensaje: el control nunca escribe `invalid`, así que entregue el mensaje a `nph-field` a partir del estado del campo. `nph-switch`, `nph-toggle-group` y
`nph-togglebutton` no son controles de formulario: enlácelos a mano, o use `nph-checkbox` para una elección que va junto con el envío. El README del paquete lista todos los controles, los
casos de rango y de grupo y el reset.

### Rutas

`routerLink`, `routerLinkActive` e `isActive()` nativos son el camino para usar rutas. `nph-card` y `nph-hover-card` aceptan un `routerLink`. `nph-sidebar`, `nph-breadcrumb`
y `nph-navigation-menu` dibujan sus enlaces a partir de datos, así que active `withRouterIntegration()` (arriba): el clic pasa entonces por `router.navigateByUrl`, con guards y resolvers, y la página
no se recarga. Añada el atributo `nphRouterLinks` a una tabla para sus celdas de enlace. Importe el componente de un elemento antes de crear un `routerLink` en él, o el enlace
no se dibuja como enlace; el README explica el porqué.

### Toasts y diálogos

```ts
import { inject } from '@angular/core';
import { NphDialogController } from '@iatec/nephos-angular/dialog';
import { NphToastController } from '@iatec/nephos-angular/toast';

const dialog = await inject(NphDialogController).create({ component: EditUser, heading: 'Edit user', data: user });
await dialog.present();
const { data, role } = await dialog.onDidDismiss();

const toast = await inject(NphToastController).create({ description: 'User saved', severity: 'success' });
await toast.present();
```

El diálogo necesita una etiqueta de cierre (`withLabels({ closeLabel })`, `withDialogDefaults` o las opciones), y el toast también. `nph-dialog` y `nph-toast-region` se cargan cuando se usa el controller.
Las opciones, `canDismiss`, el pie y el resultado están en el README.

### Carga bajo demanda

Un componente en un bloque `@defer`, o detrás de `loadComponent`, lleva sus elementos consigo: importe el componente del elemento en ese componente, y el elemento se registra cuando el
bloque carga, no con la primera pantalla.

### Límites

Sin renderizado en el servidor ni hidratación. Sin controller de alerta: una confirmación destructiva espera a `nph-alert-dialog`. El controller de diálogo no mantiene pila, y el de toast no arma
cola. La API todavía puede cambiar entre release candidates.

### Sin el paquete

Los custom elements funcionan en Angular sin `@iatec/nephos-angular`. Angular 17 o superior, con el application builder (esbuild). Angular no conoce las etiquetas `nph-*`,
así que el componente que las usa opta por custom elements. Prefiera el paquete: este camino no tiene tipos para inputs y outputs, ni integración con formularios o rutas.

```ts
// src/main.ts: registre los componentes una vez
import '@iatec/nephos/nph-button';
import '@iatec/nephos/nph-empty';
import '@iatec/nephos/nph-togglebutton';
```

```ts
// Un componente standalone. Antes de Angular 19, `standalone: true` no es el valor por defecto:
// escríbalo. En un NgModule, ponga `schemas: [CUSTOM_ELEMENTS_SCHEMA]` en el
// decorador `@NgModule` del módulo que declara el componente.
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';

@Component({
  selector: 'app-example',
  standalone: true,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <nph-button severity="primary">Save</nph-button>
    <nph-togglebutton text="Bold" (nph-change)="onChange($event)"></nph-togglebutton>
  `,
})
export class ExampleComponent {
  onChange(event: Event): void {
    console.log((event as CustomEvent<{ pressed: boolean }>).detail.pressed);
  }
}
```

Cargue los tokens en `angular.json` como arriba. `nph-empty` lleva sus dos ilustraciones dentro de su propio JavaScript, como data URIs. No hay nada que copiar: ni glob de assets en `angular.json`, ni ruta base que definir, y una aplicación publicada en un subdirectorio, como `--base-href /my-app/`, también las muestra.
Defina una propiedad desde la plantilla con `[prop]`: `<nph-togglebutton [text]="label">`
define la propiedad, `text="..."` define el atributo. Ambos funcionan.

## Vue 3

**Wrappers tipados (`@iatec/nephos-vue`).** El repositorio tiene un paquete Vue, `packages/vue` (P151), para Vue 3.5 o superior. Cada elemento tiene su propio
entry point y su propio componente: las props se tipan a partir del elemento, un evento `nph-` es un listener (`@nph-tab-change`), y todo control de
formulario acepta `v-model` (`nph-input` y `nph-select` enlazan `value`, `nph-checkbox` y `nph-switch` enlazan `checked`, los radios de un mismo `name`
comparten un modelo). El plugin `createNephos` y los composables `useNphCompact()`, `useNphToast()` y `useNphDialog()` vienen del entry point principal, y
`<NphOverlayHost />` renderiza el contenido de los diálogos. Los wrappers renderizan el elemento por usted, así que no configure `isCustomElement`: una
etiqueta que el compilador deja pasar no recibe tipos ni `v-model`. El paquete se publica en el mismo feed, bajo la misma etiqueta `rc` y en lockstep con `@iatec/nephos` (la misma versión y una
dependencia peer exacta). Configure los registros como en [Instalação](#instalación) y ejecute `npm install @iatec/nephos-vue@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons vue`.

```vue
<script setup lang="ts">
import { NphInput } from '@iatec/nephos-vue/nph-input';
import { NphTabs } from '@iatec/nephos-vue/nph-tabs';
import { useNphCompact } from '@iatec/nephos-vue';
import { ref } from 'vue';

const name = ref('Ada');
const compact = useNphCompact();
</script>

<template>
  <NphInput v-model="name" label="Nombre" />
  <NphTabs @nph-tab-change="console.log($event.detail)" />
  <small v-if="compact">compacto</small>
</template>
```

El resto de esta sección es el camino sin el paquete.

Avise al compilador de plantillas que `nph-*` son custom elements, en `vite.config.ts`:

```ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    vue({
      template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('nph-') } },
    }),
  ],
});
```

```ts
// src/main.ts
import '@iatec/nephos/tokens.css';
import '@iatec/nephos/nph-button';
import '@iatec/nephos/nph-togglebutton';
```

```vue
<template>
  <nph-button severity="primary">Save</nph-button>
  <nph-togglebutton text="Bold" :pressed="bold" @nph-change="bold = $event.detail.pressed" />
</template>
```

## React

**Wrappers tipados (`@iatec/nephos-react`).** El repositorio tiene un paquete React, `packages/react` (P147), que envuelve cada elemento con
`@lit/react`: las props se tipan a partir del componente, y un evento `nph-` es una prop (`nph-tab-change` es `onNphTabChange`). Cada elemento
tiene su propio entry point, un evento nativo como `input` o `change` también es una prop (`onInput`, `onChange`), y los hooks `useNphCompact()` y `useNphAtLeast('md')` leen el viewport.
El paquete se publica en el mismo feed, bajo la misma etiqueta `rc` y en lockstep con `@iatec/nephos` (la misma versión y una dependencia peer exacta).
Configure los registros como en [Instalação](#instalación) y ejecute `npm install @iatec/nephos-react@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons react react-dom`.

```tsx
import { NphTabs } from '@iatec/nephos-react/nph-tabs';
import { useNphCompact } from '@iatec/nephos-react';

export function Example() {
  const compact = useNphCompact();
  return (
    <>
      <NphTabs onNphTabChange={(event) => console.log(event.detail)} />
      {compact ? <small>compact</small> : null}
    </>
  );
}
```

El resto de esta sección es el camino sin el paquete.


React 19 soporta custom elements: use la etiqueta directamente, y una propiedad que sea
string, número o booleano se pasa al elemento. Importar el componente una vez, por
ejemplo en `src/main.tsx`, lo registra.

```tsx
import '@iatec/nephos/tokens.css';
import '@iatec/nephos/nph-button';
import '@iatec/nephos/nph-togglebutton';

export function Example() {
  return <nph-button severity="primary">Save</nph-button>;
}
```

TypeScript no conoce la etiqueta. Declárela una vez, con la clase del componente como
tipo de sus props:

```ts
// src/nephos.d.ts
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { NphButton } from '@iatec/nephos/nph-button';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'nph-button': DetailedHTMLProps<HTMLAttributes<NphButton>, NphButton> & Partial<Pick<NphButton, 'text' | 'severity' | 'emphasis' | 'size'>>;
    }
  }
}
```

Para un evento, agregue un listener desde un `ref`, que funciona en toda versión de
React:

```tsx
const ref = useRef<HTMLElement>(null);
useEffect(() => {
  const element = ref.current;
  const onChange = (event: Event) => console.log((event as CustomEvent<{ pressed: boolean }>).detail.pressed);
  element?.addEventListener('nph-change', onChange);
  return () => element?.removeEventListener('nph-change', onChange);
}, []);
```

**React 18 y anteriores** pasan toda propiedad a un custom element como string de
atributo y nunca como propiedad, y no escuchan eventos personalizados por JSX. Un
booleano como `disabled` o `pressed` necesita un `ref` y una asignación
(`element.pressed = true`), y un evento necesita el listener de arriba. Prefiera
React 19.

## Blazor

Blazor sirve archivos estáticos y no tiene resolvedor de módulos, así que los
componentes se empaquetan antes en un solo archivo. Un navegador no puede cargar
`@iatec/nephos` directo desde `node_modules` con un import map: `nph-icon` importa los
íconos de Font Awesome uno a uno, y Font Awesome publica cada uno como archivo
CommonJS. Un paso de bundler los convierte en un solo módulo ES, una vez, en la
compilación.

1. En una carpeta junto al proyecto (por ejemplo `Frontend/`), instale el paquete y los
   peers como arriba, más `esbuild`, y escriba la entrada con los componentes que usa
   la aplicación:

   ```js
   // Frontend/nephos-entry.js
   import '@iatec/nephos/nph-button';
   import '@iatec/nephos/nph-empty';
   import '@iatec/nephos/nph-label';
   import '@iatec/nephos/nph-togglebutton';
   ```

2. Empaquete los componentes en `wwwroot` y copie los tokens junto a ellos:
   ```bash
   set -e
   npx esbuild Frontend/nephos-entry.js --bundle --format=esm --minify --outfile=wwwroot/js/nephos.js
   cp Frontend/node_modules/@iatec/nephos/dist/tokens.css wwwroot/css/nephos-tokens.css
   cp Frontend/node_modules/@iatec/nephos/dist/scrollbar.css wwwroot/css/nephos-scrollbar.css
   ```
   Ejecute estos comandos desde un target de MSBuild, o desde su CI, antes de
   publicar con `dotnet publish`. `nph-empty` lleva sus dos ilustraciones dentro de su
   propio JavaScript, así que esbuild las empaqueta con él y no hay archivo de imagen
   que copiar. El bundle incluye `lit` y los íconos: no necesita import map.
3. Cárguelos una vez, en `App.razor` (o `wwwroot/index.html` en WebAssembly):

   ```html
   <html lang="en" data-nph-brand="sistemas" data-nph-color-scheme="light">
   <head>
     <link rel="stylesheet" href="css/nephos-tokens.css" />
     <link rel="stylesheet" href="css/nephos-scrollbar.css" />
   </head>
   <body>
     ...
     <script type="module" src="js/nephos.js"></script>
     <script src="js/nephos-interop.js"></script>
   </body>
   ```

4. Use las etiquetas en un archivo `.razor`. Un atributo de texto funciona tal cual:

   ```razor
   <nph-button severity="primary">Save</nph-button>
   ```

   Blazor no hace binding de la propiedad ni del evento de un custom element por sí
   solo. Para una propiedad, o para un evento como `nph-change`, use JavaScript interop
   con un `ElementReference`:

   ```razor
   @implements IAsyncDisposable
   @inject IJSRuntime Js

   <nph-togglebutton @ref="toggle" text="Bold"></nph-togglebutton>

   @code {
       private ElementReference toggle;
       private DotNetObjectReference<Example>? self;
       private IJSObjectReference? subscription;

       protected override async Task OnAfterRenderAsync(bool firstRender)
       {
           if (firstRender)
           {
               self = DotNetObjectReference.Create(this);
               subscription = await Js.InvokeAsync<IJSObjectReference>(
                   "nephos.listen", toggle, "nph-change", self);
           }
       }

       [JSInvokable]
       public void OnPressedChanged(bool pressed) { /* ... */ }

       public async ValueTask DisposeAsync()
       {
           if (subscription is not null)
           {
               try
               {
                   await subscription.InvokeVoidAsync("unsubscribe");
                   await subscription.DisposeAsync();
               }
               catch (JSDisconnectedException)
               {
                   // El circuito terminó: no queda ningún listener que eliminar.
               }
           }
           self?.Dispose();
       }
   }
   ```

   `Example` es el nombre del componente (`Example.razor`). La referencia se guarda en un
   campo y se libera junto con el componente, y el listener se elimina, así que un
   componente que sale de la página no deja nada atrás.

   ```js
   // wwwroot/js/nephos-interop.js (un script clásico, cargado antes del script de Blazor)
   window.nephos = {
     listen: (element, type, handler) => {
       const listener = (e) => handler.invokeMethodAsync('OnPressedChanged', e.detail.pressed);
       element.addEventListener(type, listener);
       return DotNet.createJSObjectReference({
         unsubscribe: () => element.removeEventListener(type, listener),
       });
     },
   };
   ```

## Skills de agente
El repositorio tiene skills de agente en `skills/` (P152): `nephos-choose-component`,
`nephos-design-contract`, `nephos-screen-recipes`, `nephos-code-style` y, para cada framework,
`nephos-angular`, `nephos-react` y `nephos-vue`. Están en la raíz del
repositorio y **no** están en `@iatec/nephos`: el paquete no trae una carpeta
`skills/`, así que no la busque en `node_modules/@iatec/nephos`. Nada las instala
por usted y ningún script escribe fuera del repositorio.

Para usarlas, tome `skills/<name>/` de un clon del repositorio **en la tag de la
versión de `@iatec/nephos` que usa** (para `5.0.0-rc.4`, la tag
`v5.0.0-rc.4`), de modo que las skills describan los componentes que instaló.
Luego enlace o copie cada carpeta que quiera al directorio de skills de su
agente:

```bash
git clone --branch v5.0.0-rc.4 --depth 1 <repository-url> nephos
ln -s "$PWD/nephos/skills/nephos-choose-component" <skills-directory-of-your-agent>/
```

Un enlace sigue al clon cuando cambia a una tag más nueva; una copia no, así que
copie de nuevo después de actualizar el paquete. Quien cambia un componente, un
bloque o una ficha en el repositorio regenera las referencias de las skills
(`npm run generate:skills`) en el mismo pull request. Hoy, quien no puede clonar
el repositorio no tiene otra forma de obtener las skills.
`nephos-code-style` trae además la configuración de Oxfmt (formateador) y de Oxlint
(linter) para Angular, React y Vue, en `config/`. Úsela solo en un proyecto que no
tenga formateador ni linter propios; Oxc es una herramienta de la aplicación, y
este repositorio no la ejecuta sobre su propio código. La skill explica cómo instalarla.

## Verificar el paquete

Desde un clon del repositorio, `npm run build:lib` escribe
`packages/web-components/dist/`,
`npm run test:package` comprueba que cada línea de importación de arriba resuelve, y
`npm run pack:check` hace el lint del tarball empaquetado. Son la prueba de que las
rutas de importación de esta guía son reales.

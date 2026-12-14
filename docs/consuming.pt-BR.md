<!-- i18n: lang=pt-BR | source=docs/consuming.md | source-sha256=70927b194e5ac88321b9eb8673bf887ca390baa8560d701b2804e870364ce45b | status=rascunho -->

# Consumindo o Nephos

[English](consuming.md) · **Português (BR)** · [Español](consuming.es.md)

> **Rascunho.** Tradução escrita por IA e ainda sem revisão humana. Se divergir da
> fonte em inglês, [`consuming.md`](consuming.md), prevalece o inglês.

Como uma aplicação instala e usa o `@iatec/nephos`, o pacote dos Web Components do
Nephos, e o `@iatec/nephos-angular`, o seu pacote Angular. As decisões por trás deles
são a **P75** e a **P146**, em [`decisoes-tecnicas.md`](decisoes-tecnicas.md), que
existe apenas em inglês.

> **Release candidate.** O pacote é publicado como `5.0.0-rc.N` sob a tag npm `rc`,
> em um feed privado; a pipeline nunca o publica sob `latest`. Instale-o pela versão
> exata ou com `@rc`, nunca sem tag. Serve para produtos que vão experimentar o
> Nephos antes de uma versão estável; a API ainda pode mudar entre release candidates.

## O que o pacote é

Custom elements, escritos em Lit, com o prefixo `nph-`. O Blazor usa o elemento
diretamente. Angular, React e Vue têm pacotes próprios, `@iatec/nephos-angular`,
`@iatec/nephos-react` e `@iatec/nephos-vue`, que adaptam os elementos ao framework
(props, eventos, formulários, rotas, toasts e diálogos tipados) e não têm markup nem
CSS próprios; veja [Angular](#angular), [React](#react) e [Vue 3](#vue-3).
O pacote traz o JavaScript de cada componente, as declarações TypeScript, um Custom Elements Manifest
(`custom-elements.json`), a folha de estilo dos tokens e a da barra de rolagem nativa.

| Importação | O que entrega |
|---|---|
| `@iatec/nephos/nph-<name>` | O componente, registrado. Uma linha basta: o componente traz o próprio CSS e os componentes que ele renderiza. |
| `@iatec/nephos/tokens.css` | Os tokens de design, como propriedades personalizadas de CSS. |
| `@iatec/nephos/scrollbar.css` | A cor da barra de rolagem nativa. Carregue logo depois de `tokens.css`. |
| `@iatec/nephos/custom-elements.json` | O manifesto que editores e ferramentas de documentação leem. |

Disponíveis na `5.0.0-rc.4`: todos os pontos de entrada `nph-*` que o pacote
exporta. A lista de componentes, com suas propriedades, está em
`custom-elements.json`. As variantes e os estados de cada um estão no Storybook
(`npm run storybook`) e na sua ficha, `fichas/<name>.md`.

## Instalação

O pacote e seus peers vêm de dois registries, e cada um exige um token:

- `@iatec/nephos`, `@iatec/nephos-angular`, `@iatec/nephos-react` e
  `@iatec/nephos-vue` estão no feed `IATec.Community` do
  Azure DevOps Artifacts. Peça acesso ao feed ao time.
- `@fortawesome/pro-*` é o **Font Awesome Pro**. **Todo consumidor, e toda CI que
  instala o pacote, precisa de um token npm do Font Awesome Pro.** A licença fica com
  quem instala.

Coloque as linhas de registry no `.npmrc` do seu **usuário** (`~/.npmrc`) ou no cofre
de segredos da CI. Nunca versione um token, e nunca versione um `.npmrc` que tenha um.

```ini
@iatec:registry=https://sda-iatec.pkgs.visualstudio.com/_packaging/IATec.Community/npm/registry/
//sda-iatec.pkgs.visualstudio.com/_packaging/IATec.Community/npm/registry/:_authToken=<AZURE_ARTIFACTS_TOKEN>

@fortawesome:registry=https://npm.fontawesome.com/
//npm.fontawesome.com/:_authToken=<FONT_AWESOME_PRO_TOKEN>
```

Depois instale a release candidate, com os peers:

```bash
npm install @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons
```

`lit` e os dois pacotes do Font Awesome são **peer dependencies**: a sua aplicação é
dona das versões deles. Os intervalos são `lit ^3.3.3` e
`@fortawesome/pro-light-svg-icons` e `pro-solid-svg-icons` `^6.7.2`. Cada release
candidate tem a própria versão (`rc.1`, `rc.2`, ...): uma versão publicada nunca é
substituída, então fixe a que você testou.

## Tokens, marca e esquema de cor

Os componentes leem as propriedades `--nph-*` de fora do Shadow DOM, então os tokens
precisam ser carregados uma vez, para a página inteira:

```js
import '@iatec/nephos/tokens.css';
import '@iatec/nephos/scrollbar.css';
```

Marca e esquema de cor são dois atributos independentes no elemento raiz:

```html
<html data-nph-brand="educacao" data-nph-color-scheme="dark">
```

`data-nph-brand` aceita `sistemas`, `gerencial`, `educacao`, `comercial`,
`financeiro`, `igrejas` ou `rh` (padrão `sistemas`). `data-nph-color-scheme` aceita
`light` ou `dark` (padrão `light`). Omitir os dois dá Sistemas no modo claro. Os
tokens declaram apenas as famílias de fonte: carregue Noto Sans (400, 500, 600) e IBM
Plex Mono (400) na sua aplicação.

## Usando um componente

```ts
import '@iatec/nephos/nph-button';
```

```html
<nph-button severity="primary">Save</nph-button>
```

O texto de um botão é o conteúdo dele, `<nph-button>Save</nph-button>`; é o nome acessível. Nos demais, o texto visível é um atributo, como `text` no `nph-togglebutton` ou `heading` no `nph-dialog`.
`import '@iatec/nephos/nph-label'` também não pede uma segunda linha: a folha de
estilo dele, que não pode viver em um Shadow DOM (P62.1), é adotada no documento pelo
próprio módulo.

Para usar um componente como tipo:

```ts
import { NphButton } from '@iatec/nephos/nph-button';

const button: NphButton = document.createElement('nph-button');
button.text = 'Save';
```

Toda tag está declarada em `HTMLElementTagNameMap`, então `createElement` e
`querySelector` são tipados. Um componente com evento, como o `nph-togglebutton`
(`nph-change`, `detail: { pressed }`), declara-o em `HTMLElementEventMap`.

## Angular

Use o `@iatec/nephos-angular`, que exige Angular 22.3 ou superior. Ele adapta os custom elements do `@iatec/nephos` ao Angular e é publicado
no mesmo feed e sob a mesma tag `rc`, **em lockstep**: os dois pacotes têm a mesma versão, e o pacote Angular tem uma peer dependency exata
do `@iatec/nephos`. A referência completa é o README do pacote, [`packages/angular/README.md`](../packages/angular/README.md); esta
seção é a porta de entrada.

### Instalação

Configure os registries e os tokens como em [Instalação](#instalação), e então instale os dois pacotes na mesma release candidate, com as peers:

```bash
npm install @iatec/nephos-angular@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons @angular/cdk rxjs
```

`@angular/core`, `common`, `forms` e `router`, `@angular/cdk` e `rxjs` também são peer dependencies. Carregue os tokens no `angular.json`,
em `projects.<app>.architect.build.options`. O Font Awesome publica cada ícone como um arquivo CommonJS, e o build avisa de cada um deles
(P75, "Known limit"): liste os dois pacotes em `allowedCommonJsDependencies` para silenciar.

```json
"allowedCommonJsDependencies": ["@fortawesome/pro-light-svg-icons", "@fortawesome/pro-solid-svg-icons"],
"styles": [
  "node_modules/@iatec/nephos/dist/tokens.css",
  "node_modules/@iatec/nephos/dist/scrollbar.css",
  "src/styles.css"
]
```

### Configuração

O `provideNephos` recebe suas features como o `provideRouter` recebe as dele. Os componentes não escrevem palavra nenhuma, então a aplicação entrega os textos de que os serviços precisam.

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

Uma feature informada duas vezes lança erro, e um serviço chamado sem a sua feature falha em desenvolvimento com uma mensagem que diz o que falta.

### Elementos

Cada elemento tem o seu ponto de entrada, `@iatec/nephos-angular/<tag>`. Importe o componente dele no componente que usa o elemento: ela dá
inputs e outputs tipados e registra o elemento, e o componente não precisa de `CUSTOM_ELEMENTS_SCHEMA`. O ponto de entrada principal não registra elemento nenhum, e
não há barrel, então a aplicação carrega só o que importa.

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

Um input é uma propriedade do elemento, com o seu tipo, então o `strictTemplates` recusa um valor que o elemento não aceita. Um output é um evento `nph-` em
camelCase (`nph-change` é `(nphChange)`) com o `detail` tipado; um evento nativo como `click` continua sendo um evento nativo. Um input que não está ligado não escreve
nada, então o padrão do elemento permanece. Com `addEventListener` no elemento, só os eventos que o componente declara em
`HTMLElementEventMap` são tipados, então use o output.

### Formulários

Um elemento que participa de um formulário tem uma diretiva de controle, `Nph<Elemento>ControlDirective`, que responde a `[formField]` (Signal Forms), `formControl`,
`formControlName` e `ngModel`:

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

`<nph-input formControlName="email" />` e `<nph-input [(ngModel)]="email" name="email" />` usam a mesma diretiva de controle. O `nph-field` é dono de `required`, do rótulo e da
mensagem: o controle nunca escreve `invalid`, então entregue a mensagem ao `nph-field` a partir do estado do campo. `nph-switch`, `nph-toggle-group` e
`nph-togglebutton` não são controles de formulário: ligue-os à mão, ou use o `nph-checkbox` para uma escolha que vai junto com o envio. O README do pacote lista todos os controles, os
casos de intervalo e de grupo e o reset.

### Rotas

O `routerLink`, o `routerLinkActive` e o `isActive()` nativos são o caminho para usar rotas. `nph-card` e `nph-hover-card` aceitam um `routerLink`. `nph-sidebar`, `nph-breadcrumb`
e `nph-navigation-menu` desenham os links a partir de dados, então ative o `withRouterIntegration()` (acima): o clique passa então por `router.navigateByUrl`, com guards e resolvers, e a página
não recarrega. Adicione o atributo `nphRouterLinks` a uma tabela para as células de link. Importe o componente de um elemento antes de criar um `routerLink` nele, ou o link
não é desenhado como link; o README explica o porquê.

### Toasts e diálogos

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

O diálogo precisa de um rótulo de fechar (`withLabels({ closeLabel })`, `withDialogDefaults` ou as opções), e o toast também. `nph-dialog` e `nph-toast-region` são carregados quando o controller é usado.
As opções, o `canDismiss`, o rodapé e o resultado estão no README.

### Carregar sob demanda

Um componente em um bloco `@defer`, ou atrás de `loadComponent`, leva os seus elementos junto: importe o componente do elemento nesse componente, e o elemento é registrado quando o
bloco carrega, não com a primeira tela.

### Limites

Sem renderização no servidor nem hidratação. Sem controller de alerta: uma confirmação destrutiva espera o `nph-alert-dialog`. O controller de diálogo não mantém pilha, e o de toast não monta
fila. A API ainda pode mudar entre release candidates.

### Sem o pacote

Os custom elements funcionam no Angular sem o `@iatec/nephos-angular`. Angular 17 ou superior, com o application builder (esbuild). O Angular não conhece as tags `nph-*`,
então o componente que as usa opta por custom elements. Prefira o pacote: este caminho não tem tipos para inputs e outputs, nem integração com formulários ou rotas.

```ts
// src/main.ts: registre os componentes uma vez
import '@iatec/nephos/nph-button';
import '@iatec/nephos/nph-empty';
import '@iatec/nephos/nph-togglebutton';
```

```ts
// Um componente standalone. Antes do Angular 19, `standalone: true` não é o padrão:
// escreva-o. Em um NgModule, coloque `schemas: [CUSTOM_ELEMENTS_SCHEMA]` no
// decorator `@NgModule` do módulo que declara o componente.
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

Carregue os tokens no `angular.json` como acima. O `nph-empty` carrega as duas ilustrações dentro do próprio JavaScript, como data URIs. Não há nada para copiar: nem glob de assets no `angular.json`, nem caminho base para definir, e uma aplicação publicada num subdiretório, como `--base-href /my-app/`, também as mostra.
Defina uma propriedade no template com `[prop]`: `<nph-togglebutton [text]="label">`
define a propriedade, `text="..."` define o atributo. Os dois funcionam.

## Vue 3

**Wrappers tipados (`@iatec/nephos-vue`).** O repositório tem um pacote Vue, `packages/vue` (P151), para Vue 3.5 ou superior. Cada elemento tem o seu
entry point e o seu componente: as props são tipadas a partir do elemento, um evento `nph-` é um listener (`@nph-tab-change`), e todo controle de
formulário aceita `v-model` (`nph-input` e `nph-select` ligam `value`, `nph-checkbox` e `nph-switch` ligam `checked`, os radios de um mesmo `name`
compartilham um modelo). O plugin `createNephos` e os composables `useNphCompact()`, `useNphToast()` e `useNphDialog()` vêm do entry point principal, e o
`<NphOverlayHost />` renderiza o conteúdo dos diálogos. Os wrappers renderizam o elemento por você, então não configure `isCustomElement`: uma tag que o
compilador deixa passar não ganha tipos nem `v-model`. O pacote é publicado no mesmo feed, sob a mesma tag `rc` e em lockstep com `@iatec/nephos` (a mesma versão e uma
dependência peer exata). Configure os registros como em [Instalação](#instalação) e execute `npm install @iatec/nephos-vue@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons vue`.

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
  <NphInput v-model="name" label="Nome" />
  <NphTabs @nph-tab-change="console.log($event.detail)" />
  <small v-if="compact">compacto</small>
</template>
```

O restante desta seção é o caminho sem o pacote.

Avise o compilador de template que `nph-*` são custom elements, no `vite.config.ts`:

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

**Wrappers tipados (`@iatec/nephos-react`).** O repositório tem um pacote React, `packages/react` (P147), que envolve cada elemento com
`@lit/react`: as props são tipadas a partir do componente, e um evento `nph-` é uma prop (`nph-tab-change` é `onNphTabChange`). Cada elemento
tem o seu entry point, um evento nativo como `input` ou `change` também é uma prop (`onInput`, `onChange`), e os hooks `useNphCompact()` e `useNphAtLeast('md')` leem a viewport.
O pacote é publicado no mesmo feed, sob a mesma tag `rc` e em lockstep com `@iatec/nephos` (a mesma versão e uma dependência peer exata).
Configure os registros como em [Instalação](#instalação) e execute `npm install @iatec/nephos-react@rc @iatec/nephos@rc lit @fortawesome/pro-light-svg-icons @fortawesome/pro-solid-svg-icons react react-dom`.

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

O resto desta seção é o caminho sem o pacote.


O React 19 suporta custom elements: use a tag diretamente, e uma propriedade que seja
string, número ou booleano é passada ao elemento. Importar o componente uma vez, por
exemplo em `src/main.tsx`, registra-o.

```tsx
import '@iatec/nephos/tokens.css';
import '@iatec/nephos/nph-button';
import '@iatec/nephos/nph-togglebutton';

export function Example() {
  return <nph-button severity="primary">Save</nph-button>;
}
```

O TypeScript não conhece a tag. Declare-a uma vez, com a classe do componente como
tipo das props:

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

Para um evento, adicione um listener a partir de um `ref`, o que funciona em toda
versão do React:

```tsx
const ref = useRef<HTMLElement>(null);
useEffect(() => {
  const element = ref.current;
  const onChange = (event: Event) => console.log((event as CustomEvent<{ pressed: boolean }>).detail.pressed);
  element?.addEventListener('nph-change', onChange);
  return () => element?.removeEventListener('nph-change', onChange);
}, []);
```

**React 18 e anteriores** passam toda propriedade a um custom element como string de
atributo e nunca como propriedade, e não escutam eventos personalizados pelo JSX. Um
booleano como `disabled` ou `pressed` precisa de um `ref` e de uma atribuição
(`element.pressed = true`), e um evento precisa do listener acima. Prefira o React 19.

## Blazor

O Blazor serve arquivos estáticos e não tem resolvedor de módulos, então os componentes
são empacotados em um único arquivo antes. Um navegador não consegue carregar o
`@iatec/nephos` direto de `node_modules` por um import map: o `nph-icon` importa os
ícones do Font Awesome um a um, e o Font Awesome publica cada um deles como arquivo
CommonJS. Uma etapa de bundler os transforma em um único módulo ES, uma vez, na
compilação.

1. Em uma pasta ao lado do projeto (por exemplo `Frontend/`), instale o pacote e os
   peers como acima, mais o `esbuild`, e escreva a entrada com os componentes que a
   aplicação usa:

   ```js
   // Frontend/nephos-entry.js
   import '@iatec/nephos/nph-button';
   import '@iatec/nephos/nph-empty';
   import '@iatec/nephos/nph-label';
   import '@iatec/nephos/nph-togglebutton';
   ```

2. Empacote os componentes em `wwwroot` e copie os tokens ao lado:
   ```bash
   set -e
   npx esbuild Frontend/nephos-entry.js --bundle --format=esm --minify --outfile=wwwroot/js/nephos.js
   cp Frontend/node_modules/@iatec/nephos/dist/tokens.css wwwroot/css/nephos-tokens.css
   cp Frontend/node_modules/@iatec/nephos/dist/scrollbar.css wwwroot/css/nephos-scrollbar.css
   ```
   Rode esses comandos a partir de um target do MSBuild, ou da sua CI, antes de
   publicar com `dotnet publish`. O `nph-empty` carrega as duas ilustrações dentro do
   próprio JavaScript, então o esbuild as empacota junto e não há arquivo de imagem
   para copiar. O bundle carrega o `lit` e os ícones: não precisa de import map.
3. Carregue-os uma vez, em `App.razor` (ou `wwwroot/index.html` no WebAssembly):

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

4. Use as tags em um arquivo `.razor`. Um atributo de texto funciona como está:

   ```razor
   <nph-button severity="primary">Save</nph-button>
   ```

   O Blazor não faz binding de propriedade ou evento de um custom element sozinho.
   Para uma propriedade, ou para um evento como o `nph-change`, use JavaScript interop
   com um `ElementReference`:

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
                   // O circuito acabou: não há listener para remover.
               }
           }
           self?.Dispose();
       }
   }
   ```

   `Example` é o nome do componente (`Example.razor`). A referência fica em um campo e é
   descartada junto com o componente, e o listener é removido, então um componente que
   sai da página não deixa nada para trás.

   ```js
   // wwwroot/js/nephos-interop.js (um script clássico, carregado antes do script do Blazor)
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
O repositório tem skills de agente em `skills/` (P152): `nephos-choose-component`,
`nephos-design-contract`, `nephos-screen-recipes`, `nephos-code-style` e, para cada framework,
`nephos-angular`, `nephos-react` e `nephos-vue`. Elas ficam na raiz do
repositório e **não** estão no `@iatec/nephos`: o pacote não traz pasta
`skills/`, então não a procure em `node_modules/@iatec/nephos`. Nada as instala
por você e nenhum script escreve fora do repositório.

Para usá-las, pegue `skills/<name>/` de um clone do repositório **na tag da
versão do `@iatec/nephos` que você usa** (para `5.0.0-rc.4`, a tag
`v5.0.0-rc.4`), para que as skills descrevam os componentes que você instalou.
Depois faça link ou copie cada pasta que quiser para o diretório de skills do
seu agente:

```bash
git clone --branch v5.0.0-rc.4 --depth 1 <repository-url> nephos
ln -s "$PWD/nephos/skills/nephos-choose-component" <skills-directory-of-your-agent>/
```

Um link acompanha o clone quando você muda para uma tag mais nova; uma cópia não,
então copie de novo depois de atualizar o pacote. Quem altera um componente, um
bloco ou uma ficha no repositório regenera as referências das skills
(`npm run generate:skills`) no mesmo pull request. Hoje, quem não pode clonar o
repositório não tem outro jeito de obter as skills.
A `nephos-code-style` traz também a configuração do Oxfmt (formatador) e do Oxlint
(linter) para Angular, React e Vue, em `config/`. Use-a só em um projeto que não
tenha formatador nem linter próprios; o Oxc é uma ferramenta da aplicação, e este
repositório não o executa no próprio código. A skill explica como instalá-lo.

## Verificando o pacote

A partir de um clone do repositório, `npm run build:lib` escreve o
`packages/web-components/dist/`,
`npm run test:package` confere que cada linha de importação acima resolve, e
`npm run pack:check` faz o lint do tarball empacotado. Eles são a prova de que os
caminhos de importação deste guia são reais.

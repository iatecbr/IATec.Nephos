<!-- i18n: lang=pt-BR | source=docs/tokens.md | source-sha256=12ccec47b10a4a323891d8c3e51ee870e18ab7eee2aacf548a03cc44c249bafe | status=revisado -->

# Tokens — fonte, geração e consumo

[English](tokens.md) · **Português (BR)** · [Español](tokens.es.md)

> Traduzido da fonte em inglês, [`tokens.md`](tokens.md).
> Se os dois divergirem, vale o arquivo em inglês.

> **A fonte técnica é `packages/web-components/src/tokens/source/*.tokens.json`.** Cada camada declara a
> própria contagem em `expectedCount`, e `npm run build:tokens` mostra os
> totais e reprova quando a camada diverge do que declarou. Esta nota não repete
> os totais. A migração-base foi concluída em 24/08/2026; os três tokens
> aprovados no Figma para `nph-button` entraram em 25/08/2026, no commit
> `505e36d`.
>
> Em 27/08/2026 entrou a **camada de tipografia**: as duas famílias de fonte em
> `core` e os **14 papéis de texto** em `semantic`, cada um com cinco
> propriedades. O motivo foi concreto: o
> `nph-label` é o primeiro componente feito de texto puro, e sem `text/label-md`
> em código ele não podia existir sem valor literal.
>
> Em 03/09/2026 entraram a **sombra** e o que faltava de **movimento**: 24
> primitivos e os 8 estilos de elevação (PF-15), `core/duration/400` e
> `core/easing/linear` (PF-16) e o par do laço do girador (PF-05). Os 3 anéis de foco entraram na mesma data, depois
> de um ajuste de nome que a seção de 03-09-2026 explica.
>
> Em 30/09/2026 entraram a **espessura de borda** e os **raios do anel de foco**:
> `core/border-width/default`, `core/radius/off-scale/7`, `/11` e `/18` e seis
> semânticos — `border/width`, `focus/radius-inner`, `focus/radius-control`,
> `focus/radius-surface`, `focus/border-radius-control` e
> `focus/radius-control-with-border`. `core/focus-width/default` passou de 3 para
> 4 px, como no Figma desde 09/09/2026.

Esta nota explica **como os tokens vivem no repositório**. O que cada token
significa, quando usar e quando não usar está no [`design.md`](../design.md), que
não duplica valores. Os valores nascem no Figma `DS-IA-NEPHOS 5.0`.

## Fonte de verdade por responsabilidade (P17)

| Camada | Papel |
|---|---|
| **Figma `DS-IA-NEPHOS 5.0`** | Fonte visual. Define e valida valores, modos, aliases e intenção. |
| **`design.md`** | Contrato humano e agêntico: uso, acessibilidade, nomenclatura, anti-padrões. **Não é o arquivo de geração.** |
| **`packages/web-components/src/tokens/source/*.tokens.json`** | Fonte técnica versionada dos valores auditados. **É o que se edita.** |
| **`packages/web-components/src/tokens/generated/tokens.css`** | Artefato gerado. **NUNCA edite à mão.** |

## Arquivos

```text
packages/web-components/src/tokens/
  source/
    core.tokens.json       primitivos
    theme.tokens.json      variáveis de marca, sete modos
    semantic.tokens.json   tokens semânticos, dois esquemas de cor
  generated/
    tokens.css             declarações — GERADO
scripts/
  tokens-lib.mjs           funções puras: forma canônica, classificação, índice
  build-tokens.mjs         gerador
  test-invariance.mjs      prova do classificador
```

## Como gerar

```bash
npm run build:tokens
```

```bash
npm run test:tokens
```

O build é determinístico: duas execuções sobre a mesma fonte produzem arquivo
idêntico. Isso permite, no CI futuro, reexecutar a geração e falhar se o `git
diff` não for vazio — a garantia de que ninguém editou o CSS à mão.

## Formato

DTCG — `$type`, `$value`, `$description`. Os sete tipos tratados são
**`color`**, **`dimension`**, **`duration`**, **`cubicBezier`**, **`number`**,
**`fontFamily`** e **`shadow`**.

O DTCG ainda **não tem modos nativos**. Os modos vivem em
`$extensions["com.iatec.nephos"].modes`, e o gerador os aplica antes de entregar
a árvore ao Style Dictionary. `$value` guarda sempre o valor do modo padrão, para
que qualquer ferramenta genérica resolva algo correto.

```json
"brand-600": {
  "$type": "color",
  "$value": "{core.sistemas.600}",
  "$extensions": { "com.iatec.nephos": { "modes": {
    "sistemas": "{core.sistemas.600}",
    "educacao": "{core.educacao.700}"
  } } }
}
```

**Um token sem bloco `modes` é invariante entre os modos da sua camada.**

## Invariante × variante

A classificação compara **alias e valor final** entre os modos, numa
representação **canônica** — nunca por identidade de objeto, nunca por ordem de
chave, nunca pelo `$type`. Está provada em `scripts/test-invariance.mjs`.

Os semânticos variantes são todos `color`, mas há tokens `color` entre os
invariantes — a invariância não é uma propriedade do tipo. `npm run build:tokens`
mostra quantos há de cada.

## Atualização de 25-08-2026 — tokens de Button

Os três tokens abaixo foram aprovados no Figma e sincronizados na fonte técnica:

| Token | Tipo DTCG | Claro | Escuro |
|---|---|---|---|
| `color/destructive-foreground` | `color` | `{core.base.white}` | `{core.slate.950}` |
| `color/secondary-hover` | `color` | `{core.surface.200}` | `{core.slate.700}` |
| `state/hover-opacity` | `number` | `0.95` | `0.95` |

`state/disabled-opacity` permanece `number = 0.5`.

No Figma, opacidade é informada como percentual: 95 e 50. No JSON e no CSS,
ela é uma fração: `0.95` e `0.5`. O gerador já emite tokens do tipo `number`
corretamente; não existe transformação adicional de opacidade.

**Invariante não quer dizer fixo.** `sidebar/primary` tem o mesmo alias em claro
e escuro, então sai uma vez — mas o que sai é `var(--nph-theme-brand-600)`, que
continua trocando com `data-nph-brand`. Esse invariante é **dependente**: o alias
aponta para `theme/*` ou para um variante. Por isso ele sai em `:root` e também
em cada raiz de esquema, `[data-nph-color-scheme]`, onde a `var()` resolve a
marca e o esquema locais (P67). Os demais invariantes ficam só em `:root`.

## Atualização de 27-08-2026 — camada de tipografia

Os 14 papéis de texto saíram da lista de adiados. Cada papel emite **cinco**
custom properties, não uma:

```css
--nph-text-label-md-font-family
--nph-text-label-md-font-size
--nph-text-label-md-line-height
--nph-text-label-md-font-weight
--nph-text-label-md-letter-spacing
```

São cinco porque `letter-spacing` não cabe no atalho `font` do CSS e porque um
componente muitas vezes precisa de uma propriedade isolada. O campo `css` de
cada papel no `design.md` passa a ser lido como **prefixo**, não como nome
final.

A família é a única parte que vira alias: `--nph-text-label-md-font-family`
aponta para `--nph-core-font-sans`. Tamanho, altura de linha, peso e
espaçamento são literais no papel, exatamente como o `design.md` já os escrevia
no bloco `valores`.

O formato de cinco propriedades foi aprovado na revisão técnica (P62.2).

A ressalva de unidade **deixou de existir**: as dimensões saíam em `px`, e a
partir de 28/08/2026 saem em `rem` — ver a seção abaixo.

## Atualização de 28-08-2026 — dimensões em `rem`

O gerador emitia `px` para todo `dimension`, enquanto o `design.md` já prometia
`unidade_css: rem, root 16px`. **Decisão P62.4:** o
contrato não muda; o código passa a cumpri-lo.

O transform `nephos/dimension/rem` divide o valor por **16** e emite `rem`.
Valor zero sai como `0`, sem unidade.

```css
--nph-core-space-400: 1rem;        /* era 16px */
--nph-core-control-height-default: 2.25rem;  /* era 36px */
--nph-text-body-md-font-size: 0.875rem;      /* era 14px */
--nph-text-heading-xl-letter-spacing: -0.0125rem;  /* era -0.2px */
```

**Raio e sombra continuam em `px`.** O raio pela decisão P62.5; a geometria de sombra desde 03/09/2026, por
`elevacao_regras.unidade_css: px`. O `raio_regras` do `design.md` declara `unidade_css: px` e explica o
motivo: raio em `rem` cresceria com a fonte do usuário, e a peça mudaria de
**forma**, não de tamanho — um botão de 6px viraria cápsula. `px` e `rem` se
comportam igual no zoom do navegador; a diferença aparece só na preferência de
fonte do usuário. São as **duas** fundações que o contrato declara
em `px`, e pelo mesmo motivo: a fundação de sombra diz, com todas as letras,
"deslocamento, desfoque e spread em px, como o raio; sombra não deve crescer com
a fonte do usuário". A P62.5 confirma a regra do raio em vez de alterá-la. O
texto que chamava o raio de *única* fundação em `px` estava errado desde que
`elevacao_regras` existe, e foi corrigido em 03/09/2026.

O valor computado não muda com a raiz padrão de 16px: `1rem` continua
resolvendo para `16px`. O que muda é que agora a interface acompanha a
preferência de tamanho de fonte do usuário.

## Atualização de 03-09-2026 — sombra, elevação e o laço do girador

Três pendências de fundação entraram no mesmo PR: **PF-15** (sombra), **PF-16**
(as duas peças de movimento que faltavam) e **PF-05** (a duração do laço).

### O que faltava, e não era o que parecia

O diagnóstico anterior dizia que os estilos de efeito "não são variáveis e
exigem outro caminho de extração". Não era isso. O Style Dictionary v5, já
fixado pela P20, trata sombra como **tipo nativo**, e `shadow/css/shorthand` já
vinha no grupo `css` que o gerador usa. Faltava uma linha: `shadow` não estava em
`TIPOS_TRATADOS`. Nenhuma dependência nova entrou.

### Os 24 primitivos, e por que entram junto

No Figma, cada camada dos estilos `elevation/*` **liga a geometria a variável** —
`core/shadow-y`, `core/shadow-blur` e `core/shadow-spread` —, e só a cor vem de
um semântico. Portar o estilo com os números escritos à mão seria uma tradução
mais pobre do que o arquivo tem. Os 24 primitivos saem do adiamento porque o
consumidor que a tabela de escopo já nomeava passou a existir.

**A geometria sai em `px`,** por `elevacao_regras.unidade_css: px`. É a segunda
família fora da conversão para `rem`, ao lado de `core/radius`.

### Por que o gerador monta a sombra sozinho

O `shadow/css/shorthand` monta a shorthand certa, mas quem escreve as
referências é o `outputReferences`, que trabalha **por valor**: ele procura o
valor resolvido dentro da string pronta e troca pela `var()`. Numa sombra isso
erra de posição sempre que duas partes têm o mesmo valor — e elas têm. Em
`elevation/hairline` (0 · 1 · 0 · 0) o deslocamento X, o desfoque e o spread são
todos zero, e a saída vinha com `var(--nph-core-shadow-blur-0)` **na posição do
X**. O CSS computado ficava certo por coincidência, e a ligação, errada: mexer no
desfoque mexeria no deslocamento.

Por isso existe `nephos/shadow/css`, que monta a shorthand a partir de
`original.$value` — onde as referências ainda estão — e põe cada parte na **sua**
posição. O `outputReferences` é desligado para `shadow`, senão substituiria de
novo. A validação 7 foi estendida para provar isso: em valor composto, ela conta
quantas `var()` a saída traz contra quantas referências a fonte declara.

### Movimento: o sexto papel

`core/duration/400` e `core/easing/linear` já estavam no `design.md` e nos
anti-padrões A61 e A66, e nunca tinham entrado no JSON — era execução esquecida,
não decisão. `linear` entra como `cubicBezier [0, 0, 1, 1]`, o equivalente
exato, porque `cubicBezier` é o tipo que o sistema usa para curva; o CSS sai
`cubic-bezier(0, 0, 1, 1)`.

O laço do girador — **800 ms, curva `linear`, repetição infinita**, escolhido num
estudo com 600, 800 e 1000 lado a lado — entra como
`core/duration/loop` **e como um sexto papel**: `motion/loop-duration` e
`motion/loop-easing`.

São seis papéis, e não cinco, por uma razão de contrato: componente consome
**somente** a camada semântica. Parar em `core/duration/loop` fecharia a PF-05 e
deixaria o `nph-spinner` travado, porque implementá-lo exigiria consumir
`core/*`. O papel também resolve uma contradição anterior: o "teste do agente"
das notas de movimento respondia `core/easing/linear` para o girador — um token
`core` — e agora responde um papel.

**A barra indeterminada já tem o seu valor.** O `nph-progress` o tirou da
documentação aceita: uma passada em **1400 ms**, curva `linear`, repetição
infinita. Entra como `core/duration/loop-long` e os papéis
`motion/loop-long-duration` e `motion/loop-long-easing`, que `progress/loop-duration`
e `progress/loop-easing` apelidam. `motion/loop-duration` fica em 800 ms, para o
girador.

### A colisão de nome, e como ela foi resolvida

Os 11 estilos entraram — mas os três anéis de foco só depois de um ajuste de
nome. O `design.md` dava o **mesmo nome CSS** a duas coisas diferentes:

| Token | Nome CSS | O que é |
|---|---|---|
| `focus/ring-error` | `--nph-focus-ring-error` | a **cor** do anel, publicada desde a migração-base |
| `focus-ring/error` | `--nph-focus-ring-error` | a **sombra** do anel |

A colisão nasce da convenção de nomes: `/` vira `-`, e `focus-ring/error` e
`focus/ring-error` achatam no mesmo identificador. No Figma ela não aparece,
porque lá estilo e variável são espaços de nome separados. Quem a encontrou foi
a validação nova — o build reprovou, com o nome e a contagem.

**Decisão: renomear o estilo, não a cor.** O estilo
`focus-ring/error` passou a se chamar **`focus-ring/invalid`**, no Figma e no
código ao mesmo tempo. A cor publicada não mudou.

Três razões. Não se quebra uma custom property já publicada — que a P02 define
como API pública — para acomodar uma que ainda não existia. Renomear nos dois
lugares juntos mantém o nome do estilo no Figma igual ao nome do token, sem a
deriva silenciosa que apareceria se só o código mudasse. E `invalid` é o termo
do HTML e da ARIA para esse estado, coerente com o `design.md`, que descreve o
caso como "campo que falhou a validacao".

O resultado se lê sozinho: a sombra é `invalid`, e a cor que ela usa continua
sendo `error`.

```css
--nph-focus-ring-invalid: 0px 0px 0px var(--nph-focus-ring-width) var(--nph-focus-ring-error);
```

## Consumo — dois atributos independentes

Marca e esquema de cor são **dimensões independentes**: um produto pode estar em
Educação + escuro sem nada ser reautorado.

```html
<html data-nph-brand="educacao" data-nph-color-scheme="dark">
```

| Atributo | Valores | Padrão |
|---|---|---|
| `data-nph-brand` | `sistemas`, `gerencial`, `educacao`, `comercial`, `financeiro`, `igrejas`, `rh` | `sistemas` |
| `data-nph-color-scheme` | `light`, `dark` | `light` |

Os valores de `data-nph-brand` são os nomes das verticais da IATec. As chaves
internas do JSON usam `light` e `dark` (no Figma os modos se chamam claro e
escuro); o mapeamento para o valor público está declarado em `modeSet.publicValue`.

Omitir os dois atributos entrega Sistemas no claro, porque cada bloco padrão é
emitido também em `:root`.

**Uma parte da tela com outra marca leva os dois atributos no mesmo
elemento** (P67):

```html
<section data-nph-brand="educacao" data-nph-color-scheme="light">
```

Só o esquema também vale numa parte da tela: `data-nph-color-scheme="dark"`
sozinho resolve tudo no escuro. Só a marca, sem o esquema no mesmo elemento,
não é suportado: os tokens que dependem de marca continuariam com a marca da
raiz.

### Cor da barra de rolagem nativa

Carregue `packages/web-components/src/styles/scrollbar.css` logo depois de
`packages/web-components/src/tokens/generated/tokens.css`. Onde o navegador suporta `scrollbar-color`,
o arquivo colore a barra de rolagem nativa com `scrollbar/thumb` e `scrollbar/track`,
na raiz e em cada raiz `[data-nph-color-scheme]`. A rolagem continua nativa: sem
JavaScript, sem barra personalizada. No hover, o navegador pode aplicar o próprio
tom; `scrollbar/thumb-hover` não é aplicado.

## Estrutura do CSS gerado

```css
:root { --nph-core-sistemas-600: #2f68c5; }                       /* camada 1 */
:root, [data-nph-brand="sistemas"] { --nph-theme-brand-600: var(--nph-core-sistemas-600); }
[data-nph-brand="educacao"]        { --nph-theme-brand-600: var(--nph-core-educacao-700); }
:root { --nph-radius-control: var(--nph-core-radius-300); }       /* invariantes */
:root, [data-nph-color-scheme] { --nph-sidebar-primary: var(--nph-theme-brand-600); } /* dependentes */
:root, [data-nph-color-scheme="light"] { --nph-color-primary: var(--nph-theme-brand-600); }
[data-nph-color-scheme="dark"]         { --nph-color-primary: var(--nph-theme-brand-400); }
```

Aliases viram `var()`, nunca literais. Só a camada `core` carrega valor literal.

## Validações do gerador

O build **falha** — com código 1 e mensagem específica — quando:

**Na fonte**

1. aparece um `$type` fora dos sete tratados;
2. um token declara `modes` e falta valor para algum modo da camada;
3. uma referência `{...}` aponta para token que não existe em nenhuma fonte;
4. a contagem de tokens de uma camada não bate com `expectedCount`.

**Na saída**

5. sobra referência `{...}` não resolvida;
6. algum valor sai como `[object Object]`;
7. um token que é referência na fonte sai achatado em literal — em valor
   escalar, exigindo que a saída comece com `var(`; em valor composto, contando
   quantas `var()` a saída traz contra quantas referências a fonte declara;
8. um invariante é emitido mais de uma vez, ou um variante não é emitido uma vez
   por modo;
9. um invariante dependente fica fora do bloco `:root, [data-nph-color-scheme]`,
   ou um independente entra nele.

**Na fonte, acrescentado em 16/11/2026 (DSA-85)**

10. uma `dimension` traz unidade diferente de `px` ou `%`, ou um valor que não é
    número finito. Uma dimensão em `px` sai em `rem` (menos as famílias que ficam em
    `px`, acima); uma dimensão em `%` sai como está, como `16%`, porque a porcentagem
    não tem equivalente em `rem`. A prova de `npm run test:tokens` monta uma cópia das
    fontes com uma porcentagem e lê o CSS.

## O que está fora desta rodada

| Item | Situação |
|---|---|
| 20 primitivos da **P46** | **Excluídos por decisão registrada** — `core/radius` 700–1000, `core/space` 1200–1500 e os 12 fora de escala. Enquanto estiverem nessa lista, não entram no JSON. |
| Demais primitivos `core` | **Adiados.** Não são alcançáveis a partir da camada `semantic`, o que **não** significa que não tenham consumidor. Seguem adiados sem juízo sobre consumidor. |
| 24 primitivos `core/sombra` | **Migrados em 03/09/2026.** O consumidor que a linha acima já nomeava — os estilos `elevation/*` — passou a existir. |
| 11 estilos de efeito | **Migrados em 03/09/2026.** Deixaram de ser adiados: viraram tokens `shadow` — 8 de elevação e 3 anéis de foco. |
| 14 estilos de texto | **Migrados em 27/08/2026.** Deixaram de ser adiados. Não são variáveis do Figma: os valores foram lidos dos estilos de texto e conferidos contra `tokens_typography` do `design.md`, item a item, sem divergência. Cada papel virou cinco tokens em `semantic.text`, e as duas famílias entraram em `core.font`. |

## Limitação conhecida da ferramenta

O Style Dictionary 5.5.2 serializa `duration` na forma estruturada do DTCG
(`{ value, unit }`) como `[object Object]`. A fonte **permanece estruturada**,
como manda o DTCG; a conversão para `250ms` acontece só na saída, pelo
transformador `nephos/duration/css` registrado em `scripts/build-tokens.mjs`. A
validação 6 existe para que essa classe de falha nunca passe silenciosa.

## Como alterar um valor

1. Altere no **Figma** — ele é a fonte visual.
2. Atualize `packages/web-components/src/tokens/source/*.tokens.json`.
3. Rode `npm run build:tokens` e confira que passou.
4. Registre evidência, data e responsável, conforme o `GOVERNANCA.md`.

Nunca edite `packages/web-components/src/tokens/generated/`. Nunca escreva valor literal no CSS de um
componente: componentes consomem **apenas tokens semânticos**.

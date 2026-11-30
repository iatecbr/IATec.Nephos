<!-- i18n: lang=es | source=docs/tokens.md | source-sha256=12ccec47b10a4a323891d8c3e51ee870e18ab7eee2aacf548a03cc44c249bafe | status=revisado -->

# Tokens — fuente, generación y consumo

[English](tokens.md) · [Português (BR)](tokens.pt-BR.md) · **Español**

> Traducido de la fuente en inglés, [`tokens.md`](tokens.md).
> Si ambos difieren, prevalece el archivo en inglés.

> **La fuente técnica es `packages/web-components/src/tokens/source/*.tokens.json`.** Cada capa declara
> su propio conteo en `expectedCount`, y `npm run build:tokens` muestra los
> totales y falla cuando una capa difiere de lo que declaró. Esta nota no repite
> los totales. La migración base se concluyó el 24/08/2026; los tres tokens
> aprobados en Figma para `nph-button` entraron el 25/08/2026, en el commit
> `505e36d`.
>
> El 27/08/2026 entró la **capa de tipografía**: las dos familias tipográficas en
> `core` y los **14 papeles de texto** en `semantic`, cada uno con cinco
> propiedades. El motivo fue concreto:
> `nph-label` es el primer componente hecho de texto puro, y sin `text/label-md`
> en código no podía existir sin un valor literal.
>
> El 03/09/2026 entraron la **sombra** y lo que faltaba de **movimiento**: 24
> primitivos y los 8 estilos de elevación (PF-15), `core/duration/400` y
> `core/easing/linear` (PF-16) y el par del lazo del spinner (PF-05). Los 3 anillos de foco entraron en la misma
> fecha, tras un ajuste de nombre que la sección del 03-09-2026 explica.
>
> El 30/09/2026 entraron el **grosor de borde** y los **radios del anillo de
> foco**: `core/border-width/default`, `core/radius/off-scale/7`, `/11` y `/18` y
> seis semánticos — `border/width`, `focus/radius-inner`, `focus/radius-control`,
> `focus/radius-surface`, `focus/border-radius-control` y
> `focus/radius-control-with-border`. `core/focus-width/default` pasó de 3 a 4 px,
> como en Figma desde el 09/09/2026.

Esta nota explica **cómo viven los tokens en el repositorio**. Qué significa cada
token, cuándo usarlo y cuándo no, está en [`design.md`](../design.md), que no
duplica valores. Los valores nacen en Figma `DS-IA-NEPHOS 5.0`.

## Fuente de verdad por responsabilidad (P17)

| Capa | Papel |
|---|---|
| **Figma `DS-IA-NEPHOS 5.0`** | Fuente visual. Define y valida valores, modos, alias e intención. |
| **`design.md`** | Contrato humano y para agentes: uso, accesibilidad, nomenclatura, antipatrones. **No es el archivo de generación.** |
| **`packages/web-components/src/tokens/source/*.tokens.json`** | Fuente técnica versionada de los valores auditados. **Es lo que se edita.** |
| **`packages/web-components/src/tokens/generated/tokens.css`** | Artefacto generado. **NUNCA lo edite a mano.** |

## Archivos

```text
packages/web-components/src/tokens/
  source/
    core.tokens.json       primitivos
    theme.tokens.json      variables de marca, siete modos
    semantic.tokens.json   tokens semánticos, dos esquemas de color
  generated/
    tokens.css             declaraciones — GENERADO
scripts/
  tokens-lib.mjs           funciones puras: forma canónica, clasificación, índice
  build-tokens.mjs         generador
  test-invariance.mjs      prueba del clasificador
```

## Cómo generar

```bash
npm run build:tokens
```

```bash
npm run test:tokens
```

El build es determinista: dos ejecuciones sobre la misma fuente producen un
archivo idéntico. Eso permite que un CI futuro reejecute la generación y falle si
el `git diff` no queda vacío — la garantía de que nadie editó el CSS a mano.

## Formato

DTCG — `$type`, `$value`, `$description`. Los siete tipos tratados son
**`color`**, **`dimension`**, **`duration`**, **`cubicBezier`**, **`number`**,
**`fontFamily`** y **`shadow`**.

DTCG todavía **no tiene modos nativos**. Los modos viven en
`$extensions["com.iatec.nephos"].modes`, y el generador los aplica antes de
entregar el árbol a Style Dictionary. `$value` guarda siempre el valor del modo
por defecto, para que cualquier herramienta genérica resuelva algo correcto.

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

**Un token sin bloque `modes` es invariante entre los modos de su capa.**

## Invariante × variante

La clasificación compara **alias y valor final** entre los modos, en una
representación **canónica** — nunca por identidad de objeto, nunca por orden de
clave, nunca por el `$type`. Está probada en `scripts/test-invariance.mjs`.

Los semánticos variantes son todos `color`, pero hay tokens `color` entre los
invariantes — la invariancia no es una propiedad del tipo. `npm run build:tokens`
muestra cuántos hay de cada uno.

## Actualización del 25-08-2026 — tokens de Button

Los tres tokens siguientes fueron aprobados en Figma y sincronizados en la fuente
técnica:

| Token | Tipo DTCG | Claro | Oscuro |
|---|---|---|---|
| `color/destructive-foreground` | `color` | `{core.base.white}` | `{core.slate.950}` |
| `color/secondary-hover` | `color` | `{core.surface.200}` | `{core.slate.700}` |
| `state/hover-opacity` | `number` | `0.95` | `0.95` |

`state/disabled-opacity` permanece en `number = 0.5`.

En Figma la opacidad se informa como porcentaje: 95 y 50. En el JSON y en el CSS
es una fracción: `0.95` y `0.5`. El generador ya emite tokens de tipo `number`
correctamente; no existe transformación adicional de opacidad.

**Invariante no quiere decir fijo.** `sidebar/primary` tiene el mismo alias en
claro y oscuro, así que sale una vez — pero lo que sale es
`var(--nph-theme-brand-600)`, que sigue cambiando con `data-nph-brand`. Ese
invariante es **dependiente**: el alias apunta a `theme/*` o a un variante. Por
eso sale en `:root` y también en cada raíz de esquema, `[data-nph-color-scheme]`,
donde la `var()` resuelve la marca y el esquema locales (P67). Los demás
invariantes quedan solo en `:root`.

## Actualización del 27-08-2026 — capa de tipografía

Los 14 papeles de texto salieron de la lista de aplazados. Cada papel emite
**cinco** custom properties, no una:

```css
--nph-text-label-md-font-family
--nph-text-label-md-font-size
--nph-text-label-md-line-height
--nph-text-label-md-font-weight
--nph-text-label-md-letter-spacing
```

Son cinco porque `letter-spacing` no cabe en el atajo `font` de CSS y porque un
componente muchas veces necesita una propiedad aislada. El campo `css` de cada
papel en `design.md` pasa a leerse como **prefijo**, no como nombre final.

La familia es la única parte que se convierte en alias:
`--nph-text-label-md-font-family` apunta a `--nph-core-font-sans`. Tamaño, altura
de línea, peso y espaciado son literales en el papel, exactamente como
`design.md` ya los escribía en el bloque `valores`.

El formato de cinco propiedades fue aprobado en la revisión técnica (P62.2).

La salvedad de unidad **ya no existe**: las dimensiones salían en `px` y, desde
el 28/08/2026, salen en `rem` — ver la sección de abajo.

## Actualización del 28-08-2026 — dimensiones en `rem`

El generador emitía `px` para todo `dimension`, mientras `design.md` ya prometía
`unidade_css: rem, root 16px`. **Decisión P62.4:**
el contrato no cambia; el código pasa a cumplirlo.

El transform `nephos/dimension/rem` divide el valor por **16** y emite `rem`. El
valor cero sale como `0`, sin unidad.

```css
--nph-core-space-400: 1rem;        /* era 16px */
--nph-core-control-height-default: 2.25rem;  /* era 36px */
--nph-text-body-md-font-size: 0.875rem;      /* era 14px */
--nph-text-heading-xl-letter-spacing: -0.0125rem;  /* era -0.2px */
```

**El radio y la sombra siguen en `px`.** El radio por la decisión P62.5; la geometría de sombra desde el 03/09/2026,
por `elevacao_regras.unidade_css: px`. El bloque `raio_regras` de `design.md` declara `unidade_css: px` y
explica el motivo: el radio en `rem` crecería con la fuente del usuario y la
pieza cambiaría de **forma**, no de tamaño — un botón de 6px se volvería
cápsula. `px` y `rem` se comportan igual con el zoom del navegador; la
diferencia aparece solo en la preferencia de tamaño de fuente del usuario. Son las
**dos** fundaciones que el contrato declara en `px`, y por el mismo motivo: la
fundación de sombra dice, con todas las letras, "desplazamiento, desenfoque y
spread en px, como el radio; la sombra no debe crecer con la fuente del
usuario". La P62.5 confirma la regla del radio en vez de alterarla. El texto que
llamaba al radio *única* fundación en `px` estaba equivocado desde que existe
`elevacao_regras`, y se corrigió el 03/09/2026.

El valor computado no cambia con la raíz por defecto de 16px: `1rem` sigue
resolviendo a `16px`. Lo que cambia es que ahora la interfaz acompaña la
preferencia de tamaño de fuente del usuario.

## Actualización del 03-09-2026 — sombra, elevación y el lazo del spinner

Tres pendientes de fundación entraron en el mismo PR: **PF-15** (sombra),
**PF-16** (las dos piezas de movimiento que faltaban) y **PF-05** (la duración
del lazo).

### Qué faltaba, y no era lo que parecía

El diagnóstico anterior decía que los estilos de efecto "no son variables y
exigen otro camino de extracción". No era eso. Style Dictionary v5, ya fijado
por la P20, trata la sombra como **tipo nativo**, y `shadow/css/shorthand` ya
venía en el grupo `css` que usa el generador. Faltaba una línea: `shadow` no
estaba en `TIPOS_TRATADOS`. No entró ninguna dependencia nueva.

### Los 24 primitivos, y por qué entran juntos

En Figma, cada capa de los estilos `elevation/*` **liga la geometría a
variables** — `core/shadow-y`, `core/shadow-blur` y `core/shadow-spread` — y solo
el color viene de un semántico. Portar el estilo con los números escritos a mano
sería una traducción más pobre de lo que el archivo tiene. Los 24 primitivos
salen de la lista de aplazados porque el consumidor que la tabla de alcance ya
nombraba pasó a existir.

**La geometría sale en `px`,** por `elevacao_regras.unidade_css: px`. Es la
segunda familia fuera de la conversión a `rem`, junto a `core/radius`.

### Por qué el generador arma la sombra por su cuenta

`shadow/css/shorthand` arma la shorthand correcta, pero quien escribe las
referencias es `outputReferences`, que trabaja **por valor**: busca el valor
resuelto dentro de la cadena ya formada y lo cambia por la `var()`. En una
sombra eso se equivoca de posición siempre que dos partes comparten valor — y lo
comparten. En `elevation/hairline` (0 · 1 · 0 · 0) el desplazamiento X, el
desenfoque y el spread son todos cero, y la salida venía con
`var(--nph-core-shadow-blur-0)` **en la posición de la X**. El CSS computado
quedaba bien por coincidencia, y la ligadura, mal: tocar el desenfoque movería el
desplazamiento.

Por eso existe `nephos/shadow/css`, que arma la shorthand a partir de
`original.$value` — donde las referencias siguen estando — y pone cada parte en
**su** posición. `outputReferences` se apaga para `shadow`, si no sustituiría de
nuevo. La validación 7 se amplió para probarlo: en valor compuesto cuenta
cuántas `var()` trae la salida contra cuántas referencias declara la fuente.

### Movimiento: el sexto papel

`core/duration/400` y `core/easing/linear` ya estaban en `design.md` y en los
antipatrones A61 y A66, y nunca habían entrado en el JSON — era ejecución
olvidada, no decisión. `linear` entra como `cubicBezier [0, 0, 1, 1]`, el
equivalente exacto, porque `cubicBezier` es el tipo que el sistema usa para
curva; el CSS sale `cubic-bezier(0, 0, 1, 1)`.

El lazo del spinner — **800 ms, curva `linear`, repetición infinita**, elegido
en un estudio con 600, 800 y 1000 lado a lado — entra
como `core/duration/loop` **y como un sexto papel**: `motion/loop-duration` y
`motion/loop-easing`.

Son seis papeles, y no cinco, por una razón de contrato: un componente consume
**solo** la capa semántica. Parar en `core/duration/loop` cerraría la PF-05 y
dejaría `nph-spinner` bloqueado, porque implementarlo exigiría consumir `core/*`.
El papel también resuelve una contradicción anterior: la "prueba del agente" de
las notas de movimiento respondía `core/easing/linear` para el spinner — un token
`core` — y ahora responde un papel.

**La barra indeterminada ya tiene su valor.** `nph-progress` lo tomó de la
documentación aceptada: una pasada en **1400 ms**, curva `linear`, repetición
infinita. Entra como `core/duration/loop-long` y los papeles
`motion/loop-long-duration` y `motion/loop-long-easing`, que `progress/loop-duration`
y `progress/loop-easing` aliasan. `motion/loop-duration` sigue en 800 ms, para el
spinner.

### La colisión de nombre, y cómo se resolvió

Los 11 estilos entraron — pero los tres anillos de foco solo después de un
ajuste de nombre. `design.md` daba el **mismo nombre CSS** a dos cosas
distintas:

| Token | Nombre CSS | Qué es |
|---|---|---|
| `focus/ring-error` | `--nph-focus-ring-error` | el **color** del anillo, publicado desde la migración base |
| `focus-ring/error` | `--nph-focus-ring-error` | la **sombra** del anillo |

La colisión nace de la convención de nombres: `/` se vuelve `-`, y
`focus-ring/error` y `focus/ring-error` se aplanan en el mismo identificador. En
Figma no aparece, porque allí estilo y variable son espacios de nombre
separados. Quien la encontró fue la validación nueva — el build falló, con el
nombre y el conteo.

**Decisión: renombrar el estilo, no el color.** El
estilo `focus-ring/error` pasó a llamarse **`focus-ring/invalid`**, en Figma y en
el código al mismo tiempo. El color publicado no cambió.

Tres razones. No se rompe una custom property ya publicada — que la P02 define
como API pública — para acomodar una que todavía no existía. Renombrar en los
dos lugares a la vez mantiene el nombre del estilo en Figma igual al nombre del
token, sin la deriva silenciosa que aparecería si solo cambiara el código. Y
`invalid` es el término de HTML y de ARIA para ese estado, coherente con
`design.md`, que describe el caso como "campo que falhou a validacao".

El resultado se lee solo: la sombra es `invalid`, y el color que usa sigue
siendo `error`.

```css
--nph-focus-ring-invalid: 0px 0px 0px var(--nph-focus-ring-width) var(--nph-focus-ring-error);
```

## Consumo — dos atributos independientes

Marca y esquema de color son **dimensiones independientes**: un producto puede
estar en Educação + oscuro sin que nada se reautore.

```html
<html data-nph-brand="educacao" data-nph-color-scheme="dark">
```

| Atributo | Valores | Valor por defecto |
|---|---|---|
| `data-nph-brand` | `sistemas`, `gerencial`, `educacao`, `comercial`, `financeiro`, `igrejas`, `rh` | `sistemas` |
| `data-nph-color-scheme` | `light`, `dark` | `light` |

Los valores de `data-nph-brand` son los nombres de las verticales de IATec. Las
claves internas del JSON usan `light` y `dark` (en Figma los modos se llaman claro
y escuro); el mapeo al valor público está declarado en `modeSet.publicValue`.

Omitir los dos atributos entrega Sistemas en claro, porque cada bloque por
defecto se emite también en `:root`.

**Una parte de la pantalla con otra marca lleva los dos atributos en el mismo
elemento** (P67):

```html
<section data-nph-brand="educacao" data-nph-color-scheme="light">
```

Solo el esquema también vale en una parte de la pantalla:
`data-nph-color-scheme="dark"` solo resuelve todo en oscuro. Solo la marca, sin
el esquema en el mismo elemento, no está soportado: los tokens que dependen de
la marca seguirían con la marca de la raíz.

### Color de la barra de desplazamiento nativa

Cargue `packages/web-components/src/styles/scrollbar.css` justo después de
`packages/web-components/src/tokens/generated/tokens.css`. Donde el navegador soporta `scrollbar-color`,
colorea la barra de desplazamiento nativa con `scrollbar/thumb` y
`scrollbar/track`, en la raíz y en cada raíz `[data-nph-color-scheme]`. El
desplazamiento sigue siendo nativo: sin JavaScript, sin barra personalizada. Al
pasar el puntero, el navegador puede aplicar su propio tono; `scrollbar/thumb-hover`
no se aplica.

## Estructura del CSS generado

```css
:root { --nph-core-sistemas-600: #2f68c5; }                       /* capa 1 */
:root, [data-nph-brand="sistemas"] { --nph-theme-brand-600: var(--nph-core-sistemas-600); }
[data-nph-brand="educacao"]        { --nph-theme-brand-600: var(--nph-core-educacao-700); }
:root { --nph-radius-control: var(--nph-core-radius-300); }       /* invariantes */
:root, [data-nph-color-scheme] { --nph-sidebar-primary: var(--nph-theme-brand-600); } /* dependientes */
:root, [data-nph-color-scheme="light"] { --nph-color-primary: var(--nph-theme-brand-600); }
[data-nph-color-scheme="dark"]         { --nph-color-primary: var(--nph-theme-brand-400); }
```

Los alias se convierten en `var()`, nunca en literales. Solo la capa `core` lleva
valor literal.

## Validaciones del generador

El build **falla** — con código 1 y mensaje específico — cuando:

**En la fuente**

1. aparece un `$type` fuera de los siete tratados;
2. un token declara `modes` y falta el valor para algún modo de la capa;
3. una referencia `{...}` apunta a un token que no existe en ninguna fuente;
4. el conteo de tokens de una capa no coincide con `expectedCount`.

**En la salida**

5. queda una referencia `{...}` sin resolver;
6. algún valor sale como `[object Object]`;
7. un token que es referencia en la fuente sale aplanado como literal — en
   valor escalar, exigiendo que la salida empiece con `var(`; en valor
   compuesto, contando cuántas `var()` trae la salida contra cuántas
   referencias declara la fuente;
8. un invariante se emite más de una vez, o un variante no se emite una vez por
   modo;
9. un invariante dependiente queda fuera del bloque
   `:root, [data-nph-color-scheme]`, o uno independiente entra en él.

**En la fuente, añadido el 16/11/2026 (DSA-85)**

10. una `dimension` trae una unidad distinta de `px` o `%`, o un valor que no es
    un número finito. Una dimensión en `px` sale en `rem` (salvo las familias que
    quedan en `px`, arriba); una dimensión en `%` sale tal cual, como `16%`, porque
    el porcentaje no tiene equivalente en `rem`. La prueba de `npm run test:tokens`
    arma una copia de las fuentes con un porcentaje y lee el CSS.

## Qué queda fuera de esta ronda

| Ítem | Situación |
|---|---|
| 20 primitivos de la **P46** | **Excluidos por decisión registrada** — `core/radius` 700–1000, `core/space` 1200–1500 y los 12 fuera de escala. Mientras estén en esa lista, no entran en el JSON. |
| Los otros primitivos `core` | **Aplazados.** No son alcanzables desde la capa `semantic`, lo que **no** significa que no tengan consumidor. Siguen aplazados sin juicio sobre consumidor. |
| 24 primitivos `core/sombra` | **Migrados el 03/09/2026.** El consumidor que la fila de arriba ya nombraba — los estilos `elevation/*` — pasó a existir. |
| 11 estilos de efecto | **Migrados el 03/09/2026.** Dejaron de estar aplazados: se volvieron tokens `shadow` — 8 niveles de elevación y 3 anillos de foco. |
| 14 estilos de texto | **Migrados el 27/08/2026.** Dejaron de estar aplazados. No son variables de Figma: los valores se leyeron de los estilos de texto y se cotejaron contra `tokens_typography` de `design.md`, ítem por ítem, sin divergencia. Cada papel se convirtió en cinco tokens en `semantic.text`, y las dos familias entraron en `core.font`. |

## Limitación conocida de la herramienta

Style Dictionary 5.5.2 serializa `duration` en la forma estructurada del DTCG
(`{ value, unit }`) como `[object Object]`. La fuente **permanece estructurada**,
como manda el DTCG; la conversión a `250ms` ocurre solo en la salida, mediante el
transformador `nephos/duration/css` registrado en `scripts/build-tokens.mjs`. La
validación 6 existe para que esa clase de fallo nunca pase en silencio.

## Cómo cambiar un valor

1. Cámbielo en **Figma** — es la fuente visual.
2. Actualice `packages/web-components/src/tokens/source/*.tokens.json`.
3. Ejecute `npm run build:tokens` y verifique que pasó.
4. Registre evidencia, fecha y responsable, conforme al `GOVERNANCA.md`.

Nunca edite `packages/web-components/src/tokens/generated/`. Nunca escriba un valor literal en el CSS de
un componente: los componentes consumen **solo tokens semánticos**.

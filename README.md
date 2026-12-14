# nx32-elements

Componentes web ultraligeros, **sin dependencias**, compatibles con BDUI. Se usan igual en una
página HTML plana, en SolidJS (con SSR) o pintados desde un JSON que manda el backend.

| Paquete | min + gzip |
|---|---|
| `<nx-sidemenu>` + núcleo (ESM) | ≈ 7,1 KB |
| `<nx-button>` + núcleo (ESM) | ≈ 6,1 KB |
| `<nx-select>` + núcleo (ESM) | ≈ 8 KB |
| `<nx-ai-answer>` + núcleo (ESM) | ≈ 7,4 KB |
| `<nx-doc-capture>` + botón + núcleo (ESM) | ≈ 11,9 KB |
| `<nx-grid>` + núcleo (ESM); el generador de XLSX, ≈ 2,8 KB, se carga al exportar | ≈ 24,9 KB |
| `<nx-dialog>` + núcleo (ESM) | ≈ 7,1 KB |
| `nxToast()` + núcleo (ESM) | ≈ 3 KB |
| `nxConfirm()` + diálogo + botón + núcleo (ESM) | ≈ 12,4 KB |
| `<nx-agent>` + IA + botón + BDUI + recorrido + núcleo (ESM) | ≈ 19,2 KB |
| `<nx-command>` + núcleo (ESM) | ≈ 8,4 KB |
| `<nx-explain>` + núcleo (ESM) | ≈ 8,6 KB |
| `<nx-inbox>` + avisos + núcleo (ESM) | ≈ 11 KB |
| `<nx-survey>` + núcleo (ESM) | ≈ 12,9 KB |
| `<nx-import>` + núcleo (ESM); el lector de .xlsx, ≈ 2 KB, se carga al llegar un libro | ≈ 17,1 KB |
| `<nx-keytips>` + núcleo (ESM) | ≈ 4,5 KB |
| `<nx-guard>` + núcleo (ESM) | ≈ 9,6 KB |
| `<nx-handoff>` + QR + núcleo (ESM); el lado celular, ≈ 5 KB, se carga con `side="phone"` | ≈ 9,5 KB |
| `<nx-award>` + núcleo (ESM) | ≈ 20,6 KB |
| `<nx-account>` + núcleo (ESM), con «Ver como»; el panel, ≈ 3,2 KB, se carga aparte | ≈ 10,5 KB |
| `<nx-launcher>` + núcleo (ESM) | ≈ 9,9 KB |
| `<nx-timeline>` + festivos + núcleo (ESM) | ≈ 7,4 KB |
| `<nx-intent>` + lector de fechas y montos + núcleo (ESM) | ≈ 6,8 KB |
| `<nx-tracker>` + festivos + núcleo (ESM) | ≈ 4,5 KB |
| `<nx-stats>` + núcleo (ESM) | ≈ 4 KB |
| `<nx-board>` + núcleo (ESM) | ≈ 4,9 KB |
| `<nx-bars>` + núcleo (ESM) | ≈ 5,9 KB |
| `<nx-heatmap>` + núcleo (ESM) | ≈ 6 KB |
| `<nx-parts>` + núcleo (ESM) | ≈ 4,6 KB |
| `<nx-phases>` + núcleo (ESM) | ≈ 5,4 KB |
| `<nx-flow>` + núcleo (ESM) | ≈ 12,8 KB |
| `<nx-lanes>` + núcleo (ESM) | ≈ 9 KB |
| `<nx-alerts>` + núcleo (ESM) | ≈ 3,5 KB |
| `<nx-insights>` + núcleo (ESM) | ≈ 3,3 KB |
| `<nx-cards>` + núcleo (ESM) | ≈ 10,8 KB |
| `<nx-org>` + núcleo (ESM) | ≈ 13,2 KB |
| `<nx-breadcrumb>` + núcleo (ESM); el menú de hermanos, ≈ 1,8 KB, se carga al abrir el primero | ≈ 5,3 KB |
| `<nx-page-header>` + núcleo (ESM), con enlaces y cifras | ≈ 2,7 KB |
| `<nx-actions>` + botón + núcleo (ESM) | ≈ 7,3 KB |
| `<nx-print>` + núcleo (ESM) | ≈ 8,6 KB |
| `<nx-signature>` + núcleo (ESM); el PNG, la ubicación y el celular se cargan aparte | ≈ 7,3 KB |
| `<nx-planner>` + núcleo (ESM); el aviso se carga aparte | ≈ 14,2 KB |
| `<nx-review>` + núcleo (ESM) | ≈ 11,1 KB |
| `<nx-voice>` + núcleo (ESM); el dictado en un campo y el servidor se cargan aparte | ≈ 6,2 KB |
| `<nx-thread>` + núcleo (ESM); las sugerencias, el stream y las anclas se cargan aparte | ≈ 12,2 KB |
| `<nx-checklist>` + núcleo (ESM); los campos de evidencia, el resumen y la firma se cargan aparte | ≈ 12,1 KB |
| `<nx-recurrence>` + núcleo (ESM); el intérprete de frases y los controles se cargan aparte | ≈ 9,4 KB |
| `<nx-jobs>` + núcleo (ESM); el panel se carga aparte | ≈ 9,2 KB |
| `<nx-tasks>` + lector de fechas + núcleo (ESM); la lista del `@` y el dictado se cargan aparte | ≈ 14,0 KB |
| `<nx-causes>` + núcleo (ESM); la espina de pescado y la confirmación se cargan aparte | ≈ 15,4 KB |
| `<nx-evidence>` + núcleo (ESM); la búsqueda de registros, `<nx-handoff>` y la confirmación se cargan aparte | ≈ 8 KB |
| `<nx-coach>` + núcleo (ESM) | ≈ 5,3 KB |
| `<nx-field>` + núcleo (ESM) | ≈ 3,9 KB |
| `<nx-form>` + campo + núcleo (ESM); `<nx-number>`, `<nx-select>`, `<nx-date>`, `<nx-otp>` y `<nx-password>` se cargan si el esquema los usa | ≈ 24,7 KB |
| `<nx-date>` + calendario + núcleo (ESM) | ≈ 6,8 KB |
| `<nx-otp>` + núcleo (ESM) | ≈ 3,4 KB |
| `<nx-password>` + núcleo (ESM) | ≈ 6,4 KB |
| `<nx-entries>` + núcleo (ESM); el panel (`<nx-dialog>`, `<nx-form>`) se carga al abrirlo | ≈ 6,2 KB |
| `<nx-documents>` + núcleo (ESM); el panel y `<nx-handoff>` se cargan al abrirlo | ≈ 8,4 KB |
| `<nx-uploads>` + núcleo (ESM) | ≈ 6,3 KB |
| `nx32-elements.css` (tokens + todos los componentes) | ≈ 70 KB |
| `nx32-elements.iife.js` todo-en-uno con íconos | ≈ 407 KB |

Cada componente es una subruta (`nx32-elements/sidemenu`, `nx32-elements/button`): una app solo carga lo que importa.
Los cambios de cada versión, y cómo migrar, están en [CHANGELOG.md](CHANGELOG.md).

`npm run size` imprime los números actuales y marca con ⚠ la pieza (el JS o el CSS de un
componente, o los tokens) que pasa su peso de referencia. Por ahora no hace fallar el build: primero
que todo funcione, después se optimiza (`NX_SIZE_STRICT=1 npm run size` vuelve a exigir los topes).

## Principios

1. **Primero una librería normal.** Atributos para lo simple, propiedades para los datos
   (`items`), eventos para las acciones y slots para tu contenido. Cada evento se llama
   `nx-<componente>-<acción>`, con la etiqueta sin «nx-» (`nx-sidemenu-select`, `nx-number-change`,
   `nx-scan-read`); `nx-open-change` `{open}` es el único compartido. Los controles de formulario
   (`nx-select`, `nx-number`, `nx-date-range`, `nx-date`, `nx-recurrence`, `nx-signature`) emiten además el
   `change` nativo, que burbujea: el código genérico no tiene que conocer el evento propio.
2. **BDUI sin costo.** Ninguna prop es una función: todo lo que acepta un componente puede venir
   del backend. `nx32-elements/bdui` es un adaptador opcional que convierte `{component, props}` en elementos.
3. **El navegador hace el trabajo pesado.** Los flotantes y el drawer usan la Popover API: capa
   superior, clic fuera, Escape y devolución del foco sin código propio.
4. **Neutro y tematizable.** Todo el color sale de variables `--nx-*` (el mismo vocabulario que el
   design system de nx32), con claro y oscuro vía `light-dark()`.
5. **Habla el formato de quien la usa.** Números, montos, fechas y tiempos salen de `Intl` con el
   locale de cada componente: su atributo `locale`, o el `lang` más cercano (el de la página), o
   «es-CO». Es un solo formateador compartido (`nxFormat`), cacheado por locale. Los textos de la
   interfaz van aparte, en `labels`. Lo que alguien escribe o pega se lee con `nxFormat().parse`, que
   prefiere `null` a un número equivocado: con «.» y «,» a la vez, el último es el decimal si el
   otro agrupa de a tres («1,234.56» es 1234,56 también en es-CO; «12.34,5» no se entiende); un
   separador repetido es de miles; uno solo es el decimal del locale, o de miles si agrupa («1.234»
   en es). Son negativos «-1.234», «1.234-», «−1.234» (U+2212) y «(1.234)», el formato contable.
   Si cambia el `lang` de la página, los componentes conectados repintan con el nuevo locale.
6. **Rápida con muchos datos, no solo liviana.** Reglas para todos los componentes:
   - solo se pinta lo que se ve: filas virtualizadas que se reutilizan al desplazarse, o un tope
     (`limit`);
   - un nodo que ya está en pantalla se actualiza en su lugar, no se recrea;
   - el trabajo caro se hace una vez y se reutiliza: quitar tildes o armar el orden alfabético se
     calcula una vez por dato, no una vez por tecla o por comparación;
   - no se recalcula lo que no cambió: ordenar no vuelve a filtrar;
   - lo que se usa poco se carga al usarlo (el generador de Excel);
   - se mide: `npm run size` informa el peso de cada pieza frente a su referencia, y `npm run bench` mide la
     lógica con datos grandes (100.000 filas, 10.000 opciones).
7. **Probada donde se usa.** Además de las pruebas de lógica y de DOM, las interacciones (Popover
   API, foco, portapapeles, teclado, View Transitions, «atrás» del navegador) se prueban en
   Chromium, Firefox y WebKit con Playwright, en local antes de cada envío, y cada componente pasa axe (WCAG 2.1 AA) sin
   problemas graves. El contraste de los tokens se verifica en todas las paletas.
8. **Esperar sin fingir.** Mientras llegan los datos, ningún componente dibuja barras grises con la
   forma del contenido. Lo que ya se conoce (la cabecera, los encabezados, el título de la columna)
   queda en su sitio y el resto lo llena una sola espera común (`.nx-wait`): una línea que corre bajo
   la cabecera, una trama de puntos que respira en el color de la marca y, si hay, una frase con
   brillo («Cargando empleados…»). Aparece a los 250 ms, así una respuesta rápida no dibuja nada, y
   donde esconde el contenido (`<nx-dialog loading>`) se queda al menos medio segundo si llegó a
   verse. Es la misma en el diálogo, la primera carga de `<nx-grid>`, las columnas vacías de
   `<nx-kanban busy>`, `<nx-history>`, `<nx-trend busy>` y la respuesta de `<nx-ai-answer>`. Casi
   todo es opacidad y posición (no repinta); con menos movimiento queda la trama quieta y la línea
   lenta. Se ajusta con `--nx-wait-height`, `--nx-wait-bg`, `--nx-wait-dot` y `--nx-wait-glow`.

## Paletas

`nx32-elements/palettes.css` trae nueve paletas listas: `indigo` (por defecto), `oceano`, `esmeralda`,
`bosque`, `terracota`, `frambuesa`, `violeta`, `medianoche` y `grafito`. Se aplican con un atributo,
en `<html>` o en cualquier zona de la página:

```html
<link rel="stylesheet" href="nx32-elements/palettes.css" />
<html data-nx-palette="oceano">
```

Una paleta propia son cinco números; claro, oscuro y todos los tokens derivados salen solos:

```css
[data-nx-palette="mi-marca"] {
  --nx-accent-h: 200;   /* tono del acento */
  --nx-accent-c: 0.14;  /* croma (0 = gris) */
  --nx-accent-l: 0.55;  /* luminosidad en claro; --nx-accent-l-dark en oscuro */
  --nx-neutral-h: 210;  /* tono de los grises */
  --nx-tint: 1.8;       /* cuánto color llevan los grises (1 = casi nada) */
}
```

Los tokens y el `color-scheme: light dark` de `tokens.css` van dentro de `:where()`, sin
especificidad: cualquier regla de la app les gana, cargue antes o después. Una app solo en claro
pone `:root { color-scheme: light }`; una marca, `:root { --nx-primary: … }`.

En oscuro, las superficies (`--nx-canvas`, `--nx-background`, `--nx-sidebar`, `--nx-card`,
`--nx-popover`) toman un tinte del acento, y el menú va más hundido que el fondo: ahí las sombras casi
no se ven, y lo que separa las capas es su luz y ese tinte. Con un acento sin croma (`grafito`)
quedan casi grises. En claro siguen grises, sin tinte. Para eso hay cuatro tokens más:
`--nx-shadow-card` (una hoja sobre el fondo: el panel de filtros, la caja de la tabla; solo en
oscuro, porque en claro la separan su borde y el blanco), `--nx-shadow-raise` (una pieza levantada,
como la sección activa del menú; en los dos temas), `--nx-primary-gradient` (el acento en
degradado, para un ícono que lleva la marca) y `--nx-page-wash` (el velo del acento de la página;
solo en oscuro).

El contenedor de la página (el área junto al menú) se marca con `data-nx-page` y lleva siempre ese
velo: una luz del acento desde su esquina de arriba a la izquierda que se apaga hacia abajo, haya lo
que haya adentro. Va en el contenedor y no en lo que contiene para que nada de lo de encima (la ruta,
el margen) lo corte; si es el que se desplaza, el velo se va con la cabecera. En claro no se ve
(`--nx-page-wash` es `transparent`), y `transparent` también lo quita en oscuro.

```html
<main data-nx-page>
  <nx-breadcrumb label="Ruta"></nx-breadcrumb>
  <nx-grid id="empleados" heading="Empleados" heading-icon="users" height="fill"></nx-grid>
</main>
```

## Uso

**HTML plano**, sin build:

```html
<link rel="stylesheet" href="nx32-elements.css" />
<script src="nx32-elements.iife.js"></script>

<button popovertarget="menu" aria-label="Abrir menú">☰</button> <!-- solo se ve en móvil -->
<nx-sidemenu id="menu" active="/ventas/pedidos" collapsible>
  <a slot="header" href="/">Mi app</a>
</nx-sidemenu>
<script>
  menu.items = [
    { id: "inicio", label: "Inicio", href: "/", icon: "house" },
    { id: "ventas", label: "Ventas", icon: "shopping-cart", section: "Operación",
      children: [{ id: "pedidos", label: "Pedidos", href: "/ventas/pedidos" }] },
  ];
</script>
```

**Módulos (ESM):**

```js
import "nx32-elements/nx32-elements.css";
import "nx32-elements/sidemenu"; // registra <nx-sidemenu>
import { registerIcons } from "nx32-elements/core"; // sin efectos: no registra nada
import { lucide } from "nx32-elements/icons"; // opcional: 44 íconos Lucide
registerIcons(lucide);
```

**Íconos.** Un `icon` es un nombre del registro (`registerIcons({nombre: svg})`); sin registrar, el
componente pinta las iniciales. `nx32-elements/icons/lucide` trae el catálogo completo de Lucide, un
export por ícono con su nombre en PascalCase (`chart-column` → `ChartColumn`; `iconExportName` de
`nx32-elements/icons` lo calcula). Sólo los nombres vigentes: ni alias (`bar-chart-3`) ni retirados
(`align-center`), para que cada ícono se escriba de una sola manera. Un bundler se queda con los que la
app importa; importar el catálogo entero pesa ~87 KB gzip.

```js
import { registerIcons } from "nx32-elements/core";
import { House, ChartColumn } from "nx32-elements/icons/lucide";
registerIcons({ house: House, "chart-column": ChartColumn });
```

`nx32-elements/core` trae las utilidades del núcleo sin ningún componente: `registerIcons`,
`hasIcon`, `allowOrigins`, `safeEndpoint`, `safeHref`, `nxFormat`, `resolveLocale`,
`canonicalLocale` y `nxSupported`. La raíz (`nx32-elements`) también las exporta, pero registra los 49 componentes:
úsala solo si de verdad quieres la librería entera.

El CSS también va por pieza: `nx32-elements/<componente>.css` (`grid.css`, `tabs.css`…) más
`nx32-elements/tokens.css`, o todo junto en `nx32-elements/nx32-elements.css`.

**SolidJS:** cada componente tiene su envoltorio con los tipos JSX en `nx32-elements/solid/<componente>`
(`nx32-elements/solid/grid`, `nx32-elements/solid/sidemenu`…). Así la app carga solo lo que usa. `nx32-elements/solid` los
reexporta todos, pero importa la librería entera: sirve para prototipos, no para producción. Se
publica como JSX sin compilar bajo la condición de export `"solid"`, así que vite-plugin-solid lo
compila para SSR o navegador. La condición `"import"` entrega el mismo JSX y no hay `"default"`: un
bundler sin la condición `"solid"` (Rollup, esbuild o webpack sin el plugin de Solid) tiene que
compilar `nx32-elements/solid/*` con babel-preset-solid; no se publica una versión compilada.

```tsx
import { SideMenu } from "nx32-elements/solid/sidemenu";

<SideMenu items={menu()} active={useLocation().pathname} collapsible collapsed={compact()}
  onToggle={(e) => { e.preventDefault(); setCompact(e.detail.collapsed); }} />
```

Los `<a href>` del menú los intercepta `@solidjs/router` solo. Si se usa la etiqueta sin el
envoltorio, hay que usar `prop:items` y `bool:collapsed`. Con `items={…}` el SSR escribe
`"[object Object]"`, y con `collapsed={false}` el atributo queda como `"false"`.

**BDUI:**

```js
import { render } from "nx32-elements/bdui";
render({ component: "SideMenu", props: { items, active: "/ventas/pedidos" } }, contenedor);
```

Las props que acepta cada componente salen de su propia clase: las que tienen setter. No hay una
segunda lista que mantener: una prop nueva del componente llega sola a BDUI, y una clave sin setter
(un error de tipeo, `textContent`, `__proto__`) se ignora y se avisa por consola. `propsOf("Grid")`
devuelve la lista. `registerComponent(nombre, etiqueta)` hace lo mismo con un componente propio (o
se le pasa la lista explícita); solo acepta elementos personalizados (con guion) y nunca props como
`innerHTML`, `srcdoc` u `on*`. Si el módulo del componente aún no está cargado, las props esperan a
que se defina. Una prop que solo se puede asignar por código (una función, un objeto vivo) se
declara en la clase con `static localProps = ["…"]`: BDUI la rechaza con un aviso y `propsOf` no la
lista. Los componentes de la librería no tienen ninguna: lo que necesita control de la app va por un
evento.

`slots` arma un contenedor con sus bloques adentro: cada clave es un `<div data-value="clave">` con
sus nodos, y se pinta la primera vez que se ve (sin `hidden`). En `Tabs` (con `tabs` en las props),
un slot por pestaña: lo de una pestaña que nadie abre no se crea ni pide datos. Fuera de la página
(sin quien oculte), se pinta todo. Ver «Una página por fases».

**Orígenes permitidos.** Todo `endpoint`, `source`, `action` o canal que llega en un payload se usa
solo si es del mismo origen que la página. Así un payload no puede mandar filas, textos pegados ni
el contexto de la app a un tercero. Si la API vive en otro dominio, se declara una vez:

```js
import { allowOrigins } from "nx32-elements/core";
allowOrigins("https://api.miapp.co");
```

## `<nx-sidemenu>`

| | |
|---|---|
| Propiedades / atributos | `items` (JSON en el atributo), `active`, `collapsed`, `collapsible`, `auto-collapse` (compacto en tablet), `labels` |
| Métodos | `show()`, `hide()`, `toggle()` y `open`, para el drawer (< 768 px) |
| Eventos | `nx-sidemenu-select` `{item, href}` (cancelable), `nx-sidemenu-toggle` `{collapsed, auto}` (cancelable), `nx-open-change` `{open}` (también si el drawer sale del DOM abierto) |
| Slots | `slot="header"`, `slot="footer"` (no se mueven del DOM, así que no rompen la hidratación) |
| Variables | `--nx-sidemenu-width`, `--nx-sidemenu-width-collapsed`, `--nx-sidemenu-drawer-width`, `--nx-flyout-width`, `--nx-flyout-width-wide` |

`MenuItem`:
- `id` y `label` son obligatorios.
- `href` solo acepta rutas relativas, `http(s)`, `mailto` y `tel`. Cualquier otro esquema se descarta.
- `icon` es un nombre registrado. Si falta, se pintan las iniciales.
- `section` agrupa ítems bajo un título.
- `description` es la segunda línea del panel.
- `children` convierte al ítem en un padre que abre un panel flotante. El buscador solo aparece con más de 3 hijos; con menos, el teclado (flechas, Enter) sigue funcionando sobre la lista. Al escribir queda resaltado el primero que coincide, así que Enter lo elige. Un tercer nivel no abre otro panel: sus hojas entran en el mismo, en una sección con el nombre de su padre.
- `utility` pone el hijo como chip al pie del panel.
- Con 12 hijos o más (sin contar los chips), el panel flotante va en dos columnas y se ensancha a `--nx-flyout-width-wide` (520px). Con menos también, si en una columna no cabe en su alto (`min(60vh, 440px)`) sin desplazarse: se mide en el primer frame, antes de pintarse, así que cuentan los títulos de sección, los chips del pie y las filas con descripción. Las secciones van enteras y en orden: la primera columna se lee completa antes que la segunda, y las flechas siguen ese orden. El corte se hace donde las dos columnas quedan más parejas. Una sección solo se parte si es mucho más grande que las demás, y entonces la segunda columna la continúa sin repetir el título. Sin secciones, la lista se parte por la mitad. Al filtrar, la columna que se queda vacía desaparece. En el drawer y en una ventana angosta sigue siendo una sola columna.
- `badge` es un contador o marca (`12`, `"Nuevo"`). `0` no se pinta, más de 99 es «99+» y en compacto se reduce a un punto.

La sección activa (y el padre de la hoja activa) es una pieza levantada: la hoja de la página con
`--nx-shadow-raise` y el ícono en el color del acento. Con colores forzados vuelve a llevar su barra.

`active` acepta un href (exacto o por prefijo de ruta) o un id. El id de un padre lo enciende sin
hoja activa, útil en una ficha de detalle que no está en el menú. Los ítems sin `section` se pintan
arriba, antes de las secciones: ahí van los accesos fijos (Inicio, Pendientes…).

En compacto, el nombre de cada ítem aparece en una etiqueta junto al riel al pasar el ratón o al
llegar con Tab. Con un panel flotante o el drill-down abiertos, un cambio de `items`, `active` o
`labels` (un badge que llega del servidor) se pinta al cerrarlos: no se pierden la búsqueda ni el foco.

## `<nx-button>`

Un botón que sabe esperar. Mientras corre una tarea:
- se bloquea sin soltar el foco (`aria-busy`, `aria-disabled`) y el clic no llega a la app (a la
  app solo le llega el clic del botón: nunca el de «Registro», el del panel del registro o el del
  hueco entre ellos, ni un `el.click()` sobre el envoltorio);
- muestra un spinner, el último mensaje deslizándose dentro del botón, el tiempo transcurrido y una
  barra de progreso (indeterminada si no hay porcentaje);
- guarda un registro tipo terminal (`log-mode="inline"` lo despliega debajo; en `ticker`, por
  defecto, se abre con «Registro (n)»).

Al terminar muestra ✓ o ⚠ con un resumen unos segundos y emite `nx-button-done` `{ok, ms, lines}`.
`hold="800"` pide mantenerlo pulsado (para lo destructivo); `icon-only` deja solo el ícono a la
vista, con `label` como nombre accesible y `title`.

```js
btn.run(async ({ log, progress }) => {
  log("Generando PDF"); progress(0.3);
  await generarPdf();          // lo que lance deja el botón en error, con el mensaje
});
// A mano: btn.busy = true; btn.log("…"); btn.progress = 0.5; btn.done(ok, "mensaje final")
```

**Desde el backend (BDUI):** con `stream="/url"` el clic pide la URL (`POST` por defecto) y pinta
cada línea de la respuesta, NDJSON o `data:` de SSE: `{"msg":"Subiendo","progress":0.4}`,
`{"msg":"…","level":"warn"}` y al final `{"ok":true}` o `{"ok":false,"msg":"…"}`. Ese resultado
cierra la tarea aunque el servidor deje la conexión abierta. `stream` solo se pide si es del mismo
origen (o de uno permitido con `allowOrigins`); si el botón sale de la página, la petición se
cancela y una pulsación larga a medio camino no se completa.

| | |
|---|---|
| Propiedades / atributos | `label`, `icon`, `icon-only`, `variant` (`secondary`, `primary`, `ghost`, `danger`), `type` (`button`, `submit`, `reset`), `name`, `value`, `disabled`, `busy`, `progress`, `log-mode` (`ticker`, `inline`, `none`), `stream`, `method`, `hold`, `href`, `new-tab`, `download`, `labels` |
| Métodos | `run(task)`, `log(msg, level?)`, `done(ok, msg?)`, `lines` |
| Eventos | `click` (solo el del botón), `nx-button-done` `{ok, ms, lines}` |

**Como enlace (`href`):** el control de adentro es un `<a href>` de verdad en vez del `<button>`,
con el mismo aspecto y las mismas variantes. Ctrl/⌘+clic, la rueda y el menú del navegador
funcionan, y el router de una app lo intercepta como a cualquier enlace (el DOM es ligero, sin
sombra). `new-tab` lo abre en otra pestaña (`rel="noopener noreferrer"`) y `download` descarga. Una
dirección que no es segura (`javascript:`, `data:`…) no se pinta, y deshabilitado u ocupado el
enlace pierde su `href`: no lo sigue ni un Ctrl/⌘+clic. Con `href` no aplican `type`, `name`,
`value` ni `stream`.

**Un botón que descarga** es un enlace con `download` (y, si el router de la app intercepta los
enlaces, `new-tab`, para que la descarga sea una navegación del navegador y no de la app):
`download="incapacidades.xlsx"` le pone nombre al archivo (vacío, el que mande el servidor).
Mientras la app lo prepara, `busy` lo deja ocupado y sin `href`.

```html
<nx-button label="Ver empleados" icon="users" variant="primary" href="/empleados"></nx-button>
<nx-button label="Exportar" icon="download" href="/reportes/incapacidades.xlsx" download="incapacidades.xlsx" new-tab></nx-button>
```

## `<nx-select>`

Un select con buscador que busca en varias columnas a la vez. Cerrado es un campo compacto con lo
elegido; se abre con un clic o al empezar a escribir sobre él, y al elegir se cierra.

```js
sel.fields = [
  { key: "nombre", label: "Nombre" },                  // la primera es la principal
  { key: "cedula", label: "Cédula", kind: "digits" },  // con o sin puntos; se muestra con separador
  { key: "cargo",  label: "Cargo" },
];
sel.options = [{ value: "17", nombre: "Ana María Rincón", cedula: "52341987", cargo: "Soldadora" }];
// o, para miles de registros: <nx-select source="/empleados/buscar"> → GET ?q=…
```

- Cada palabra puede coincidir en una columna distinta («ana soldad»), sin tildes ni mayúsculas.
- Una consulta de solo números busca únicamente en las columnas `digits` y lo avisa.
- Resalta lo que coincidió y dice en qué columna («Cargo»).
- `multiple` deja lo elegido como chips; elegir no cierra y Backspace quita el último.
- Es un control de `<form>` nativo: `name` (con `multiple`, una entrada por valor), `required` con
  el aviso del navegador sobre el campo (y `aria-invalid` tras un envío fallido o un
  `reportValidity()`; el `checkValidity()` del elemento solo pregunta, el del `<form>` sí marca
  porque no se distingue de un envío), `reset` vuelve al
  valor inicial (el atributo `value`, o lo que llegó antes de que la persona lo tocara),
  `<fieldset disabled>` lo apaga, y un `<label for>` lo nombra y lo enfoca.
- `value` de varios con `multiple`: da igual si `multiple` llega antes o después. En atributo, JSON
  (`value='["1","2"]'`).
- Un `value` repetido en `options` se avisa por consola y se queda el primero.
- `source`: mismo origen (o `allowOrigins`); lo que se escribe no sale hacia un tercero. Una
  búsqueda nueva cancela la anterior. Cada búsqueda tiene plazo (`timeout`, en ms; por defecto
  30 000): vencido, se muestra el error. Los resultados llevan la consulta que los produjo: mientras
  la consulta escrita no tiene respuesta, la lista anterior se ve atenuada pero no se resalta ni se
  elige con el teclado, y un Enter pulsado en esa espera elige la primera opción de la respuesta
  que llegue (si llega vacía, nada). El servidor decide qué casa (puede buscar en campos que el
  cliente no ve, como la cédula): no se descarta ninguno de sus resultados. Al cerrar se olvidan.
- **Con `source`, el valor elegido tiene que llegar con su registro.** El select no pide al
  servidor un `value` suelto: si el valor (el inicial o uno que llega después) no viene en `options`
  (ni en `selection`), queda pendiente, lo que estaba elegido se suelta y `value` es `""` hasta que
  aparezca en una búsqueda. Para pintar la selección inicial,
  pasa los registros elegidos en `selection` (o en `options`):
  `sel.selection = [{ value: "17", nombre: "Ana María Rincón", cedula: "52341987" }]`.

| | |
|---|---|
| Propiedades / atributos | `fields`, `options`, `source`, `value`, `selection`, `multiple`, `placeholder`, `label`, `name`, `required`, `disabled`, `clearable`, `avatar`, `limit`, `timeout`, `labels` |
| Métodos | `show()`, `hide()`, `open`, `focus()`, `checkValidity()`, `reportValidity()`, `setCustomValidity(msg)`, `form`, `validity`, `validationMessage`, `willValidate` |
| Eventos | `nx-select-change` `{value, options}` y un `change` nativo, al elegir, quitar o limpiar |

## `<nx-ai-answer>` y el protocolo de IA

Preguntar y ver a la IA pensar: los pasos del agente en vivo, la respuesta en streaming con citas
que iluminan su fuente, y al terminar un resumen plegable («Razonó en 4 pasos · 4,0 s · 3
fuentes»), acciones y 👍/👎.

No depende de ningún modelo. Hace `POST` a `endpoint` con `{question, context}` y pinta un
**protocolo de streaming** (NDJSON o `data:` de SSE, una línea por evento) que cualquier backend
puede emitir:

```
{"type":"step","id":"s1","label":"Consultando costos","status":"run"}      → luego "status":"done"
{"type":"source","id":"mayor","title":"Libro mayor · agosto","href":"/…"}
{"type":"text","delta":"El costo subió **11,4 %**[^mayor] por…"}           ← [^id] cita una fuente
{"type":"note","label":"cifras verificadas","tone":"success"}
{"type":"action","label":"Ver órdenes","href":"/…"}                          (o "id" + "data": nx-ai-answer-action)
{"type":"done"}                                                              (o {"type":"error","message":"…"})
```

El texto admite un Markdown mínimo (negrita, código, listas, párrafos) y nunca se interpreta como
HTML. Un tipo de evento desconocido se ignora. Con otro transporte (WebSocket, SDK propio) la app
entrega los eventos: `begin(q)`, `push(evento)`, `end()`.

Lo que manda el modelo no es de fiar. `endpoint` solo puede ser del mismo origen (u otro permitido
con `allowOrigins`). Con `method="GET"`, la pregunta va en `?q=` y el contexto en `?context=`
(JSON). El enlace de una **acción** solo se pinta si es del mismo origen; si no, la acción queda
como botón que emite `nx-ai-answer-action`. Una **fuente** puede ser de otro sitio y lleva
`rel="noopener noreferrer"`. Al llegar `done` o `error` se deja de leer y se suelta la conexión:
lo que el servidor siga mandando no entra en la respuesta siguiente. La respuesta se escribe en
su lugar (un bloque nuevo o el último que cambia), con `aria-busy` mientras llega y un solo aviso
al lector de pantalla al terminar.

| | |
|---|---|
| Propiedades / atributos | `endpoint`, `method`, `question`, `placeholder`, `suggestions`, `context`, `feedback`, `labels` |
| Métodos | `ask(q)`, `stop()`, `begin(q)`, `push(evento)`, `end()`, `state`, `busy`, `text` |
| Eventos | `nx-ai-answer-start`, `nx-ai-answer-done` `{question, text, sources, status}`, `nx-ai-answer-action` `{id, label, data}`, `nx-ai-answer-feedback` `{value, question, text}` |

## `<nx-doc-capture>`

Captura inteligente de documentos. Sueltas una factura, una remisión o un soporte, y el formulario
se llena solo. Cada dato trae su **confianza** y su **evidencia**: al pasar por un campo se ilumina
el recuadro del documento de donde salió, y al revés. Lo dudoso (bajo `review-below`) se revisa con
un clic: una sugerencia, una corrección a mano o ✓. Las validaciones cruzadas del backend avisan
(`warn`) o bloquean (`error`), y nada se registra sin que una persona confirme.

No sabe de OCR ni de modelos. Hace `POST` multipart (`file`) a `endpoint` y pinta el mismo
transporte que la IA, con sus propios eventos:

```
{"type":"page","n":1,"src":"/docs/7/p1.png","width":1240,"height":1754}
{"type":"field","key":"nit","value":"900.123.456-7","confidence":0.99,"box":{"page":1,"x":0.06,"y":0.07,"w":0.2,"h":0.02}}
{"type":"field","key":"vence","value":"12/1O/2026","confidence":0.61,"box":{…},"hint":"¿O o 0?","suggest":"12/10/2026"}
{"type":"field","key":"items.0.cantidad","value":"40","confidence":0.95,"box":{…}}
{"type":"check","id":"iva","status":"ok","message":"El IVA es el 19 % del subtotal","fields":["iva","subtotal"]}
{"type":"done"}
```

```js
cap.schema = [
  { key: "nit", label: "NIT", section: "Encabezado" },
  { key: "items", label: "Ítems", type: "table", section: "Detalle",
    columns: [{ key: "desc", label: "Descripción" }, { key: "cantidad", label: "Cant.", type: "number" }] },
  { key: "total", label: "Total", type: "money", section: "Totales" },
];
cap.addEventListener("nx-doc-capture-submit", (e) => guardar(e.detail.values)); // o action="/url"
```

El archivo se valida antes de enviarlo, también al soltarlo: tipo según `accept` y tamaño según
`max-size`, con el aviso en la zona para soltar (`labels.badType`, `labels.tooBig`). Lo que una
persona corrigió o confirmó no lo pisa un evento que llegue después. Solo queda «por revisar» lo
que tiene dónde verse (un campo o una celda del `schema`). `endpoint` y `action`: mismo origen (o
`allowOrigins`).

| | |
|---|---|
| Propiedades / atributos | `schema`, `endpoint`, `action`, `for` (un `<nx-form>` que se llena al confirmar: el botón dice «Pasar al formulario», las tablas llegan como filas y el origen es el nombre del archivo), `review-below`, `accept`, `max-size` (bytes, 20 MB), `labels` |
| Métodos | `extract(file)`, `begin()`, `push(evento)`, `end()`, `setCheck()`, `reset()`, `values`, `pending`, `state` |
| Eventos | `nx-doc-capture-file` (cancelable), `nx-doc-capture-start`, `nx-doc-capture-done`, `nx-doc-capture-change`, `nx-doc-capture-submit` (cancelable) |

La referencia completa y la demo en vivo están en la galería.

## `<nx-grid>`

Una tabla de datos que se explora sola:

- **Filtro por columna.** El embudo de cada cabecera (o Alt+↓) abre el filtro de la columna, que
  sale del dato:
  - estados y texto con pocos valores: una lista con cuántas filas quedan en cada uno, «Solo» y un
    buscador si son muchos (se pintan hasta 200; las demás aparecen al buscar);
  - montos y números: barras, dos manijas y campos que aceptan «5 M» o «5 millones»;
  - fechas: «Antes de hoy», «Últimos 30 días», «Próximos 30 días», «Este mes», «Mes pasado», «Este
    año» (se guardan relativos, con `rel`) o entre dos fechas;
  - el resto: «contiene», con ejemplos de lo que coincide.

  Se aplica mientras se elige y dice cuántas filas quedan (lo anuncia la tabla, una vez); lo escrito
  en «contiene», «Desde» o «Hasta» también se aplica al cerrar o al pasar a otra columna. El chip lo
  vuelve a abrir. Con más de la mitad marcada se guarda como exclusión («Proveedor: sin Aceros»), si
  se conocen todos los valores (las filas están aquí, o la columna trae `options`); la casilla del
  panel de facetas sigue la misma regla. El chip nombra hasta tres valores; con más, dos y cuántos
  faltan («Subdivisión: Don Said, Eva Norte y 130 más»), y si no cabe se recorta con «…» sin
  esconder el «y 130 más» ni la ✕. La lista entera está en el filtro que el chip abre.
  `filter` en la columna lo fuerza o lo quita (`false`). El panel se carga aparte, la primera vez que hace falta.
- **Buscar en la tabla.** La caja de la barra busca por palabras: deja las filas en las que cada
  palabra escrita (separadas por espacios, en cualquier orden) está en alguna columna visible, sin
  tildes ni mayúsculas: «jose martinez» encuentra «JOSE LUIS MARTINEZ» (0.20.0; antes, la frase
  entera). Mira lo que se ve (la etiqueta de un estado, el monto con
  formato) y, en números y fechas, también el valor sin formato. Con `source` la búsqueda viaja como
  `search`, y el servidor tiene que buscar con la misma regla (ver `GridPage`): si no, la tabla
  encuentra una cosa con las filas aquí y otra en el servidor. Busca un momento después de la
  última tecla (o con Enter); la ✕ o Escape la borran. Se suma a los filtros sin ser uno: no deja
  chip ni va en las vistas, y si no queda ninguna fila la tabla propone quitarla. `grid.search` la
  lee o la asigna. El texto de cada fila se arma la primera vez que se busca (con 10.000 filas,
  unos 20 ms) y después cada tecla solo lo recorre.
- **Tildes y ñ (`accents`).** Por omisión la tabla busca y filtra sin tildes ni mayúsculas:
  «porteria» encuentra «Portería». Con `accents="exact"` (propiedad `grid.accents`, `"fold"` o
  `"exact"`; en Solid, `accents="exact"`) ignora las mayúsculas pero no las tildes ni la ñ, en NFC
  (`matchText` del núcleo): «peña» encuentra «PEÑA» y «Peña», «pena» no; «tecnico» no encuentra
  «TÉCNICO»; una «é» compuesta y una «e» + U+0301 son la misma letra. Es para datos de un ERP en
  mayúsculas cuyo servidor compara así: con todas las filas aquí, la tabla encuentra lo mismo que
  con `source`. Rige en «Buscar en la tabla», el «contiene» de una columna (con su muestra y su
  aviso, `labels.containsHintExact`), el buscador de la lista de valores del filtro y el de las
  facetas. Con `source` la búsqueda la hace el servidor: el atributo no la cambia.
- **Mínimo de letras (`search-min-chars`).** Con `search-min-chars="3"` (propiedad
  `grid.searchMinChars`; en Solid, `searchMinChars={3}`) una palabra de «Buscar en la tabla» más corta
  no cuenta: «m» no filtra nada todavía, «maría de la cruz» busca «maría cruz» y «maría pe» lo mismo
  que «maría». Mientras ninguna palabra llega, la caja dice «Escribe al menos 3 letras»
  (`labels.searchMinChars`, con `{n}`) y con `source` no se pide nada; lo que se manda como `search`
  ya va sin esas palabras. Es para una tabla en el servidor donde una o dos letras casan con casi
  todo y le cuestan a la base un recorrido entero: el servidor tiene que ignorarlas con la misma
  regla (`searchableText(texto, min)`, que se exporta). Rige también con todas las filas aquí, así
  la tabla encuentra lo mismo en los dos modos. Se cuentan letras («ñu» son dos); sin el atributo, o
  con menos de 2, busca desde la primera letra, como siempre.
- **Filtrar desde una celda.** Clic derecho (o Mayús+F10): «Solo Aceros», «Sin Aceros», «Desde
  $ 5.000.000». Si no queda ninguna fila, la tabla propone qué filtro quitar y cuántas volverían.
- **Panel de filtros.** Facetas con casillas y conteos, con la misma regla del tablón de nx32:
  - las opciones de una faceta se suman (O) y las facetas se restringen entre sí (Y);
  - cada opción se cuenta con los demás filtros, nunca con el suyo;
  - una opción en 0 no se muestra (si está marcada, sí: para poder desmarcarla).

  `facets-open` lo abre de arranque **si cabe al lado de la tabla** (la tabla mide 640 px o más).
  Más angosta, el panel iría encima y empujaría la tabla hacia abajo: queda cerrado y lo abre el
  botón «Filtros». Se juzga una vez, la primera vez que el panel se mostraría; lo que se abra con el
  botón no se vuelve a cerrar.
- **Un solo modelo de filtros.** El filtro de la columna, la casilla y el menú de la celda producen
  el mismo filtro y el mismo chip.
- **Hoja de cálculo.** Navegación con teclado, rangos con suma, promedio, mínimo y máximo, copiar y
  pegar con Excel (TSV) y edición en línea (`nx-grid-change`, cancelable). Deshacer y rehacer
  (Ctrl+Z, Ctrl+Y o Ctrl+Mayús+Z, y botones): cada edición, pegado o borrado es un paso; lo
  deshecho queda seleccionado, y la marca de «editada» se va si la celda vuelve a su valor original.
  Una tabla que se refresca sola no le guarda a nadie lo que lleva escrito a medias: si la app
  asigna `rows`, `filters`, `sort`, `search` o `columns` mientras alguien edita y la fila sigue (por
  su id), el campo se queda abierto, con lo escrito y el cursor, en el lugar nuevo de la fila (la
  tabla la sigue si se movió). Si la fila ya no se ve (quedó filtrada, en una columna escondida), lo
  escrito se guarda en ella; si ya no está en los datos (o sin `row-key` llegaron filas nuevas, y la
  posición no dice cuál era), se descarta y se anuncia (`labels.editLost`). Si la app trae otro
  valor para la celda abierta y el campo sigue sin tocar, el campo muestra el nuevo. Con `source`,
  otra consulta trae otras filas: la edición se guarda antes de pedirla (reasignar los mismos
  filtros u orden no pide nada). Abrir una celda y salir sin tocarla no cambia nada.
- **Horas del día (`type: "time"`).** El valor es «HH:MM» de 24 horas («07:30»), que ordena y se
  compara como texto. Editable, se escribe como se teclea rápido: «730», «7:30», «7.30», «7h30»,
  «7» (7:00), «7:30 pm», «730p», «09:30:00» (lo que pega Excel), «ahora», «+20» (20 min después
  del paso anterior, también «+1:30») y «-10» o «hace 10» (hace 10 min). Ctrl+: (Ctrl+Mayús+. en un
  teclado en español, o Ctrl+;, como en Excel) pone la hora de ahora: en el campo, en la celda
  activa o, en un rango, en sus celdas de hora vacías, en un solo paso. Mientras se escribe, un
  recuadro bajo la celda dice la hora que se entendió (también en 12 horas) y por qué, con la regla
  del día; trae «Ahora · 14:35» y «Dejar vacía». Una hora que no se entiende («25:00») no deja salir
  con Enter, Tab ni las flechas: el campo se queda en rojo y la tabla dice cómo escribirla
  (`labels.timeInvalid`); si el foco se va, la celda queda como estaba. Al pegar, lo que no es una
  hora no pisa la celda.
- **Los pasos de un proceso (`sequence`).** Las columnas con el mismo `sequence` son los pasos de un
  proceso, en el orden en que se declararon (primera caja → último pallet → salida). En cada fila,
  un paso vacío con uno posterior registrado dice «Faltante» (`labels.stepMissing`) y un valor
  anterior al del paso previo va en ámbar, con el motivo en el `title` («Antes de «Primera caja»»,
  `labels.stepOrder`). Se recalcula al editar: llenar el paso que faltaba lo quita. Sirve con horas,
  fechas y números; el último paso vacío no se marca (todavía no ha ocurrido). En un proceso de
  horas, una hora sin a. m./p. m. ni cero adelante es la que encaja después del paso anterior
  («2» después de las 06:31 son las 14:00; «0130» o «1:30 am» no se adivinan). La celda del paso que
  sigue se ve «--:--» y la cabecera de cada paso dice cuántas filas lo tienen («52/57»).
- **La línea de un proceso (`type: "timeline"`).** Una columna `timeline` con el mismo `sequence`
  dibuja los pasos de la fila sobre las horas del día (`hours: ["04:00", "23:00"]` por defecto),
  con la hora de ahora (se mueve sola cada minuto) y sus horas en la cabecera. Su valor lo pone la
  tabla: cómo va el proceso (`idle`, `live`, `done`, `review`; `sequenceState()`), con los nombres
  de `labels.stateIdle`… o los de sus `options`. Por él se filtra y se cuentan los atajos:
  `{ id: "revisar", label: "Por revisar", filters: [{ key: "avance", op: "in", values: ["review"] }] }`.
- **Guardar a la vista (`save()`).** La tabla aplica cada edición al instante; la app la manda al
  servidor y le pasa la promesa: `grid.save(e.detail.changes, envío)`. Mientras va, la esquina de la
  celda está en gris (`aria-busy`, `labels.saving`); al guardarse destella en verde y se anuncia
  `labels.saved`. Si la promesa falla, cada celda vuelve a su valor anterior (sin otro
  `nx-grid-change`), sale del historial para deshacer, queda con borde rojo y el motivo (el
  `message` del error) en el `title`, y se anuncia `labels.saveError`; la marca se va al editarla
  otra vez. Una celda que la persona volvió a editar mientras tanto no se toca. `pendingSaves`
  cuenta los envíos en camino (para avisar antes de salir). Si dos envíos de la misma fila pueden
  cruzarse en el servidor, la app los manda en fila.
- **Teclado.** La tabla es una sola parada de Tab (el patrón grid de la APG): flechas entre celdas,
  ↑ desde la primera fila sube a las cabeceras y ←/→ (Inicio, Fin) las recorren; ahí Enter ordena,
  Alt+↓ abre el filtro, Ctrl+←/→ cambia el ancho (Mayús, de a más), Supr lo devuelve y ↓ vuelve a
  las celdas. El lector de pantalla la nombra con `label` (su `aria-label`) o, sin él, con su
  `heading`: la tabla de una página cuyo título pone la cabecera (`segments`) lo trae en `label`.
- **Agrupación con subtotales** por cualquier columna de categorías o por mes.
- **Columnas a la medida.** «Columnas» muestra y esconde columnas (la última no se esconde, y el
  filtro de una columna oculta sigue puesto). Una columna con `hidden: true` empieza escondida: la
  persona la muestra desde «Columnas», y «Volver a las columnas de la tabla» (o la tabla original
  de las vistas) la vuelve a esconder. Reasignar `columns` no esconde otra vez lo que la persona
  mostró; una vista guardada recuerda lo que eligió. El borde de cada cabecera cambia su ancho: arrastrar,
  Ctrl+←/→ con el foco en la cabecera, y doble clic o Supr para el original. Cada cambio de la
  persona sale en `nx-grid-columns` (`{columns, hidden, widths}`, los `hidden` y `widths` de
  `view`): esconder o mostrar, volver a las columnas de la tabla, un ancho (el arrastre, una vez al
  soltar) o una vista elegida en «Vistas» que los cambia. Así la app guarda la disposición en el
  momento, sin esperar a salir de la página (`pagehide` en el celular no siempre llega). Lo que
  asigna la app (`columns`, `view`, `applyView()`) y la vista predeterminada al abrir no lo emiten;
  `removeColumn()` sí, como antes.
- **Vistas guardadas.** Con `views-storage="compras:ana"`, «Vistas» guarda el estado de la tabla
  con un nombre en `localStorage` (filtros, orden, agrupación, columnas ocultas y anchos) y lo
  aplica con un clic. Si después se cambia algo, el botón dice «modificada» y el menú ofrece
  guardar los cambios o guardarla como nueva; también renombrar, borrar y volver a la tabla
  original. Una puede abrir la tabla («abrir con esta vista»): se aplica cuando la tabla, ya en la
  página, tiene sus columnas, encima de los `filters` y el `sort` de arranque que asigna la app. Si
  la tabla se conecta sin columnas (la del HTML del servidor, que recibe sus propiedades al
  hidratar), espera a las primeras y se aplica al final de esa tarea: encima de lo asignado en ella
  o antes, y la primera petición de filas ya sale con la vista. `activeView` la nombra desde que se
  aplicó; `applyView(id)` en esa tarea la reemplaza. Lo que la app quiera poner encima (la URL, lo
  recordado) va después: en otra tarea, o en un microtask encolado tras asignar las propiedades
  (sale en la misma petición). Los tramos de fechas relativos siguen siendo ciertos otro
  día, lo de columnas que ya no existen se quita (y se dice) y otra pestaña que guarda se ve al
  instante. Guardar, renombrar o borrar cambia solo esa vista sobre lo guardado en ese momento: no
  pisa lo que guardó otra pestaña u otra tabla con la misma clave. `grid.view` lee o aplica ese
  estado sin guardarlo; el menú se carga aparte.
- **Exportar a .xlsx.** Es un Excel de verdad: números, montos (con el símbolo de su moneda y
  decimales solo si los hay) y fechas como valores, cabecera fija y autofiltro. El generador no
  tiene dependencias y se carga solo al exportar. Con `source`, las filas se piden por bloques de
  5.000 (hasta el tope de una hoja de Excel); si el servidor falla, `exportXlsx()` se rechaza, y si
  la tabla sale del DOM a mitad de camino deja de pedir, no descarga nada y responde `0`. La
  hoja se arma por partes, sin una cadena gigante, y un texto de más de 32.767 caracteres (el tope
  de una celda de Excel) se recorta con «…».
- **Copiar sin fórmulas.** Un texto que empieza con `=`, `+`, `-` o `@` se copia con un apóstrofo
  delante (Excel lo pega como texto, no como fórmula); al pegarlo de vuelta en la tabla se quita.
- **Copiar como tabla.** Con varias celdas, Ctrl+C también deja una tabla HTML con los encabezados
  de las columnas y el formato de la tabla (montos, fechas, estados con su nombre, enlaces que
  siguen siendo enlaces): pegada en un correo o en un documento es una tabla, no texto con
  tabuladores. Los estilos van en línea y son sobrios (bordes finos, cabecera en gris, montos a la
  derecha, con la letra del destino). Excel y Sheets prefieren ese HTML: pegan la fila de
  encabezados, cada monto como número (`x:num`, `data-sheets-value`) y cada texto como texto, así
  que tampoco ahí nada se vuelve fórmula y «00123» conserva los ceros. Una sola celda se copia solo
  como valor. `toHTMLTable` arma la misma tabla para quien la necesite fuera de la grilla.
- **Cliente o servidor.** Con `rows`, todo pasa en el navegador. Con `source`, se pide por bloques
  al desplazarse, y el backend devuelve los agregados. En el servidor, el filtro de una columna
  espera 250 ms tras el último cambio antes de pedir. Si un bloque no llega, sale `nx-grid-error` y
  se vuelve a pedir más tarde (hacia 1 s, 2 s, 4 s… hasta 30 s, con una variación al azar de hasta
  la mitad hacia abajo: muchas pestañas que vieron caer al servidor no vuelven a la vez; con
  `Retry-After`, lo que pidió el servidor, hasta 10 min), hasta cinco intentos: con el servidor
  caído, la tabla no sigue pidiendo para siempre. Cada petición tiene plazo (`timeout`, en ms; 30 s
  por defecto): vencido, se corta y cuenta como la red caída (`status: 0`, se repite sola). Antes de
  la 0.20.0 un servidor que no contestaba dejaba «Cargando…» para siempre. Esos bloques vuelven a pedirse (otra tanda) al
  desplazarse o cuando llega bien otro bloque, y siempre con `refresh()`; si es el primero, la
  tabla lo dice con «Reintentar». Se guardan hasta 50 bloques: los más lejanos a la vista se sueltan. Cambiar la
  consulta o sacar la tabla del DOM corta lo que estaba en camino.
- **Un rechazo no se repite, y se explica** (0.17.0). Solo se vuelve a pedir solo lo que puede pasar
  solo: la red, el plazo vencido, un 5xx, un 408 o un 429. Otro 4xx (sin permiso, un filtro que el servidor no acepta) se dice
  una vez y espera a «Reintentar» o `refresh()`, ni siquiera al desplazarse. `nx-grid-error` trae
  `{offset, limit, error, status, message, body, attempt, retrying}`: `status` (0 sin respuesta),
  `message` (el `error` o el `message` del JSON del servidor, o `error` si no dijo nada), `body` (el
  JSON, o el texto), `attempt` (1 el primero: para avisar una sola vez por fallo) y `retrying` (si la
  tabla lo pedirá otra vez). Sin filas, el aviso pone lo que dijo el servidor debajo de «No se
  pudieron cargar las filas», y lo mismo se anuncia en la región viva (una vez por fallo: el aviso es
  una celda de la tabla, que el lector de pantalla no lee solo).
- **Una fila que cambió afuera no obliga a pedir la tabla entera** (0.17.0). `grid.patchRow(fila)`
  reemplaza la que tiene su `id` (según `row-key`), o la agrega si no estaba, y `grid.removeRow(id)`
  la quita. Con las filas en el navegador (`rows`, o `client-max` / `client-only` ya en el cliente)
  se recalcula todo: la búsqueda, los filtros, los conteos de las facetas y de los atajos, el orden,
  los grupos, los totales, la selección (una fila quitada sale de ella, con `nx-grid-selection`) y
  `shownIds`. Responden si lo que se ve quedó exacto: `false` quiere decir «pide otra vez»
  (`refresh()`). Con la consulta en el servidor, `patchRow` cambia la fila cargada en su lugar y
  responde `true` solo si no cambió ningún valor del que dependen el orden, los filtros, las
  facetas, los atajos, los totales o las barras (con una búsqueda o la matriz, siempre `false`; una
  fila no cargada, también); `removeRow` responde `false` (el total y las páginas cambian). Un atajo
  que es enlace con conteo del servidor también hace `false`: ese conteo solo lo sabe el servidor.
  Las marcas de edición y el historial para deshacer de esa fila se olvidan: lo que llega es lo
  guardado. Mientras la tabla trae el conjunto entero (`client-max` decidiendo si cabe, o un
  `refresh()` con las filas aquí) responden `false`: el cambio se ve ya y se vuelve a aplicar sobre
  lo que llegue (pudo leerse antes), y `refresh()` corta esa descarga y pide una que ya lo trae. La
  celda activa sigue a su fila (por su id) si el cambio la mueve de lugar. Con las filas aquí, un
  cambio no rehace lo que no depende de esa fila (el texto de búsqueda de las demás, el orden si no
  cambió su valor, los conteos de los atajos por diferencia): con 20.000 filas, unas tres veces
  menos trabajo por `patchRow`.

```js
// La ficha guardó: el servidor devolvió la fila como la devuelve `source`.
if (respuesta.fila && !grid.patchRow(respuesta.fila)) grid.refresh();
if (respuesta.quitada != null && !grid.removeRow(respuesta.quitada)) grid.refresh();
grid.addEventListener("nx-grid-error", (e) => {
  if (e.detail.status === 401) return irAlLogin();
  if (e.detail.attempt === 1) nxToast({ message: e.detail.message, tone: "danger" });
});
```
- **O que la tabla elija.** Con `source` y `client-max="20000"`, la primera página dice el total:
  si pasa del tope, sigue en el servidor sin pedir nada más; si cabe, trae la consulta completa una
  vez (`{offset: 0, limit: 20001, sort: null, filters: []}`) y sigue en el cliente, con conteos
  exactos, filtros al instante y agrupación. `grid.mode` dice dónde quedó. Si la primera página
  iba filtrada (una bandeja que abre en «Activo»), su total no es el del conjunto, y el conjunto
  puede no caber: la fuente contesta la consulta completa con las filas o, si ya sabe que son más
  que el tope, solo con su número, `{rows: [], total: N}`, sin leerlas. Con un `total` mayor que el
  tope, más filas que el tope o menos filas que su `total`, la tabla sigue en el servidor (y ese
  `total` es el número de «Todos»). Las filas traídas son
  una foto: `refresh()` las vuelve a pedir (y vuelve a mirar el total) sin soltar las que se ven
  (0.20.0): la tabla sigue en el cliente, con su desplazamiento y su celda activa, y `aria-busy`
  mientras viene la nueva; al llegar la reemplaza (si ya no cabe, pasa al servidor con la consulta
  de ahora; si falla, se quedan las de antes y sale `nx-grid-error` con `retrying: false`). Una
  descarga cortada (`refresh()`, otro `source`) que llega tarde se tira: nunca pisa a la nueva. Es opcional: sin
  `client-max` nada cambia. Un origen sin modo servidor (que solo sabe responder la consulta
  completa) también sirve: si la primera página trae filtros, búsqueda u orden (los recordados al
  volver a la página) y el origen la rechaza, la tabla prueba la consulta completa antes de dar el
  error y, si cabe, filtra aquí.
- **Un origen que solo sirve el conjunto entero: `client-only`** (0.17.0). Dicho de antemano, la
  tabla no prueba nada: la primera petición va sin filtros, búsqueda ni orden
  (`{offset: 0, limit: client-max + 1, sort: null, filters: []}`; sin `client-max`, hasta 20.000
  filas) y los filtros, los recordados también, se aplican aquí. Filtrar mientras llega no lo vuelve
  a pedir; `refresh()` lo pide otra vez entero (sin soltar lo que se ve, como arriba). Si llegan más
  filas que el tope, se toman las del tope y la tabla lo dice (0.20.0; antes solo la consola, y el
  recorte se presentaba como el total): un aviso bajo el conteo («Se muestran las primeras 20.000 de
  25.300 filas: los filtros y la búsqueda solo miran estas», `labels.truncated`), el total real en
  el conteo y en «Todos», la región viva y el evento `nx-grid-truncated` (`{shown, total}`; `total`
  es el del origen, o las filas que llegaron si dice menos). Sin `client-only`, `client-max` sigue
  como antes.
- **Atajos como segmentos (`segments`, o con `heading`).** Si no caben a lo ancho, se desplazan
  dentro de su barra: la página no se mueve de lado.
- **Barra horizontal también arriba.** Una tabla ancha lleva su barra de desplazamiento horizontal
  también encima de las columnas: la propia queda al pie de su caja y había que bajar hasta allá
  para moverla. Viene encendida; `top-scrollbar="false"` (`topScrollbar={false}` en Solid y en BDUI)
  la quita, y entonces la tabla se maqueta como antes. Es un espejo del scroller de la tabla, con un
  relleno del ancho de las columnas: aparece justo cuando no caben, en el mismo pase de maquetación
  (sin medir ni observar nada, y sin saltos al cargar). Es fina (4 px) y se ensancha a 8 px, más
  oscura, con el puntero encima o al arrastrar, dentro de una franja fija de 12 px que se puede
  agarrar entera; en Firefox es su barra fina nativa. Las dos se mueven juntas en proporción a sus
  recorridos, así que desde arriba se llega a la última columna aunque la barra vertical le quite
  ancho a la tabla (también en RTL). Va en su propia fila, solo sobre la tabla y al lado del panel
  «Filtros»: aparecer o irse no cambia el alto de la tabla. Si las columnas caben queda una franja
  vacía de 1 px, y en una pantalla táctil no se muestra (la tabla se desplaza con el dedo). Va con
  `aria-hidden` y fuera del orden del teclado (lo que se recorre es la tabla). Con `height="fill"`
  no se pone: la barra de abajo siempre se ve.
- **Alto del contenedor (`height="fill"`).** La tabla ocupa el alto de su contenedor y es lo único
  que se desplaza: para la tabla que es la página, donde la de abajo de la página no tiene por qué
  moverse. El contenedor tiene que tener alto (un flex en columna con alto, o un alto fijo). Cada
  pieza va en su fila (título, barra, selección, aviso, resultado, tabla, pie) y la tabla se lleva lo
  que sobra, sin medir nada; el panel «Filtros» se desplaza dentro de su alto. Si no cabe, la tabla
  no baja de `--nx-grid-fill-min` (240 px) y se desplaza la página. Con un número, `height` sigue
  siendo el alto en px del área con scroll.
- **Filas virtualizadas.** Solo existen en el DOM las filas visibles, y al desplazarse se reutilizan.
  En el cliente, 100.000 filas se filtran y ordenan en décimas de segundo (se ordenan una vez:
  filtrar o buscar no vuelve a ordenar); más allá, `source`. Con cientos de miles de filas del
  servidor, el alto de la tabla tiene un tope (el navegador no pinta más; 8 millones de píxeles,
  porque Firefox suelta la cabecera fija pasados ~8,9) y el desplazamiento se escala para que la
  última fila se alcance.
  Con pocas filas, las líneas de las columnas siguen hasta el fondo de la tabla (solo las
  verticales: no se dibujan filas vacías), sin agregar scroll; sin filas, el aviso queda limpio.
- **Selección y detalle.** `selectable` agrega casillas (Mayús para un tramo, Espacio con teclado,
  «seleccionar las n» filtradas); lo que la app ponga con `slot="bulk"` aparece junto al conteo.
  Una columna `link` abre el detalle (`nx-grid-open`, también con Enter) y `avatar` muestra las
  iniciales, cada persona con su color; `avatar: "neutral"` las pone todas en gris, para la columna
  que más se lee. Un enlace con avatar va en el color del texto (el acento vuelve al pasar el
  puntero): el círculo ya dice que es alguien, y la columna no se vuelve una lista de enlaces azules. Las iniciales salen de las dos primeras palabras del texto, que con dos nombres y
  dos apellidos son dos nombres: `initials` nombra la clave de la fila que las trae ya hechas
  (`{ key: "nombre", avatar: true, initials: "iniciales" }`, hasta tres letras). `grid.rows = grid.rows` recalcula tras cambiar filas por fuera.
- **Atajos (`presets`).** Tarjetas sobre la tabla, cada una con un filtro con nombre y su conteo
  sobre todos los datos (con `source`, el servidor lo manda en `presets` de la respuesta): `{id,
  label, hint?, filters, tone?, menu?}`. Tocar una aplica sus filtros, y otra vez vuelve a los de antes; la
  del filtro que se está viendo queda marcada (`aria-pressed`). Con `tone` (`info`, `success`,
  `warning`, `danger`) el conteo va en ese color y, marcada, la tarjeta también: para el atajo que
  señala algo por resolver, no para todos. Con `menu: true` el atajo no es tarjeta: va en el menú
  «Vistas», en el grupo «Seguimiento» (`labels.viewTracking`), sin conteo (ni la tabla lo cuenta ni el
  servidor tiene que mandarlo), y se marca y se quita igual. Con atajos de menú, «Vistas» aparece
  aunque no haya `views-storage`, y entonces solo trae ese grupo. Con `href`, el atajo lleva a otra
  página en vez de filtrar: es un `<a href>` de verdad (Ctrl/⌘+clic, el router de la app), con ↗,
  que nunca queda marcado; su número solo lo manda el servidor (en `presets` de
  la respuesta, también cuando la tabla pasa a contar en el navegador con `client-max`), porque no
  hay filtro con qué contarlo. Va bien al final, después de los que filtran.
- **Título (`heading`).** La tabla que es la página lleva su título en la primera fila, y los atajos
  pasan a ser un filtro segmentado debajo de él: «Todos» (`labels.presetsAll`) y uno por atajo, cada
  uno con su conteo en una pastilla (gris, o del tono del atajo), excluyentes, como pestañas que no salen de la página. Pulsar el marcado lo
  quita (vuelven los filtros de antes de tocarlo). Lo presionado dice la verdad de lo que se ve
  (0.20.0): un atajo, si los filtros son los suyos; «Todos», solo sin ningún filtro (su número es el
  del conjunto sin filtros). Con otros filtros (los de arranque de la app, uno puesto a mano) no hay
  ninguno presionado, y pulsar «Todos» los quita todos. Una tabla que arranca filtrada («Activo») y
  quiere ese filtro presionado lo declara como un atajo con los mismos filtros. La línea corta (`hint`) sale al pasar el mouse. Los atajos que llevan a otra
  página (`href`) van después, como enlaces con su número y ↗. Si no caben, se desplazan de lado.
  `heading-level` (`headingLevel`) es el nivel del título: 2 por defecto, 1 si es el de la página.
  La letra y el cuadro del ícono son `.nx-page-title` (tokens.css), los mismos de
  `<nx-page-header>`; el tamaño sale de `--nx-page-heading-size` (22 px), y
  `--nx-grid-heading-size` cambia sólo el de la tabla. `heading-icon` (`headingIcon`) pone un ícono
  del registro junto al título, en un cuadro con `--nx-primary-gradient` (el del módulo: `users` en
  Empleados); un nombre que no está registrado no pinta nada. El velo del acento detrás del título
  no es de la tabla: lo lleva la página (`data-nx-page`, ver «Paletas»).
- **Segmentos sin título (`segments`).** Cuando el título de la página lo pone la cabecera
  (`<nx-page-header>`), la tabla no lleva otro: `segments` pinta los atajos como el mismo filtro
  segmentado («Todos» y uno por atajo, con su conteo) en la primera fila, sin título. Sin título ni
  `segments`, los atajos son tarjetas.
- **Sin agrupar (`no-group`).** Quita «Agrupar por» y no agrupa aunque `group-by` o una vista
  guardada lo pidan: para una tabla cuyas filas se leen una a una, como una bandeja.
- **Puntos de color (`dot`).** Una columna con `dot: true` muestra un punto antes de cada valor en vez
  de la píldora: para clasificar sin gritar (el tipo de contrato, la sede). El color es el `tone` de
  la opción o, sin tono, uno de ocho por el lugar de la opción en `options` (con `options`, ninguno se
  repite hasta la novena; un valor que no está en ellas toma su color del texto, y ahí sí pueden
  coincidir). El mismo punto va en «Filtros», en la lista del filtro de la columna y en el chip de un
  filtro con un solo valor. Sin `dot`, las opciones con tono siguen en píldora en la celda (para lo
  que pide atención: «Sin asignar» en `warning`), y llevan su punto en los filtros y en el chip.
- **Matriz (`matrix`, `layout`).** Con `matrix`, la barra ofrece «Tabla | Matriz» (`labels.layout`,
  `layoutTable`, `layoutMatrix`). La matriz ocupa el lugar de la tabla, con su mismo alto (se ve una
  cosa a la vez; con pocas filas, las líneas de sus columnas siguen hasta el fondo): cruza dos columnas de pocos valores (`{"rows":"area","cols":"estado"}`) y en cada
  cruce dice cuántas filas hay o, con `agg: "sum"` o `"avg"` y `value`, la suma o el promedio de una
  columna numérica, con los totales de cada fila, de cada columna y el general (el de un promedio se
  pondera por sus filas). Solo salen los valores con filas, como en el panel de filtros: las opciones
  declaradas en su orden y los demás valores de más a menos filas, con «(Sin dato)» al final. Arriba, la persona elige las dos columnas
  (las de pocos valores: con `options` o las del panel de filtros, salvo las `facet: false`, y las nombradas), las intercambia y
  elige qué mostrar; `matrix` dice lo que quedó. `matrix` vacío o `true`: las dos primeras que se
  puedan cruzar. Un cruce vuelve a la tabla con esos dos filtros puestos (como chips, emite
  `nx-grid-filter`); un encabezado o un total, con el de su columna (el otro eje se queda como
  estaba); el total general, sin cambiar los filtros. Volver con «Matriz» quita lo que puso ese clic
  (si sigue igual: lo que la persona cambió a mano se queda) y la matriz se ve como estaba: tocar un
  cruce es consultarlo. Asignar `filters` o aplicar una vista olvida el clic. La matriz muestra las mismas filas que la
  tabla: la búsqueda y todos los filtros, también los de sus dos columnas (filtrar «Cali» deja solo
  esa fila), así que su total es el de la tabla. Es una sola parada de
  Tab; dentro, las flechas, Inicio y Fin. En la matriz no se ven la selección, el pie ni los botones
  que solo sirven en la tabla. «Exportar» baja la matriz como se ve (`filename` con «-matriz»): el
  eje de filas en la primera columna, «Total» a la derecha y abajo (fuera del autofiltro), números de
  Excel con el formato de moneda si suma o promedia montos; un cruce sin filas es 0, o vacío en un
  promedio. `nx-grid-export` dice `layout`; el aviso, `labels.exportedMatrix`. `layout="matrix"` la abre; una vista guardada recuerda si se veía la
  matriz y cuál (`layout`, `matrix` en `GridView`). Pasar de una a otra emite `nx-grid-layout`
  (`{layout, matrix}`). Con `source`, la tabla la pide aparte (`limit: 0`, `matrix` en la petición,
  con la búsqueda y todos los filtros) y el servidor responde `matrix`: un cruce por par con filas
  (`{row, col, value, count?, rowLabel?, colLabel?}`; ver el protocolo). Su código se carga al
  pasar a «Matriz» (~4 KB). Textos: `labels.matrixRows`, `matrixCols`, `matrixSwap`, `matrixShow`,
  `matrixCount`, `matrixSum`, `matrixAvg`, `matrixTotal`, `matrixBlank`, `matrixCell`,
  `matrixNone`, `matrixHint`. Sin dos columnas que cruzar, el selector no aparece.
  `matrixCells(filas, matriz)` calcula
  los cruces igual que la tabla (sirve de referencia para el servidor).
- **El total, con los filtros.** «**9.704** filas» (o «12 de 9.704 filas» filtrando en el
  navegador) va al principio de la fila de los filtros puestos, con un solo «Limpiar todo» y
  «Guardar como vista». El pie queda para los totales de los montos y las cuentas de un rango
  marcado, y no ocupa nada si no tiene ninguno. `labels.rows` y `labels.of` nombran las filas
  («{n} empleados»), con «singular|plural» si hace falta («{n} desprendible|{n} desprendibles»;
  `of` elige por el total).
- **Sin filas.** Sin datos (nada filtrado ni buscado), la tabla dice `labels.noRows` («No hay
  filas»): ahí va lo que la app quiera decir («Carga el catálogo con la carga masiva»). Si son los
  filtros o la búsqueda los que no dejan ninguna, dice `labels.empty` y ofrece aflojarlos.
- **Enlaces de verdad (`href`).** Una columna con `href: "url"` (la clave de la fila que trae la
  dirección) pinta un `<a href>` en las filas que la traen: Ctrl/⌘+clic o la rueda abren otra
  pestaña, el clic derecho da el menú del navegador (copiar el enlace) y un router de la app lo
  intercepta como cualquier enlace. Abrir la fila (Enter, doble clic, el segundo toque) lo sigue con
  ese mismo clic, en vez de emitir `nx-grid-open`. Con `newTab`, `target="_blank"` y
  `rel="noopener noreferrer"`. Una dirección que no es segura (`javascript:`, `data:`) no se pinta:
  la celda queda como `link`. El enlace va fuera del orden del Tab (la tabla sigue siendo una sola
  parada).
- **Columnas fijas (`sticky: true`).** La columna no se va al desplazar la tabla a lo ancho (el
  nombre de la persona en una tabla con muchas columnas). Las fijas van primero, en su orden, aunque
  lleguen en medio, y la de las casillas (`selectable`) se fija con ellas. Son opacas, y la última
  lleva una línea más marcada, donde las demás pasan por debajo. El teclado no deja la celda activa
  tapada. Una etiqueta de grupo que ocupa varias columnas no se fija, y todas fijas es ninguna. Si
  la tabla mide menos de 640 px no se fija nada: taparía casi todo.
- **En el celular, una lista (`narrow`).** Cuando el componente mide menos de 480 px, cada fila es
  un renglón de dos líneas: el título arriba (con su círculo si la columna lleva `avatar`), dos
  datos debajo separados por «·», y a la derecha un estado o un monto y, debajo, un dato con su
  punto. El renglón mide 60 px fijos, así que la virtualización es la misma y hay menos nodos que en
  la tabla (cinco datos por fila, no todas las columnas). Qué columna va en cada lugar lo dice `list`
  en la columna: `"title"`, `"meta"` (hasta dos), `"end"` o `"end-meta"`; si alguna lo trae, van
  solo esas. Si ninguna, la tabla elige: el título es la columna fija (`sticky`), la del avatar o
  la del enlace, o la primera de texto; a la derecha, el primer estado (`status`, o una lista con
  tono en cada opción: una columna de nombres con «Sin asignar» en ámbar no cuenta) y el primer
  punto (`dot`); debajo, las dos primeras columnas de texto que quedan. Solo cuentan las columnas a
  la vista. Un toque abre la fila (`nx-grid-open`); con `href`, el renglón es el enlace.
  Con `selectable`, el círculo es la casilla y, con algo marcado, tocar una fila la marca (como en
  el correo del celular). Sin cabecera, se ordena con «Ordenar por» y su flecha en la barra; el
  grupo es un renglón con sus subtotales que se pliega tocándolo. «Filtros» se abre como una hoja
  desde abajo (un `<dialog>` modal, con su propio desplazamiento y «Ver N filas» al pie; también se
  cierra tocando fuera o con Escape), así la lista no queda reducida a una franja; al pasar a lista
  el panel se cierra, y si la tabla se ensancha con la hoja abierta, queda abierto en su lugar. La
  barra queda con lo que se usa en un celular: sin «Tabla | Matriz» (no hay matriz en la lista; al
  volver a la tabla sigue como estaba), Vistas, Exportar ni «Guardar como vista». La lista no edita, no marca rangos ni pega (lo que se editaba en la tabla
  se guarda al pasar a lista) y no muestra Deshacer ni Rehacer; las acciones de fila van al final
  del renglón. Teclado: ↑/↓, Re Pág/Av Pág, Inicio y Fin; Enter abre, Espacio marca. Vuelve a ser
  tabla desde 496 px (el margen evita que cambie una y otra vez justo en el borde) y la fila de
  arriba sigue arriba al cambiar. `narrow="table"` (también en Solid y BDUI) la deja como tabla,
  para las que se llenan celda por celda; el atributo `data-list` dice cuál se ve.
- **Acciones de fila (`actions`).** Botones en una columna fija a la derecha, opaca, que no se
  filtra, no se busca, no se exporta y no está en «Columnas». Cada acción tiene `key` y `label`;
  con `icon` (del registro) queda solo el ícono, con su nombre en `aria-label` y `title`; `tone:
  "danger"` para lo que borra. Un botón emite `nx-grid-action` (`{action, id, row}`); con `href`
  (la clave de la fila con la dirección) es un enlace, con `newTab` y `download` si hacen falta, y
  no emite nada. `when` nombra la clave de la fila que dice si aplica (`false`, `0`, `""`, `"0"` o
  `"false"`, no). Con el teclado, las acciones de la fila salen primero en el menú de la celda
  (Mayús+F10 o la tecla de menú, también con el clic derecho). Tocarlas deja el foco en la tabla.
- **Con el dedo.** Un toque marca la celda y otro toque sobre la misma la edita o abre la fila,
  como el doble clic (que en iOS no llega). La pulsación larga abre el menú de la celda. Arrastrar
  desplaza la tabla (no marca un rango) y, al llegar a su final, sigue la página. En una pantalla
  angosta los botones de la barra quedan solo con su ícono y el filtro de una columna sube como hoja
  inferior sin abrir el teclado; los campos van a 16 px, para que Safari no haga zoom al enfocarlos.
  Pintada en el servidor (SSR), la tabla guarda su alto hasta que carga el JS.
- **Locale.** Números, montos, fechas, lo que se escribe en una celda y el orden alfabético salen
  de `Intl` con `locale` («es-CO», «en-US», «pt-BR»…; por defecto, el `lang` de la página). Un
  `currency` ISO («COP», «USD») usa el formato de moneda del locale. Los textos de la interfaz van
  aparte, en `labels`. Los números de las filas deben llegar como `number`: un texto con punto y
  grupos de tres («1.250», un `Decimal` serializado con tres decimales) se lee como miles (1250);
  como texto, sirve con coma decimal («1,25») o sin esa ambigüedad («0.125», «1250.5»).

```js
grid.columns = [
  { key: "oc", label: "Pedido" },
  { key: "estado", label: "Estado", type: "status", options: [{ value: "pend", label: "Pendiente", tone: "warning" }] },
  { key: "fecha", label: "Fecha", type: "date" },
  { key: "monto", label: "Monto", type: "money", editable: true },
];
grid.rows = pedidos; // o grid.source = "/compras/pedidos/buscar"
grid.addEventListener("nx-grid-change", (e) => grid.save(e.detail.changes, guardar(e.detail.changes)));

// Horas de un proceso: «Faltante» si se salta un paso, en ámbar si va antes del anterior.
grid.columns = [
  { key: "finca", label: "Finca" },
  { key: "caja", label: "Primera caja", type: "time", editable: true, sequence: "empaque" },
  { key: "salida", label: "Salida", type: "time", editable: true, sequence: "empaque" },
  { key: "avance", label: "Avance del día", type: "timeline", sequence: "empaque" },
];

// Enlace por fila y acciones (cada fila trae `detalle_url`, `pdf_url` y `anulable`).
grid.columns = [{ key: "oc", label: "Pedido", href: "detalle_url" }, ...];
grid.actions = [
  { key: "pdf", label: "PDF", icon: "file-text", href: "pdf_url", newTab: true },
  { key: "anular", label: "Anular", tone: "danger", when: "anulable" },
];
grid.addEventListener("nx-grid-action", (e) => anular(e.detail.id));
```

```
source       POST {offset, limit, sort, filters, search?} → {rows, total, histograms?, facets?, totals?}
matriz       POST {offset: 0, limit: 0, sort, filters, search?, matrix: {rows, cols, agg, value?}}
             → {rows: [], total, matrix: [{row, col, value, count?, rowLabel?, colLabel?}]}
filtro       {key, op:"in"|"notIn", values} · {key, op:"range", min?, max?, rel?} · {key, op:"contains", value}
```

La matriz es un `GROUP BY` de sus dos columnas con los filtros que llegan, los mismos de la tabla
(también los de esas dos): un cruce por par con filas, `value` el conteo (`agg: "count"`), la suma o el promedio de
`value` (otra columna), y `count` las filas del cruce (con `avg`, las que tienen número: sin él, los
totales de un promedio van con «—»). `""` es «sin dato». Si el valor es un código (el id de una
subdivisión), `rowLabel`/`colLabel` traen el nombre; tocar el cruce filtra por el código.

Si el servidor tiene un tope por página menor que `limit`, puede mandar menos filas: al desplazarse y
al exportar, la tabla sigue pidiendo desde donde quedó hasta `total`. La exportación toma la consulta
al empezar (filtrar mientras exporta no mezcla dos consultas) y se dice al terminar, también si falla.

`source` solo se usa si es del mismo origen (o de uno permitido con `allowOrigins`): las filas no salen hacia un tercero. En modo servidor, «seleccionar las n» y las
acciones en lote alcanzan solo las filas de la consulta actual; sin `row-key`, una marca por
posición se pierde al cambiar de filtro u orden. `row-key` se puede cambiar en cualquier momento (los
id se rehacen, y se pierden las marcas y el historial; sin el atributo la clave es `id`, así que
`row-key="id"` no cambia nada); si un id se repite, esa fila se identifica por
su posición y se avisa en la consola. Las filas se guardan sin prototipo: una columna `constructor`
lee lo que trae la fila, no `Object`.

| | |
|---|---|
| Propiedades / atributos | `columns`, `rows`, `source`, `client-max`, `client-only`, `timeout` (ms; 30.000), `label` (el `aria-label` de la tabla; sin él, `heading`), `filters`, `presets`, `sort`, `search`, `view`, `views-storage`, `views`, `group-by`, `no-group`, `facets-open`, `top-scrollbar`, `narrow` (`list` / `table`), `accents`, `search-min-chars`, `actions`, `height` (px o `fill`), `heading`, `heading-icon`, `heading-level`, `matrix`, `layout`, `row-key`, `filename`, `locale`, `selectable`, `selected`, `labels` |
| Métodos | `clearFilters()`, `applyFilters(filtros)` (como si los pusiera la persona: emite `nx-grid-filter`; el setter `filters` no emite), `openFilter(key)`, `applyView(id)`, `activeView`, `exportXlsx()`, `removeColumn(key)`, `refresh()`, `patchRow(fila)` → si quedó exacto, `removeRow(id)` → si quedó exacto, `undo()`, `redo()`, `canUndo`, `canRedo`, `save(changes, promesa)` → si se guardó, `pendingSaves` |
| Solo lectura | `count` (cuántas filas pasan), `selectedRows`, `mode` (`client` / `server`), `shownIds`: los `id` (según `row-key`) de las filas que pasan la búsqueda y los filtros, en el orden en que se ven (agrupada, grupo por grupo, también las de un grupo plegado). Para el «anterior / siguiente» de una ficha abierta desde una fila (`<nx-dialog nav>`) sin repetir los filtros ni el orden en la app. Con `source`, solo los de las filas ya cargadas, en ese orden |
| Eventos | `nx-grid-filter`, `nx-grid-change` (cancelable), `nx-grid-columns` (`{columns, hidden, widths}`: la persona cambió las columnas visibles o un ancho, o `removeColumn()`), `nx-grid-selection`, `nx-grid-open`, `nx-grid-action` (`{action, id, row}`), `nx-grid-views`, `nx-grid-export` (`{ok, count, filename, layout, error?}`), `nx-grid-error` (`{offset, limit, error, status, message, body, attempt, retrying}`, con `source`), `nx-grid-truncated` (`{shown, total}`: `client-only` recortó lo que mandó el origen), `nx-grid-layout` (`{layout, matrix}`) |

## `<nx-dialog>`, `nxToast()` y `nxConfirm()`

Cuatro formas de hacer lo que hoy se hace con un modal, cada una para su caso:

- **A · El modal que nace del botón.** `<nx-dialog>` se expande desde el botón que lo abrió y
  vuelve a él (View Transitions; sin ellas, un fundido). En móvil es una hoja desde abajo que se
  arrastra para cerrar. Si hay cambios sin guardar, avisa dentro del propio diálogo en vez de
  perderlos: lo que cierra la persona pasa por el aviso; lo que cierra la app con `close()`, no.
  Buscar o filtrar dentro de un `<nx-select>` o una `<nx-grid>` no cuenta como cambio (sus
  controles de consulta llevan `data-nx-ephemeral`, y el diálogo ignora lo que venga de ahí);
  elegir un valor (el `change` de `<nx-select>`) o editar una celda (`nx-grid-change`) sí.
  Un `<nx-form>` de adentro lleva su propia cuenta (`dirty`: escribir y borrar no es un cambio) y
  el diálogo la suma a la suya, también la de una pestaña oculta: guardar una pestaña (la app le
  vuelve a asignar `values` y pone `dialog.dirty = false`) no deja sin aviso a otra con cambios. Al
  abrirse, al «Descartar» y al pasar de registro, los formularios quedan limpios (`markClean()`).
  Un `<nx-uploads>` de adentro también lleva la suya: lo pendiente son los archivos que no se
  cargaron, no haberlos elegido (su `<input type="file">` no pone la marca del diálogo).
  Para negarse a cerrar mientras guarda, la app cancela `nx-dialog-beforeclose`, que sale antes del
  aviso de cambios; `nx-dialog-close` sale después, cuando ya se va a cerrar.
- **B · Paneles apilados.** `mode="panel"`: cada nivel se apila sobre el anterior (pedido →
  proveedor → factura), con migas para volver, y la página sigue a la vista. Con `url` (del mismo
  origen; si no, se ignora), «atrás» del navegador cierra el nivel de arriba. Al cerrarse quita su
  entrada del historial solo si sigue siendo la de arriba: si la app navegó desde el diálogo, no
  deshace esa navegación.
- **C · Deshacer en vez de confirmar.** `nxToast({ message, undo: true })`: la acción ocurre al
  instante y se puede deshacer mientras corre el tiempo (con el botón o Ctrl+Z). La promesa dice
  si se deshizo; si no, la app confirma en el backend.
- **D · Confirmación con impacto.** `nxConfirm({ heading, impact })`: el backend describe las
  consecuencias antes de actuar (una lista, o en streaming como la IA) y puede bloquear la acción
  con un motivo. Lo destructivo se confirma manteniendo pulsado el botón (`<nx-button hold>`).

El diálogo es el propio elemento en la capa superior (Popover API): el contenido del autor no se
mueve, así que la hidratación de Solid no se rompe. Se comporta como modal: `aria-modal`, foco
atrapado y devuelto a quien lo abrió, Escape, fondo que bloquea y scroll de la página bloqueado.
El clic en el fondo cierra, salvo lo que se pulsa mientras abre o en sus primeros 300 ms y el
segundo clic de un doble clic: un doble clic sobre el botón que abre un `nxConfirm` no lo cierra solo.
Tab sigue el orden en que se ve (cabecera, cuerpo, pie) y da la vuelta en los extremos; una fecha
se recorre por sus segmentos, y lo de adentro de un hijo con `tabindex="-1"` sigue en el recorrido.

```html
<button popovertarget="nuevo">Nuevo pedido</button>  <!-- o: const valor = await nuevo.show() -->
<nx-dialog id="nuevo" heading="Nuevo pedido">
  <form method="dialog">…<button value="guardar">Guardar</button></form>
  <div slot="footer"><button data-nx-close>Cancelar</button></div>
</nx-dialog>
```

```js
ocultar(fila);
if ((await nxToast({ message: "OC-2291 anulada", undo: true })) === "undo") mostrar(fila);
else anular(fila);

if (await nxConfirm({ heading: "Anular OC-2291", impact: "/compras/oc/2291/impacto" })) anular();
// {"type":"impact","label":"2 recepciones","detail":"se revierten","tone":"warning"}
// {"type":"block","message":"Ya tiene un pago"} · {"type":"note","message":"…"} · {"type":"done"}
```

| | |
|---|---|
| `<nx-dialog>` | `heading`, `description`, `mode` (`modal` / `panel`), `size` (`sm` / `md` / `lg` / `full`), `persistent`, `url`, `open`, `dirty` (la marca propia O algún `<nx-form>` de adentro con `dirty`, también en una pestaña oculta, O un `<nx-uploads>` con archivos sin cargar; `dirty = false` solo quita la marca propia), `loading` (la espera común mientras llega el registro), `labels` · `show(origen?)` → promesa con el valor, `close(valor?)` → si cerró · `nx-dialog-beforeclose` `{reason, value}` (cancelable, en todo intento de cierre y ANTES del aviso de cambios: la app se niega ahí mientras guarda), `nx-dialog-close` `{reason, value}` (cancelable, cuando ya se va a cerrar), `nx-open-change` · mientras está arriba, el fondo queda `inert` (no los avisos ni la paleta) · cabecera de ficha (`avatar`, `badge`, `badges`, `nav`, `actions`): ver [La ficha lateral](#la-ficha-lateral-nx-tabs-nx-fields-nx-notice-y-nx-badge) |
| `nxToast()` | `{message, tone?, undo?, action?, duration?, signal?}` → `"undo"`, `"action"`, `"timeout"` o `"dismiss"`. Abortar `signal` lo cierra con `"dismiss"`. El mismo aviso (texto, tono y acción; sin `undo`, que confirma cada acción) pedido otra vez mientras se ve no se apila: el que está vuelve a empezar su tiempo y la nueva promesa termina con él (abortar el `signal` de una llamada la termina a ella, y cierra el aviso si nadie más lo espera). Se pausa con el mouse o el foco encima; al cerrar la página, los pendientes terminan como `"timeout"`. Un `tone` desconocido es neutro; `duration` se acota a lo que acepta `setTimeout` (0 = hasta cerrarlo; por defecto 5 s, 7 s con `undo`, y un error, `tone: "danger"`, hasta cerrarlo con su ×). Cada aviso se anuncia una vez, en una región viva aparte de la lista (de alerta si es un error) |
| `nxConfirm()` | `{heading, message?, impact?, body?, confirmLabel?, tone?, hold?, failOpen?}` → `true` / `false`. Con `impact` como URL (mismo origen o `allowOrigins`) falla cerrado: si hay un error de red o del servidor, un evento `error` o el stream termina sin `done`, no se puede confirmar; `failOpen: true` deja confirmar igual, con el aviso a la vista |
| `<nx-button hold>` | Mantener pulsado (ms, 1000 por defecto) para activarlo; con teclado, mantener Enter o Espacio |

## `<nx-agent>` (AG-UI)

Un agente que actúa, no solo responde. Conversa en varios turnos y muestra lo que hace: pasos,
herramientas del backend y razonamiento, con el mismo pintado de `<nx-ai-answer>`. Mueve la pantalla
que la persona está viendo: con `for`, filtra y selecciona en esa `<nx-grid>`. Antes de cambiar
datos pide aprobación con el impacto a la vista, y lo reversible se puede deshacer mientras corre
el tiempo.

Habla [AG-UI](https://docs.ag-ui.com). Hace un POST de un `RunAgentInput`
(`threadId`, `runId`, `state`, `messages`, `tools`, `context`) y lee los eventos en SSE o NDJSON.
Sirve cualquier backend AG-UI: CopilotKit, Microsoft Agent Framework, AWS Bedrock AgentCore o uno
propio. La «cabina» son herramientas del navegador que el agente llama y el componente atiende;
la respuesta vuelve como mensaje `tool` en la corrida siguiente.

| Herramienta | Qué hace | Devuelve |
|---|---|---|
| `nx_confirm` | Tarjeta de aprobación con impacto (`tone: "danger"` → mantener pulsado) | `{approved}` |
| `nx_ask` | Pregunta con opciones o texto libre | `{answer}` |
| `nx_notify` | Un resultado; con `undo`, espera 7 s por si la persona lo deshace | `{undone}` |
| `nx_show` | Pinta un componente de nx32-elements (nodo BDUI, con su lista de props permitidas). Nunca pasan las props con URL (`endpoint`, `action`, `source`, `*Endpoint`, `*Source`, `*Url`…); con `show="Trend, Grid"`, solo esos componentes | `{shown}` |
| `nx_tour` | Un recorrido guiado sobre la pantalla («¿cómo…?»): cada paso señala un elemento. Los `[data-tour]` visibles viajan en el contexto para que el modelo sepa qué puede señalar | `{completed, step}` |
| `nx_grid_filter`, `nx_grid_select` | Filtra o selecciona en la tabla de `for` (y la tabla viaja como contexto) | `{rows}`, `{selected}` |

```html
<nx-grid id="personas" selectable></nx-grid>
<nx-agent for="personas" endpoint="/ia/agente"></nx-agent>
<script>
  agente.tools = [{ name: "crear_tarea", description: "Crea una tarea", parameters: { type: "object", properties: { titulo: { type: "string" } } } }];
  agente.addEventListener("nx-agent-tool", (e) => {
    if (e.detail.name !== "crear_tarea") return;
    e.preventDefault();
    crearTarea(e.detail.args).then((t) => e.detail.respond({ id: t.id }));
  });
</script>
```

| | |
|---|---|
| Propiedades / atributos | `endpoint`, `for`, `heading`, `placeholder`, `suggestions`, `tools` (con `confirm`), `show` (componentes que `nx_show` puede pintar; sin él, todos los registrados), `context`, `state`, `labels` · `messages`, `threadId`, `running` (lectura) |
| Métodos | `send(texto)`, `stop()`, `reset()` |
| Eventos | `nx-agent-tool` (herramientas de la app), `nx-agent-send` (ajustar la entrada), `nx-agent-state`, `nx-agent-custom`, `nx-agent-event` (cada evento AG-UI) |

**`nxTour(pasos)`** (`nx32-elements/tour`) es el mismo recorrido, para cualquier app (una bienvenida, una
novedad): ilumina el elemento de cada paso, oscurece lo demás y pone al lado una tarjeta con título
y texto. `Enter`/`→` avanza, `←` vuelve y `Escape` termina; el foco vuelve a donde estaba. Mientras
se escribe en un campo de la página, las flechas y `Enter` son del campo. Solo muestra: no hace
clic ni cambia nada.

```js
import { nxTour } from "nx32-elements/tour";
const { completed } = await nxTour([
  { target: "#nuevo", title: "Crea un pedido", text: "Empieza aquí." },
  { target: "[data-tour=filtros]", title: "Filtra", text: "Escribe en tus palabras." },
]);
```

Nada que cambie datos ocurre en el navegador: las herramientas de la cabina solo muestran,
preguntan y mueven la pantalla. Escribir datos lo hace el backend, después de la aprobación.

Una herramienta de la app que cambia datos lleva `confirm: true` (o `{title, detail, tone:
"danger"}`). El componente pide la aprobación con su propia tarjeta antes de despachar
`nx-agent-tool`, sin depender de que el modelo llame a `nx_confirm`. Si se rechaza, el modelo
recibe `{declined: true}`. `confirm` no viaja al backend. **El backend debe revalidar igual:** el
historial (con `{approved: true}`) lo arma el navegador. Detener con una tarjeta pendiente la cierra
(«Cancelado») y le responde `{cancelled: true}` a esa llamada, para que el historial siga siendo
válido. `endpoint`: mismo origen (o `allowOrigins`). El hilo no es una región viva: mientras corre
lleva `aria-busy`, y al terminar la respuesta se anuncia una vez.

## `<nx-command>`

La paleta de comandos (⌘K / Ctrl+K). Una sola caja para ir a cualquier pantalla, encontrar un
registro, ejecutar una acción y, si nada de eso responde, preguntarle al asistente. Junta varias
fuentes, todas JSON:

- `items`: entradas propias `{label, href?, group?, hint?, keywords?, icon?, shortcut?, children?, data?}`.
  Con `href` es un `<a>` de verdad (el router de la app lo intercepta; ⌘/Ctrl + Enter abre otra
  pestaña); con `children` abre un submenú; sin ninguno de los dos, avisa con `nx-command-select`.
- `menu="id"`: las pantallas de un `<nx-sidemenu>`, con su ruta como pista («Ventas › Pedidos»).
- `account="id"`: las acciones de un `<nx-account>` (tema, paleta, empresa, idioma, salir…); las
  ejecuta la propia cuenta al oír `nx-command-select`. Si la cuenta cambia con la paleta abierta, se ven
  enseguida.
- `source="/url"`: registros del servidor mientras se escribe (`GET /url?q=…` → entradas, o `{items}`).
- `agent="id"`: lo que se escribe se le puede preguntar a ese `<nx-agent>`.

Busca sin tildes ni mayúsculas, en el nombre, la pista y las palabras clave, y también por
iniciales («np» → «Nuevo pedido»). Aprende: lo que se elige seguido sube (cada semana pesa la
mitad) y sin escribir nada aparece en «Recientes». Eso se recuerda en `localStorage`, solo en ese
navegador (`storage="none"` lo desactiva). Se guarda solo `{id, label, href, icon, group}`, nunca
`data` ni `hint`. Los registros de `source` no se guardan. Un reciente se muestra solo si sigue en
la paleta (`items`, sus submenús o `menu`). En un equipo compartido, la clave debe incluir al
usuario (`storage="nx-command:ana"`); al cambiar la clave, lo del anterior deja de verse. `source`
va al mismo origen (o `allowOrigins`). Un `hotkey` sin modificador (`"/"`) no se atiende mientras se
escribe en un campo, tampoco en la caja de la paleta. El atajo compara el carácter: «/» vale aunque
el teclado lo escriba con Shift (Shift+7 en español), y una letra vale por su tecla física con una
distribución no latina. Cuántos resultados hay, «Sin resultados» o «Buscando…» se anuncian al lector
de pantalla. En un submenú, la miga de arriba vuelve con un clic (con el teclado, Escape o Backspace) y
la caja se describe como «En: Cambiar paleta» (`labels.where`). El elemento es la capa superior (Popover API): `<button popovertarget="cmd">` la abre
sin JS.

```html
<button popovertarget="cmd">Buscar… ⌘K</button>
<nx-command id="cmd" menu="nav" source="/buscar" agent="asistente"></nx-command>
<script>
  cmd.items = [
    { id: "nuevo", label: "Nuevo pedido", group: "Acciones", keywords: ["crear"], shortcut: "N" },
    { id: "tema", label: "Cambiar tema", children: [{ id: "claro", label: "Claro" }, { id: "oscuro", label: "Oscuro" }] },
  ];
  cmd.addEventListener("nx-command-select", (e) => ejecutar(e.detail.item.id));
</script>
```

| | |
|---|---|
| Propiedades / atributos | `items`, `menu`, `account`, `source`, `agent`, `hotkey` (`"mod+k"`; `"none"` lo quita), `placeholder`, `limit`, `storage`, `labels` |
| Solo lectura | `open`, `query` |
| Métodos | `show(q?)`, `hide()`, `clearHistory()` |
| Eventos | `nx-command-select` `{item, query, newTab}` (cancelable: no navega y la paleta sigue abierta), `nx-command-ask` `{query}` (cancelable), `nx-open-change` `{open}` |

## `<nx-explain>`

«¿De dónde sale este número?». Envuelve una cifra; al pulsarla se abre su desglose, que el backend
transmite: la fórmula término a término, la comparación con otro período, las fuentes y una
explicación breve. Un término con `explain` se abre en su propio desglose, y así hasta el documento
de origen (con migas para volver; `Esc` vuelve un nivel).

Comprueba lo que muestra: si los términos (sumas y restas) no dan la cifra, lo dice con los dos
valores. Una cifra que se puede auditar con un clic es una cifra en la que se confía.

```
{"type":"value","label":"Total factura FE-10482","value":10601500,"format":"money","currency":"COP"}
{"type":"term","label":"Subtotal","value":9100000,"source":"fe","explain":"/explicar/subtotal?f=10482"}
{"type":"term","label":"IVA 19 %","value":1729000,"detail":"19 % de $ 9.100.000"}
{"type":"term","label":"Retención en la fuente","value":227500,"op":"-","href":"/retenciones/88"}
{"type":"compare","label":"agosto","value":9280000,"better":"down"}     → «▲ 14,2 % vs. agosto», en rojo
{"type":"source","id":"fe","title":"Factura electrónica FE-10482","href":"/…"}
{"type":"text","delta":"Sube por el precio de la lámina[^fe]."}
{"type":"note","label":"cruzada con la OC-2291","tone":"success"}
{"type":"done"}
```

`op` es `+` (por defecto), `-`, `×`, `÷` o `=` (subtotal, no suma); `format` es `money`, `number` o
`percent` (0,19 = 19 %); `total` fija contra qué se comprueba (por defecto, la cifra). Sin servidor,
`explanation` recibe los mismos eventos. `endpoint` y cada `explain` solo se piden si son del mismo
origen (o de uno permitido con `allowOrigins`): un desglose que manda el backend no puede llevar el
`context` a otro sitio. Los enlaces a otro sitio llevan `rel="noopener noreferrer"`.

```html
Total: <nx-explain endpoint="/explicar/factura/10482">$ 10.601.500</nx-explain>
```

| | |
|---|---|
| Propiedades / atributos | `endpoint`, `method` (`GET`; `POST` manda `{context}`), `context`, `explanation`, `locale`, `labels` |
| Métodos | `show()`, `hide()`, `refresh()` (se guarda lo traído por URL), `open`, `state` |
| Eventos | `nx-open-change` `{open}` |

## `<nx-inbox>`

La bandeja de aprobaciones que se trabaja con el teclado: `J`/`K` (o las flechas) para moverse,
`A` para aprobar, `R` para rechazar con un motivo, `X` para seleccionar varios (`Mayús` + mover
extiende, `Ctrl`+`A` todos). Al decidir, el ítem sale y el siguiente queda listo: cuarenta
aprobaciones son cuarenta teclas, no cuarenta diálogos.

Cada ítem muestra qué pasa si se aprueba (`impact`: una lista, o una URL con el protocolo de
`nxConfirm`, `POST {id, data}`), y el backend puede bloquearlo con un motivo: queda con un candado
y aprobar en lote lo omite y lo dice. Aprobar espera el impacto que aún no llegó, también el de los
ítems de una selección que nunca se abrieron. Uno que no se pudo calcular (o de otro origen) queda
«sin verificar» y no se aprueba. Nada pregunta «¿está seguro?»: la decisión se aplica al
instante y se deshace mientras corre el tiempo (el aviso o `Ctrl`+`Z`). La app registra en el
backend cuando llega `nx-inbox-commit`. Al vaciarla, dice cuántas se decidieron y en cuánto tiempo.

```html
<nx-inbox id="bandeja" heading="Órdenes por aprobar" require-reason></nx-inbox>
<script>
  bandeja.items = [{ id: "2291", title: "OC-2291 · Aceros del Caribe", requester: "Ana María Rincón",
    amount: 10829000, currency: "COP", impact: "/compras/oc/2291/impacto", href: "/compras/oc/2291" }];
  bandeja.addEventListener("nx-inbox-commit", (e) =>
    fetch(`/compras/${e.detail.decision}`, { method: "POST", keepalive: true, body: JSON.stringify(e.detail) }));
</script>
```

| | |
|---|---|
| Propiedades / atributos | `items` (`{id, title, subtitle?, requester?, amount?, currency?, date?, tags?, facts?, impact?, href?, data?}`), `undo` (ms, 7000; 0 = sin aviso), `require-reason`, `heading`, `locale`, `labels` · `active`, `selected`, `pending` |
| Métodos | `decide(decisión, ids?, motivo?)` → `"commit"`, `"undo"` o `"cancel"` |
| Eventos | `nx-inbox-decide` `{decision, ids, items, reason?}` (cancelable), `nx-inbox-commit`, `nx-inbox-undo`, `nx-inbox-active`, `nx-inbox-open` (cancelable) |

## `<nx-survey>`

Una encuesta que da gusto contestar, con aspecto de formulario y no de presentación: una pregunta
a la vez y, arriba, lo que ya respondiste en líneas compactas (un clic vuelve a esa pregunta para
cambiarla; con más de tres, las viejas se pliegan). Un encabezado con el avance y un pie con
«Anterior» y «Siguiente». Al terminar, los resultados van plegados por pregunta, con tu respuesta
en el resumen.

También con el teclado, sin anunciarlo en cada pregunta: `A`, `B`, `C`… eligen, los números califican
(`1` y `0` seguidos es un 10), `Enter` sigue. Una elección simple pasa sola a la siguiente.

- **Siete tipos:** `choice` (con «Otra…» si hay `other`), `multi` (`min`/`max`), `scale` (con `nps`:
  0–10 con los colores de detractores, pasivos y promotores), `rating` (estrellas o caras),
  `text` (con contador), `rank` (ordenar arrastrando o con ↑↓) y `slider` (con monto, porcentaje o
  unidad).
- **Lógica condicional:** `when: {question, equals | in | lt | gt | answered}`. Un NPS bajo abre
  «¿qué cambiarías?», uno alto «¿qué te gusta?». Lo contestado en una rama abandonada no se envía.
- **Respuestas en el texto:** `{{area}}` en un título inserta la respuesta («¿Qué cambiarías en
  Producción?»).
- **Borrador:** con `storage`, se retoma donde se quedó. Las respuestas abiertas pueden ser
  sensibles: en un equipo compartido, la clave debe incluir al usuario (`"clima-2026:ana"`). El
  borrador (y `answers`) se valida contra las preguntas: lo de otra versión del cuestionario se
  descarta. `action` va al mismo origen (o `allowOrigins`).
- **Resultados al terminar:** cómo respondieron los demás, con la respuesta propia marcada «Tú»:
  barras, NPS con su reparto, histograma de calificaciones, promedio contra el propio valor en un
  deslizador, posición promedio al ordenar y las palabras más repetidas en los textos.
  `aggregateSurvey(preguntas, respuestas)` arma esos resultados, en el navegador o en un backend
  en JavaScript.

```html
<nx-survey id="clima" heading="¿Cómo va todo?" action="/encuestas/clima" storage="clima-2026"></nx-survey>
<script>
  clima.questions = [
    { id: "area", type: "choice", title: "¿En qué área trabajas?", required: true,
      options: [{ value: "prod", label: "Producción", emoji: "🏭" }, { value: "adm", label: "Administración" }] },
    { id: "nps", type: "scale", nps: true, title: "¿Recomendarías trabajar en {{area}}?" },
    { id: "mejorar", type: "text", long: true, title: "¿Qué cambiarías?", when: { question: "nps", lt: 7 } },
  ];
</script>
```

| | |
|---|---|
| Propiedades / atributos | `questions`, `answers`, `results`, `heading`, `description`, `action` (`POST {answers, ms}`; puede responder con los resultados), `storage`, `locale`, `labels` · `screen`, `current` |
| Métodos | `start()`, `next()`, `back()`, `goto(i)`, `submit()`, `reset()` |
| Eventos | `nx-survey-change` `{id, value, answers}`, `nx-survey-submit` `{answers, ms}` (cancelable) |

## `<nx-number>`

El campo numérico que se usa todos los días, bien hecho. Es un `<input>` propio (con
`inputmode="decimal"` en el móvil) que entiende lo que se escribe en el formato del locale y lo deja
formateado al salir.

- **Entiende:** «1.234,5» (es) o «1,234.5» (en); sufijos «2,5k», «3 mil», «1,5M», «2 millones»,
  «4 mm» (miles de millones en Colombia; en inglés «MM» es un millón, y así se lee con
  `locale="en-US"`) y «15%».
- **Cuentas:** con `=` («=450*3», «=1.200.000/12», «=(3+2)*1,5k») o relativas al valor anterior si
  empiezan por un operador («+15%», «-10%», «*2», «/12»). Mientras se escribe, el resultado se ve a
  la derecha («= 1.350») o lo que no se entendió («no entiendo "x"»). El intérprete es propio: nada
  de `eval`.
- **Pegar desde Excel:** «$ 1.450.000,00», «USD 1,200.50», «(1.200)» contable, «1.200-» o con
  espacios duros quedan limpios al pegar.
- **Teclado:** ↑/↓ suman `step` (Mayús ×10, Alt ÷10); `min`/`max` recortan al confirmar y lo
  avisan; Esc deshace lo escrito desde el foco. La rueda del mouse **no** cambia el valor.
- **En letras:** con `words`, debajo va el monto como en un cheque: «un millón cuatrocientos
  cincuenta mil pesos m/cte», «veintiún dólares», «mil doscientos pesos con 50/100 m/cte».
  `numberToWords(n, {currency})` hace lo mismo en el backend.
- **Formulario:** `name`, `required`, validez nativa con mensaje (`valueMissing`, `badInput`,
  `rangeUnderflow`/`rangeOverflow`), `reset` y `<fieldset disabled>`. El valor va en formato de
  máquina, sin exponente («1450000.5», «0.0000001»). Con un texto que no se entiende al salir
  («1200x»), `value` es `null` y el formulario no envía nada hasta que se corrija (Escape vuelve a
  lo confirmado). Desde mil billones no hay valor (`value = 1e21` queda `null`).

```html
<label for="precio">Precio unitario</label>
<nx-number id="precio" name="precio" format="money" currency="COP" step="1000" min="0" required></nx-number>
<nx-number id="total" format="money" currency="COP" readonly words></nx-number>
<script>
  precio.addEventListener("input", () => (total.value = cantidad.value * precio.value));
  precio.addEventListener("nx-number-change", (e) => guardar(e.detail.value)); // {value, text}
</script>
```

| | |
|---|---|
| Propiedades / atributos | `value` (`number \| null`; en `percent`, la fracción), `format` (`number`, `money`, `percent`), `currency` (ISO o símbolo), `decimals`, `min`, `max`, `step`, `words`, `name`, `required`, `disabled`, `readonly`, `placeholder`, `align` (`end` en montos y porcentajes), `label`, `locale`, `labels` · `text` (el valor formateado) |
| Métodos | `focus()`, `select()`, `checkValidity()`, `reportValidity()` |
| Eventos | `input` (cada vez que cambia el número), `nx-number-change` `{value, text}` y `change` al confirmar |
| Funciones | `evaluateNumber(texto, {locale, format, base})`, `numberToWords(n, {currency})`, `formatNumberText(n, {locale, format, currency, decimals})` |

## `<nx-kanban>`

Un tablero que se siente instantáneo. Las tarjetas se arrastran con el mouse o el dedo (manteniendo
pulsado): el hueco se abre donde van a caer, las demás se apartan con una animación y el tablero y la
columna se desplazan solos cerca de los bordes. También se mueven con el teclado: `Espacio` levanta,
las flechas mueven entre posiciones y columnas, `Espacio` suelta y `Escape` cancela, con cada paso
anunciado al lector de pantalla («Tarjeta OC-2291 levantada. Columna Aprobado, posición 2 de 5»).

Nada espera al servidor: el movimiento se ve al instante y se deshace mientras corre el aviso (o con
`Ctrl`+`Z`); la app registra en el backend cuando llega `nx-kanban-commit`. Si el tablero sale del DOM
con un movimiento pendiente, se registra en ese momento y el aviso se cierra (el evento ya no sube
hasta `document`: escúchelo en el elemento). Una columna con `confirm`
pide confirmación con impacto antes de aceptar la tarjeta (el protocolo de `nxConfirm`, que se carga
solo cuando hace falta; si se niega, la tarjeta vuelve). Una con `wip` se marca en rojo cuando se pasa
de su límite («6/5») y lo avisa al llevarle una tarjeta. Cada columna muestra cuántas tarjetas tiene y
cuánto suman (por moneda), se puede plegar, y el filtro (sin tildes) atenúa lo que no coincide sin
mover nada. En móvil, las columnas se desplazan de lado con snap.

```html
<nx-kanban id="compras" heading="Órdenes de compra"></nx-kanban>
<script>
  compras.columns = [
    { id: "borrador", label: "Borrador" },
    { id: "por-aprobar", label: "Por aprobar", tone: "warning", wip: 5 },
    { id: "aprobado", label: "Aprobado", tone: "primary" },
    { id: "anulado", label: "Anulado", tone: "danger",
      confirm: { heading: "¿Anular la {title}?", impact: "/compras/oc/impacto", hold: true } },
  ];
  compras.cards = [{ id: "2291", column: "por-aprobar", title: "OC-2291", subtitle: "Aceros del Caribe",
    tags: ["Producción"], assignee: "Ana María Rincón", amount: 10829000, currency: "COP", due: "2026-09-30" }];
  compras.addEventListener("nx-kanban-commit", (e) =>
    fetch(`/compras/oc/${e.detail.card.id}`, { method: "PATCH", keepalive: true,
      body: JSON.stringify({ estado: e.detail.to, orden: e.detail.index }) }));
</script>
```

| | |
|---|---|
| Propiedades / atributos | `columns` (`{id, label, tone?, wip?, confirm?: {heading, message?, impact?, hold?, tone?, confirmLabel?}, collapsed?}`), `cards` (`{id, column, title, subtitle?, tags?, assignee?, amount?, currency?, due?, href?, data?}`; el orden de cada columna es el del arreglo, y el getter devuelve el estado actual), `heading`, `undo` (ms, 7000; 0 = sin aviso), `busy`, `locale`, `labels` |
| Métodos | `move(id, columna, índice?)` → `"commit"`, `"undo"` o `"cancel"` (el mismo flujo que arrastrar) |
| Eventos | `nx-kanban-move` `{card, from, fromIndex, to, index, via}` (cancelable), `nx-kanban-commit`, `nx-kanban-undo`, `nx-kanban-add` `{column}`, `nx-kanban-open` `{card}` (cancelable) |
| Impacto | `confirm.impact` recibe `POST {card, from, to, index, data}` y transmite NDJSON o SSE: `impact`, `block`, `note`, `done` |

## `<nx-history>`

La máquina del tiempo de un registro: quién cambió qué y cuándo, y cómo estaba en cualquier momento.

- **Línea de tiempo** del más nuevo al más viejo, agrupada por día («Hoy», «Ayer», «lunes 21 de
  septiembre»), con la hora relativa («hace 3 h») y el avatar o las iniciales de quien lo hizo.
  Cada cambio se lee «Estado: Por aprobar → Aprobada», con el formato de su campo (`money`,
  `number`, `date`, `status` con su tono, o la etiqueta de `options`).
- **Textos largos como diferencia por palabras:** lo quitado tachado en rojo suave, lo agregado en
  verde suave (subsecuencia común más larga, `wordDiff()`).
- **Viaje en el tiempo:** un deslizador (y ←/→, Inicio/Fin sobre él) recorre los eventos; el panel
  muestra el registro como estaba en ese momento —reconstruido desde el de hoy deshaciendo los
  cambios posteriores (`historyStateAt()`)—, con lo que cambió desde entonces marcado y su valor
  actual. «Así estaba el 12 sept 2026, 3:40 p. m.». Esc o «Volver al presente» regresan.
- **Filtros** por persona y por campo (chips con su conteo) y un buscador sin tildes que también
  encuentra valores formateados.
- **Revertir** un cambio que sigue vigente: `nx-history-revert` (cancelable), se aplica al instante
  con un evento que lo cuenta, se deshace desde el aviso (o Ctrl+Z) y, al acabar el tiempo,
  `nx-history-commit`: ahí la app guarda. Deshacer no pisa un registro más nuevo que haya llegado
  mientras tanto. Si el historial sale del DOM con una reversión pendiente, se registra en ese momento
  (el evento ya no sube hasta `document`: escúchelo en el elemento).
- **Notas** que aparecen al instante (`nx-history-comment`, cancelable).
- **`source`:** una URL http(s) del mismo origen (o de `allowOrigins`) que devuelve
  `{events, record?, more?}`; al llegar al final de la línea pide `?before=<id>` (la página
  anterior). Cambiarla empieza de cero: filtros, eventos y el `record` de la anterior (salvo uno
  puesto por la app). Un `at` sin hora («2026-09-12») es ese día en la hora local.

```html
<nx-history id="historia" heading="OC-2291" source="/compras/oc-2291/historial"></nx-history>
<script>
  historia.fields = [
    { key: "estado", label: "Estado", type: "status",
      options: [{ value: "por-aprobar", label: "Por aprobar", tone: "warning" }, { value: "aprobada", label: "Aprobada", tone: "success" }] },
    { key: "monto", label: "Monto", type: "money", currency: "COP" },
    { key: "observaciones", label: "Observaciones" },
  ];
  historia.user = { name: "Sofía Herrera" };
  historia.addEventListener("nx-history-commit", (e) =>
    fetch("/compras/oc-2291", { method: "PATCH", body: JSON.stringify({ [e.detail.change.field]: e.detail.change.from }) }));
</script>
```

| | |
|---|---|
| Propiedades / atributos | `record`, `fields` (`{key, label, type?, currency?, options?}`), `events` (`{id, at, actor: {name, avatar?}, action, changes?: [{field, from, to}], note?, revertOf?}`), `source`, `user`, `undo` (ms, 7000; 0 = sin aviso), `heading`, `variant` (`plain`: sólo la línea y las notas), `readonly` (sin notas ni «Revertir»), `locale`, `labels` · `at`, `snapshot` |
| Métodos | `travel(id \| null)`, `revert(id, field)` → `"commit"` \| `"undo"` \| `"cancel"`, `comment(text)`, `reload()` |
| Eventos | `nx-history-revert` `{event, change}` (cancelable), `nx-history-commit` `{event, change, revert, record}`, `nx-history-comment` `{text}` (cancelable), `nx-history-travel` `{id, record}` |

## `<nx-date-range>`

Un rango de fechas que se escribe como se dice. Cerrado es un campo compacto
(«1 jul – 30 sept 2026 · 92 días»); abierto, una caja donde se escribe en español, que muestra en
vivo cómo lo entendió («1 jul – 30 sept 2026 · 92 días» o «No entendí…») y `Enter` lo aplica;
debajo, atajos y un calendario de dos meses.

- **Frases** (sin tildes ni mayúsculas): «hoy», «ayer», «esta semana», «la semana pasada», «este
  mes», «el mes pasado», «últimos 7/30/90 días», «este trimestre», «último trimestre», «Q3», «Q3
  2025», «este año», «2025», «marzo», «marzo 2025», «de marzo a junio», «desde el 15 de marzo»,
  «hasta el 10 de abril», «15/03/2026 - 20/04/2026», «primer semestre», «semana 12», «en lo que va
  del año», «año fiscal» (con `fiscal-start`). Sin año, la más reciente que ya empezó (en
  septiembre, «Q4» es el del año pasado); en un rango, el extremo que no dice su año o su mes lo
  toma del otro («15 al 20 de abril», «de noviembre a febrero»); un día suelto que así quedaría
  del lado equivocado es del mes de al lado («25 al 5»: del 25 del mes pasado al 5). «Último
  trimestre» es el anterior completo; «últimos N días» cuenta hoy.
- **Calendario** de dos meses (uno en móvil): clic en el inicio y en el fin con vista previa al
  pasar; teclado completo (flechas, `PageUp`/`PageDown`, con `Shift` un año, `Home`/`End`, `Enter`,
  `Escape` suelta un inicio a medias y luego cierra); `min`/`max` deshabilitan días; hoy marcado.
  La semana empieza según `Intl.Locale` (weekInfo), o lunes; `week-start` la fija.
- **Comparar:** `compare="previous"` (el mismo largo justo antes; meses completos → los meses
  anteriores: Q3 → Q2) o `"year"` (las mismas fechas un año antes; 29 feb → 28 feb). Se pinta en el
  calendario y va en el valor.
- **Formulario:** con `name="periodo"` envía `periodo[start]` y `periodo[end]` (y
  `periodo[compare][start|end]`): dos fechas ISO que el servidor lee sin partir nada. `required` y
  `reset` nativos.
- La misma lógica, sin DOM, para el backend: `parseDateRange("Q3 2025", {today, fiscalStart})`,
  `compareRange()`, `formatDateRange()`.

```html
<nx-date-range id="periodo" name="periodo" phrase="últimos 30 días" compare="previous" min="2024-01-01" label="Período"></nx-date-range>
<script>
  periodo.addEventListener("nx-date-range-change", (e) => {
    const { start, end, compare, label } = e.detail.value; // "2026-08-27", "2026-09-25", {start, end}, "Últimos 30 días"
  });
</script>
```

| | |
|---|---|
| Propiedades / atributos | `value` (`{start, end, compare?, label?}` o «start/end»), `start`, `end`, `phrase`, `presets`, `compare` (`previous` \| `year` \| `none`), `min`, `max`, `today`, `fiscal-start`, `week-start`, `name`, `required`, `disabled`, `placeholder`, `label`, `locale`, `labels` |
| Métodos | `show(frase?)`, `hide()`, `open` |
| Eventos | `nx-date-range-change` `{value}` y `change` (nativo), `nx-open-change` `{open}` |

## `<nx-paste-fill>`

Pegas un texto y el formulario se llena solo. Envuelve un formulario tuyo (sus `<input>`,
`<select>` y `<textarea>` con `name`, sin moverlos): la persona pega un correo de un proveedor, un
WhatsApp o una firma —con Ctrl/⌘+V sobre el formulario, en la zona «Pega aquí…», con el botón
«Pegar» o arrastrando el texto— y cada campo recibe lo suyo con su **confianza** y su
**evidencia**, como `<nx-doc-capture>` pero para texto.

- **Esquema automático:** lee cada campo (`name`, su `<label>` o `aria-label` o `placeholder`,
  `type`, opciones de un select). `fields` lo enriquece por `name`:
  `{ name: "monto", kind: "money" }` (`kind`: `email`, `phone`, `nit`, `id`, `money`, `date`,
  `url`, `name`, `company`, `role`, `address`, `city`, `number`, `text`). Sin `kind`, se deduce del
  `type`, el `name` y la etiqueta, sin tildes.
- **Extractor local, sin servidor:** correo; celular y fijo colombianos (`+57`, `60X`, y los de 7
  cifras de antes con su indicativo nuevo); NIT con su dígito de verificación (si no cuadra,
  confianza baja y el dígito correcto en el aviso); cédula; montos (`$ 1.450.000`, `1,45 millones`,
  `450 mil`, `USD 300`, «2 palos»); fechas (`15/03/2026`, `15 de marzo`, `el próximo viernes`,
  `en 15 días hábiles`, relativas a hoy); direcciones (`Cra. 15 # 93-47 Of. 301`); ciudades; razón
  social (S.A.S., S.A., Ltda.); el nombre tras «Atentamente,» o «--» y su cargo; «Etiqueta: valor».
  Cada campo recibe lo más probable según lo que dice el texto justo antes («con entrega el…» →
  «Fecha de entrega»); si hay dos candidatos casi empatados, baja la confianza y lo dice.
- **Al llenar:** cada campo brilla un instante; queda con un chip de confianza, y lo que está bajo
  `review-below` (0,8) queda «Revisar» hasta que la persona lo corrige o lo confirma. Lo que la
  persona ya había escrito **no se pisa**: se muestra la sugerencia con «Usar» / «Dejar el mío».
  Cada campo que cambia recibe `input` y `change` (con el setter nativo: React también se entera).
- **Evidencia:** el texto pegado con cada tramo del color de su campo; pasar por un campo ilumina
  su tramo y al revés; clic en un tramo enfoca el campo.
- **Deshacer:** el botón o Ctrl/⌘+Z fuera de un campo devuelven los valores de antes (lo que la
  persona cambió después se respeta).
- **Servidor opcional:** con `endpoint`, se llena primero lo local y a la vez se hace
  `POST {text, fields}`; la respuesta (NDJSON o SSE) gana:
  `{"type":"field","name","value","confidence","source":{"start","end"},"hint"?}`,
  `{"type":"note","message"}`, `{"type":"done"}` / `{"type":"error"}`. Si falla, queda lo local y
  se avisa. El `endpoint` es del mismo origen (o de uno de `allowOrigins()`).
- **Lo que se pega en un control es de ese control:** en un campo (también una contraseña o una
  casilla) no se intercepta ni se lee. Más de 50 000 caracteres no se leen: la zona lo dice.

```html
<nx-paste-fill endpoint="/proveedores/leer" fields='[{"name":"monto","kind":"money"}]'>
  <form>
    <label>Razón social <input name="razon_social"></label>
    <label>NIT <input name="nit"></label>
    <label>Correo <input name="correo" type="email"></label>
    <label>Fecha de entrega <input name="entrega" type="date"></label>
  </form>
</nx-paste-fill>
```

| | |
|---|---|
| Propiedades / atributos | `fields`, `endpoint`, `review-below`, `for` (el `id` de un formulario en otra parte), `locale`, `labels` · `state`, `text`, `pending`. Con un `<nx-form>` de destino (el que envuelve o el de `for`), los campos salen de su esquema y lo encontrado se le entrega con `fill()`: chip «Texto pegado» con el tramo del texto de cada dato, y deshacer es el del formulario |
| Métodos | `fill(text)`, `undo()`, `clear()` |
| Eventos | `nx-paste-fill-start` `{text}` (cancelable), `nx-paste-fill-done` `{values, fields}`, `nx-paste-fill-undo` `{values}` |
| Funciones | `extractPasteData(text)`, `matchPasteFields(fields, text)`, `nitCheckDigit(base)`: el mismo extractor, en el navegador o en un backend en JavaScript |

## `<nx-presence>`

Quién más está aquí, en vivo: los avatares de quienes tienen abierto el mismo registro, en qué
campo está cada quien y quién escribe, sin depender de ningún backend.

- **Pila de avatares** sin la persona actual (`me`): color estable por persona (sale de su `id`,
  igual en todas las pestañas), foto (`avatar`, solo `https:` o del mismo origen, sin referrer) o iniciales, punto verde si
  está activa y gris si no. Los que no caben van en «+N» (`max`); la lista completa dice qué hace
  cada quien: «viendo», «editando Monto», «inactivo hace 4 min».
- **Campos compartidos:** con `for="id-del-formulario"`, los campos con `data-presence="clave"` (o
  con `name`) muestran un contorno del color de quien los enfoca y su nombre encima, en una capa
  aparte que no mueve el layout; el contorno se desliza al campo siguiente. «Ana está
  escribiendo…» mientras escribe. `data-presence-label` le da nombre a un campo (si no, su
  `<label>`).
- **Bloqueo suave:** si otra persona está editando un campo y la actual lo enfoca, un aviso que no
  bloquea («Ana está editando este campo; tus cambios podrían pisar los suyos») con «Seguir de
  todas formas» (o Esc).
- **Latidos:** cada 15 s; quien no da señales en 45 s se va solo, quien cierra la pestaña se
  despide al instante. Pestaña oculta o `idle` ms sin actividad (120000): inactivo.
- **Transporte:** `channel` (`BroadcastChannel` entre pestañas), `source` (`EventSource`/SSE) o
  `push(evento)` con el tuyo. Lo que hace la persona actual sale en `nx-presence-local`: la app lo
  manda a su servidor. `source` es del mismo origen. El `user` de un evento no se verifica en el
  navegador: el servidor debe sellarlo con la sesión de quien envía.
- **Accesible:** la pila es una lista con nombres y actividad; entradas, salidas y ediciones se
  anuncian en una región `aria-live`, agrupadas («Ana y Héctor entraron») y como mucho una frase
  cada 3 s.

```html
<nx-presence id="aqui" channel="oc-2291" for="orden"></nx-presence>
<form id="orden">
  <label>Monto <input name="monto"></label>
  <div data-presence="notas" data-presence-label="Notas">…</div>
</form>
<script>
  aqui.me = { id: "u-812", name: "Sofía Herrera", avatar: "/fotos/812.jpg" };
  // Con un servidor: SSE para recibir, y lo propio de vuelta.
  aqui.source = "/compras/oc-2291/presencia";
  aqui.addEventListener("nx-presence-local", (e) =>
    fetch("/compras/oc-2291/presencia", { method: "POST", keepalive: true, body: JSON.stringify(e.detail) }));
</script>
```

El protocolo: `{type, user: {id, name, avatar?}, field?}`, con `type` = `join`, `leave`, `focus`,
`blur`, `typing`, `lock`, `unlock` o `heartbeat`. El latido (y `join`) lleva además el estado
completo (`field`, `editing`, `idle`), para que quien acaba de entrar lo vea tal cual. Los eventos
propios que devuelva el servidor se ignoran.

| | |
|---|---|
| Propiedades / atributos | `me` (`{id, name, avatar?}`), `channel`, `source`, `for`, `idle` (ms, 120000), `max` (4), `locale`, `labels` · `users` (solo lectura: `{id, name, avatar?, field, editing, typing, idle, idleSince, joinedAt, seenAt}[]`) |
| Métodos | `push(evento)` → `boolean` (objeto o JSON) |
| Eventos | `nx-presence-change` `{users}`, `nx-presence-local` (un evento del protocolo) |

## `<nx-what-if>`

Un simulador de escenarios para decisiones de negocio: «¿qué pasa con el margen si el acero sube 8 %
y vendemos 5 % menos?». El componente no lleva fórmulas: el cálculo lo hace el backend (en
streaming) o la app. Todo lo demás —deslizadores, animación, diferencias contra la base, gráfico y
comparación de escenarios— es suyo.

- **Supuestos:** deslizadores con la base marcada en la pista y el tramo desde ella resaltado. El
  valor grande se escribe con un clic («4.600», «4,5 M», «150 mil»; en porcentaje, puntos) y debajo
  va «+8 % vs. base». «Restablecer» por supuesto y para todos. La grilla de `step` parte de la base,
  así que arrastrando se vuelve exacto a ella.
- **Teclado:** ←/→ ± `step` (Mayús ×10), RePág/AvPág ± 10 pasos, Inicio/Fin. `aria-valuetext` dice el
  valor con su formato y la diferencia («US$ 842, +8 % vs. base»).
- **Resultados:** tarjetas con el valor del escenario (el número corre hacia el nuevo; directo con
  `prefers-reduced-motion`), la base y la diferencia, en verde si mejora según `better` y en rojo si
  empeora (en porcentajes, en puntos: «-2,8 p. p.»). Un gráfico de líneas propio, sin librerías:
  base punteada, escenario continuo, el área entre los dos y el cero si el rango lo cruza (y una
  tabla oculta con los datos para el lector de pantalla).
- **Cálculo:** con espera entre cambios (`debounce`, 250 ms); la petición anterior se cancela
  (`AbortController`) y una respuesta vieja nunca pisa a una nueva. Mientras llega, los resultados se
  atenúan. Sin `endpoint` (o con uno de otro origen, que no se usa), el evento
  `nx-what-if-compute` le pide el cálculo a la app.
- **Escenarios:** «Guardar como…» guarda supuestos y resultados con un nombre. Una tabla compara la
  base, el escenario actual y los guardados lado a lado, con la mejor celda de cada métrica resaltada;
  desde el encabezado de cada columna se cargan, renombran y borran. La app los persiste
  (`nx-what-if-save`).

```html
<nx-what-if id="plan" heading="Plan de compras 2027" endpoint="/finanzas/plan-2027/simular"></nx-what-if>
<script>
  plan.inputs = [
    { id: "acero", label: "Precio del acero", value: 780, min: 546, max: 1014, step: 5, format: "money", currency: "US$" },
    { id: "volumen", label: "Volumen de ventas", value: 144000, min: 115200, max: 172800, step: 1440, unit: "u." },
  ];
  plan.outputs = [
    { id: "margen", label: "Margen bruto", format: "percent", better: "up" },
    { id: "equilibrio", label: "Punto de equilibrio", unit: "u.", better: "down" },
  ];
  plan.addEventListener("nx-what-if-save", (e) => guardar(e.detail.scenarios));
</script>
```

El backend recibe `POST {inputs: {acero: 842, volumen: 136800}}` y responde una línea por evento:

```
{"type":"metric","id":"margen","value":0.193,"base":0.221}
{"type":"series","id":"caja","label":"Saldo de caja","format":"money","currency":"COP","points":[{"x":"ene","base":7640e6,"value":7329e6}, …]}
{"type":"note","message":"El margen cae bajo el 15 %","tone":"warning"}
{"type":"done"}
```

| | |
|---|---|
| Propiedades / atributos | `inputs` (`[{id, label, value, min, max, step?, format?, currency?, unit?, hint?}]`), `outputs` (`[{id, label, value?, base?, format?, currency?, unit?, better?}]`), `series` (`[{id, label, format?, currency?, points: [{x, base?, value}]}]`), `scenarios` (`[{id, name, inputs, outputs}]`), `values`, `endpoint`, `debounce`, `heading`, `locale`, `labels` |
| Métodos | `reset(id?)`, `recompute()`, `save(name?)` |
| Eventos | `nx-what-if-compute` `{inputs, respond(events)}`, `nx-what-if-save` `{action, scenario, scenarios}` (cancelable), `nx-what-if-change` `{id, inputs}` |
| Protocolo | NDJSON o SSE: `metric`, `series`, `note` (`tone`), `error`, `done` |

## `<nx-trend>`

Un gráfico que se explica. Series de tiempo del ERP (ventas, costos, inventario) en líneas o barras,
en SVG propio y sin librerías, con la pregunta que importa a un clic: **«¿por qué?»**.

- **Se lee:** ticks redondos en el eje y («400 M», con `Intl`), meses cortos en el x (con el año bajo
  enero), cuadrícula de una línea, el último valor al final de cada línea, y una leyenda que muestra
  y oculta series (el color sigue a la serie, no a su posición). Se adapta al ancho (ResizeObserver).
- **Se recorre:** una línea vertical sigue al puntero, o a ←/→ con el foco en el gráfico, con un
  tooltip de todas las series en ese periodo; ↑/↓ cambian de serie.
- **Anomalías:** las que manda el backend (`anomalies`) y, con `detect`, las que se apartan de la
  media móvil (desviación robusta, así una serie que crece parejo no se marca entera): un anillo que
  late y una etiqueta corta («Acero +18 %»).
- **«¿Por qué?»:** clic o Enter en un punto abre, anclado a él, un `<nx-ai-answer>` que pregunta a
  `explain-endpoint` «¿Por qué sube Materia prima en agosto?» con `context: {series, point, previous,
  window, anomaly?}` y muestra la respuesta en streaming con sus pasos y citas (el protocolo de IA de
  la librería). Se puede repreguntar desde la caja. `<nx-ai-answer>` se carga con `import()` la
  primera vez. `explain-endpoint` es del mismo origen (o de uno de `allowOrigins()`).
- **Accesible:** el SVG es una imagen con un resumen generado («Ventas: sube 11 % de julio a agosto;
  máximo en agosto»), que también se ve debajo; cada punto es un botón (un solo Tab); la tabla
  equivalente está siempre para el lector de pantalla y a la vista con «Ver como tabla»; cada serie
  tiene además su forma de marcador. Los colores (`--nx-trend-1…8`) son una paleta categórica
  validada para daltonismo en claro y en oscuro; `muted` pinta una serie de referencia en gris.
- **Movimiento:** la línea se dibuja y las barras crecen al llegar los datos (nada con
  `prefers-reduced-motion`).

```html
<nx-trend id="costos" heading="Costo de producción 2026" format="money" currency="COP"
  explain-endpoint="/ia/por-que" detect></nx-trend>
<script>
  costos.series = [
    { id: "mp", label: "Materia prima", points: [{ x: "2026-01", y: 388400000 }, /* … */] },
    { id: "mo", label: "Mano de obra", points: [/* … */] },
  ];
  costos.anomalies = [{ series: "mp", x: "2026-08", label: "Acero +18 %" }];
  costos.addEventListener("nx-trend-why", (e) => console.log(e.detail.question, e.detail.point));
</script>
```

| | |
|---|---|
| Propiedades / atributos | `series` (`{id, label, points: {x, y, forecast?, low?, high?}[], format?, currency?, kind?, muted?, hidden?}`; `x` «2026-08» o «2026-08-15»; `y` `null` corta la línea), `anomalies` (`{series, x, label?}`), `heading`, `kind` (`line`, `bar`), `stacked`, `format` (`number`, `money`, `percent`), `currency`, `height` (260), `detect` (sin valor: 3), `explain-endpoint`, `dimension`, `period-dimension`, `busy`, `locale`, `labels` · `flags`, `summary` |
| Métodos | `explain(id, x, pregunta?)`, `close()` |
| Eventos | `nx-trend-why` `{question, series, point, previous, window, anomaly?}` (cancelable: no se abre el popover), `nx-trend-toggle` `{id, visible}` |
| Funciones | `detectAnomalies(serie, umbral?, ventana?)`, `niceTicks(min, max)`, `periodLabel(x, locale, estilo)`, `summarizeTrend(series, anomalías, labels, locale)`, `trendQuestion(…)`, `trendContext(…)` |

## `<nx-scan>`

Escanear códigos de barras y QR con la cámara, para inventario y recepción. Abre la cámara trasera
(`getUserMedia`) y lee con `BarcodeDetector` los `formats` pedidos: un recuadro guía con una línea que
barre, linterna si la cámara la tiene (`torch`), cambio de cámara, y al leer vibra, suena un «bip»
(desactivable) y el visor destella con un recuadro sobre el código. El mismo código no vuelve a
contar antes de 1,5 s, ni mientras siga quieto frente a la cámara.

- **Sin cámara también sirve.** Sin `BarcodeDetector` (Firefox, Safari de escritorio, Chrome en
  Windows/Linux), sin permiso, sin HTTPS o sin cámara, lo dice en el visor y quedan: el campo para
  escribir el código (`12*7707123450011` suma 12), la **pistola lectora USB** y **leer desde una foto**
  (si hay detector).
- **Pistola lectora.** Las pistolas «teclean» el código y un Enter. Una ráfaga así (menos de 60 ms
  entre teclas, 40 en promedio) se toma como lectura en cualquier parte de la página, aunque el foco
  no esté en el campo, y su Enter no activa el botón enfocado. Con el foco en otro campo, escribe en
  ese campo como siempre: nunca se roba lo que la persona teclea.
- **Conteo** (`mode="count"`): cada lectura suma a una lista agrupada por código, con la cantidad
  editable (−/+ o escribiéndola), la última lectura resaltada, deshacer (el aviso o `Ctrl`+`Z`) y
  totales. Con `source` (del mismo origen), cada código nuevo trae su descripción: «Lámina HR 3 mm · esperadas 40 ·
  contadas 38», con faltantes (rojo), completas (verde) y sobrantes (ámbar).
- **Modo único** (por defecto): una lectura dispara `nx-scan-read` y la cámara se apaga.
- **Sin cámara prendida de más:** se apaga al salir de la página, al ocultarse la pestaña o si el
  componente queda fuera de la pantalla, y vuelve sola.
- Todo se usa sin cámara y con teclado; cada lectura se anuncia (`aria-live`).

```html
<nx-scan id="recepcion" mode="count" source="/inventario/producto?code=" formats="ean_13,code_128,qr_code"></nx-scan>
<script>
  // Las líneas de la orden: lo que falta se ve desde el comienzo.
  recepcion.items = [{ code: "7707123450011", name: "Lámina HR 3 mm", unit: "und", expected: 40, qty: 0 }];
  recepcion.addEventListener("nx-scan-count", (e) => guardarBorrador(e.detail.items));
</script>

<nx-scan id="buscar"></nx-scan>
<script>
  buscar.addEventListener("nx-scan-read", (e) => abrirProducto(e.detail.code)); // {code, format, via}
</script>
```

| | |
|---|---|
| Propiedades / atributos | `mode` (`single`, `count`), `formats` (lista con comas o JSON; `ean_13`, `ean_8`, `upc_a`, `upc_e`, `code_128`, `code_39`, `code_93`, `codabar`, `itf`, `qr_code`, `data_matrix`, `pdf417`, `aztec`), `source` (URL + código, o con `{code}`), `items` (`{code, qty, name?, unit?, expected?, format?}`), `muted`, `autostart`, `wedge` (`page`, `field`, `off`), `field` (la clave de un `<nx-form>` que llena cada lectura, con el origen «Escáner»; `filas.campo` agrega una fila por código), `for` (el `id` de ese formulario; sin él, el que contiene al escáner), `locale`, `labels` · `state`, `problem` (solo lectura) |
| Métodos | `start()`, `stop()`, `add(código, cantidad?)`, `undo()`, `clear()`, `focus()` |
| Eventos | `nx-scan-read` `{code, format, via}` (cancelable; `via`: `camera`, `photo`, `manual`, `wedge`, `api`), `nx-scan-count` `{items}`, `nx-scan-error` `{problem}` (`nodetector`, `nocamera`, `insecure`, `denied`, `busy`, `failed`) |
| `source` | `GET` → `{code, name, unit?, expected?}`; 404 si no existe («Código sin registrar»). Una vez por código |
| Funciones | `wedgeKey(estado, tecla, ms)` (la detección de la pistola, sin DOM), `gtinValid(código)`, `scanTotals(items)`, `scanItemStatus(item)`, `parseScanEntry(texto)` |

## `<nx-sync>` y `nxSync`

Trabajar sin conexión, y que nada se pierda: para vendedores en ruta, bodegas y plantas con señal
intermitente.

- **La cola (`nxSync`)** guarda cada escritura en IndexedDB (en memoria si no hay) antes de
  intentar nada, y la envía cuando hay conexión, **en orden**, de a una. Cerrar la pestaña o
  recargar no la pierde: lo que iba en camino vuelve a la fila.
- **Reintentos** sin respuesta, 5xx, 429 o 408: toda la cola espera 1 s, 2 s, 4 s… (tope 60 s, ±20 %
  al azar), o lo que diga `Retry-After` (segundos o fecha) si es más, hasta 1 h. Tras 8 respuestas
  de error del servidor (`maxAttempts`), «fallida»; sin red se espera lo que haga falta. Un 401
  detiene la cola hasta que la app renueve la sesión (`configure({headers})`).
- **Una pestaña envía:** con varias abiertas, `navigator.locks` elige una; las demás se enteran por
  `BroadcastChannel`. `enqueue()` rechaza si no se pudo guardar en el dispositivo, y
  `state.durable` dice si lo pendiente sobrevive a cerrar la página. Lo guardado va en claro: llama
  a `nxSync.clear()` al cerrar sesión (usa una cola por usuario, `createSync({name})`, y pon su nombre
  en `<nx-account sync>`), y acota con `maxOps` y `ttl`.
- **Conexión real:** `navigator.onLine`, los eventos `online`/`offline` y un `ping` opcional; con
  red «arriba» pero sin llegar al servidor, se sigue probando sin gastar intentos.
- **Sin duplicados:** cada envío lleva `Idempotency-Key` con el id de la operación; si la respuesta
  se perdió, el reintento no crea otro registro. Al corregir o resolver, la llave cambia (ya es otra
  petición).
- **Conflictos:** un 409 con `{server, local?, fields?, etag?}` deja la operación «en conflicto». El
  panel muestra un comparador campo por campo (lo mío / lo del servidor, lo distinto resaltado), se
  elige por campo o «todo lo mío / todo lo del servidor», y la versión resuelta sale con `If-Match`.
- **Rechazos:** otro 4xx queda «rechazado» con el mensaje del servidor; se corrige el cuerpo (JSON,
  validado) y se reintenta, o se descarta. Ni conflictos ni rechazos frenan la cola: solo a las
  siguientes de su mismo `group`.
- **La píldora `<nx-sync>`:** «En línea» (verde, discreta), «Sin conexión · 3 pendientes» (ámbar),
  «Sincronizando 2 de 5…» (con su avance), «Reintento en 12 s», «1 conflicto» (roja, se nota). Al
  pulsarla, el panel con cada operación (hace cuánto, intentos, cuenta regresiva) y sus acciones:
  reintentar ya, descartar (con confirmación), resolver, corregir. Anuncia con `aria-live` cuando se
  va y vuelve la conexión y cuando termina de sincronizar.

```html
<nx-sync id="sync" ping="/api/ping"></nx-sync>
<script type="module">
  import { nxSync } from "nx32-elements/sync";

  sync.fields = [{ key: "productos.*.cantidad", label: "Cantidad · {nombre}" }];
  await nxSync.enqueue({
    method: "POST", url: "/api/pedidos", body: pedido,
    label: `Pedido · ${tienda.nombre}`, group: tienda.nit,
  });
  sync.addEventListener("nx-sync-done", (e) => pintarConfirmado(e.detail.data));
</script>
```

| | |
|---|---|
| `nxSync` | `enqueue({id?, method, url, body?, label, group?})` → la operación guardada (rechaza si no se pudo guardar) · `pending()` · `retry(id, body?)` · `resolve(id, body)` · `discard(id)` · `flush()` · `check()` · `clear()` (al cerrar sesión) · `subscribe(fn)` → dejar de escuchar (`fn(state, event)`) · `state` `{online, ops, pending, conflicts, failed, progress, durable, auth}` · `configure({ping, base, max, timeout, headers, maxAttempts, maxRetryAfter, maxOps, ttl})` · `createSync({name})` para otra cola · `syncQueue(name)` (la cola de ese nombre; `nxSync` sin nombre) · `onSyncQueue(name, fn)` (avisa cuando exista) → dejar de esperar |
| Propiedades / atributos | `ping` (mismo origen), `fields` (`[{key, label}]`, con `*` y `{hermano}`), `labels`, `locale` · `online`, `pending`, `conflicts`, `state`, `open` |
| Métodos | `show()`, `hide()`, `toggle()`, `resolve(id)` |
| Eventos | `nx-sync-change` `{online, pending, conflicts}`, `nx-sync-done` `{op, data}`, `nx-sync-auth` `{op}` |
| Protocolo | cada envío con `Idempotency-Key`, `Content-Type: application/json` e `If-Match` al resolver · 409 `{server, local?, fields?, etag?, message?}` · otro 4xx `{message}` · `GET ping`: cualquier respuesta es conexión |

## `<nx-import>`

Importar una hoja de Excel o un CSV sin sufrir. Hoy la persona pega mil filas, el sistema dice
«error en la fila 412» y vuelve a empezar. Aquí se suelta el archivo, las columnas se acomodan
solas, los errores se corrigen ahí mismo y se importa. Tres pasos con un solo indicador («Paso 2
de 3 · Columnas»), controles de formulario normales y botones Anterior / Siguiente.

- **Archivo.** Se arrastra, se elige (la zona es un botón) o se pega con Ctrl/⌘+V lo copiado de
  Excel. CSV/TSV/TXT: detecta el separador (`,` `;` tabulador `|`) por consistencia de columnas,
  respeta comillas, comillas escapadas y saltos de línea dentro de una celda, quita el BOM y lee
  UTF-8, UTF-16 (el «Texto Unicode» de Excel) o windows-1252 si trae bytes inválidos («Bogotá» y no
  «Bogot�»). .xlsx: lector propio sin dependencias (ZIP con `DecompressionStream`, textos
  compartidos y enriquecidos, fechas por su formato, sistema 1900 y 1904) que se carga solo cuando
  llega un libro; si hay varias hojas, se elige. La **fila de encabezados** se encuentra aunque haya
  títulos o filas vacías arriba, y se cambia a mano. Tope de tamaño (`max-size`, 20 MB).
- **Columnas.** Cada campo queda asociado a una columna del archivo, con una muestra de sus valores
  y la confianza: **por el nombre** (`label`, `key` y `aliases`, sin tildes, tolerante a una letra
  de más: «Nit/CC» ↔ `nit`, «Celular» ↔ «Teléfono móvil») o, si el encabezado no dice nada
  («Columna 3» o vacío), **por el contenido**: correos, NIT con dígito de verificación válido,
  fechas, montos, opciones. Uno a uno. Un `<select>` lo cambia, lo deja en «No importar» o le pone
  **un mismo valor a todas las filas** («Ciudad: Medellín»). Un obligatorio sin columna no deja
  seguir. El mapeo se **recuerda** (`localStorage`, por `memory` o `id` y los encabezados): el
  mismo archivo del mes siguiente sale igual, y se dice.
- **Revisión.** Cada fila se normaliza y valida por el tipo del campo (`text`, `number`, `money`,
  `percent`, `date`, `email`, `phone`, `nit`, `bool`, `option`) y las reglas (`required`, `unique`,
  `min`/`max`, `pattern`). Los números en el formato del locale, pero **decidido por columna**: una
  columna «1,234.50» en un archivo es-CO se lee bien; montos con `$`, contables `(1.200)`, `19%` o
  `0,19`. Fechas ISO, dd/mm o mm/dd (por columna: si algún día pasa de 12 en la primera posición es
  dd/mm; si no se sabe, el del locale), «12-sep-2026», seriales de Excel, años de 2 cifras. Arriba,
  «1.204 filas listas · 7 con errores · 3 vacías que se omiten»; abajo, primero las filas con
  error (con su número de fila del archivo) y la celda **editable ahí mismo**; al corregir se
  revisa de nuevo esa fila. O «Omitir las filas con errores». Nunca más de 200 filas pintadas.
- **Importar.** Sin `endpoint`: `nx-import-done` con `{rows, skipped, mapping, fixed, headers}`
  (números como número, fechas ISO, opciones por su `value`). Con `endpoint` (del mismo origen, o
  de uno de `allowOrigins()`): `POST {rows, offset, lines}` en lotes de `batch`, con avance y
  cancelable; la respuesta puede traer `{errors: [{row, field?, message}]}` (`row` = `offset` +
  índice en el lote) y esas filas vuelven a la revisión para corregirlas y reenviar solo esas. Al
  final, «Importamos 1.197 clientes» y un CSV (con BOM, para Excel) con lo que no entró y el motivo.
  - **Cada lote tiene identidad**: `lines` trae la línea del archivo de cada fila (la que ve Excel)
    y la cabecera `Idempotency-Key` es la misma al reintentar ESE lote (mismas filas, mismas
    líneas, mismo archivo cargado) y otra para un lote distinto: el servidor que la respeta no
    aplica dos veces un lote que llegó pero cuya respuesta se perdió.
  - **Un fallo sin `errors`**: se muestra el `error` (o `message`) del cuerpo. Sin red, un plazo
    vencido (`timeout`, 60 s por lote), un 5xx, 408 o 429: «puedes reintentar el resto» y
    `nx-import-error` `{code: "network"}`. Cualquier otro 4xx (sin permiso, mal formado): no se
    ofrece reintentar, `{code: "refused", status}`.
  - `nx-import-batch` `{accepted, rejected, offset}` tras cada lote respondido: la app refresca lo
    que muestra aunque queden filas por corregir.
- 50.000 filas × 15 columnas se revisan por tramos, sin congelar la página.
- **Plantilla (`template`).** La URL de un archivo de ejemplo: el primer paso ofrece «Descargar la
  plantilla» debajo de donde se suelta el archivo (un `<a download>` en otra pestaña), así quien
  importa no la busca en otro botón. Solo URLs seguras; con un archivo ya leído, no se ve.

```html
<nx-import id="clientes" endpoint="/api/clientes/importar" columns='[
  {"key":"nit","label":"NIT","type":"nit","required":true,"unique":true,"aliases":["nit/cc"]},
  {"key":"razon_social","label":"Razón social","required":true},
  {"key":"ciudad","label":"Ciudad","type":"option","options":[{"value":"05001","label":"Medellín"},{"value":"11001","label":"Bogotá D.C."}]},
  {"key":"cupo","label":"Cupo de crédito","type":"money","min":0},
  {"key":"alta","label":"Fecha de alta","type":"date"}
]'></nx-import>
<script>
  clientes.addEventListener("nx-import-done", (e) => console.log(e.detail.rows));
</script>
```

| | |
|---|---|
| Propiedades / atributos | `columns` (`{key, label, type?, required?, unique?, options?, aliases?, min?, max?, pattern?, hint?}`), `endpoint`, `template` (URL de la plantilla), `batch` (500), `timeout` (ms por lote, 60 000), `accept`, `max-size` («20MB»), `memory`, `locale`, `labels` (plural con «uno\|varios»), `disabled` · `state`, `rows`, `mapping` (solo lectura) |
| Métodos | `load(archivo \| texto)`, `reset()` |
| Eventos | `nx-import-parsed` `{name, sheet?, sheets?, headers, headerRow, rows}`, `nx-import-mapped` `{mapping, fixed, remembered}`, `nx-import-done` `{rows, skipped, mapping, fixed, headers}`, `nx-import-batch` `{accepted, rejected, offset}`, `nx-import-error` `{code, message, status?}` (`size`, `read`, `empty`, `network`, `refused`) |
| Funciones | `parseCsv`, `decodeImportBytes`, `detectHeaderRow`, `autoMapColumns`, `validateImportRows`, `normalizeImportValue`, `parseImportNumber`, `parseImportDate`, `importRowsToCsv`…: la misma lógica sin DOM, para un backend en JavaScript |

## `<nx-uploads>`

Muchos archivos de una vez, cada uno con su resultado. Hoy un formulario de archivo toma uno, y
cargar treinta es abrirlo treinta veces. Aquí se sueltan (o se eligen) todos, quedan en una lista y
salen de uno en uno o de varios a la vez; cada fila dice lo que contestó el servidor y lo que falló
se reintenta sin volver a empezar.

```html
<nx-uploads accept=".txt,text/plain" max-size="5242880" concurrency="2"></nx-uploads>
<script type="module">
  const cola = document.querySelector("nx-uploads");
  cola.addEventListener("nx-uploads-file", async (e) => {
    e.preventDefault(); // «me encargo»
    const { id, file, attempt } = e.detail;
    const r = await fetch("/subir", { method: "POST", body: file, headers: { "Idempotency-Key": `${id}-${attempt}` } });
    const body = await r.json();
    cola.settle(id, r.ok ? { message: body.message, href: body.href, hrefLabel: "Ver" } : { error: body.message });
  });
</script>
```

- **Agregar.** Elegidos con la zona o soltados en cualquier parte del componente. Cada archivo se
  revisa con `accept` (la sintaxis de `<input accept>`, sin importar mayúsculas: `.txt` admite
  `NOMINA.TXT`), su tamaño (`max-size`, 20 MB) y que no esté vacío: el que no sirve entra a la lista
  con su motivo y nunca sale. Uno que ya está (mismo nombre, tamaño y fecha) no se repite, y la
  lista no pasa de `max-files` (200); los dos casos se avisan debajo de la barra.
- **Subir.** «Subir N archivos» (o `start()`; con `auto`, al agregar) saca hasta `concurrency` a la
  vez (1 a 6; 1 por defecto). Por cada uno sale `nx-uploads-file` `{id, file, attempt}`,
  **cancelable**: la app lo cancela, lo envía como quiera y contesta `settle(id, resultado)`. Si
  nadie lo cancela, la fila dice «Aquí no se pueden subir archivos» y la cola se detiene. Lo que se
  agrega mientras corre se suma a la cola.
- **Resultado.** `settle(id, {message?, tone?, href?, hrefLabel?})`: listo, con el mensaje
  («PORLAMAR: 481 desprendibles nuevos»), el tono (`success`, `neutral` para «Sin cambios»,
  `warning`) y un enlace. `settle(id, {error})`: la fila falla con ese texto y ofrece «Reintentar»
  (otro `nx-uploads-file` con el mismo `id` y `attempt` + 1). El enlace emite `nx-uploads-open`
  `{id, href}`, cancelable (una SPA navega con su router).
- **Control.** «Pausar» (`pause()`) deja terminar lo que va y no empieza más; «Continuar» sigue.
  «Reintentar N con error» (`retry()`, o `retry(id)`). `removeFile(id)` y «Vaciar la lista»
  (`clear()`) nunca quitan lo que está subiendo. `running` dice si la cola corre o hay archivos
  subiendo (para no dejar cerrar un panel a mitad de camino).
- **Dentro de un `<nx-dialog>`.** `dirty` dice si quedan archivos sin cargar (en cola, subiendo o
  con error) y el diálogo lo suma al suyo: con todo cargado, cerrar no pide confirmar; con algo
  pendiente, sale «Tienes cambios sin guardar». Elegir archivos no marca el diálogo por su cuenta.
  `markClean()` (que el diálogo llama al abrirse y al «Descartar») suelta lo que estaba en cola o
  con error; lo que sube termina y lo cargado queda en la lista.
- **Eventos.** `nx-uploads-change` `{items, summary, running}` con cada cambio; `nx-uploads-done`
  `{items, summary}` al vaciarse la cola (o al terminar lo que iba tras «Pausar»). `items` (solo
  lectura) es la lista sin los `File`: `{id, name, size, state, message, tone?, href?, attempts}`.
- `labels` cambia los textos («Importar {n} TXT»), `locale` el formato de los tamaños y `disabled`
  apaga la zona y los botones.

## `<nx-keytips>`

Atajos de teclado sin configurar nada, como los KeyTips de Office. Se pone una vez en la página;
se **toca Alt** (se presiona y se suelta, sola) y cada acción visible muestra una letra en una
etiqueta pequeña; se pulsa la letra y se ejecuta. Esc, Tab, un clic o otro toque de Alt los ocultan.
Mantener Alt ~400 ms también los muestra (y Alt+letra sin soltar ejecuta).

- **Qué recibe letra:** botones, enlaces, pestañas, `summary`, casillas, campos, listas,
  `contenteditable`, lo tabulable con nombre y lo marcado con `data-keytip`; solo lo visible y sin
  tapar dentro de `scope`. Nada deshabilitado, inerte, oculto ni `data-keytip="off"` (en un
  contenedor, todo lo de adentro). Con un diálogo modal (`<nx-dialog>`, `<dialog>`) o un popover
  abierto, solo lo de adentro.
- **Qué letra:** la inicial de la primera palabra que importa del nombre accesible, sin tildes
  («Guardar» G, «Enviar al cliente» E), luego las iniciales de las demás palabras y luego sus otras
  letras. `data-keytip="X"` la fija. Es **estable**: el mismo elemento conserva su letra entre
  aperturas mientras siga en pantalla. Con más de 30 acciones, dos letras (como Vimium): la primera
  atenúa las que no empiezan por ella. `assignKeytips()` es la misma asignación, pura.
- **Qué hace:** un clic (botones, enlaces, pestañas, casillas; en `<nx-button>`, su botón) o el
  foco con el texto seleccionado (campos). Antes sale `nx-keytips-activate`, cancelable.
- **No estorba:** funciona mientras se escribe en un campo (la letra no se escribe); Alt+Tab, AltGr
  para «@» y Ctrl+Alt no lo activan; Tab y los atajos con Ctrl/⌘ (la paleta con Ctrl+K) cierran los
  atajos y siguen su camino. Cerrado, solo escucha `keydown`/`keyup`.

```html
<nx-keytips></nx-keytips>

<button data-keytip="X">Exportar a Excel</button>  <!-- letra fija -->
<button data-keytip="off">Eliminar</button>         <!-- sin atajo -->
```

| | |
|---|---|
| Propiedades / atributos | `scope` (selector), `key` (`Alt`, `Control`, `Shift`, `Meta` o `none`), `disabled`, `labels` · `open`, `assignments` (`[{key, name, element}]`) |
| Métodos | `show()`, `hide()` |
| Eventos | `nx-keytips-activate` `{key, target, name}` (cancelable), `nx-open-change` `{open}` |
| Funciones | `assignKeytips([{name, forced?, prev?}])` → códigos, `keytipLetters(nombre)` |

## `<nx-guard>`

El detector de dedazos. Los errores más caros de un ERP no son los que la validación rechaza, sino
los valores válidos pero absurdos: un precio con un cero de más, una cantidad de 1000 donde siempre
van 10, una fecha en 2062, dos dígitos invertidos en un total. `<nx-guard>` envuelve tu formulario
(sin mover sus campos) y, al salir de un campo, compara lo escrito con lo habitual; si algo no
cuadra, lo dice **junto al campo, sin bloquear**, con la corrección a un clic.

- **Un cero de más o de menos:** con `history` (valores recientes del campo) calcula lo habitual
  con mediana y MAD (un atípico en la historia no mueve nada; tiempo lineal, sin ordenar). Si el
  valor está lejos y ÷ o × 10, 100 o 1.000 cae en lo habitual: «$ 12.000.000 es 10 veces lo
  habitual ($ 1.200.000). ¿Sobra un cero?» con «Corregir a $ 1.200.000». Si solo está muy lejos:
  «Muy por encima de lo habitual ($1,1 M – $1,3 M)». Con menos de 4 datos, solo lo obvio. Sin
  historia, `typical: [lo, hi]` o `min`/`max` blandos.
- **Separador confundido:** «1.500» queriendo 1,5, o «1,500» de un sistema en inglés: si la otra
  lectura de lo tecleado cae en lo habitual, «Se leyó 1.500. ¿Querías 1,5?». Lee como
  `<nx-number>` y `nxFormat().parse`.
- **Dígitos invertidos:** con `expected` (un número, `"#id"` de un elemento con el valor o
  `"@name"` de otro campo): «¿Invertiste dos dígitos? Esperado $ 1.530.000» o «Difiere en un
  dígito de …».
- **Fechas:** año con dígitos invertidos o de otro siglo (2062, 2206, 0226 → 2026), fuera de
  `typical: ["-30d", "+90d"]` (ISO o relativas a hoy: `d`, `w`, `m`, `y`, `today`), fin de semana
  o festivo con `workdays` y `holidays`.
- **Además:** `repeat` (igual al último de `history`), decimales donde siempre van enteros
  (`integer`, o deducido de la historia) y negativos donde nunca los hay (`negative`, o deducido).
- **El servidor:** con `endpoint`, `POST {field, value, values}` tras 300 ms (un cambio nuevo
  cancela el anterior); responde `{findings: [{field, kind, message, suggestion?}]}` («Esta factura
  ya se registró el 12 sep»). Si falla o tarda más de 4 s, silencio.
- **Cómo avisa:** una línea sobria debajo del campo (después de su `<label>` si lo envuelve), con
  «Corregir a …» (en `<nx-number>` por su `value`; en un input, con `input` y `change`) y «Está
  bien» (no vuelve a avisar por ese valor). El campo la suma a su `aria-describedby` (nunca
  `aria-invalid`) y se anuncia en una región `role="status"`. Con `mode="confirm"`, el primer envío
  con avisos se detiene y dice cuántos arriba del botón; el segundo pasa.
- **Sin trabajo de más:** delegación de eventos en el guard (los campos que entran después también
  cuentan); nada corre mientras nadie toca el formulario.

```html
<nx-guard mode="confirm" fields='{
  "precio": {"history": [1180000, 1210000, 1195000, 1240000], "format": "money", "currency": "COP"},
  "cantidad": {"typical": [1, 50]},
  "total": {"expected": "#total-oc", "format": "money", "currency": "COP"},
  "fecha": {"typical": ["-60d", "today"]}
}'>
  <form>
    <label for="precio">Precio unitario</label>
    <nx-number id="precio" name="precio" format="money" currency="COP"></nx-number>
    <label>Cantidad <input name="cantidad" data-guard='{"integer": true}'></label>
    <label>Fecha <input name="fecha" type="date"></label>
  </form>
</nx-guard>
```

| | |
|---|---|
| Propiedades / atributos | `fields` (por `name`; o `data-guard` en el campo), `mode` (`warn`, `confirm`), `endpoint`, `locale`, `labels`, `disabled` · `findings` |
| Por campo | `history`, `typical`, `min`, `max`, `expected`, `format`, `currency`, `integer`, `negative`, `repeat`, `type`, `workdays`, `holidays`, `remote: false` |
| Métodos | `check(name?)` (revisa ya y devuelve los hallazgos), `reset()` |
| Eventos | `nx-guard-warn` `{field, finding}`, `nx-guard-fix` `{field, from, to}`, `nx-guard-ack` `{field, value}`, `nx-guard-block` `{findings}` (cancelable) |
| Funciones | `guardCheck(valor, regla, {locale, raw})`, `robustRange(historia)`, `guardDate("-30d")`: la misma lógica en un backend en JavaScript |

## `<nx-handoff>`

**Sigue en el celular.** Alguien en el escritorio necesita la foto de una factura, de una cédula o
del producto recibido, o escanear 30 códigos. En vez de tomarla, mandarla por WhatsApp, descargarla
y subirla: «Usar el celular» muestra un QR, el teléfono lo abre con la cámara, toma la foto (o
escanea) y el resultado aparece solo en el formulario.

- **Escritorio** (por defecto): un panel sobrio debajo del botón con el QR (dibujado aquí, sin
  dependencias), «Copiar enlace», cuánto falta para que venza y «Cancelar». Un solo indicador que
  avanza: *Esperando el celular…* → *iPhone de Diego conectado* → *Recibiendo 2 fotos…*. Al terminar
  el panel se cierra solo y queda «2 fotos desde el celular · Recibir más».
- **Entrega al destino** (`for`): un archivo se descarga y va a `extract(file)` de
  `<nx-doc-capture>` o a un `<input type=file>` (con `input` y `change`, como si lo hubieran elegido);
  un código va a `add(código)` de `<nx-scan>` o a un campo de texto. Antes sale `nx-handoff-item`,
  cancelable: la app puede encargarse ella.
- **Celular** (`side="phone"`, se carga aparte): una columna, botones grandes. «Tomar foto» (cámara
  trasera) o «Elegir de la galería», miniaturas, quitar, y «Enviar al computador». Las fotos se reducen
  en el teléfono (2000 px, JPEG 0,85) y suben una por una con reintento. Con `kind="scan"`, un
  `<nx-scan>` en modo conteo manda cada código al leerlo.
- **Red:** SSE o NDJSON con reconexión de espera creciente y polling de respaldo. Nada queda abierto
  al cerrar el panel, al vencer la sesión o al sacar el componente de la página.
- **Seguridad:** sesión de un solo uso con token opaco (lo único que va en el QR), vencimiento
  visible, «Cancelar» la invalida en el servidor. `endpoint`, el enlace del QR y los archivos, solo
  del mismo origen (o de `allowOrigins()`).

```html
<nx-handoff endpoint="/api/handoff" for="factura" kind="photo" context='{"doc":"OC-2291"}'></nx-handoff>
<nx-doc-capture id="factura" endpoint="/api/captura"></nx-doc-capture>

<!-- La página del celular (el url del QR; lee ?s= y ?t=) -->
<nx-handoff side="phone" endpoint="/api/handoff"></nx-handoff>
```

| | |
|---|---|
| Propiedades / atributos | `side` (`desktop`, `phone`), `endpoint`, `for`, `kind` (`photo`, `file`, `scan`), `accept`, `multiple`, `context` (JSON), `session`, `token` (celular; si no, `?s=`/`?t=`), `labels`, `locale`, `disabled` · `state` (solo lectura: `idle`, `creating`, `waiting`, `connected`, `receiving`, `done`, `expired`, `error`) |
| Métodos | `start()`, `cancel()` |
| Eventos | `nx-handoff-state` `{state}`, `nx-handoff-item` `{item, file?}` (cancelable), `nx-handoff-done` `{items}`, `nx-handoff-error` `{message}` |
| Protocolo | `POST {endpoint}` → `{id, url, expiresIn, token}` · `GET …/{id}/events?after=` (SSE/NDJSON) · `GET …/{id}?after=` (polling) · `GET …/{id}?t=` (celular) · `POST …/{id}/items?t=` y `…/done?t=` · `DELETE …/{id}`. Detalle en `src/components/handoff/INTEGRATION.md` |
| Funciones | `qrMatrix(texto, {ecc?})` (matriz booleana; modo byte, L/M/Q/H, versiones 1–40, las 8 máscaras), `qrSvgPath(matriz)` (un solo `d` con las corridas fusionadas), `parseHandoffEvent()` |

## `<nx-award>`

**Adjudicar una compra con la recomendación al lado.** Artículos en filas, proveedores en columnas
y, en cada celda, lo que cotizó. La recomendación sugiere a quién darle cada artículo y esa
sugerencia arranca como la elección del comprador; él decide al final. Lo adjudicado son
**repartos**: un artículo va entero a un proveedor, se reparte por cantidad entre varios o queda sin
adjudicar, y nunca se le da a nadie más de lo que ofreció ni se pasa de lo pedido. Con 100 artículos
y 10 proveedores son 1.000 números: el componente lleva a las filas que merecen ojo humano.

- **Tres marcas en la celda, nada más:** contorno punteado con ✦ (sugerida), relleno (lo elegido) y
  ámbar (una alerta). Debajo, en pequeño, la cantidad cuando el artículo se reparte, o «≤ 168» si
  el proveedor ofrece menos de lo pedido. Un proveedor no elegible (`blocked`) sale tachado.
- **Repartos:** un clic en una celda le da el artículo entero a ese proveedor (hasta lo que ofreció).
  En el detalle de la fila, una cantidad por proveedor: lo que se escribe gana y, si pasa de lo
  pedido, ceden los demás; lo que falta se dice en la fila («faltan 40») y en el resumen. «No
  adjudicar» lo deja fuera de las órdenes. Sin `qty` (lo pedido es un texto: «servicio mensual»),
  el artículo no se reparte.
- **Alertas:** las del backend (un precio atípico, una sola cotización, una decisión cerrada) y la
  de un proveedor (`alert`: «póliza por vencer»), que cuenta en las filas donde se le adjudica.
  «Siguiente alerta» (o `J`/`K`) abre la próxima; el resumen cuenta las que faltan.
- **El costo de apartarse:** arriba, el total exacto, lo que cuestan los cambios frente a la
  sugerencia (en rojo si suben), cuántas órdenes salen y las alertas por abrir. En la fila, el costo
  del cambio; en el detalle, el motivo (sugerencias o texto libre; obligatorio con `require-reason`)
  y «Volver a la sugerencia». Al pie, el motivo de toda la decisión (`require-motive`).
- **Por qué:** el detalle muestra la razón de la recomendación, el ranking con el aporte de cada
  criterio y el precio original antes de normalizar («US$ 28,50 · TRM 4.150»).
- **Proveedor:** clic en su columna para ver lo que cotizó y lo que se le adjudica, excluirlo de la
  sugerencia (se vuelve a pedir) o darle todo lo que cotizó (se deshace con un clic).
- **Recomendación que no deja nada a medias:** mover un peso o excluir la vuelve a pedir (con
  `endpoint`, o con `adjustable` si responde la app). Si falla, se corta sin `done` o vence
  `timeout`, sigue la anterior con sus pesos y exclusiones, y se puede reintentar. Si una nueva mueve
  lo que seguía a la sugerencia, sale `nx-award-change` con `kind: "advice"`, se anuncia y se marca
  un momento. En `readonly` no se pide nada.
- **Guardar:** «Generar órdenes» lleva antes a lo que falta (un proveedor no elegible, un motivo, una
  alerta). La app guarda con `e.detail.wait(promesa)`: el botón dice «Generando…», no se envía dos
  veces y, si falla, el mensaje del error queda a la vista. `key` es la misma para la misma
  adjudicación (`Idempotency-Key`). Los cambios del comprador emiten también un `change` nativo
  (cuentan como «cambios sin guardar» en `<nx-dialog>`; ver y filtrar, no) y prenden `dirty`.
- **Teclado:** una grilla WAI-ARIA con un solo punto de tabulación: flechas, `Inicio`/`Fin`,
  `RePág`/`AvPág`; `Espacio` elige, `Supr` vuelve a la sugerencia, `↵` abre el detalle, `Esc` lo
  cierra.

El componente no puntúa: la recomendación es del backend. `price` es el unitario comparable (ya
normalizado por unidad, moneda e impuestos) y las cantidades se redondean a milésimas.

```html
<nx-award id="rfq" heading="RFQ-0412" currency="COP" require-reason require-motive></nx-award>
<script>
  rfq.suppliers = [{ id: "ferrecaribe", name: "Ferrecaribe", detail: "★ 4,6 · 5 d" }, …];
  rfq.items = [{ id: "A15", name: "Tubo PVC ½\" x 6 m", qty: 240, unit: "und", group: "Hidráulicos" }, …];
  rfq.quotes = [{ item: "A15", supplier: "ferrecaribe", price: 18500, offered: 200, leadTime: 5 }, …];
  rfq.advice = [{ type: "recommend", item: "A15", allocations: [{ supplier: "ferrecaribe", qty: 200 }, { supplier: "tresr", qty: 40 }] }, …, { type: "done" }];
  rfq.addEventListener("nx-award-submit", (e) =>
    e.detail.wait(
      fetch("/compras/rfq/412/adjudicar", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": e.detail.key },
        body: JSON.stringify({ allocations: e.detail.value, motive: e.detail.motive, changes: e.detail.changes }),
      }).then((r) => {
        if (!r.ok) throw new Error("No se pudo adjudicar.");
      }),
    ),
  );
</script>
```

Con `endpoint`, el backend recibe `POST {weights, excluded}` y responde una línea por evento:

```
{"type":"recommend","item":"A15","supplier":"tresr","reason":"El precio más bajo, con entrega en 4 días.","ranking":[{"supplier":"tresr","score":91.2,"scores":{"precio":100,"plazo":75,"calidad":94}}, …]}
{"type":"recommend","item":"A16","allocations":[{"supplier":"andes","qty":120},{"supplier":"tresr","qty":60}],"reason":"Andes ofrece 120 de 180: el resto, a 3R."}
{"type":"flag","item":"A27","supplier":"rivera","message":"Cotiza 46 % bajo la mediana: ¿otra unidad? No se tuvo en cuenta."}
{"type":"scenario","id":"tres","label":"Máximo 3 proveedores","picks":{"A15":"andes", …}}
{"type":"done"}
```

Una adjudicación cerrada se abre tal cual con `value` (lo que no aparece no se adjudicó) y
`readonly`; un borrador se retoma con `choices` (lo que no aparece sigue a la sugerencia).
`awardChoicesFrom(value, items)` pasa de una forma a la otra.

| | |
|---|---|
| Propiedades / atributos | `suppliers` (`[{id, name, detail?, alert?, blocked?}]`), `items` (`[{id, name, qty?, qtyText?, unit?, code?, group?}]`), `quotes` (`[{item, supplier, price, offered?, leadTime?, original?, note?}]`), `criteria` (`[{id, label, weight}]`), `weights`, `advice` (los eventos, sin servidor), `value` (`[{item, supplier, qty?}]`), `choices` (`[{item, allocations: [{supplier, qty?}], reason?}]`), `motive`, `excluded`, `reasons`, `scenario`, `filter` (`all`, `alerts`, `changed`), `lens` (`price`, `total`, `lead`, `score`), `endpoint`, `adjustable`, `timeout` (60 000), `heading`, `currency`, `readonly`, `require-reason`, `require-review`, `require-motive`, `locale`, `labels`, `dirty` · `submitting` (solo lectura) |
| Métodos | `submit()`, `next(dir?)`, `open(item)`, `refresh()` |
| Eventos | `nx-award-advise` `{weights, excluded, respond(events)}` (sin `endpoint`; cancelable), `nx-award-change` `{kind, item, items, value, choices, weights, excluded, scenario, motive}` (+ `change` nativo si fue el comprador), `nx-award-submit` `{value, orders, changes, followed, total, unassigned, partial, motive, scenario, weights, excluded, pending, key, wait(promesa)}` |
| Protocolo | NDJSON o SSE: `recommend` (`supplier` o `allocations`), `flag` (`tone`), `scenario`, `note`, `error`, `done`. Lo que una recomendación completa no vuelve a mandar desaparece; una que falla o se corta no cambia nada |
| Funciones | `awardOrders()`, `awardChanges()`, `awardChoicesFrom()`, `awardNormSplits()`, `awardTotal()`, `awardShares()`, `awardGridMove()`, `parseAwardEvent()` |

## `<nx-account>`

**La cuenta, al pie del menú.** Avatar con su punto de estado, nombre y «Empresa · Sede». Un clic y
está todo lo de la persona, en un panel sobrio que se abre hacia arriba (a la derecha del riel
compacto; en el celular, una hoja desde abajo):

- **Empresa, sede y rol**: selector en el mismo panel, con buscador sin tildes, recientes, agrupado por
  empresa y 1–9 como atajo. `nx-account-switch` es cancelable.
- **Estado**: En línea, Ausente, No molestar (1 h, hoy o sin fin). El avatar también dice si hay
  cambios en cola (anillo ámbar) o si no hay conexión (punto gris), de `<nx-sync>`.
- **Tema y color**: Claro/Sistema/Oscuro y las paletas de `palettes.css`. Pasar el mouse por un color
  repinta toda la app; al elegir, el cambio crece como un círculo desde el clic (View Transitions).
  Se guarda en `localStorage` y se aplica al cargar (`applyAccountPrefs()` en el `<head>` evita el destello).
  Una app que maneja su propia apariencia pone `appearance="false"`: no aparecen (tampoco en la paleta
  de comandos) y la cuenta no toca `<html>`, ni siquiera con lo que alguien guardó antes.
- **Idioma y formatos**: cada locale con su muestra («1.234.567,50 · 26 sept 2026»); elegir pone
  `<html lang>` y toda la librería lo sigue.
- **Quitar lo que la app no usa**: `omit="status locale shortcuts"` (cualquiera de los tres) quita
  Estado —y el punto de la tarjeta, salvo el gris de sin conexión; `status` deja de contar—,
  «Idioma y formatos» —también de la paleta de comandos; `locale` sigue mandando— y «Atajos de
  teclado».
- **Ver como…**: busca a la persona en `view-as-source` y pone la franja «Estás viendo como…»
  (la tarjeta, además, lleva `data-view-as`). Entrar y salir emiten `nx-account-view-as`, cancelable:
  la app puede terminar la suplantación en su servidor y luego asignar `viewAs = null`.
- **Cerrar sesión** sin «¿Seguro?»: si hay cambios sin sincronizar, se envían antes (con tope y «Salir
  de todos modos»). Con `logout-url`, sale con un `POST` (un formulario con el token de `logout-csrf`
  en el campo `_csrf`, o el de `logout-csrf-field`); `logout-method="get"` navega. «Salir de todos
  modos» deja lo pendiente en la cola de este equipo: usa una cola por usuario
  (`createSync({name: "nx-sync:" + id})`, ver `<nx-sync>`) **y pon su nombre en `sync`**: sin él, la
  cuenta cuenta y vacía la cola de la página (`nxSync`), no la tuya. En `nx-account-logout` con
  `pending > 0`, decide si la vacías (`clear()`).
- **Sesión por vencer**: «Tu sesión vence en 4:59 · Extender», un solo anuncio para el lector de pantalla.
- **Paleta de comandos**: `<nx-command account="cuenta">` suma sus acciones («Tema: Oscuro», «Color:
  Océano», cada sede…).

```html
<nx-sidemenu id="menu">
  <nx-account slot="footer" id="cuenta" user='{"name":"Diego Llinás","email":"diego@crear.co"}'
    tenants='[{"id":"med","name":"Crear Colombia S.A.S.","detail":"Sede Medellín","role":"Aprobador"}]' current="med"
    session='{"expiresAt":"2026-09-26T18:00:00Z","extendEndpoint":"/api/sesion/extender"}'
    logout-url="/salir" logout-csrf="{token}" sync="nx-sync:diego"></nx-account>
</nx-sidemenu>
<nx-command account="cuenta"></nx-command>
```

| | |
|---|---|
| Propiedades / atributos | `user`, `tenants`, `current`, `status` (`online`, `away`, `dnd`), `items`, `palettes`, `locales`, `storage` (`nx-account`; `none`), `appearance` (`false`: sin tema ni color), `omit` (`status`, `locale`, `shortcuts`, separados por espacios), `apply-locale`, `session` / `expires-at`, `warn-before` (min, 5), `view-as`, `view-as-source`, `logout-url` (mismo origen), `logout-method` (`post`; `get`), `logout-csrf`, `logout-csrf-field` (`_csrf`), `sync` (el nombre de la cola de `createSync({name})`; sin él, la de `<nx-sync>`), `labels`, `locale`, `disabled` · propiedades `commands` (solo lectura; el mismo arreglo mientras no cambie), `open` |
| Métodos | `show()`, `hide()`, `logout()` |
| Eventos | `nx-account-switch` `{tenant}` (cancelable), `nx-account-status` `{status, until}`, `nx-account-theme` `{theme, palette}`, `nx-account-locale` `{locale}`, `nx-account-select` `{id}`, `nx-account-view-as` `{user}` (cancelable, al entrar y al salir), `nx-account-extend` (cancelable), `nx-account-expired`, `nx-account-logout` `{pending}` (cancelable), `nx-open-change` `{open}` |
| Funciones | `applyAccountPrefs(storage?)`, `accountCommands()`, `accountInitials()`, `sessionRemaining()`, `sessionPhase()`, `formatSessionRemaining()` («4:59»), `normalizePalettes()`, `pickTheme()`, `revealRadius()`, `accountStatusUntil()`, `BUILTIN_PALETTES` |

## `<nx-launcher>`

**Tarjetas para entrar a los módulos de un área.** Cada tarjeta dice para qué sirve el módulo y trae
un solo dato vivo, la señal: «3 de tu equipo por aprobar · el más antiguo, hace 2 días».

- **Vistas en la misma tarjeta:** con puntero, al pasar por ella (o al llegar con `Tab`) la
  descripción cede su lugar a las vistas del módulo («Con salario», «Sin salario»), para entrar
  directo a una sin cambiar el tamaño de la tarjeta. En pantallas táctiles se ven siempre. Llevan
  contador y una pista corta («Última · 15 sep 2026»).
- **Señal:** el dato (un número sale con el locale), su etiqueta y una nota con punto de color, una
  barra (`meter`) o una minigráfica (`trend`). Si el dato cambia, pulsa; si solo cambia la señal, la
  tarjeta no se rehace (conserva el puntero y el foco).
- **Destacada:** `featured` ocupa dos columnas con el acento de fondo, una línea superior y una barra
  por partes («Continuar donde ibas»).
- **Columnas sin huérfanas:** las que caben con `--nx-launcher-min`, hasta `columns`; entre esas y
  una menos, las que dejan menos tarjetas solas (4 módulos donde caben 3 van en 2 × 2).
- **Buscador (`search`):** escribir con el foco en la página va a «Ir a». Lo que no coincide se apaga
  en su sitio, sin reacomodar; `Enter` abre la primera coincidencia, que puede ser una vista.
- **La tarjeta se convierte en la página:** la tarjeta abierta lleva los nombres de View Transitions
  `nx-launcher-card`, `-icon` y `-label`. Si el encabezado de la página de destino usa los mismos
  (`.nx-launcher-hero`, `.nx-launcher-hero-icon`, `.nx-launcher-hero-label`), el navegador anima el
  paso: con `startViewTransition` en una SPA o entre documentos con `@view-transition { navigation: auto }`.
  Al volver, `reveal()` (o solo, con `pagereveal`) devuelve los nombres a la tarjeta de la que se salió.
- **Teclado:** las flechas pasan de una tarjeta a la vecina, también entre secciones; `Inicio`/`Fin`.
- **Compacta (`density="compact"`):** para un inicio con muchas secciones. Tarjetas desde 190 px y
  hasta 6 columnas, el nombre completo (en dos líneas antes que cortado), la flecha en la esquina, la
  señal en una línea al pie (el punto del tono, el dato, su etiqueta y la nota) y el título de la
  sección con un punto y un filete. Por debajo de 600 px de ancho, cada sección es una lista.
- **Un color por sección (`accent`):** `blue`, `green`, `amber`, `purple`, `pink`, `teal` o `neutral`
  en cada tarjeta pinta su ícono; el punto del título toma el de la primera tarjeta de la sección.
- **Secciones que comparten fila (`pack`):** una sola rejilla con subgrid; cada sección ocupa las
  columnas de sus tarjetas y la que no cabe en lo que queda de la fila baja a la siguiente. El orden
  no cambia y las tarjetas miden lo mismo en todas.
- **Escribir para ir (`typeahead`):** sin campo a la vista, lo escrito con el foco en la página filtra
  y una píldora arriba dice qué abre `Enter`; `Retroceso`, `Escape` y `↓`. Con `search`, manda el
  buscador. Con el foco en la página, escucha el primer launcher (en el orden de la página).

```html
<nx-launcher id="th"></nx-launcher>
<script>
  th.items = [
    { id: "certificados", label: "Certificados laborales", icon: "file-text", href: "/talento/certificados",
      description: "Genera tu certificado para bancos, arriendos o trámites.",
      views: [{ label: "Con salario", href: "/talento/certificados?salario=1" }, { label: "Sin salario", href: "/talento/certificados?salario=0" }] },
    { id: "permisos", label: "Permisos", icon: "calendar", href: "/talento/permisos",
      views: [{ label: "Propias", href: "/talento/permisos/propias" }, { label: "De mis colaboradores", href: "/talento/permisos/equipo", badge: 3 }],
      signal: { value: 3, label: "de tu equipo por aprobar", note: "el más antiguo, hace 2 días", tone: "warning" } },
    { id: "desprendibles", label: "Desprendibles de pago", icon: "receipt",
      views: [{ label: "Última", hint: "15 sep 2026", href: "/talento/desprendibles/ultima" }, { label: "Todas", href: "/talento/desprendibles" }] },
    { id: "cesantias", label: "Cesantías", icon: "wallet", href: "/talento/cesantias", signal: { value: "$ 11.482.300", label: "en el fondo" } },
  ];
</script>
```

| | |
|---|---|
| Propiedades / atributos | `items` (`[{id, label, href?, newTab?, icon?, accent?, description?, section?, views?, signal?, featured?, eyebrow?, progress?, data?}]`; `views`: `[{label, href?, newTab?, badge?, hint?}]` (`newTab`: el enlace abre en otra pestaña, para un PDF); `signal`: `{value?, label?, note?, tone?, meter?, trend?}` (`tone`: `neutral`, `info`, `success`, `warning`, `danger`); `progress`: `[{label, value}]`), `density` (`comfortable` o `compact`), `pack`, `typeahead`, `search`, `query`, `columns` (4; 6 en la compacta), `heading-level` (2), `locale`, `labels` |
| Métodos | `focusItem(id?)`, `reveal(id?)` |
| Eventos | `nx-launcher-select` `{item, view, href, newTab}` (cancelable; un clic con modificador es del navegador y no se anuncia; con `newTab`, la app no debería navegar ella) |
| CSS | `--nx-launcher-min` (240px; 190px en la compacta), `--nx-launcher-gap` (12px), `--nx-launcher-warn` / `--nx-launcher-ink`; `.nx-launcher-hero`, `.nx-launcher-hero-icon`, `.nx-launcher-hero-label` para la página de destino |
| Funciones | `matchItem()`, `firstTarget()`, `fitColumns()`, `balanceColumns()`, `packSpans()`, `accentOf()`, `moveIndex()`, `sparkPaths()` |

## El inicio de una persona: `<nx-intent>`, `<nx-stats>`, `<nx-timeline>` y `<nx-tracker>`

Cuatro piezas para la primera pantalla de un empleado (o de un cliente, un proveedor): lo que pide,
lo que mira primero, su año y lo que tiene en camino. Todo llega en JSON.

**`<nx-intent>`: «¿Qué necesitas?».** Se escribe con las palabras de cada quien y, mientras se
escribe, dice qué entendió antes de llevar a algún lado: «Entendí: Certificado laboral · con
salario». Cada trámite trae sus `keywords` (se comparan sin tildes ni mayúsculas, y una palabra vale
como comienzo de otra: «vacacion» encuentra «vacaciones»), sus `exclude` y sus `slots`, los datos que
se sacan del texto: `date` («mañana», «el viernes», «14 de octubre», «20/10»), `month` («en
diciembre», hacia adelante o hacia atrás con `direction`), `time` («a las 3» es de la tarde; «en la
mañana», 8:00), `amount` («5 millones», «$ 3.500.000») u `option` (una de sus `options`, por sus
palabras; la que tiene `default` si no se nombra ninguna). Va a `href` con los datos como
parámetros, o al destino de la opción elegida (un PDF, `newTab`). No usa modelos ni servidor: el
servidor arma la lista de quien mira (sus desprendibles como opciones, cada uno con su enlace).

```html
<nx-intent id="pide" today="2026-10-08" currency="COP" hotkey="/"></nx-intent>
<script>
  pide.intents = [
    { id: "cert", label: "Certificado laboral", keywords: ["certificado", "constancia"], exclude: ["retencion"], href: "/certificados",
      slots: [{ name: "salario", type: "option", options: [
        { value: "con", label: "con salario", keywords: ["banco", "arriendo", "con salario"], href: "/certificado-con-salario.pdf", newTab: true },
        { value: "sin", label: "sin salario", keywords: ["sin salario"], href: "/certificado-sin-salario.pdf", newTab: true, default: true }] }] },
    { id: "permiso", label: "Permiso", keywords: ["permiso", "cita"], href: "/permisos",
      slots: [{ name: "dia", type: "date" }, { name: "hora", type: "time", label: "a las" }] },
  ];
  pide.examples = ["Certificado para el banco", "Permiso el viernes a las 3"];
  pide.addEventListener("nx-intent-submit", (e) => { e.preventDefault(); router.go(e.detail.href); });
</script>
```

**`<nx-stats>`**: pocas cifras con su nota y una forma que acompaña —la tendencia de los últimos
valores (`trend`), una barra (`meter`) o un anillo (`ring`)—, en fila (`layout="row"`, se apilan
cuando no caben) o en lista (`layout="list"`). Una con `href` es un enlace.

**`<nx-timeline>`: la cinta del tiempo.** Carriles sobre un eje de días: `bars` (el alto es el
monto y `extra` va resaltado arriba: una prima), `ranges` (franjas de `start` a `end`; si se pisan,
van en renglones) y `points` (punto o rombo, `shape`). Meses, festivos (`holidays`, los de Colombia
por defecto), la línea de hoy y lo pasado sombreado. Sin `state`, lo que terminó hasta hoy es
`done` y lo demás `upcoming`; `pending`, `rejected` y `draft` cambian la marca. La lente (título,
`detail` y `action`) sale al pasar el puntero o al llegar con el teclado, en la capa superior
(Popover API). Un solo <kbd>Tab</kbd>: las flechas recorren las marcas en el orden del eje,
<kbd>Inicio</kbd>/<kbd>Fin</kbd> van a la primera y la última. Las posiciones van en % y el alto de
cada carril es una variable CSS: cambiar el tamaño no recalcula nada; bajo
`--nx-timeline-month` × meses la cinta se desplaza a lo ancho y arranca mostrando hoy.

**`<nx-tracker>`: lo que va en camino.** Cada solicitud con su estado (`status`, con tono) y los
pasos de su recorrido (`steps`: `done`, `current`, `todo`, `failed`), como el seguimiento de un
paquete. Con `days`, una tira va del primer al último día libre (los fines de semana y festivos
pegados, según `workdays` y `holidays`) y marca los días que se piden. Una sugerencia lleva
`eyebrow` («Para ti») y sus `actions`.

**Festivos y puentes** (`nx32-elements/core`): `colombiaHolidayList(año)` con nombres (desde 2026,
también la Virgen de Chiquinquirá, Ley 2578), `holidayLookup(fuente)`, `workdaysBetween(desde,
hasta, {workdays, holidays})`, `restAround(desde, hasta)` (hasta dónde llega el descanso) y
`suggestBreaks({from, to, available, minWorkdays?, maxBridge?, limit?, calendar?})`: primero el
descanso más largo que rinde al menos el doble de lo que gasta («9 días hábiles → 18 de descanso»),
después el mejor puente corto de cada mes.

| | |
|---|---|
| `<nx-intent>` | `intents`, `examples`, `placeholder`, `today`, `currency`, `hotkey`, `value`, `locale`, `labels` · `match`, `focus()`, `clear()`, `submit()` · `nx-intent-change` `{text, match}`, `nx-intent-submit` `{text, id, intent, params, href, newTab}` (cancelable) · `understandIntent`, `findDate`, `findDateSpan` (la fecha y dónde está: la usa `<nx-tasks>`), `findMonth`, `findTime`, `findAmount`, `withParams` |
| `<nx-stats>` | `items` (`[{id?, label, value, format?, currency?, note?, badge?, trend?, goal?, delta?, meter?, ring?, href?, newTab?}]`; `delta`: `{value, format?, label?, polarity?}`), `layout`, `locale`, `labels` · `nx-stats-select` `{item, href}` (cancelable) |
| `<nx-timeline>` | `lanes`, `items`, `legend` (`[{mark, label}]`), `holidays`, `start`, `end`, `today`, `heading`, `heading-level`, `summary`, `highlight`, `locale`, `labels` · `focusItem(id?)`, `scrollToDay(iso?)` · `nx-timeline-select` `{item, href, newTab}` (cancelable; `newTab` en una marca abre su enlace en otra pestaña) · CSS `--nx-timeline-bars`/`-ranges`/`-points`/`-axis` (altos), `--nx-timeline-month`, `--nx-timeline-label` |
| `<nx-tracker>` | `items` (`[{id, title, subtitle?, icon?, eyebrow?, status?, steps?, days?, href?, actions?}]`), `holidays`, `workdays`, `empty`, `heading-level`, `locale`, `labels` · `nx-tracker-select` `{item, action, href}` (cancelable) |

## `<nx-board>` y `<nx-board-panel>`

**Un tablero BI**: una grilla de paneles que comparten sus filtros. Tocar una marca (una barra, una
celda, una fila, un ítem de la leyenda) filtra todo el tablero, y el panel dueño de esa dimensión no
se filtra a sí mismo: resalta lo elegido y atenúa lo demás. El tablero no calcula: dice qué está
elegido y avisa; la app pide o calcula cada panel.

```html
<nx-board id="tablero">
  <div slot="filters"><!-- período, sede: los controles de la app --></div>
  <nx-board-panel span="12" variant="plain"><nx-stats id="cifras"></nx-stats></nx-board-panel>
  <nx-board-panel span="8" heading="Días de incapacidad por mes" dimension="mes tipo" id="por-mes">
    <div slot="actions"><!-- Días · Incapacidades · Valor --></div>
    <button data-nx-filter="tipo:AT" data-nx-label="Accidente de trabajo">Accidente de trabajo</button>
    <svg><rect data-nx-filter="mes:2026-08" …></rect></svg>
  </nx-board-panel>
  <nx-board-panel span="4" heading="Diagnósticos" dimension="cie" id="dx">…</nx-board-panel>
  <nx-board-panel span="12" heading="Detalle" personal><nx-grid></nx-grid></nx-board-panel>
</nx-board>
<script>
  tablero.dimensions = [
    { id: "tipo", label: "Tipo", values: { AT: "Accidente de trabajo", EG: "Enfermedad general" } },
    { id: "cie", label: "Diagnóstico", sensitive: true },
  ];
  tablero.addEventListener("nx-board-change", (e) => {
    // Cada panel pide lo suyo: los filtros del tablero menos su propia dimensión.
    for (const p of tablero.querySelectorAll("nx-board-panel")) pedir(p.id, p.filters);
  });
</script>
```

- **Marcas.** Cualquier descendiente con `data-nx-filter="dimensión:valor"` es una marca: no hace
  falta que sea de la librería (un `<button>`, un `<rect>`, una fila). Una celda que es dos cosas
  lleva dos pares: `"area:emp,mes:2026-08"`. Un clic deja esas dimensiones solo con ese valor y otro
  clic lo quita; con <kbd>Ctrl</kbd>, <kbd>Cmd</kbd> o <kbd>Mayús</kbd>, lo suma. Una marca que no es
  botón pero se enfoca (`tabindex`, `role="button"`) responde a <kbd>Enter</kbd> y <kbd>Espacio</kbd>.
  Se corta en el primer «:», así un valor puede llevar «:»; una coma va como `%2C` (`filterSpec()` lo
  escribe).
- **Estado de las marcas.** El tablero les pone `data-nx-filter-state="on"` (elegida) u `"off"` (su
  dimensión tiene algo elegido que no es ella: se atenúa, `--nx-board-dim`), y `aria-pressed` si son
  botones. Las marcas que llegan después (un gráfico que se repinta) se marcan solas.
- **Chips.** Arriba, uno por valor elegido, con el nombre de la dimensión y del valor (de
  `dimensions` o del `data-nx-label` de la marca); cada uno se quita solo y, con dos o más, «Quitar
  filtros». Sin filtros, una pista (`labels.hint`; vacía, el renglón no se pinta).
- **Paneles.** `span` (de 1 a 12): cuando el tablero se angosta (≤ 1100 px), los de 7 o más van a lo
  ancho y los de 6 o menos a media fila; en lo angosto (≤ 640 px), todos a lo ancho, y `dense` llena
  los huecos. `heading` (un `<h2>`) y `subheading`; sus controles en un hijo `slot="actions"`;
  `variant="plain"` sin borde ni fondo (un renglón de cifras); `busy` atenúa el contenido mientras
  llegan los datos. `panel.filters` es lo que el panel tiene que pedir.
- **Datos sensibles.** Con `restricted` (quien mira no ve el diagnóstico de cada persona), filtrar
  por una dimensión `sensitive` reserva los paneles `personal`: se ve su título y un aviso, no su
  contenido, porque una lista de nombres filtrada por diagnóstico diría quién tiene qué. Los totales
  siguen a la vista. Es presentación: el servidor tampoco debe mandar esos datos (`reserved` en el
  evento lo dice).
- **Calcular en el cliente.** `board.passes(fila, except)` y `matchesFilters(fila, filtros, except)`:
  la fila trae un campo por dimensión (`{tipo: "AT", area: "emp"}`), comparado como texto; si el
  campo es una lista, basta uno.
- Los hijos no se mueven (la hidratación de Solid sigue intacta): los chips y el título de cada panel
  van al final del DOM y la grilla los sube; `reading-flow` hace que <kbd>Tab</kbd> siga lo que se ve.

| | |
|---|---|
| `<nx-board>` | `filters` (`{dimensión: [valores]}`; asignarlo no avisa), `dimensions` (`[{id, label?, values?, sensitive?}]`), `restricted`, `labels` · `reserved` · `toggle(dimensión, valor, sumar?)`, `clear(dimensión?)`, `filtersFor(except?)`, `passes(fila, except?)` · `nx-board-change` `{filters, changed, reserved}` (un clic en una marca o un chip, `toggle()` o `clear()`) · CSS `--nx-board-gap`, `--nx-board-dim` |
| `<nx-board-panel>` | `span`, `heading`, `subheading`, `dimension`, `variant` (`plain`), `personal`, `busy` · `filters` (solo lectura) · hijos: el contenido y `slot="actions"` |
| Funciones | `parseFilter`, `filterSpec`, `applyPairs`, `markState`, `filtersWithout`, `matchesFilters`, `normalizeFilters`, `changedDims`, `dimList` |

## Los gráficos del tablero: `<nx-bars>`, `<nx-heatmap>`, `<nx-parts>`, `<nx-phases>`, `<nx-alerts>` y `<nx-insights>`

Las piezas que van dentro de un `<nx-board-panel>` (y que también sirven solas). Comparten un
núcleo (`src/core/chart.ts`) y unas reglas:

- **El color sigue a la serie, nunca a su posición**, y no se repite: `--nx-chart-1…8` es una paleta
  categórica validada para daltonismo en claro y en oscuro; pasada la octava, «Otros». La escala
  secuencial es `--nx-chart-seq` (con `--nx-chart-seq-ink` para el texto encima y `--nx-chart-neg`
  para el otro polo de una divergente) y la ordinal, `--nx-chart-ord-1…4`. `<nx-trend>` usa la misma.
- **El número está escrito**; el color, el largo y el tooltip acompañan. Un estado (bien, mal) va
  con ícono y palabra, no solo con color. Marcas finas, extremos de 4 px, 2 px de superficie entre
  partes apiladas, una línea punteada para la referencia. Nunca dos ejes: el acumulado de un Pareto
  va como texto.
- **Filtran el tablero con `dimension`**: sus marcas llevan `data-nx-filter` y `data-nx-label`, y el
  `<nx-board>` hace el resto. Además emiten su `nx-<gráfico>-select`.
- **El orden lo pone la app**: un ranking llega ordenado; los días de la semana, en su orden.

```html
<nx-board-panel span="5" heading="Diagnósticos que más días cuestan" dimension="cie">
  <nx-bars dimension="cie" cumulative limit="6"></nx-bars>
</nx-board-panel>
<nx-board-panel span="8" heading="Ausentismo por área y mes" dimension="area mes">
  <nx-heatmap format="percent" row-dimension="area" column-dimension="mes" total-label="Periodo"></nx-heatmap>
</nx-board-panel>
<script>
  dx.items = [{ id: "M54.5", code: "M54.5", label: "Lumbago", value: 1062, note: "206 incapacidades" }, /* … */];
  mapa.rows = [{ id: "emp", label: "Empacadoras", note: "310", total: 0.034, delta: 0.003 }, /* … */];
  mapa.columns = [{ id: "2026-08", label: "ago" }, /* … */];
  mapa.values = [[0.03, 0.039, 0.033], /* una fila por área */];
</script>
```

- **`<nx-bars>`**: horizontales (nombre · valor (· acumulado) con la barra debajo, a lo ancho) o
  columnas (`orientation="vertical"`, el valor arriba y el nombre abajo). Apiladas con `series` y
  `parts` (`ramp="ordinal"` para tramos ordenados, como la antigüedad de una cartera, con leyenda).
  `limit` muestra las primeras y resume las demás («Y 4 más con el 22 % del total»; nunca deja una
  sola afuera). `reference` + `reference-label` dibujan la línea punteada («parejo»). `extra` es un
  texto corto junto al valor («paga en 138 d»).
- **`<nx-heatmap>`**: una `<table>` de verdad (el lector la recorre como tabla). Escala `sequential`
  (de la superficie al tono fuerte; `min` y `max` la fijan para comparar dos mapas) o `diverging`
  alrededor de `mid`. En `percent`, la celda dice «3,4» (el «%» lo dice el título) y la columna de
  totales «3,4 %» con su cambio en puntos («▲ 0,3 pp»; un cambio que redondea a cero va sin flecha ni
  color). El nombre de una fila filtra por ella, el de una columna por ella y una celda por las dos;
  una sola parada de <kbd>Tab</kbd>, las flechas, Inicio y Fin (con Ctrl, la tabla).
- **`<nx-parts>`**: partes de un todo («Quién paga»): una barra al 100 % (decorativa para el lector)
  y la lista que se lee, con la muestra de color, el monto, la regla debajo y el porcentaje. Más de 8
  partes se pliegan en «Otros». `slot` fija el color de una parte.
- **`<nx-phases>`**: tramos sobre un eje de días («Quién paga cada día»): un trozo por tramo, la
  línea de hoy (`today`) y lo que falta rayado; `ticks` para el eje y `list` para la lista con el
  rango, el valor y «faltan 63 días». La barra es una imagen con un resumen para el lector.
- **`<nx-alerts>`**: «Para actuar», por gravedad (`critical` Urgente, `serious` Pronto, `warning`
  Seguimiento, `info` Aviso; ícono y palabra), con `meta` («Día 197»), texto y una acción que es un
  enlace (`href`), un filtro del tablero (`filter`, la sintaxis de `data-nx-filter`) o un botón que
  emite `nx-alerts-action` (cancelable). `limit` (6) con «Ver {n} más».
- **`<nx-insights>`**: «Lectura», frases que la app calcula con los filtros puestos. `**así**` es la
  única marca (se arma con nodos de texto), `tone` (`bad`, `good`, `neutral`) e `icon`, y la misma
  acción que las alertas.

Y dos ampliaciones: **`<nx-stats>`** acepta en cada cifra `delta` (`{value, format: "percent" |
"points" | "number", label, polarity: "up-bad" | "up-good" | "neutral"}`: la flecha y el color dicen si
el cambio es malo, y el sentido va en texto para el lector) y `goal` (una línea punteada en la
minigráfica). **`<nx-trend>`** apila las barras con `stacked`, dibuja puntos proyectados
(`{x, y, forecast: true, low, high}`: barra rayada o línea punteada con su rango) y filtra un tablero
con `dimension` (la leyenda filtra en vez de ocultar; la serie de referencia y la de solo proyección
no filtran) y `period-dimension` (una barra o un punto filtran su periodo).

| | |
|---|---|
| `<nx-bars>` | `items` (`[{id, label, value, code?, note?, parts?, extra?}]`), `series` (`[{id, label, slot?}]`), `orientation`, `format`, `currency`, `decimals`, `limit`, `cumulative`, `reference`, `reference-label`, `dimension`, `selectable`, `ramp` (`categorical`, `ordinal`), `max`, `height` (columnas, 180), `locale`, `labels` · `nx-bars-select` `{item}` · CSS `--nx-bars-color`, `--nx-bars-thickness`, `--nx-bars-col` · `layoutBars`, `cleanBars`, `barPct` |
| `<nx-heatmap>` | `rows` (`[{id, label, note?, total?, delta?}]`), `columns` (`[{id, label}]`), `values` (`[[…], …]`, `null` sin dato), `format`, `currency`, `decimals`, `min`, `max`, `mid`, `scale`, `polarity` (`up-bad`, `up-good`), `row-dimension`, `column-dimension`, `total-label`, `selectable`, `locale`, `labels` · `nx-heatmap-select` `{row, column, value}` · CSS `--nx-heatmap-cell`, `--nx-heatmap-height` · `heatDomain`, `intensity`, `moveCell` |
| `<nx-parts>` | `items` (`[{id, label, value, note?, slot?}]`), `format`, `currency`, `dimension`, `locale`, `labels` · `nx-parts-select` `{item}` · `shownParts` |
| `<nx-phases>` | `phases` (`[{id?, from, to, label, note?, slot?, value?}]`), `total`, `today`, `ticks`, `list`, `format`, `currency`, `locale`, `labels` · `cleanPhases`, `phaseProgress`, `axisTicks` |
| `<nx-alerts>` | `items` (`[{id, severity, title, text?, meta?, action?: {label, href?, newTab?, filter?}}]`), `sort` (`severity`, `none`), `limit` (6), `empty`, `labels` · `nx-alerts-action` `{item}` (cancelable) · `sortAlerts`, `severityOf` |
| `<nx-insights>` | `items` (`[{id, text, tone?, icon?, action?}]`), `empty`, `labels` · `nx-insights-action` `{item}` (cancelable) · `emphasis` |
| Núcleo de gráficos | `src/core/chart.ts` (interno, lo comparten los gráficos): `chartValue`, `shareText`, `niceTicks`, `slotOf`, `foldOthers`, `markAttrs`, `filterSpec`, `tipContent`, `ChartTip` |

## `<nx-flow>`

**El flujo del día, un punto por elemento.** Cada viaje (o caso, o pedido) es un punto que avanza
por las etapas sobre un riel; el color dice cuánto lleva en su etapa contra el límite. Arriba, una
frase dice dónde se atasca; abajo, la línea del día deja mirar cualquier hora o repetirlo entero.

- **Un elemento está en la etapa más avanzada cuya hora ya pasó.** Las horas no tienen que venir en
  orden ni completas (un hito que no se registró no detiene a nadie), así que la suma de las etapas
  es siempre el total. La etapa `end` es la salida: sus puntos van en gris y no cuentan en la cola.
- **El punto es siempre el mismo nodo.** Con datos nuevos (un refresco cada 45 s), los que cambiaron
  de etapa viajan hasta la nueva (`transform`); los demás no se tocan. Los que más llevan van primero
  (arriba a la izquierda). El tamaño del punto se ajusta a la etapa activa más llena; lo que no cabe
  se cuenta como «+N».
- **Color = tiempo en la etapa.** A tiempo, ámbar desde el 75 % del `limit` (o desde `warn`), rojo
  pasado el límite. Un aviso propio del elemento (`flag`, «Inspección con un “No”») es un anillo rojo.
- **Lo que importa, dicho.** La etapa (no final) con más elementos pasados del límite lleva «Se
  acumula aquí» y la frase lo cuenta: «Se acumula en En finca: 54 viajes, 31 llevan más de 2 h. En la
  última hora entraron 6 y salieron 6.» El riel dice cuántos salieron de cada etapa en la última hora
  (por transición real: quien se salta un hito sale de la etapa donde estaba). Cada etapa dice su
  mediana y el cambio frente a hace una hora.
- **La línea del día.** La curva de la cola del día (calculada con un barrido, no un flujo por
  muestra); arrastrarla o usar las flechas mueve los puntos a esa hora («Viendo las 09:40 · Volver a
  ahora»), y «Repetir el día» la recorre en unos 20 s. Los datos nuevos no la interrumpen.
- **Elegir.** Tocar una etapa la marca y emite `nx-flow-stage` (para filtrar la lista de al lado).
  Tocar un punto muestra su franja (quién es, «Abrir», «Cerrar») y sus horas bajo cada etapa, en la
  misma columna, con lo que tardó en cada una; emite `nx-flow-item`. «Abrir» va a `href` o emite
  `nx-flow-open`. Escape lo suelta.
- **Con un filtro de la app** (`highlight`, los `id` que pasan): los demás se atenúan y cada etapa
  dice «12 de 54».
- **En vivo sin depender del equipo.** `now` es la hora del servidor; el componente sigue el reloj
  desde ahí (cada 30 s, apagado con la pestaña oculta). Con `end` en el pasado (otro día), se queda
  en el fin del día y no dice «En vivo». Las horas se escriben en `time-zone`, y una ISO sin desfase
  («2026-10-14T10:00») se lee en esa zona, no en la del equipo. Una hora antes de 2000 o después de
  2200 (un 0 o un «0001-01-01» que significa «sin hora», o nanosegundos) no cuenta.
- **Se puede mover el mismo elemento** a otro contenedor (una app que vuelve a montar la página en
  cada refresco): los puntos, lo elegido, la hora que se mira y una repetición a medias siguen.
- **Se lee sin verlo.** Cada etapa es un botón con su resumen («En finca: 54 viajes, 31 pasan del
  límite de 2 h, mediana 2 h 25 min»); los puntos son una ayuda a la vista (`aria-hidden`), su lista
  va en la app. Bajo 760 px de ancho las etapas se apilan y el riel baja por la izquierda.

```html
<nx-flow heading="Flujo del día" locale="es-CO" time-zone="America/Bogota"
         now="2026-10-14T20:10:00Z" start="2026-10-14T05:00:00Z" end="2026-10-15T05:00:00Z"></nx-flow>
<script type="module">
  const flow = document.querySelector("nx-flow");
  flow.labels = { item: "viaje|viajes", ended: "despachados hoy" };
  flow.stages = [
    { id: "ruta", label: "En ruta a finca", limit: 120 },
    { id: "finca", label: "En finca, pend. insp. externa", limit: 120 },
    { id: "puerto", label: "Despachado a puerto", end: true },
  ];
  flow.items = [{ id: 84113, label: "SZLU4012039", sub: "KMZ426 · Jair Elles", meta: "Agape · PIN",
    times: { ruta: "2026-10-14T17:40:00Z", finca: "2026-10-14T19:48:00Z" } }];
  flow.addEventListener("nx-flow-stage", (e) => filtrarLista(e.detail.stage));
</script>
```

| | |
|---|---|
| Props | `stages` (`[{id, label, note?, limit?, warn?, end?}]`, minutos; `warn` sin `limit` solo pone ámbar), `items` (`[{id, label, sub?, meta?, flag? (texto o true), href?, times: {[etapa]: ISO o ms}}]`), `highlight` (`id[]` o `null`), `heading` (`""` lo quita), `heading-level` (2), `now`, `start`, `end`, `stage`, `selected`, `time-zone`, `locale`, `labels` (`FLOW_LABELS`; `item: "viaje\|viajes"`) |
| Eventos | `nx-flow-stage` `{stage}` · `nx-flow-item` `{id, item}` · `nx-flow-open` `{id, item}` |
| Métodos | `live()` (vuelve a la hora de ahora) · `at` (la hora que se mira, o `null`) |
| Lógica sin DOM | `cleanStages`, `prepareItems`, `snapshot`, `stageAt`, `toneOf`, `bottleneck`, `queueCurve`, `dotScale`, `fmtDuration`, `hourTicks`, `flowStageOf` (la etapa de un elemento, para que la lista de al lado use el mismo criterio) |
| CSS | `--nx-flow-ok` (punto a tiempo), `--nx-flow-done` (terminado), `--nx-flow-move` (duración del viaje) |

## `<nx-lanes>`

**Lo abierto de varios procesos, un punto por elemento, para un monitor en la pared.** Cada proceso
es un carril con sus bandejas en el orden del trámite, sobre un riel; cada elemento abierto (una
solicitud, un caso) es un punto parado en su bandeja. El color es cuánto lleva sin moverse.

- **Lo que se ve de lejos.** Los tramos de `bands` (por defecto `[2, 5, 10]`: 0 a 2 días, 3 a 5, 6 a
  10, más de 10) dan el color: los primeros en el acento, el penúltimo ámbar, el último rojo. Lo
  propio en el último tramo late suavemente (cada punto a su ritmo). El nombre de una bandeja con
  atrasados va en rojo, y bajo el número del carril va lo más viejo («la más vieja 12 d»).
- **Lo propio y lo de otros, separados.** Una bandeja con `other: true` espera a otro (el jefe, la
  EPS): sus puntos son huecos, no cuentan en el número del carril ni en lo atrasado, y van aparte
  junto al nombre (○ 10).
- **El punto es siempre el mismo nodo.** Con `items` nuevos, el que cambió de bandeja viaja hasta la
  nueva, el que llega crece en su sitio y el que se va corre hasta la punta del riel y se apaga; los
  demás no se tocan (tampoco al cambiar `bands`, `labels` o el idioma). `nx-lanes-change` cuenta lo
  que pasó (`moved`, `added`, `removed`) para un registro al lado. La primera carga con carriles y
  elementos no lo emite (lleguen antes o después de montar), y cambiar `lanes` tampoco: solo
  `items` mueve, cierra o abre. Un elemento que cambia de carril cuenta como salir de uno y llegar
  al otro. Con edades fraccionarias y cortes enteros, el tramo sale de los días cumplidos.
- **Un carril en foco.** `spotlight` lo resalta (un fondo y una barra) sin apagar los demás. Con
  `cycle` (segundos, mínimo 3) el foco rota solo por los carriles con atrasados, el de más primero;
  si nadie tiene atrasados, por los que tienen algo propio. `nx-lanes-spotlight` da sus cifras
  (lo propio, lo de otros, lo atrasado, cada tramo, lo más viejo y la bandeja que se atasca) cada
  vez que cambia el carril o lo que dice, para pintar una tarjeta «En foco» con lo que ya existe.
  El reloj se apaga con la pestaña oculta.
- **Llena lo que le den.** Con alto (`style="height: 100%"` en una pared) los carriles se reparten el
  alto y los puntos se ajustan para que siempre quepan dos filas; sin alto, cada carril mide
  `--nx-lanes-row` (64 px); si no caben en el alto, la lista se desplaza. Lo que no cabe en una
  bandeja se cuenta como «+N» (antes de la pila si después no cabe). Las letras crecen con el ancho
  del componente, para leerse de lejos en un televisor. Bajo ~640 px el nombre va encima y el riel
  se desplaza de lado. En `dir="rtl"` el riel corre de derecha a izquierda.
- **Se lee sin verlo.** Cada carril es un grupo con su resumen («Vacaciones: 3 solicitudes») y cada
  bandeja un botón («Revisar: 2 solicitudes, 1 con más de 10 días») que emite `nx-lanes-stage`, o un
  enlace si trae `href`. Los puntos son una ayuda a la vista (`aria-hidden`), con su globo (`label`,
  `sub`, cuánto lleva) y `nx-lanes-item` al tocarlos. En una pared, `label` puede ser el número de
  la solicitud en vez del nombre de la persona.

```html
<nx-lanes cycle="12" locale="es-CO" style="height: 100%"></nx-lanes>
<script type="module">
  const lanes = document.querySelector("nx-lanes");
  lanes.labels = { item: "solicitud|solicitudes", oldest: "la más vieja {age}" };
  lanes.lanes = [
    { id: "vac", label: "Vacaciones", stages: [
      { id: "jefe", label: "Jefe", other: true },
      { id: "rev", label: "Revisar", href: "/vacaciones/revisar" },
      { id: "eje", label: "Ejecutar" },
    ] },
  ];
  lanes.items = [{ id: 4821, label: "#4821", lane: "vac", stage: "rev", age: 12 }];
  lanes.addEventListener("nx-lanes-change", (e) => registrar(e.detail));
  lanes.addEventListener("nx-lanes-spotlight", (e) => pintarFoco(e.detail));
</script>
```

| | |
|---|---|
| Props | `lanes` (`[{id, label, stages: [{id, label, other?, href?}]}]`), `items` (`[{id, lane, stage, age, label?, sub?}]`, `age` en la unidad de `labels.unit`), `bands` (a lo sumo tres cortes; `[]`: un solo color), `heading` (sin él, solo la leyenda), `heading-level` (2), `spotlight` (`id` del carril), `cycle` (segundos), `locale`, `labels` (`LANES_LABELS`; `item: "solicitud\|solicitudes"`, `oldest: "la más vieja {age}"`, `unit: "día\|días"`) |
| Eventos | `nx-lanes-stage` `{lane, stage}` · `nx-lanes-item` `{id, item}` · `nx-lanes-change` `{moved: [{id, lane, from, to}], added, removed: [{id, lane, stage}]}` · `nx-lanes-spotlight` `{lane, label, index, total, own, other, late, tones, oldest, jam}` |
| Lógica sin DOM | `cleanLanes`, `cleanBands`, `bandOf`, `toneNames`, `bandLabels`, `prepare`, `summarize`, `rankLanes` (el orden del foco), `jamOf`, `placesOf`, `diffPlaces`, `dotSize`, `stackOf`, `slotOf` |
| CSS | `--nx-lanes-fresh`, `--nx-lanes-ok`, `--nx-lanes-warn`, `--nx-lanes-late` (los tramos), `--nx-lanes-rail`, `--nx-lanes-head` (ancho del nombre), `--nx-lanes-row` (alto mínimo de un carril), `--nx-lanes-move` (duración del viaje) |

## `<nx-cards>`

**Una vista de tarjetas con zoom semántico.** Los mismos registros en tres niveles, y al pasar de
uno a otro cada tarjeta se transforma en su sitio:

- **Mapa:** un cuadro por registro. El color dice el estado y la intensidad, el peso (cuánto se le
  compra, el monto): cientos de un vistazo, para ver patrones. Al pasar el puntero, el nombre, el
  dato y el estado; la leyenda cuenta cada estado.
- **Tarjetas:** título, estado, subtítulo, una nota con el color del estado, el dato grande con su
  cambio (▲ 12 %) y su minigráfica, y una línea corta. El 10 % de más peso ocupa dos columnas; el
  estado normal (`quiet`) no se anuncia, para que resalten los demás.
- **Fichas:** todos los datos; un porcentaje con `good` / `bad` lleva barra verde, ámbar o roja.
- **Abrir en su sitio:** la tarjeta ocupa la fila con su lista relacionada («Últimas órdenes de
  compra») y sus acciones. `Esc` la cierra.
- **Todo se mueve:** cambiar de nivel, ordenar, agrupar (estantes con cuántos y el total) o buscar
  mueve los mismos nodos desde donde estaban (FLIP), y el registro bajo el puntero se queda en su
  sitio. Sin animación si se pidió menos movimiento.
- **Zoom:** el selector, `Ctrl` + rueda (o el pellizco del trackpad) sobre la vista, o `+` / `−` con
  el foco adentro. Las flechas pasan de una tarjeta a otra.
- **Miles de registros:** el mapa no arma el cuerpo de las tarjetas (solo pinta cuadros) y, con más
  de 300, las tarjetas fuera de la pantalla no se pintan (`content-visibility`).

Los datos llegan tal como salen de la base de datos (`rows`); `fields` dice qué es cada campo y
`layout`, dónde va en la tarjeta.

```html
<nx-cards id="prov" group="cat" sort="compras"></nx-cards>
<script>
  prov.fields = [
    { key: "name", label: "Nombre", sort: "asc" },
    { key: "cat", label: "Categoría", group: true },
    { key: "state", label: "Estado", type: "status", group: true, options: [
      { value: "ok", label: "Al día", tone: "success", quiet: true },
      { value: "vence", label: "Póliza por vencer", tone: "warning" },
      { value: "bloqueado", label: "Bloqueado", tone: "danger" }] },
    { key: "compras", label: "Compras en 12 meses", type: "money", currency: "COP", sort: "desc" },
    { key: "cumpl", label: "Entregas a tiempo", type: "percent", sort: "asc", good: 90, bad: 80 },
    { key: "orders", label: "Últimas órdenes de compra" },
  ];
  prov.layout = { title: "name", subtitle: ["cat", "city"], status: "state", note: "note", value: "compras",
    delta: "delta", trend: "months", brief: ["cumpl"], facts: ["cumpl", "city"], related: "orders" };
  prov.actions = [{ id: "orden", label: "Nueva orden de compra", primary: true, disabledFor: ["bloqueado"] }];
  prov.rows = await (await fetch("/api/proveedores")).json();
  prov.addEventListener("nx-cards-action", (e) => nuevaOrden(e.detail.row.id));
</script>
```

| | |
|---|---|
| Propiedades / atributos | `fields` (`[{key, label, type?, currency?, compact?, unit?, options?, sort?, group?, search?, good?, bad?}]`; `type`: `text`, `number`, `money`, `percent`, `rating`, `date`, `status` con `options: [{value, label?, tone?, quiet?}]`), `layout` (`{title, subtitle?, status?, note?, value?, delta?, trend?, weight?, brief?, facts?, related?, href?}`), `rows`, `row-key` (`id`), `actions` (`[{id, label, primary?, disabledFor?}]`), `level` (`map`, `cards`, `detail`), `group`, `sort` (`campo` o `campo:asc`/`campo:desc`), `query`, `heading-level` (3), `locale`, `labels` · `openKey` (solo lectura) |
| Métodos | `zoom(dir, anchor?)`, `openRow(key)` |
| Eventos | `nx-cards-level` `{level}`, `nx-cards-open` `{row, open}`, `nx-cards-action` `{action, row}` |
| CSS | `--nx-cards-top` (dónde se pega la barra), `--nx-cards-warn` / `--nx-cards-ink` |
| Funciones | `formatCardsField()`, `groupCards()`, `matchCard()`, `sortCards()`, `stepLevel()`, `weightRanks()` |

## `<nx-org>`

**El organigrama, con dos lentes sobre los mismos datos.**

- **Yo:** una persona en el centro (por defecto, `me`: quien mira) con lo que tiene alrededor: su
  cadena hacia arriba en caras solapadas (el nombre se abre al pasar por encima), su jefe, quienes
  comparten jefe a los dos lados (los primeros ocho y «+n»; debajo, en lo angosto) y su equipo
  directo colgando de ramas, con las caras y el número de quienes tiene a cargo cada uno. Para
  quien mira, `contacts`: «Para… / Acudes a…» («Aprobar vacaciones → Laura Gómez»).
- **Caras:** sin `avatar`, las iniciales llevan un tono propio de cada persona (sale de su `id`):
  el mismo en todas las vistas. Al cambiar de persona, con View Transitions, cada tarjeta viaja a
  su nuevo lugar (la pulsada sube al centro); sin la API o con movimiento reducido, cambia directo.
- **El camino:** al centrarse en otra persona, dibujado en caras (Tú —↑2— el jefe común —↓1— la
  otra persona) y en una frase («Tu jefe común con Ana es Marta Ríos · 2 niveles arriba de ti»),
  con «Volver a mí».
- **Organización:** el árbol de unidades. Con una sola raíz (el grupo), ella arriba y sus hijas en
  fila con ramas; debajo de cada una, sus subunidades colgando de un riel (hasta 12 y «+n»), que se
  pliegan y despliegan. Cada unidad lleva la franja del tono de su rama (sus subunidades lo
  heredan), su líder con su cara (`leader`), cuántas personas tiene y algunas caras. El camino hasta
  quien mira llega abierto y marcado, y «Tú» va en su unidad.
- **Una unidad abierta:** su gente con las ramas de «Yo»: el líder arriba, cada jefe en su columna
  con su equipo en pila (8 y «+n»), los directos del líder aparte, y quien no cuelga de nadie dentro
  de la unidad, en tarjetas. Debajo, sus subunidades. Las migas suben; con View Transitions, la
  tarjeta de la unidad se vuelve la cabecera, y al volver, regresa a su lugar del árbol.
- **Color por cifra:** una sola cifra a la vez en cada unidad (`metrics` sobre `unit.metrics`:
  vacantes, ingresos, rotación), en el acento, ámbar o rojo, más intensa cuanto más alta entre sus
  hermanas; con `per: "count"`, por persona de la unidad.
- **Teclado:** en el árbol, `→` despliega y `←` pliega las subunidades de la tarjeta enfocada; en
  una unidad, `Esc` (o `Retroceso`) vuelve al árbol con el foco en ella. La búsqueda (`searchable`)
  encuentra personas sin tildes y unidades.

Para una organización grande, `source` entrega por partes con un POST de JSON: `{unit}` (sus
personas), `{person}` (su cadena, sus pares y su equipo) o `{search}`, y responde `{people?, units?}`.
Lo que llega completo de arranque no se vuelve a pedir (`reports` y `direct` dicen cuántos hay).
Quien no puede ver el entorno de alguien lo recibe con `locked`: se ve, pero no se abre.

```html
<nx-org id="org" me="e214" searchable></nx-org>
<script>
  org.units = [
    { id: "agro", name: "Agrosol", kind: "Empresa", count: 230 },
    { id: "agro-esp", name: "Finca El Mirador", parent: "agro", kind: "Subdivisión", count: 74, metrics: { vacantes: 3 } },
  ];
  org.people = [{ id: "e214", name: "Ana Díaz", title: "Analista de rutas", unit: "log-baq", boss: "e180" }];
  org.metrics = [{ key: "vacantes", label: "Vacantes", tone: "warning" }];
  org.contacts = [{ label: "Aprobar permisos y vacaciones", person: "e180" }];
  org.source = "/api/organigrama";
</script>
```

| | |
|---|---|
| Propiedades / atributos | `units` (`[{id, name, parent?, kind?, count?, direct?, leader?, metrics?}]`), `people` (`[{id, name, title?, unit?, boss?, avatar?, href?, reports?, team?, locked?}]`), `me`, `view` (`me`, `map`), `contacts` (`[{label, person?, text?, href?}]`), `metrics` (`[{key, label, tone?, per?}]`), `metric`, `source`, `searchable`, `locale`, `labels` · `center` (solo lectura) |
| Métodos | `focusPerson(id)`, `focusUnit(id)` |
| Eventos | `nx-org-focus` `{view, id}` |
| CSS | `--nx-org-top` (dónde se pega la barra) |
| Funciones | `buildOrgIndex()`, `chainOf()`, `commonBoss()`, `groupByTitle()`, `squarify()`, `topWithRest()` |

## `<nx-print>`

**Imprimir bien a la primera.** Facturas, remisiones, órdenes de compra, cotizaciones y actas desde
HTML. `window.print()` corta filas a la mitad, pierde el encabezado de la tabla en la página 2 y no
dice «Página 2 de 3»; `<nx-print>` mide el documento y lo reparte en hojas del tamaño real, y lo que
sale del diálogo de impresión es exactamente esa vista previa, no el resto de la app.

- **Hojas de verdad**: `letter` (carta, por defecto), `a4`, `a5`, `legal`, `oficio` (21,6 × 33 cm),
  `half-letter` (media carta) o dos medidas («216mm 140mm»), en vertical u horizontal, con los
  márgenes que digas. Sobre un fondo gris, con zoom (ajustar al ancho, 100 %, + y −).
- **Encabezado y pie en cada hoja** (`slot="header"`, `slot="footer"`), con `{page}` y `{pages}`
  (también en cualquier elemento con `data-print-page`).
- **Tablas**: nunca una fila partida; `<thead>` en cada hoja; al menos dos filas a cada lado del
  corte. Las columnas con `data-print-sum` en su `<th>` llevan «Van: $ 12.450.000» al pie de la hoja y
  «Vienen» al comienzo de la siguiente.
- **Cortes**: `data-print-keep` (o `break-inside: avoid`) no parte un bloque;
  `data-print-keep-with-next` (o `break-after: avoid`) no deja un título solo al pie;
  `data-print-break="before|after"` fuerza el salto.
- **Siempre al día**: si el contenido cambia, carga una imagen o una fuente, o cambian tamaño y
  márgenes, se vuelve a paginar, con espera y una sola lectura de alturas; si nada cambia, no trabaja.
- **PDF**: «Guardar como PDF» abre el diálogo del navegador con una pista y el número del documento
  como nombre del archivo. No hay un PDF propio: sin dependencias no se puede hacer bien.

```html
<nx-print class="factura" size="letter" margin="12mm" heading="FV-2026-01873" currency="COP">
  <header slot="header">…logo, NIT, número… <span data-print-page>Página {page} de {pages}</span></header>
  <footer slot="footer">Resolución DIAN… · Página {page} de {pages}</footer>
  <section data-print-keep>…cliente…</section>
  <table>
    <thead><tr><th>Descripción</th><th>Cant.</th><th data-print-sum>Vr. total</th></tr></thead>
    <tbody>…</tbody>
  </table>
  <h3 data-print-keep-with-next>Observaciones</h3>
  <p>…</p>
</nx-print>
```

Estiliza el documento con selectores de descendiente (`.factura td`), no de hijo directo
(`nx-print > table`) ni por `id`: las hojas son copias sin `id`. Solo se parten las tablas que son
hijas directas del elemento.

| | |
|---|---|
| Atributos / propiedades | `size`, `orientation` (`portrait`, `landscape`), `margin`, `heading`, `currency`, `zoom` (`fit` o un factor), `locale`, `labels`, `toolbar` (`"false"` la quita) · `pages` (solo lectura) |
| Métodos | `print()`, `paginate()` (devuelve el número de hojas) |
| Eventos | `nx-print-paginate` `{pages}`, `nx-print-before` `{pages}` (cancelable), `nx-print-after` `{pages}` |
| En el documento | `slot="header"`, `slot="footer"`, `{page}`, `{pages}`, `data-print-page`, `data-print-keep`, `data-print-keep-with-next`, `data-print-break`, `data-print-sum` (`number` para cantidades), `data-currency`, `data-value` |
| Funciones | `paginatePrint(blocks, {pageHeight, minRows?})`, `parsePrintSize()`, `parsePrintMargin()`, `fillPageText()`, `PRINT_SIZES`, `PRINT_LABELS` |

## La ficha lateral: `<nx-tabs>`, `<nx-fields>`, `<nx-notice>`, `<nx-badge>` y `<nx-actions>`

**El registro que se abre desde una tabla**, en un panel lateral (`<nx-dialog mode="panel">`), con
seis zonas siempre en el mismo orden: arriba orienta, en medio informa o edita, abajo decide.

1. **Cabecera** (la del diálogo): quién es (`avatar`), su estado (`badge`), pasar al registro
   anterior o siguiente sin cerrar (`nav`, también con J y K) y el menú «Más» (`actions`: lo poco
   usado y lo destructivo, separado al final). Se carga aparte, solo si se usa. Pasar de registro
   con cambios sin guardar pide la misma confirmación que cerrar: «Seguir editando» se queda y
   «Descartar» pasa; al pasar, `dirty` vuelve a `false` (lo que se protegía era del registro que se
   deja). `nx-dialog-nav` es cancelable: con `preventDefault()` no se pasa.
2. **Resumen**: `<nx-fields variant="summary">`, tres o cuatro datos clave, solo lectura. Una columna de datos `mono` (cédula, código) mide lo que mide su dato; un valor que no cabe envuelve a dos renglones y lleva `title`; con más de cuatro, cada fila empieza alineada.
3. **Aviso**: `<nx-notice>`, uno solo y solo si hay algo que hacer, con su acción adentro.
4. **Pestañas**: `<nx-tabs sticky>`, temas y no pasos, pegadas bajo la cabecera al desplazarse.
5. **Cuerpo**: secciones con `<nx-fields heading action>`, tus indicadores y listas.
6. **Pie**: `slot="footer"`, una acción primaria; al editar, Cancelar · Guardar.

- **`<nx-fields>`: leer y editar en la misma rejilla.** Etiqueta arriba, valor abajo, dos columnas;
  `wide` ocupa la fila. Un dato vacío se ve «—» (y se lee «Sin dato»): no se oculta, así la ficha no
  cambia de forma entre registros. Montos, números y fechas con el locale; `href` (enlace a otro
  registro), `copy` (botón para copiar) y `mono`. Con `editing`, cada valor se vuelve un campo en su
  sitio (texto, correo, teléfono, número, monto, fecha, lista o área de texto) con `name`, así que
  sirve dentro de un `<form>` y marca los cambios sin guardar de `<nx-dialog>`; `readonly` sigue como
  texto con candado (el candado, «No se edita aquí», se ve también al leer y, en el resumen, junto a
  la etiqueta). `values` devuelve lo escrito ya convertido, `validate()` revisa lo obligatorio y
  el formato y enfoca el primer error, y `errors` muestra los del servidor. Un número se edita sin
  redondear; lo escrito en los items con `key` no se pierde si la ficha se vuelve a pintar (los
  mismos `items` otra vez, otro `locale`), y `reset()` lo descarta (un formulario que se reabre).
- **`<nx-tabs>`**: los paneles son tus hijos con `data-tab` (no se mueven: la hidratación de Solid
  sigue intacta), con `data-count` o `data-errors` (en rojo, para un formulario largo). Teclado de la
  APG; `nx-tabs-change` es cancelable. Con `tabs` (BDUI), la lista sale de ahí.
- **`<nx-notice>`**: `info`, `success`, `warning` o `danger` (este se anuncia), con `action` (botón,
  `nx-notice-action`) o `action-href` (enlace).
- **`<nx-badge>`**: el estado en una píldora; el texto lo dice, el color lo refuerza.
- **`<nx-actions>`: la pestaña «Acciones».** Lo que se puede hacer con el registro, una debajo de
  otra: cada una es un `<nx-button>` y, debajo, una línea que dice qué hace (se lee antes de pulsar,
  también en el táctil). Un botón emite `nx-actions-action` `{id, item}`; un enlace (`href`) navega,
  abre otra pestaña (`newTab`) o descarga (`download`, con nombre si es un texto) y no emite nada.
  `danger` la pinta en rojo. Con `busy="<id>"` esa acción muestra que espera y las demás se apagan
  hasta que termine (`aria-busy` en el elemento); los nodos se conservan por `id`, así el foco sigue
  en el botón que se pulsó.
- **Mientras llega el registro: `<nx-dialog loading>`.** En lugar del contenido (que se esconde sin
  moverse), la espera común (ver el principio 8): la línea justo bajo la cabecera, la trama de puntos
  y la frase `labels.loading` («Cargando…»), que es un `role="status"`; el diálogo lleva
  `aria-busy`. La cabecera sigue (cerrar, pasar de registro). Aparece a los 250 ms; si llegó a
  verse, se queda al menos medio segundo y el contenido entra con un fundido corto. Con menos
  movimiento, la trama quieta; en alto contraste, en `GrayText` y `Highlight`.

```js
acciones.items = [
  { id: "codigo", label: "Generar código para cambiar la contraseña", icon: "key", description: "Sirve una vez, durante 15 minutos." },
  { id: "certificado", label: "Certificado laboral", href: "/certificados/482.pdf", newTab: true },
  { id: "desactivar", label: "Desactivar la cuenta", danger: true, description: "Deja de entrar desde ya; su historial se conserva." },
];
acciones.addEventListener("nx-actions-action", async (e) => {
  acciones.busy = e.detail.id;
  try { await api.ejecutar(e.detail.id); } finally { acciones.busy = null; }
});
ficha.loading = true;                      // al abrir o al pasar al siguiente
ficha.loading = !(await api.registro(id)); // llegó: fuera la espera
```

```html
<nx-dialog mode="panel" heading="Laura Gómez Restrepo" description="Analista de nómina · EMP-0482"
  avatar="Laura Gómez" badge="Activa" badge-tone="success" nav="prev next"
  actions='[{"id":"copiar","label":"Copiar código"},{"id":"retirar","label":"Retirar empleada","danger":true}]'>
  <nx-fields variant="summary" items='[{"label":"Área","value":"Nómina"},{"label":"Salario","value":4850000,"format":"money"}]'></nx-fields>
  <nx-notice tone="warning" action="Renovar">El contrato vence el 12 de octubre.</nx-notice>
  <nx-tabs sticky label="Secciones del empleado">
    <section data-tab="Resumen">…</section>
    <section data-tab="Datos"><nx-fields id="contrato" heading="Contrato" action="Editar" items='[…]'></nx-fields></section>
    <section data-tab="Documentos" data-count="12">…</section>
  </nx-tabs>
  <div slot="footer"><button id="guardar">Guardar cambios</button></div>
</nx-dialog>
```

```js
contrato.addEventListener("nx-fields-action", () => (contrato.editing = true));
guardar.onclick = async () => {
  if (!contrato.validate()) return;
  const r = await api.guardar(contrato.values);
  if (r.errors) contrato.errors = r.errors; // {correo: "Ya existe"}
  else contrato.editing = false;
};
```

| | |
|---|---|
| `<nx-dialog>` (ficha) | `avatar`, `badge`, `badge-tone`, `badges` (`[{label, tone?}]`: otras señales después del estado, «Extemporánea»), `nav` (`"prev next"`, `"next"`, `"prev"`, `""`), `actions` (`[{id, label, danger?, disabled?, icon?}]`) · `requestNav(dir)` → si pasó · `nx-dialog-nav` `{dir}` (cancelable; con cambios sin guardar, después de «Descartar»), `nx-dialog-action` `{id}` · pone `--nx-sticky-top` (alto de su cabecera) |
| `<nx-fields>` | `items` (`[{key?, label, value, wide?, format?, currency?, href?, copy?, mono?, readonly?, input?}]`; `format`: `text`, `number`, `money`, `date`; `input`: `{type?, options?, required?, placeholder?, hint?, rows?}`; `verified`, `masked`, `pending`: ver «La página de una persona»), `variant` (`grid` / `summary`), `columns` (1–4), `heading`, `action`, `note`, `note-icon` (`lock` / `info`), `editing`, `errors`, `locale`, `currency`, `labels` · `values`, `validate()`, `focusField(key)`, `reset()` · `nx-fields-action` `{action, key?}`, `nx-fields-pending` `{key, action, item}` |
| `<nx-tabs>` | hijos con `data-tab`, `data-value`, `data-count`, `data-errors`, `data-disabled`, `data-status`, `data-tone`, `data-icon`, `data-done`, `data-locked` (el motivo), o `tabs` (`[{value, label, count?, errors?, disabled?, status?, tone?, icon?, done?, locked?}]`) · `value`, `sticky`, `orientation` (`horizontal` / `vertical`), `label`, `labels` (`errors`, `done`, `locked`), `heading`, `heading-level` (2–6, 3), `subheading`, `badge`, `badge-tone`, `collapsible`, `collapsed`, `show-status` · `nx-tabs-change` `{value, previous}` (cancelable), `nx-tabs-toggle` `{collapsed}` · CSS `--nx-tabs-side` (232 px), `--nx-tabs-gap` (28 px) · ver «Una página por fases» |
| `<nx-notice>` | `tone` (`info`, `success`, `warning`, `danger`), `text`, `action`, `action-href` · `nx-notice-action` `{action}` |
| `<nx-badge>` | `tone` (`neutral`, `success`, `info`, `warning`, `danger`), `label` (si no va como contenido) |
| `<nx-actions>` | `items` (`[{id, label, description?, icon?, danger?, disabled?, href?, newTab?, download?}]`), `busy` (el `id` que corre), `labels` (`group`) · `nx-actions-action` `{id, item}` (solo los botones) · BDUI `Actions` |
| `<nx-dialog loading>` | la espera común en lugar del contenido, `aria-busy`, `labels.loading` |
| Tokens nuevos | `--nx-warning`, `--nx-warning-ink` (texto e íconos), `--nx-warning-soft` |

## Una página por fases: `<nx-tabs>` como bloque

**Un proceso con fases en una sola página** (una no conformidad: Causa raíz · Plan de acción ·
Eficacia; una observación: Plan de acción · Cierre), armado desde el backend. Cada pestaña lleva sus
bloques (`<nx-fields>`, `<nx-grid>`, `<nx-notice>`, `<nx-causes>`, `<nx-evidence>`, `<nx-thread>`,
`<nx-history>`…).

- **Completada** (`done` / `data-done`): el chulito se ve en la tira, sin abrir la pestaña, y el
  lector dice «Completado».
- **Bloqueada** (`locked` / `data-locked`, con el motivo): se ve atenuada con un candado y el motivo
  en el `title`; elegida, enseña el motivo («Disponible cuando el plan esté ejecutado») en lugar del
  panel, que no se muestra. Sin una elegida abre la primera que no está bloqueada. No es
  `disabled`: el teclado llega a ella y el lector dice por qué.
- **El estado escrito en la tira** (`show-status`): la línea de `status` debajo de la etiqueta
  («5 acciones · faltan 2»); sin él, solo el punto de color.
- **Un título arriba** (`heading`, con `badge`, `badge-tone` y `subheading`): con `collapsible`, el
  título pliega y despliega todo (`collapsed`, `nx-tabs-toggle`). Así se apilan **varios ciclos**:
  el actual abierto y los anteriores plegados, cada uno con sus pestañas, su selección y sus datos;
  nada se mezcla. Los anteriores se pintan de solo lectura (`readonly` en sus bloques).
- **Rendimiento**: plegado, ningún panel se ve; desde BDUI, con `slots`, lo de cada pestaña se crea
  la primera vez que se abre (una pestaña o un ciclo que nadie abre no pinta su grilla ni pide sus
  datos).

```js
import { render } from "nx32-elements/bdui";
const fases = (ciclo, actual) => ({
  component: "Tabs",
  props: {
    heading: `Ciclo ${ciclo}`, badge: actual ? "En curso" : "Cerrado", badgeTone: actual ? "info" : "neutral",
    collapsible: true, collapsed: !actual, label: `Fases del ciclo ${ciclo}`,
    tabs: [
      { value: "causa", label: "Causa raíz", done: true },
      { value: "plan", label: "Plan de acción", status: "5 acciones · faltan 2", tone: "warning" },
      { value: "eficacia", label: "Eficacia", locked: "Disponible cuando el plan esté ejecutado" },
    ],
  },
  slots: {
    causa: [{ component: "Causes", props: { endpoint: `/api/nc/7/ciclos/${ciclo}/causas`, readonly: !actual } }],
    plan: [{ component: "Grid", props: { source: `/api/nc/7/ciclos/${ciclo}/acciones` } }],
    eficacia: [{ component: "Fields", props: { items: [] } }],
  },
});
render([fases(2, true), fases(1, false)], pagina);
```

```html
<nx-tabs heading="Ciclo 2" badge="En curso" badge-tone="info" collapsible show-status>
  <section data-tab="Causa raíz" data-done>…</section>
  <section data-tab="Plan de acción" data-status="5 acciones · faltan 2" data-tone="warning">…</section>
  <section data-tab="Eficacia" data-locked="Disponible cuando el plan esté ejecutado">…</section>
</nx-tabs>
<nx-tabs heading="Ciclo 1" badge="Cerrado" subheading="Cerrado el 12 de marzo" collapsible collapsed>…</nx-tabs>
```

## Una fecha: `<nx-date>`

**El campo de fecha de siempre, con los días que no se pueden elegir a la vista.** Se escribe a mano
(«25/10/2026», «25.10.26», «25102026» o ISO; al salir queda en el formato del locale) o se elige en
un calendario de un mes donde los festivos, los días que la jornada no incluye y lo que queda fuera
de `min`/`max` salen tachados, con su motivo al pasar por encima o al llegar con el teclado. Un clic
en un día bloqueado no lo elige: dice por qué. El `<input type=date>` del navegador solo sabe de
mínimo y máximo. Lo usa `<nx-form>` en un campo de fecha con `unavailable`.

```html
<nx-field label="Desde">
  <nx-date name="desde" min="today" unavailable='{"dates":[{"date":"2026-10-12","label":"Festivo: Día de la Raza"}],"weekdays":[0]}'></nx-date>
</nx-field>
```

| | |
|---|---|
| Atributos | `value` (ISO), `min`, `max` (ISO o `today`), `today`, `unavailable` (JSON: `{dates?: (ISO \| {date, label?})[], weekdays?: number[]}`, 0 domingo … 6 sábado), `week-start` (1–7; por defecto, el del locale), `name`, `required`, `disabled`, `placeholder` (por defecto «dd/mm/aaaa»), `label`, `locale`, `labels` |
| Propiedades | `value` (ISO o `""`), `text` (lo escrito, aunque no sea una fecha), `unavailable`, `open`, `validationMessage` · `show()`, `hide()`, `focus()` |
| Eventos | `nx-date-change` `{value}` (al elegir en el calendario o al salir de la caja), y `input`/`change` como cualquier control · `nx-open-change` `{open}` |
| Formulario | form-associated: envía `name=ISO`; validez `valueMissing`, `badInput`, `rangeUnderflow`/`rangeOverflow` y `customError` (día bloqueado, con su motivo) |
| Teclado | ↓ con la caja vacía o Alt+↓ abre · flechas, Inicio/Fin, RePág/AvPág (con Mayús, un año), Enter o Espacio eligen, Escape cierra |
| BDUI | `Date` · Solid: `<DateInput>` (`nx32-elements/solid/date`) |

## Formularios: `<nx-form>` y `<nx-field>`

**Un formulario entero desde un esquema JSON**, con aspecto de formulario sobrio (etiqueta arriba,
«Opcional» en vez de asteriscos, una sola línea debajo) y lo que ahorra trabajo a quien lo llena:
los datos llegan de afuera y dicen de dónde vinieron, los errores no estorban mientras se escribe y
lo escrito no se pierde.

- **El esquema.** `sections` (`[{id?, heading?, description?, fields}]`) o `fields` para una sola
  sección. Cada campo: `key`, `label`, `type`, `required`, `hint`, `placeholder`, `span` (de seis
  columnas; en angosto se reparten solas), `value`, `options`, límites (`min`/`max`, también
  `"today"` en fechas; `minLength`/`maxLength`; `pattern` con `patternMessage`), `rows`,
  `currency`, `decimals`, `mono`, `autocomplete` y, en un archivo, `accept` y `maxSize`. Tipos:
  `text`, `email`, `tel`, `url`, `textarea`, `number`, `money` y `percent` (son `<nx-number>`, que
  se carga solo si el esquema los tiene), `date`, `select`, `radio`, `segmented` (radios como
  botones pegados), `checkbox`, `checkboxes`, `readonly` (un valor que no se edita aquí, con
  candado), `rows`, `file`, `otp` (un código en casillas, `<nx-otp>`; `maxLength` es cuántas) y
  `password` (`<nx-password>`; con `meter`, `avoid`, `match`, `differs` y `breachEndpoint`, ver «La
  página de una persona»). Una contraseña o un código no van al borrador, `fill()` no los llena, no
  se recortan al salir, en lectura se ven como puntos y no van dentro de `rows`. Nada es una
  función: todo puede venir del backend (BDUI). Reasignar el mismo esquema (al recargar el registro)
  no rehace nada; uno distinto rehace los campos y el foco vuelve al de la misma clave, con lo escrito
  y la selección del texto.
- **Un enlace bajo el campo (`link`).** `{label: "Descargar formato", href: "/formatos/descarte.pdf"}`:
  un botón secundario pequeño después de la ayuda, en cualquier tipo de campo (también bajo un
  `readonly` que trae la nota, o al pie de un grupo `rows`). **Siempre abre en otra pestaña**
  (`target="_blank"`, `rel="noopener noreferrer"`): no se pierde lo escrito y el router de una SPA no
  lo intercepta. Se ve también en lectura (la ayuda no) y se va con el campo cuando `when` lo oculta.
  No es un dato: no sale en `values`, no se valida, no marca `dirty` ni va al borrador. El `href`
  pasa por `safeHref` y sin `label` no hay enlace (se descarta con un aviso); el lector de pantalla
  oye «Descargar formato (se abre en otra pestaña)» (`labels.newTab`). En un campo de una fila no se
  pinta. No ejecuta acciones ni lleva `download`.
- **Aparecer según otros campos (`when`).** `{tipoContrato: "Término fijo"}`, una lista (alguno
  de), `{not: …}` o `{filled: true}`, por clave. Lo oculto no se valida ni sale en `values`, y un
  campo que depende de uno oculto también se oculta.
- **Lo habitual de una opción (`options[].fills`).** Elegir «Soldador» llena el área, el centro de
  costo y la clase de riesgo, con el chip «Soldador» («Lo habitual para Soldador»), solo en campos
  vacíos o que llenó el sistema.
- **Listas largas con buscador.** Un `select` con más de 12 opciones, con `search` (`true`, o las
  columnas en las que busca: `[{key: "label", label: "Nombre"}, {key: "cedula", label: "Cédula",
  kind: "digits"}]`, con esas claves en cada opción) o con `source` (busca en el servidor, del mismo
  origen) es un `<nx-select>`, que se carga solo si el esquema lo usa. Con `multiple: true` se
  eligen varios (chips) y el valor es una lista (`["1", "2"]`; de afuera también llega `"1,2"`).
- **Selects que dependen de otro (`dependsOn`).** Un `select` con `source` y `dependsOn:
  ["empresa", "tipo"]` busca con esos valores (`/motivos?q=…&empresa=2&tipo=7`; una lista, separada
  por comas), queda apagado con «Primero elige empresa» mientras alguno esté vacío y **se vacía
  cuando uno cambia** (en cadena: el motivo depende del tipo, que depende de la empresa). Un `fill()`
  que trae al padre y al hijo a la vez respeta al hijo; `values` (cargar un registro) no vacía nada.
  Solo entre campos de primer nivel.
- **Fechas con días bloqueados (`unavailable`).** `{dates: ["2026-11-02", {date: "2026-10-12",
  label: "Festivo: Día de la Raza"}], weekdays: [0, 6]}` (0 domingo … 6 sábado, como `getDay`): el
  campo pasa a ser `<nx-date>` (se carga solo si el esquema lo usa), que se escribe a mano
  («12/10/2026») o se elige en un calendario con esos días tachados y su motivo, y el formulario no
  deja enviarlos («No se puede elegir: Festivo: Día de la Raza»). Sin `unavailable`, el campo de
  fecha sigue siendo el del navegador. Viajan enteros en el esquema: acota la ventana (un año de
  festivos son ~18 fechas) y usa `weekdays` para lo que se repite.
- **Una fecha que depende de otra (`minFrom`/`maxFrom`, `defaultFrom`).** `minFrom: "desde"`: «Hasta»
  no puede ser antes de «Desde» (además de su `min`, gana el más estricto), en la validación y en el
  calendario. `defaultFrom: "desde"`: empieza con el valor de «Desde» y lo sigue mientras la persona
  no escriba el suyo (sirve en cualquier par de campos del mismo tipo).
- **Opciones según otro campo (`when` en la opción).** `{value: "10", label: "Cita médica", when:
  {tipo: "1"}}`: el motivo solo se ofrece con ese tipo (las opciones sin `when` siempre). Si la
  persona cambia el tipo, un motivo que ya no es de él se vacía y uno que sigue se conserva; un
  `fill()` que trae los dos los respeta, y cargar un registro no poda nada. Vale en `select`, `radio`,
  `segmented` y `checkbox` con opciones fijas (para listas que viven en el servidor, `dependsOn`).
- **Valores ocultos (`type: "hidden"`).** No se ven y viajan en `values`: lo que la app sabe y la
  persona no edita (el estado que calculó el servidor, un id). Sirven de condición (`when: {estado:
  "sin_jornada"}`) y la app los cambia con `fill()` sin marcar cambios, aunque la persona ya haya
  escrito.
- **Avisos (`type: "notice"`).** Un recuadro dentro del formulario con `label` (título) y su texto en
  `value`; `tone`: `info` (por defecto), `success`, `warning` o `danger`. Con texto vacío no se ve, así
  que la app lo pone y lo quita con `fill()` («Duración: 2,5 horas»). No sale en `values`. Con
  `blocks: true`, mientras se ve no deja enviar: cuenta como faltante, se enfoca y se anuncia
  («Tu empresa no tiene motivos configurados»).
- **Variantes de un campo (`cases`).** `[{when: {motivo: "con"}, min: "2026-10-29", hint: "Con tres días
  de anticipación", required: true}]`: la primera que se cumple cambia `required`, `min`, `max`,
  `hint` o `unavailable` del campo; si ninguna, quedan los suyos. Para la fecha de inicio con un
  mínimo según el motivo, sin repetir el campo con condiciones excluyentes.
- **Filas (`type: "rows"`).** Un grupo de campos que se repite: los beneficiarios, las líneas de una
  factura. `fields` son los de cada fila (con su `span`, sus reglas y sus `fills`, que llenan su misma
  fila), `min`/`max` cuentan filas, `addLabel` es el botón. El valor es un arreglo de objetos;
  `fill()` agrega las filas que no estaban, y los errores del servidor por fila van como
  `"beneficiarios.0.nombre"`. Agregar, quitar o recargar filas no rehace las que siguen (lo escrito,
  el foco y lo elegido en una búsqueda del servidor se quedan como estaban).
- **Archivo (`type: "file"`).** Pide un archivo: «Elegir archivo o suéltalo aquí» (clic, <kbd>Enter</kbd>
  o <kbd>Espacio</kbd> sobre el campo, o arrastrarlo encima) y, ya elegido, su nombre, su tamaño y
  «Quitar». `accept` es la sintaxis de `<input accept>` (`".pdf,image/*"`) y `maxSize` el tope en
  bytes (20 MB por defecto, como `<nx-doc-capture>`); un archivo que no cumple sale como error del
  campo, igual que los demás. **No sube nada: el valor es el `File`; la aplicación lo sube al
  enviar** (lo trae `values`, `nx-form-change` y `nx-form-submit`; para JSON, súbelo aparte y manda
  su id). Uno solo por campo y nunca dentro de `rows` (se descarta con un aviso). `fill()` solo pone
  un `File` (un texto se ignora; `null` lo quita), el borrador no guarda archivos y en lectura se ve
  el nombre. El control es un `<input type=file>` de verdad, oculto a la vista: lleva la etiqueta
  del campo, el anillo de foco y el error por `aria-describedby`.
- **Llenar desde afuera: `fill(valores, origen)`.** Una requisición del servidor, la cédula, lo que
  dijo la app: cada dato lleva su chip (`origen` es `"Cédula"` o `{label, detail}`; `details` cambia
  el detalle de alguno) hasta que la persona lo cambia, el formulario dice «7 datos de
  Cédula · Deshacer», los campos se iluminan en orden (sin origen, como un recálculo del servidor,
  ni se iluminan ni mueven la vista) y **nunca se pisa lo que la persona escribió**
  («respeté 1 que ya escribiste»; `{force: true}` para la app). `undo()` o <kbd>Ctrl</kbd>+<kbd>Z</kbd>
  fuera de un campo deshacen el último llenado entero. `sources` dice de dónde vino cada dato, para
  la bitácora.
- **Las fuentes de la librería lo llenan solas.** `<nx-paste-fill>` que envuelve el formulario lee
  sus campos del esquema y le entrega lo que encuentra en un texto pegado (chip «Texto pegado», con el
  tramo del texto de cada dato); `<nx-scan field="guia">` llena ese campo con cada lectura
  (`field="recibidos.codigo"` agrega una fila por código); `<nx-doc-capture for="id">` pasa la
  factura leída al confirmar, con las tablas como filas y el nombre del archivo como origen. Las
  fechas que llegan como «12/10/2026» se leen día/mes/año (mes/día con `locale="en-US"`).
- **Revisar sin estorbar.** Un error sale al dejar el campo o al enviar, no mientras se escribe por
  primera vez. Un aviso no bloquea y trae su arreglo: un correo «@gmial.com» dice «¿Quisiste decir
  …@gmail.com?» con «Usar gmail.com». El texto se limpia al salir (espacios; el correo en
  minúsculas; «https://» si falta). `errors` muestra los del servidor (se borran al cambiar el
  campo) y enfoca el primero, porque es la respuesta a un envío; un error que llega solo (una
  comprobación que termina mientras la persona escribe en otro campo) va con
  `setErrors(errores, {focus: false})`, que no le mueve el cursor y lo anuncia a los lectores de
  pantalla. `warnings` y `hints`, los avisos y ayudas de la app.
- **Cuánto falta.** Con tres secciones o más, un índice al lado (una franja arriba en angosto) con el
  avance de cada sección («3 de 5», «Completa», «2 por llenar») y la sección que se ve. El pie,
  pegado abajo: «Faltan 4 datos obligatorios · Ir al siguiente» (al que falta después del último
  campo tocado) y el botón de enviar.
- **Teclado de captura.** <kbd>Enter</kbd> pasa al campo siguiente que se ve (en el último, al botón
  de enviar), <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>S</kbd> envía (una vez, aunque se sostenga).
- **Borrador solo (`draft`).** Lo que cambió se guarda en este navegador mientras se escribe
  («Borrador guardado · hace 5 s») y se recupera al volver, encima del registro que cargue la app
  («Recuperamos tu borrador… · Empezar de cero»). `clearDraft()` cuando el servidor confirme.
- **Lectura (`mode="read"`).** La misma rejilla con los valores como texto: montos y fechas con el
  locale, opciones con su texto, sí/no, «—» lo vacío.

Al enviar (botón, <kbd>Ctrl</kbd>+<kbd>S</kbd> o `submit()`), si algo falta se muestran todos los
errores, se anuncia cuántos y se enfoca el primero; si no, `nx-form-submit` lleva `{values,
sources}`. Un hijo con `slot="tools"` (los botones para llenar desde afuera) se ve bajo el título, sin
moverse.

```html
<nx-form id="ingreso" heading="Nuevo ingreso" submit-label="Crear ingreso" draft="ingreso" currency="COP">
  <div slot="tools"><button id="cedula">Leer la cédula</button></div>
</nx-form>
```

```js
ingreso.sections = [{
  heading: "Contrato",
  fields: [
    { key: "cargo", label: "Cargo", type: "select", required: true, span: 3,
      options: [{ value: "Soldador", fills: { area: "Producción", riesgo: "IV" } }] },
    { key: "area", label: "Área", type: "select", required: true, span: 3, options: ["Producción", "Logística"] },
    { key: "tipoContrato", label: "Tipo de contrato", type: "segmented", options: ["Indefinido", "Término fijo"] },
    { key: "fin", label: "Fecha de terminación", type: "date", required: true, when: { tipoContrato: "Término fijo" } },
    { key: "salario", label: "Salario mensual", type: "money", required: true, min: 1 },
  ],
}];
cedula.onclick = async () => ingreso.fill(await leerCedula(), { label: "Cédula", detail: "Leído del código de barras" });
ingreso.addEventListener("nx-form-submit", async (e) => {
  const r = await api.crear(e.detail.values, e.detail.sources);
  if (r.errors) ingreso.errors = r.errors; // {correo: "Ya existe"}
  else ingreso.clearDraft();
});
```

Las reglas del negocio (un periodo de prueba, un total) las calcula la app al oír `nx-form-change`
o `nx-form-fill` y las devuelve con `fill({prueba: …})` en un campo `readonly` y `hints` con su porqué.

**`<nx-field>`, el campo de la casa.** Lo usa `<nx-form>` y sirve solo: envuelve un control tuyo
(`<input>`, `<select>`, `<textarea>`, `<nx-number>`, `<nx-select>`… o un grupo de radios o casillas),
sin moverlo, y le pone la etiqueta (`<label for>`, o el nombre del grupo con `role="radiogroup"`),
«Opcional», el chip de origen y una sola línea debajo (error, aviso con su botón o ayuda), con
`aria-describedby`, `aria-invalid` y `required`. Lo que la persona cambia borra el error, el aviso y
el origen. Con `text`, se lee. Con `link-label` y `link-href`, un enlace al final (un formato para
descargar), en otra pestaña y también en lectura. Las clases `.nx-input`, `.nx-check`, `.nx-choices`, `.nx-segmented` y
`.nx-form-grid` (seis columnas, `span` en cada campo) sirven también sin el elemento.

```html
<form class="nx-form-grid">
  <nx-field label="Correo personal" hint="Allí llegan los desprendibles" span="3" required>
    <input type="email" name="correo">
  </nx-field>
  <nx-field label="Salario mensual" span="3" source="REQ-118" source-detail="De la requisición">
    <nx-number name="salario" format="money" currency="COP" value="2100000"></nx-number>
  </nx-field>
</form>
```

| | |
|---|---|
| `<nx-form>` | `sections` / `fields`, `values`, `errors`, `warnings`, `hints`, `heading`, `submit-label`, `cancel-label`, `draft`, `mode` (`edit` / `read`), `variant` (`cards` / `plain`), `index` (`auto` / `none`), `no-footer`, `currency`, `locale`, `labels` · `fill(valores, origen?, {force?, details?})`, `undo()`, `submit()`, `validate()`, `reset()`, `clearDraft()`, `focusField(key)`, `setErrors(errores, {focus?})` (como `errors`; `focus: false` no mueve el foco), `missing`, `sources`, `dirty` (lo que se ve difiere de lo último cargado con `values` o con un `fill()` sin origen; escribir y borrar vuelve a `false`), `markClean()` · `nx-form-change` `{key, value, values}`, `nx-form-dirty` `{dirty}`, `nx-form-fill` `{keys, source}`, `nx-form-undo` `{keys}`, `nx-form-submit` `{values, sources}`, `nx-form-cancel` |
| Campo del esquema | `{key, label, type?, required?, hint?, placeholder?, span?, value?, options?: (texto \| {value, label?, fills?, …columnas})[], when?, min?, max?, minLength?, maxLength?, pattern?, patternMessage?, rows?, currency?, decimals?, mono?, autocomplete?, search?, source?, fields? (rows), addLabel? (rows), accept? (file), maxSize? (file, bytes), link? ({label, href}: un enlace debajo, en otra pestaña), meter?, avoid?, match?, differs?, breachEndpoint? (password)}` |
| `<nx-field>` | `label`, `hint`, `error`, `warning`, `action`, `required`, `optional`, `source`, `source-detail`, `span` (1–6), `text`, `locked`, `link-label` + `link-href` (un enlace debajo, en otra pestaña; también con `text`), `labels` · `control`, `focus()` · `nx-field-action` `{action}` |
| Clases | `.nx-input`, `.nx-check`, `.nx-choices` (`data-inline`), `.nx-segmented`, `.nx-form-grid` · variables `--nx-field-height` (36px), `--nx-form-grid-gap`, `--nx-form-index`, `--nx-form-foot-bg`, `--nx-sticky-top` |

## La página de una persona: `<nx-entries>`, `<nx-documents>`, `<nx-otp>` y `<nx-password>`

**«Mi perfil»** (o la ficha de un empleado vista por él mismo): sus datos, su familia, su hoja de
vida, sus documentos y su seguridad. Las piezas de siempre se arman así, y estas cuatro cubren lo que
faltaba (galería: `#/profile`, la propuesta A de `maquetas/nx-perfil.html`):

- **El índice al lado.** `<nx-tabs orientation="vertical">` con una línea de estado por sección
  (`data-status`, `data-tone`, `data-icon`): «Falta la talla de calzado», «Faltan 2 · 1 por
  vencer». Arriba y abajo se mueven; en menos de 640 px vuelve a ser la tira de arriba y el estado
  queda como un punto (el lector lo sigue diciendo).
- **Los datos en `<nx-fields>`**, con lo que un perfil necesita: `note` bajo el título («Lo
  administra Talento Humano»; `note-icon="info"` para una aclaración), `verified` en un dato («✓
  Verificado»), `masked` (el salario como «••••••••» con «Mostrar»), `pending` (un cambio pedido que
  todavía no se aplica, debajo del de hoy, con su acción: `nx-fields-pending`) y, al leer, «Falta ·
  Agregar» en un dato obligatorio vacío (`nx-fields-action` con su `key`).
- **`<nx-entries>`: registros que se repiten.** Las personas del núcleo familiar, la experiencia,
  los estudios, los cursos, las sesiones abiertas, las autorizaciones. Cada uno en pocas líneas: la
  cara (iniciales con el color de la persona, foto o ícono), el título y su píldora, `meta` y
  `detail`, etiquetas, lo que lo respalda con un visto (`proof`) y un aviso con su acción dentro del
  registro (`note`). Con `schema` (campos de `<nx-form>`), agregar y editar abren un panel con el
  formulario; al enviar bien sale `nx-entries-save` y la app asigna `items` (lo nuevo se ilumina).
  Quitar se confirma en el mismo registro, diciendo qué pasa (`removeText`). `locked` lleva candado
  y su razón; `readonly`, todo para leer; `layout`: `list`, `cards` o `timeline` (la trayectoria
  dentro de la empresa).
- **`<nx-documents>`: los documentos de la persona.** En tarjetas, con su estado calculado con la
  fecha de hoy (falta, rechazado, vencido, vence en N días, en revisión, vigente) y lo que pide
  atención primero. El detalle dice qué se leyó, qué se comprobó, quién lo pide y **quién lo ha
  usado** («Viáticos · VIA-0331 · tiquete a Bogotá»). Subir o reemplazar: el archivo (o la foto del
  celular con `handoff-endpoint`) sale en `nx-documents-file`, la app lo lee y lo guarda, y el panel
  muestra cómo quedó. `summaryText` («Falta 1 · 1 por vencer») es el estado de su pestaña. El
  contrato del servidor que hace que otro módulo tome el documento sin pedirlo otra vez está en
  `src/components/documents/INTEGRATION.md`.
- **`<nx-otp>`: el código en casillas.** Se escribe de corrido, se pega o lo llena el celular
  (`autocomplete="one-time-code"`, entero en la primera casilla); `nx-otp-complete` sale una vez, en
  el turno siguiente al evento que llenó la última casilla: un error de verificación que la app
  pinta ahí no lo borra ese mismo `input`. Control de formulario (`name`, `required`).
- **`<nx-password>`: la contraseña.** El ojo y el aviso de mayúsculas; con `meter`, el medidor de
  cuatro tramos con su nivel en palabras y las condiciones que se van cumpliendo: el largo
  (`min-length`, 12), sin el nombre ni el documento (`avoid`), no ser de las más usadas, no aparecer
  en filtraciones (`breach-endpoint`, por k-anonimato: solo los 5 primeros caracteres del SHA-1
  salen del navegador) y distinta de la actual (`differs`); `match` para «Repítela». La contraseña no
  va a ningún atributo, no se repone al volver con «atrás», `nx-password-change` no la trae y BDUI
  no la acepta en un payload.
- **El QR de la app autenticadora** sale de `qrMatrix()` y `qrSvgPath()` (`nx32-elements/handoff`).

```html
<nx-page-header heading="Laura Marcela Gómez Restrepo" subheading="Analista de nómina sénior · Nómina"
  avatar="Laura Gómez" avatar-action="Cambiar la foto"></nx-page-header>
<nx-tabs orientation="vertical" label="Secciones del perfil">
  <section data-tab="Empleado" data-icon="user" data-status="Falta la talla de calzado" data-tone="warning">
    <nx-fields heading="Contrato" note="Lo administra Talento Humano." items='[{"label":"Salario básico","value":5240000,"format":"money","masked":true,"readonly":true}]'></nx-fields>
  </section>
  <section data-tab="Núcleo familiar" data-icon="users">
    <nx-entries id="familia" heading="Núcleo familiar" add-label="Agregar persona"></nx-entries>
  </section>
  <section data-tab="Documentos" data-icon="file-text">
    <nx-documents id="docs" handoff-endpoint="/api/handoff"></nx-documents>
  </section>
  <section data-tab="Seguridad" data-icon="shield">
    <nx-field label="Contraseña nueva"><nx-password id="nueva" meter avoid='["Laura","1036482117"]' breach-endpoint="/api/pwned/range"></nx-password></nx-field>
    <nx-field label="Código de la app"><nx-otp id="codigo"></nx-otp></nx-field>
  </section>
</nx-tabs>
```

```js
familia.schema = [{ key: "nombres", label: "Nombres", required: true }, { key: "nacimiento", label: "Nacimiento", type: "date" }];
familia.items = [{ id: "sofia", title: "Sofía Pérez Gómez", meta: "Hija · 13 años", avatar: "Sofía Pérez",
  note: { text: "La caja pide el certificado escolar de 2026.", action: "Subir certificado" }, values: { nombres: "Sofía" } }];
familia.addEventListener("nx-entries-save", async (e) => {
  e.preventDefault();                                   // el panel espera al servidor
  const r = await api.guardarFamiliar(e.detail.id, e.detail.values);
  if (r.errors) familia.errors = r.errors;
  else { familia.items = r.items; familia.close(); }
});
docs.addEventListener("nx-documents-file", async (e) => {
  docs.busy = e.detail.id;
  docs.items = await api.subirDocumento(e.detail.id, e.detail.file);   // el documento leído y guardado
  docs.busy = null;
});
codigo.addEventListener("nx-otp-complete", async (e) => {
  if (!(await api.verificar(e.detail.value))) { campo.setAttribute("error", "Ese código no coincide"); codigo.clear(); }
});
```

| | |
|---|---|
| `<nx-entries>` | `items` (`[{id, title, meta?, detail?, avatar?, icon?, badge?, badgeTone?, tags?, proof?, note?: {text, tone?, action?}, locked?, removable?, removeText?, values?}]`), `schema` (campos o secciones de `<nx-form>`), `errors`, `heading`, `heading-level` (3), `add-label`, `empty`, `layout` (`list` / `cards` / `timeline`), `readonly`, `labels` · `edit(id \| null)`, `close()`, `form` · `nx-entries-edit` `{id, item}` (cancelable), `nx-entries-open` `{id, form}`, `nx-entries-save` `{id, item, values, sources}` (cancelable), `nx-entries-remove` `{id, item}` (cancelable), `nx-entries-action` `{id, action, item}` |
| `<nx-documents>` | `items` (`[{id, name, status?, kind?, thumbnail?, detail?, reason?, expires?, issued?, askedBy?, uses?: [{at, by, purpose?}], fields?: [{label, value}], checks?, addedAt?, addedBy?, note?, href?, replaceable?}]`; `status`: `ok`, `missing`, `review`, `rejected`; `kind`: `id`, `page`, `passport`, `card`, `photo`, `signature`, `stack`, `medical`), `today`, `soon` (60), `accept`, `max-size` (20 MB), `handoff-endpoint`, `busy`, `order` (`status` / `none`), `locale`, `labels` · `open(id)`, `upload(id)`, `close()`, `summary`, `summaryText` · `nx-documents-open`, `nx-documents-upload` (cancelables), `nx-documents-file` `{id, item, file}` (cancelable) · `documentState()`, `documentsSummary()`, `sortDocuments()` |
| `<nx-otp>` | `value`, `length` (4–8, 6), `kind` (`numeric` / `alphanumeric`), `name`, `required`, `disabled`, `label`, `labels` · `complete`, `clear()`, `focus()` · `nx-otp-change` `{value, complete}`, `nx-otp-complete` `{value}` · `sanitizeOtp()`, `spreadOtp()` |
| `<nx-password>` | `name`, `required`, `disabled`, `readonly`, `placeholder`, `autocomplete`, `label`, `meter`, `min-length` (12), `avoid`, `match`, `differs`, `breach-endpoint`, `labels` · `value` (solo por código), `rules`, `strength` (0–4) · `nx-password-change` `{strength, ok, rules}` · `passwordRules()`, `passwordStrength()`, `isCommon()`, `hasPersonal()`, `breachCount()`, `sha1Hex()` |

## `<nx-page-header>`

**La cabecera de una página, una sola para toda página**: dónde está (la ruta), qué es (el título,
con el ícono de su módulo), qué se puede hacer (sus acciones, a la derecha del título) y, si tiene
hermanas, cómo ir a ellas (la navegación, debajo). El título es de la página, no de la tabla: la
tabla que es el contenido pinta sus atajos sin título propio (`<nx-grid segments>`).

```html
<div data-nx-page>
  <nx-page-header heading="Contratación" heading-icon="file-text">
    <nx-breadcrumb><a href="/" data-icon="house">Inicio</a><a href="/th">Talento Humano</a><span>Contratación</span></nx-breadcrumb>
    <div slot="actions"><nx-button label="Nuevo contrato" icon="plus" variant="primary"></nx-button></div>
  </nx-page-header>
  <nx-grid segments height="fill"></nx-grid>
</div>
```

- **La ruta** es el hijo sin `slot`, en su propio renglón.
- **Las acciones** van en UN hijo con `slot="actions"` (agrupa tus botones): a la derecha del título,
  alineadas con él, y si no caben, debajo del bloque del título, nunca antes.
- **La navegación** es el hijo con `slot="nav"`: pestañas que llevan a páginas hermanas. Los filtros
  de una tabla no van aquí: son sus atajos.
- **El título** es un `<h1>` con la letra y el cuadro del ícono de `.nx-page-title` (tokens.css), los
  mismos del título de una tabla: no pueden divergir. `--nx-page-heading-size` (22 px).
- Los hijos no se mueven (la hidratación de Solid sigue intacta): el componente agrega al final el
  bloque del título y `order` lo sube; `reading-flow` hace que Tab y el lector sigan lo que se ve.
- **Los enlaces** (`links`, 0.17.0): `[{label, href, icon?, newTab?, download?}]`, páginas
  relacionadas o archivos, en su renglón bajo el título. Son `<a>` de verdad (el router de la app
  los intercepta como a cualquiera); `newTab` abre en otra pestaña con `rel="noopener noreferrer"`,
  `download` descarga (un texto es el nombre). Una dirección insegura no se pinta.
- **Las cifras** (`kpis`, 0.17.0): `[{id?, label, value, delta?, tone?, hint?}]`, unas pocas que
  orientan («Abiertas 128 +12 esta semana»), debajo de los enlaces; un tablero va en `<nx-stats>`.
  Un `<dl>` con el valor arriba y la etiqueta abajo; un número sale con el locale; `tone`
  (`neutral`, `info`, `success`, `warning`, `danger`) colorea solo el cambio, que nunca se parte. En
  el celular van de a dos. Las dos listas aceptan JSON en el atributo.
- **La página de una persona** (`avatar`): su nombre (las iniciales, con un color que sale del
  nombre) o la dirección de su foto, más grande y en lugar de `heading-icon`, a la izquierda del
  título y del subtítulo. Con `avatar-action` («Cambiar la foto») lleva un botón que avisa con
  `nx-page-header-avatar`.
- El orden en pantalla: la ruta; el título y las acciones; los enlaces; las cifras; la navegación.
- El velo del acento es del contenedor de la página (`data-nx-page`), no de la cabecera.

| | |
|---|---|
| Propiedades | `heading`, `headingIcon` (`heading-icon`, un nombre del registro; si no está, no se pinta), `subheading`, `avatar`, `avatarAction` (`avatar-action`), `kpis`, `links`, `labels` (`kpis`, `links`: los nombres de los grupos para el lector), `locale` · CSS `--nx-page-avatar` (64 px) |
| Hijos | la ruta (sin `slot`), `slot="actions"`, `slot="nav"` |
| Eventos | `nx-page-header-avatar` `{action}`; las acciones, los enlaces y la ruta traen los suyos |

## `<nx-breadcrumb>`

**La ruta hasta la página actual, con un atajo:** cada `›` se abre con los hermanos del nivel
siguiente. De «Personas › Empleados › Laura Gómez › Contratos» se pasa a Andrés sin volver a la
lista.

- **Nombres:** suben a ese nivel. El último es la página actual (`aria-current="page"`) y no es un
  enlace. Los largos se cortan y muestran el nombre completo al pasar el ratón.
- **Separadores:** abren los hijos del nivel, con el actual marcado. Llegan en `children` o se
  piden al abrir, una vez por camino: primero se emite `nx-breadcrumb-expand` `{item, level,
  respond}`, donde la app puede dar los hijos con `respond(hijos)` (ya, o después de
  `preventDefault()`); si nadie responde, se piden a `children-endpoint` (`GET`, del mismo origen;
  `{id}` es la clave del nivel y `{level}` su número). Sin `children-endpoint`, un nivel sin
  `children` se abre con `expandable: true` (`data-expandable="true"`). Si no hay alternativas, el
  `›` no se abre (`expandable: false` lo apaga). Con más de 7 aparece un buscador que no distingue
  tildes. El menú se carga aparte (`import()`) al abrir el primero; abre hacia arriba si abajo no
  cabe.
- **Colapso:** si no cabe, los niveles del medio pasan a un «…» que se abre como menú. Siempre
  quedan el primero y los dos últimos. Por debajo de 480 px de ancho del componente queda solo
  «‹ Padre», porque el título de la página ya dice dónde estás.
- **Navegar:** `nx-breadcrumb-navigate` es cancelable: un router SPA lo cancela y navega él. Si
  nadie lo cancela, se sigue el `href`. Para conservar la sección al cambiar de persona («de Laura ›
  Contratos a Andrés › Contratos»), el `href` de cada hermano ya apunta a ella. `Alt+↑` sube un
  nivel (en la ruta visible de más abajo de la página, la de un diálogo abierto).
- **Sin JavaScript:** los hijos son enlaces normales y se ven como una ruta con `›`.

```html
<!-- Al abrir un separador: GET /api/hermanos?de=%2Fhcm%2Fempleados (la clave del nivel, su href, codificada). -->
<nx-breadcrumb label="Ruta" children-endpoint="/api/hermanos?de={id}">
  <a href="/hcm" data-icon="users">Personas</a>
  <a href="/hcm/empleados">Empleados</a>
  <a href="/hcm/empleados/482">Laura Gómez</a>
  <span>Contratos</span>
</nx-breadcrumb>
```

```tsx
import { Breadcrumb } from "nx32-elements/solid/breadcrumb";

// Sin children-endpoint, los niveles de ruta() que se abren llevan `expandable: true`
// (o sus `children`): si no, el › no se abre y onExpand no llega.
<Breadcrumb items={ruta()}
  onExpand={(e) => e.detail.respond(hermanos(e.detail.item))}
  onNavigate={(e) => { e.preventDefault(); navigate(e.detail.item.href!); }} />
```

| | |
|---|---|
| Propiedades / atributos | hijos (`<a href>` con `data-icon`, `data-id`, `data-expandable`; el último, un `<span>`) o `items` (`[{id?, label, href?, icon?, children?, expandable?}]`), `children-endpoint` / `childrenEndpoint`, `label`, `labels` · `path` (solo lectura) |
| Eventos | `nx-breadcrumb-navigate` `{item, level, via}` (cancelable; `via`: `link`, `menu`, `back`, `key`), `nx-breadcrumb-expand` `{item, level, respond}` (cancelable) |
| Funciones | `cleanBreadcrumbItems()`, `collapseCount()` |

## `<nx-signature>`

**Firma a mano** para el recibido a satisfacción de una entrega, un acta o una autorización: en la
pantalla con mouse, lápiz o dedo, o en el celular de quien recibe.

- **Trazo que se ve como tinta:** Pointer Events con captura y eventos coalescidos, `touch-action:
  none`, más fino cuanto más rápido y más grueso con más presión del lápiz, curvas suavizadas y nítido
  a cualquier densidad de pantalla. La zona de firma es clara también en modo oscuro (una firma se
  archiva sobre papel), con la línea, la «×» y «Firme aquí».
- **Vector:** cada trazo es un `<path>` (su contorno relleno), recortado a lo firmado. El SVG es la
  fuente de verdad: `toPNG(escala)` y el valor del formulario salen de él.
- **Quién y qué:** nombre y cédula (`ask-name`, `ask-id`); con `document`, la huella SHA-256 del texto
  firmado más la fecha (prueba qué se firmó; no es una firma electrónica certificada); con `geo`, la
  ubicación si la persona la permite.
- **Sin trazo:** «Escribir mi nombre» genera la firma con la cursiva del sistema, marcada
  `typed: true`: el camino por teclado y para quien no puede firmar con el dedo.
- **Formulario:** `name`, `required` (ni un punto ni una raya valen), `value-format` (`json` con
  `{svg, meta}`, `svg` o `png`), `reset` la borra, `readonly` muestra una guardada.
- **En el celular:** con `handoff`, «Firmar en el celular» muestra el QR de
  `<nx-handoff kind="signature">`; el teléfono firma (a pantalla completa y en horizontal si se puede) y
  la firma aparece aquí.

```html
<form method="post">
  <article id="remision">…</article>
  <nx-signature name="recibido" ask-name ask-id required document="remision" handoff="/api/handoff"></nx-signature>
  <button>Registrar el recibido</button>
</form>

<!-- Una firma guardada -->
<nx-signature readonly value='{"svg":"<svg …>","meta":{…}}'></nx-signature>
```

| | |
|---|---|
| Propiedades / atributos | `name`, `required`, `readonly`, `disabled`, `ask-name`, `ask-id`, `document`, `geo`, `value-format` (`json`, `svg`, `png`), `auto`, `handoff`, `pen-color`, `height` (px, 180), `locale`, `labels` · `value` (`{svg, meta}`, su JSON o el SVG) · `strokes` (solo lectura) |
| Métodos | `clear()`, `undo()` (también Ctrl/⌘+Z), `toSVG()`, `toPNG(escala?)` → `Promise<Blob \| null>`, `load(valor)` → `boolean`, `isEmpty()`, `checkValidity()` |
| Eventos | `nx-signature-change` `{empty}`, `nx-signature-done` `{svg, meta}` y `change` (nativo) |
| `meta` | `{signedAt, name?, id?, typed, strokes, points, width, height, device, hash?, geo?}` |
| Funciones | `signatureSVG(trazos, tinta?)`, `signaturePath(puntos, anchos)`, `signatureWidth(velocidad, presión, lápiz)`, `signatureStrokeWidths(trazo)`, `smoothSignaturePoints(puntos)`, `signatureBounds(trazos, margen)`, `signatureCheck(trazos, mínimo?)`, `signatureHash(texto, fecha)`, `typedSignatureSVG(nombre)`, `parseSignatureValue(valor)`, `cleanSignatureMeta(meta)`, `signatureDate(iso, locale)`, `normalizeSignedText(texto)`, `SIGNATURE_LABELS`, `SIGNATURE_MIN`, `SIGNATURE_PEN`, `SIGNATURE_INK`, `SIGNATURE_FONT` |

## `<nx-planner>`

**Agenda de recursos.** Personas, vehículos, máquinas o salas en filas y el tiempo en columnas: para
despachos, turnos, mantenimientos, citas y alquiler de equipos. Tres vistas: `day` (franjas de 60, 30
o 15 minutos según el zoom), `week` y `month` (un día por columna; con `hours`, solo el horario
laboral). Encabezado pegajoso, línea de «ahora», fines de semana y festivos sombreados, Hoy, ← →,
selector de fecha y zoom con `Ctrl` + rueda.

- **Reservas** como barras con título, detalle y el tono de su estado (`confirmed`, `tentative`,
  `active`, `block`). Las que se solapan se apilan en carriles; si pasan de la `capacity` del recurso
  (1), la fila y las barras se marcan como **choque** y la barra superior dice cuántos recursos lo tienen.
- **Editar arrastrando**: mover en el tiempo y entre recursos, cambiar la duración por los bordes, y
  crear sobre un hueco, ajustado a `snap`. La sombra dice «Mar, 13 oct, 7:30 – 9:00 a. m.» y si
  chocaría. Con el dedo, manteniendo pulsado (deslizar sin esperar desplaza la agenda).
- **Optimista**: soltar pinta el cambio y emite `nx-planner-change` (cancelable); con `endpoint`, el
  `PATCH {endpoint}/{id}`. Si la app cancela (con `e.detail.message`) o el servidor responde error
  (`{message}`), vuelve a su lugar con un aviso. El último cambio se deshace con el aviso o `Ctrl`/`⌘`+`Z`.
- **Teclado**: la rejilla recibe el foco; flechas por recurso y franja, `Enter` crea o abre. En una
  reserva, las flechas la mueven de a `snap`, `Mayús`+flechas cambian la duración, `Supr` la borra
  (`nx-planner-delete`, cancelable). Cada reserva se anuncia entera («TKR-512 · Entrega Ferretería El
  Tornillo · mar, 13 oct, 7:30 – 9:00 a. m.»).
- **Ocupación** (`summary`): una fila con cuántos recursos tienen algo en cada columna («7/12»).
- **Datos grandes**: 300 recursos × 2.000 reservas sin congelar: solo se pintan las filas y columnas
  visibles, los carriles se calculan ordenando una vez y el arrastre solo mueve una sombra. Con
  `source`, cada período se pide aparte: `GET {source}?from=…&to=…` → `{resources?, bookings}`.
- **Fechas**: todo en la hora local de quien mira. `start`/`end` sin zona («2026-10-13T07:30») se toman
  como locales; los eventos las devuelven con su desfase («2026-10-13T07:30:00-05:00»).

```html
<nx-planner id="despachos" view="week" hours="06:00-18:00" holidays='["2026-10-12"]'
  summary="equipos" endpoint="/api/despachos/reservas"></nx-planner>
<script>
  despachos.resources = [
    { id: "TKR-512", name: "TKR-512", detail: "Jorge Pérez · 10 t", icon: "truck", group: "Camiones" },
    { id: "MC-01", name: "Montacargas 1", icon: "warehouse", group: "Montacargas" },
  ];
  despachos.bookings = [{ id: "E-101", resource: "TKR-512", start: "2026-10-13T07:30",
    end: "2026-10-13T09:30", title: "Entrega Ferretería El Tornillo", detail: "Barranquilla · 6 t" }];
</script>
```

| | |
|---|---|
| Propiedades / atributos | `resources` (`{id, name, detail?, avatar?, icon?, group?, capacity?}`), `bookings` (`{id, resource, start, end, title, detail?, status?, color?, readonly?, data?}`), `view` (`day`, `week`, `month`), `date`, `snap` (min), `hours` (`"07:00-18:00"`), `workdays` (`[1,2,3,4,5]`), `holidays`, `summary`, `source`, `endpoint`, `readonly`, `locale`, `labels` |
| Métodos | `goTo(fecha)`, `today()`, `scrollToBooking(id)`, `undo()` |
| Eventos | `nx-planner-change` `{booking, from, to, via}`, `nx-planner-create` `{booking, resource, start, end, via}`, `nx-planner-delete` `{booking, via}` (los tres cancelables), `nx-planner-select` `{booking}`, `nx-planner-range` `{from, to, view}` |
| Funciones | `plannerLanes()`, `plannerClashes()`, `plannerSnap()`, `plannerMove()`, `plannerResize()`, `plannerSpan()`, `plannerRange()`, `plannerColumns()`, `plannerX()`, `plannerTime()`, `plannerOccupancy()`, `plannerParse()`, `plannerISO()`, `PLANNER_LABELS` |

## `<nx-review>`

**Resumen antes de guardar.** Envuelve tu formulario y, al enviar, dice qué va a cambiar: «Vas a
guardar 3 cambios», en un panel sobrio justo encima del botón (sin modales), con «Guardar» y «Seguir
editando». Es el antes de `<nx-history>`: la misma lista (`changes`) va al servidor como bitácora.

- **Qué compara**: cada campo contra como estaba al cargar (o contra `initial`, o contra lo que haya
  cuando llamas `snapshot()` después de traer el registro). Inputs nativos, selects, radios, casillas,
  `<nx-number>`, `<nx-select>` y cualquier elemento con `name` y `value`. Nunca contraseñas ni
  `data-review="off"`.
- **Cómo lo dice**, con el locale: «Precio unitario: $ 10.000 → $ 12.000 (+$ 2.000 · +20%)»,
  «Fecha de entrega: 12 oct 2026 → 15 oct 2026 (+3 días)», «Estado: Por aprobar → Aprobada»,
  «Facturar con IVA: Sí → No», los textos largos con la diferencia por palabras, agrupado por
  `<fieldset>`.
- **Filas de detalle** (`lineas[0].cantidad`, `lineas[2][precio]`, `lineas.3.cantidad` o un
  `data-review-row` por fila): «2 líneas nuevas · 1 quitada · 1 cambiada», reconocidas por su `id`.
- **Lo importante primero y marcado** (ícono y texto, no solo color): un monto que cambió 20 % o más
  (`threshold`), una fecha que se movió más de 7 días, un estado, un campo `data-review="important"` y
  los avisos de `<nx-guard>`.
- **Cuándo aparece**: `significant` (por defecto: si hay algo importante o más de `max-silent`
  cambios), `always` o `never` (solo con `review()`). «Guardar» reenvía con el mismo botón.
- **`dirty`** y `nx-review-dirty` `{dirty, count}` para el «¿Salir sin guardar?».

```html
<nx-review mode="significant" empty="notice">
  <form>
    <fieldset><legend>Encabezado</legend>
      <label>Fecha de entrega <input name="entrega" type="date" value="2026-10-12"></label>
      <label>Estado <select name="estado">…</select></label>
    </fieldset>
    <table data-label="Líneas de la orden">
      <tr><td><input type="hidden" name="lineas[0].id" value="L-101">
        <nx-number name="lineas[0].precio" format="money" currency="COP" value="1275000"></nx-number></td></tr>
    </table>
    <button>Guardar</button>
  </form>
</nx-review>
<script>
  review.addEventListener("nx-review-confirm", (e) => bitacora(e.detail.changes));
  if (await review.review()) await guardar(); // sin <form>, con tu propio botón
</script>
```

| | |
|---|---|
| Propiedades / atributos | `mode` (`significant`, `always`, `never`), `threshold` (20), `max-silent` (5), `empty` (`notice`), `initial`, `rebase`, `locale`, `labels`, `disabled` · en los campos: `data-label`, `data-format`, `data-currency`, `data-review` (`important`, `status`, `off`), `data-review-section`, `data-review-rows`, `data-review-row` |
| Métodos | `snapshot()`, `review()` (promesa `true`/`false`), `reset()` |
| Getters | `changes` (`{field, label, section, from, to, fromText, toText, kind, significant, reason, delta, diff, rows, warnings}`), `dirty` |
| Eventos | `nx-review-open` `{changes}` (cancelable: cancelarlo envía directo), `nx-review-confirm` `{changes, silent}`, `nx-review-cancel`, `nx-review-dirty` `{dirty, count}` |
| Funciones | `diffReview()`, `describeReview()`, `groupReview()`, `reviewShouldOpen()`, `flattenReview()`, `reviewRowName()`, `sameReviewValue()`, `REVIEW_LABELS` |

## `<nx-voice>`

**Dictar al formulario.** En bodega, en campo o manejando el montacargas: «veinte láminas calibre
catorce para Ferretería El Tornillo, entrega el viernes» y el formulario se llena.

- **Reconocimiento:** la Web Speech API del navegador (`SpeechRecognition`), en el idioma del
  `locale` (es-CO por defecto), con los parciales en gris mientras se habla y el final en negro. Sin
  ella, o con `engine="server"`, graba con `MediaRecorder` (WebM/Ogg con Opus, MP4 en Safari) y hace
  `POST {endpoint}` con el audio (`FormData`: `audio`, `lang`); el servidor responde `{text}`, texto
  plano, o NDJSON/SSE con `{partial}` y `{text}`. Sin ninguna de las dos, **el botón no aparece** y
  `nx-voice-unavailable` avisa una vez: el formulario sigue igual.
- **Cómo se habla:** tocar para hablar (otro toque o 2 s de silencio terminan) o `hold`: mientras se
  mantiene el botón o la barra espaciadora (con guantes o ruido). `hotkey="Alt+V"` para toda la página,
  sin chocar con el toque de Alt de `<nx-keytips>`. Escape cancela.
- **Feedback:** el anillo alrededor del botón sigue el volumen real (`AnalyserNode` sobre el mismo
  micrófono); con movimiento reducido, un punto que toma el color del acento. «Escuchando…»,
  «Procesando…» y los errores con qué hacer: sin permiso, «No te entendí», «Sin conexión».
- **Entrega:** a un `<nx-paste-fill>` le pasa el texto a `fill(text)` y muestra «Llené 4 campos ·
  Deshacer». En un `<input>`/`<textarea>` escribe en el cursor (o sobre lo seleccionado), con
  `input` y `change`: los signos dichos («coma», «punto y aparte», «nueva línea», «signo de
  interrogación»…), mayúscula al empezar la frase, el «¿» de apertura, y «borrar eso» / «borra la
  última palabra» (`commands="false"` las apaga). Sin `for`, solo el evento `nx-voice-text`
  (cancelable).
- **Privacidad:** el micrófono se apaga siempre al terminar, al ocultar la pestaña, al desconectar el
  elemento y a los `max-seconds` (30), con todas las pistas detenidas y el `AudioContext` cerrado.
  Nunca graba en segundo plano. **La voz de Chrome y Edge se reconoce en los servidores de Google o
  Microsoft** (el audio sale del equipo); `engine="server"` usa el servidor propio de la app aunque el
  navegador tenga la API. `endpoint` solo del mismo origen (o de `allowOrigins`).

```html
<nx-voice for="pedido-fill" hotkey="Alt+V"></nx-voice>
<nx-paste-fill id="pedido-fill" fields='[{"name":"cantidad","kind":"number"}]'>
  <form>…</form>
</nx-paste-fill>

<textarea id="novedades"></textarea>
<nx-voice for="novedades" hold layout="stacked"></nx-voice>

<nx-voice for="pedido-fill" engine="server" endpoint="/api/voz"></nx-voice>
```

| | |
|---|---|
| Propiedades / atributos | `for`, `endpoint`, `engine` (`auto`, `browser`, `server`), `hold`, `hotkey`, `max-seconds` (30), `silence` (ms, 2000), `commands` (`"false"` las apaga), `layout` (`inline`, `stacked`, `button`: solo el botón, con el estado en su `title`), `locale`, `labels`, `disabled` · solo lectura: `state` (`idle`, `asking`, `listening`, `processing`, `error`, `unavailable`), `supported`, `text` |
| Métodos | `start()`, `stop()`, `cancel()` |
| Eventos | `nx-voice-start`, `nx-voice-partial` `{text}`, `nx-voice-text` `{text, confidence, final}` (cancelable), `nx-voice-end` `{text, canceled}`, `nx-voice-error` `{code, message}` (`not-allowed`, `no-speech`, `network`, `no-mic`, `server`, `failed`), `nx-voice-unavailable` |
| Funciones | `applyDictation(valor, inicio, fin, dicho, {orders?, last?})` → `{value, caret, range}`, `parseDictation(dicho)`, `pickVoiceMime(isTypeSupported)`, `parseVoiceLine(línea)`, `voiceFileName(tipo)`, `parseVoiceHotkey("Alt+V")`, `voiceHotkeyMatches(atajo, evento)`, `speechTranscript(resultados)`, `voiceLevel(bytes)`, `voiceErrorCode(error)`, `VOICE_LABELS`, `VOICE_MIMES` |

## `<nx-thread>`

**La conversación dentro del registro.** En vez de «te mandé un correo sobre la OC-2291», los
comentarios viven en el pedido, la factura o la orden de compra, y se pueden anclar a un campo
(«¿por qué este descuento?»).

- **Lista**: del más viejo al más nuevo, agrupada por día («Hoy», «Ayer», «lun 21 sept»), con avatar,
  hora relativa (la exacta al pasar el cursor) y «(editado)». «Nuevos» marca el primer comentario de
  otra persona desde la última visita. Con muchos comentarios pinta los últimos 50 y «Ver anteriores».
- **Respuestas de un solo nivel**: responder cita arriba el comentario, en pequeño. Lo propio se edita
  en su lugar y se borra con «Deshacer» (sin «¿Seguro?»).
- **Anclas**: los campos con `data-thread` (o los de `anchors`) llevan junto a su etiqueta un globito
  con los comentarios abiertos («3 comentarios sobre Descuento»); un clic filtra el hilo y deja el
  redactor «Sobre: Descuento». Una conversación anclada se **resuelve** y queda plegada («Resuelto por
  Laura · ver»).
- **Redactor**: `@` menciona (lista de `people-source` con teclado), `#` o un código conocido
  (`ref-patterns`: `FV-1873`) referencia un registro de `refs-source`, que se ve como ficha con su
  tarjeta. El texto es siempre texto: solo se reconocen menciones, referencias, URL y saltos de línea.
- **Envío optimista**, «No se envió · Reintentar» sin perder el texto (con `clientId`, sin duplicar) y
  el borrador guardado por registro.
- **En vivo** con `stream` (SSE o NDJSON: comentarios, ediciones, borrados y «escribiendo…»), con
  reconexión; sin él, un sondeo suave. Con `<nx-presence>`: «Laura está viendo».
- Cada mención nueva emite `nx-thread-mention` para que la app avise por su lado (correo, `<nx-inbox>`).

```html
<label for="desc">Descuento</label> <input id="desc" name="descuento" data-thread="descuento">

<nx-thread record="OC-2291" endpoint="/api/comentarios" stream="/api/comentarios/stream"
  people-source="/api/personas" refs-source="/api/referencias" ref-patterns='["OC-\\d{3,6}", "FV-\\d{3,6}"]'
  me='{"id":"u7","name":"Diego Llinás"}'></nx-thread>
```

| | |
|---|---|
| Propiedades / atributos | `record`, `endpoint`, `stream`, `poll` (s, 30; `0` no sondea), `people-source`, `refs-source`, `ref-patterns`, `me`, `anchors`, `presence` (`id` de un `<nx-presence>`), `readonly`, `disabled`, `locale`, `labels` · propiedad `comments` (sin `endpoint`, todo local) |
| Métodos | `reload()`, `focusComposer(ancla?)`, `filter(ancla \| null)` |
| Eventos | `nx-thread-post` `{record, text, anchor?, replyTo?, clientId}` (cancelable), `nx-thread-change` `{comments}`, `nx-thread-mention` `{comment, people}`, `nx-thread-error` `{action, message, id?}` |
| Protocolo | `GET {endpoint}?record=` → `[{id, author, text, at, editedAt?, anchor?, replyTo?, resolved?, resolvedBy?}]` · `POST {endpoint}` · `PATCH {endpoint}/{id}` `{text}` o `{resolved}` · `DELETE {endpoint}/{id}` · `POST {endpoint}/typing` · stream `{type: "comment" \| "update" \| "delete" \| "typing", …}` |
| Funciones | `parseThreadText()`, `threadPlainText()`, `threadMentions()`, `groupThreadByDay()`, `threadDayLabel()`, `threadRefPatterns()`, `threadFirstUnread()`, `threadAnchorCounts()`, `threadRoot()`, `cleanThreadComment(s)()`, `mergeThreadComments()`, `encodeThreadDraft()`, `decodeThreadDraft()`, `threadPick()`, `THREAD_LABELS`, `THREAD_MAX_TEXT` |

## `<nx-checklist>`

**Procedimientos con evidencia.** Cierre de mes, auditoría de inventario, recepción de mercancía,
alistamiento de un vehículo, apertura de caja: cada paso con responsable, fecha límite y la evidencia
que exige. Queda quién marcó cada paso y cuándo, y funciona sin señal en la bodega.

- **Un solo diseño, sobrio**: el nombre del procedimiento, un único indicador de avance («7 de 12 · 2
  vencidos») y los pasos por sección, cada uno con su casilla, responsable y vencimiento («vence hoy
  5:00 p. m.»; lo vencido va en rojo, con ícono y texto).
- **Evidencia en su lugar**: al abrir un paso (clic o <kbd>Enter</kbd>) se despliega ahí mismo, uno a
  la vez: fotos (con la cámara del celular, o «Tomar con el celular» con `<nx-handoff>`), archivos,
  firma (`<nx-signature>`), nota, un número con rango («2–8 °C») y opciones. «Marcar como hecho» se
  habilita cuando está completa y dice qué falta. Un número fuera de rango o «No conforme» se pueden
  cerrar, con aviso y nota obligatoria.
- **Omitir** y **reabrir** piden motivo; todo queda en «Actividad» (quién, qué, cuándo, por qué).
- **Orden**: `sequential` (todo, o algunas secciones) y `dependsOn` («Primero: Contar las láminas»).
- **Optimista y sin conexión**: cada cambio se ve al instante y va al servidor en orden (las fotos
  antes); sin red queda «pendiente de enviar» y se sigue trabajando. Un rechazo del servidor revierte
  ese paso con un aviso.
- **Al terminar**: «Procedimiento completo», quién y cuándo, y «Cerrar procedimiento» (solo lectura).
- **Varios a la vez**: `mode="summary"` con su avance y sus vencidos («Cierre de septiembre · 18/24 · 3
  vencidos»), ordenable.

```html
<nx-checklist endpoint="/api/procedimientos/recepcion-oc-2291"
  me='{"id":"u7","name":"Diego Llinás"}' sequential='["Conteo"]' handoff="/api/handoff"></nx-checklist>

<nx-checklist heading="Apertura de caja" steps='[
  {"id":"base","title":"Contar la base","evidence":[{"type":"number","min":200000,"max":200000,"unit":"COP"}]},
  {"id":"foto","title":"Foto del arqueo","evidence":[{"type":"photo"}]},
  {"id":"firma","title":"Firma del cajero","dependsOn":["base"],"evidence":[{"type":"signature"}]}]'></nx-checklist>

<nx-checklist mode="summary" items='[{"id":"cierre","title":"Cierre de septiembre","done":18,"total":24,"overdue":3,"href":"/cierre"}]'></nx-checklist>
```

| | |
|---|---|
| Propiedades / atributos | `steps` (`{id, title, hint?, section?, assignee?, due?, required?, evidence?, dependsOn?, canSkip?}`), `state` (por `id`: `{status, by, at, evidence, reason?}`), `endpoint`, `me`, `sequential`, `handoff`, `mode` (`run`, `summary`), `items`, `heading`, `readonly`, `disabled`, `locale`, `labels` |
| Evidencia | `{type: "photo"\|"file"\|"signature"\|"note"\|"number"\|"choice", label?, min?, max?, unit?, options?, count?, accept?, required?}` |
| Métodos | `open(stepId)`, `reload()` |
| Getters | `progress` (`{done, total, required, requiredDone, skipped, overdue, complete}`), `pending` (cambios sin enviar), `closed` |
| Eventos | `nx-checklist-change` `{step, status, evidence, reason?, note?}`, `nx-checklist-complete` (cancelable), `nx-checklist-open` `{item}` (summary, cancelable), `nx-checklist-error` `{message, step?, status?}` |
| Protocolo | `GET {endpoint}`, `POST {endpoint}/steps/{id}/files`, `PATCH {endpoint}/steps/{id}` `{status, evidence, reason?, clientId}`, `POST {endpoint}/close` |
| Funciones | `checklistProgress()`, `checklistBlocks()`, `checklistDeps()`, `checklistMissing()`, `checklistInRange()`, `checklistOverdue()`, `checklistDueText()`, `CHECKLIST_LABELS` |

## `<nx-recurrence>`

**Repeticiones en tus palabras**: reportes que se envían solos, el cobro de un arriendo, un
mantenimiento preventivo, un recordatorio de cierre.

```html
<nx-recurrence name="regla" value="el último viernes de cada mes a las 5 pm"></nx-recurrence>
```

- **Se escribe como se dice** (español de Colombia; inglés básico con `locale="en-US"`): «todos los
  días a las 7», «de lunes a viernes a las 7 am», «cada 15 días desde el lunes», «los días 5 y 20 de
  cada mes», «el primer lunes hábil del mes», «el último día hábil del mes», «cada año el 15 de
  enero», «cada 2 horas de 8 a 18», «hasta el 31 de diciembre», «10 veces», «menos en festivos», «si
  cae festivo, el día hábil siguiente». Tildes, mayúsculas, «5 de la tarde», «17:00», «5pm» y números
  en letras dan igual; lo que no entiende lo dice («no entiendo "quincenal los"»).
- **Cómo se entendió**: la frase canónica («El último viernes de cada mes, a las 5:00 p. m.») y las
  próximas fechas reales («vie 30 oct 2026, 5:00 p. m. · vie 27 nov · …»), marcando las corridas por
  festivo («lun 12 oct → mar 13 oct 2026, por festivo»).
- **Ajustar a mano**: frecuencia, cada N, días (L M M J V S D), del mes («el día 5» / «el último
  viernes»), hora u horario, desde, hasta o N veces, festivos. Los controles reescriben la frase; la
  frase mueve los controles.
- **Festivos de Colombia** incluidos (fijos, Ley Emiliani y los de Pascua, por año); `holidays` suma
  los propios o los reemplaza (`holidays-mode="replace"`).
- **Estándar**: una RRULE de iCalendar (RFC 5545) con `X-NX-HOLIDAYS=skip|before|after`.

| | |
|---|---|
| Propiedades / atributos | `value` (frase o RRULE; al leer, la RRULE), `name`, `required`, `disabled`, `readonly`, `start` (ISO, hoy), `holidays` (JSON), `holidays-mode` (`add`, `replace`), `count` (5), `value-format` (`rrule`, `json`), `locale`, `label`, `labels` · solo lectura: `rule`, `text`, `next` (`Date[]`); `toJSON()` → `{rrule, text, holidays, next}` |
| Eventos | `nx-recurrence-change` `{value, rrule, text, next}` (al confirmar lo escrito o cambiar un control) y `change` (nativo), `nx-recurrence-error` `{message}` |
| Funciones | `parseRecurrence(frase, {start, locale})`, `describeRecurrence(regla)`, `toRRule()`, `parseRRule()`, `nextOccurrences(regla, desde, n, festivos)`, `recurrenceOccurrences()` (con `movedFrom`), `colombiaHolidays(año)`, `fillRecurrenceRule()`, `RECURRENCE_LABELS` |

**`X-NX-HOLIDAYS`** (la RRULE no tiene festivos): `skip` quita los festivos del conjunto de cada
período **antes** de `BYSETPOS` (así «el último día hábil» es `BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1;X-NX-HOLIDAYS=skip`)
y `COUNT` no los cuenta; `before`/`after` corren una fecha que cae en festivo al día hábil (lunes a
viernes, no festivo) anterior o siguiente. Un lector estándar la ignora y da las fechas sin saltar
ni correr festivos.

## `<nx-jobs>`

**Trabajos largos que sobreviven a recargar.** Importar 10.000 filas, cerrar el mes, recalcular costos,
generar 500 facturas electrónicas: en vez de un spinner eterno (y la duda de si terminó al recargar), el
trabajo vive en el servidor y una píldora discreta en la barra dice cómo va.

- **Píldora**: sin trabajos no se ve (o un ícono tenue con `always`); con trabajos, «2 trabajos en curso»
  con un anillo del avance agregado; al terminar, «Listo: Cierre de septiembre» un rato; si falla, en rojo
  hasta que se abra el panel.
- **Panel** (hoja desde abajo en el celular): cada trabajo con su etapa («Guardando · 4.200 de 10.000 ·
  faltan ~3 min»), barra real (indeterminada si el servidor no da total), hora y quién lo lanzó, y sus
  acciones: Cancelar (con confirmación en línea: «Lo ya guardado queda»), Reintentar lo que falló,
  Descargar, Ver filas con error, Ir al registro, Quitar. Los terminados quedan en «Recientes», plegados.
- **Tiempo restante** con una media móvil de la velocidad: una ráfaga o un tramo lento no lo hacen saltar.
- **Sobrevive a recargar y a cambiar de página**: al conectar pide los activos y recientes; los ids en
  curso también se guardan en `localStorage`.
- **Una sola conexión**: `stream` (SSE o NDJSON) abierto solo mientras hay trabajos en curso, con
  reconexión creciente, `Retry-After` y `Last-Event-ID`/`?after=`; sin `stream`, un sondeo que se espacia
  si nada cambia y en segundo plano. Con varias pestañas abiertas, una sola conecta y comparte los eventos.
- **Avisa al terminar**: un aviso en la página si el panel está cerrado y, con `notify`, una notificación
  del sistema si la pestaña está oculta (el permiso se pide al lanzar, nunca al cargar).

```html
<nx-jobs id="trabajos" endpoint="/api/trabajos" stream="/api/trabajos/eventos" notify></nx-jobs>
<script type="module">
  const jobs = document.getElementById("trabajos");
  const job = await jobs.start({ type: "cierre-mes", title: "Cierre de septiembre", params: { mes: "2026-09" } });
</script>
```

| | |
|---|---|
| Propiedades / atributos | `endpoint`, `stream`, `poll` (s, 3), `notify`, `always`, `recent` (10), `locale`, `labels` (`JOBS_LABELS`), `disabled` · solo lectura: `jobs`, `active`, `open` |
| Métodos | `start({type, title, params})`, `track(id \| job)`, `cancel(id)`, `retry(id)`, `dismiss(id)`, `show()`, `hide()` |
| Eventos | `nx-jobs-change` `{jobs}`, `nx-jobs-done` `{job}` (terminado, fallido o cancelado), `nx-jobs-error` `{action, message, id?, status?}`, `nx-open-change` `{open}` |
| Protocolo | `GET {endpoint}?active=1` → `[{id, type, title, status, stage?, done?, total?, startedAt, finishedAt?, by?, result?}]` · `POST {endpoint}` · `GET {endpoint}/{id}` · `POST {endpoint}/{id}/cancel` · `POST {endpoint}/{id}/retry` · stream `{id, status?, stage?, done?, total?, result?, seq?}` |
| Funciones | `jobPace()`, `jobLeft()`, `jobsDuration()`, `mergeJob()`, `splitJobs()`, `cleanJob(s)()`, `isJobActive()`, `jobFraction()`, `jobsFraction()`, `jobsBackoff()`, `jobsRetryAfter()`, `jobsPollDelay()`, `jobUrl()`, `readJobsMemo()` |

## `<nx-tasks>`

**Lo que tengo que hacer.** Para cualquier empleado, casi siempre en el celular: una tarea se anota
en una línea, se cierra con un toque y se deshace. Debajo, lo que otros módulos esperan de quien
mira (una firma, una aprobación) y lo que él les pidió a otros, con quién falta.

- **Capturar en una línea**: «Llamar a Laura mañana, urgente». Mientras se escribe, «Entendí:» dice el
  título, para quién, la fecha y si es urgente; lo reconocido sale del título y lo que queda
  colgando al final («a», «para», «el», «de», comas) también. Las fechas las lee el mismo lector de
  `<nx-intent>` («hoy», «mañana», «pasado mañana», «el viernes», «el 14», «14/10», «14 de octubre»).
  `@` abre la lista de personas de `people-source` (la de `<nx-thread>`, con teclado), y «para
  Laura» cuenta solo si hay una sola Laura (si no, queda en el título). Cada parte de lo entendido se
  quita con su ×. Con `voice`, un botón de dictado (`<nx-voice>`, que solo aparece si el navegador
  puede) escribe en el campo.
- **Agregar**: <kbd>Enter</kbd> o «Agregar», al instante. Sin personas es una tarea propia en su
  grupo; con personas, una fila en «Lo que pediste» (una tarea para cada uno). <kbd>Esc</kbd> borra lo
  escrito. «Más opciones» (`options-href`) lleva el borrador como parámetros, o lo entrega en
  `nx-tasks-options` (cancelable) para abrirlo en un cajón.
- **Con el formulario de la app** (`capture="form"`): el botón dice «Siguiente» y <kbd>Enter</kbd> no
  crea nada; lleva lo escrito al formulario completo de la app (`nx-tasks-options`, el mismo borrador
  de «Más opciones», que ya no se ofrece aparte). Si la app cancela el evento, el campo se vacía; si
  no, se va a `options-href` con lo escrito. Sin título también abre: el formulario lo pide.
- **Sólo el `@`** (`understand="mentions"`): la fecha, «urgente» y «para Nombre» quedan en el título
  tal cual, y bajo el campo sólo se dice para quién, y sólo si se nombró a alguien. Con
  `labels.hint` vacío no hay explicación bajo el campo.
- **Por fecha**: «Vencidas», «Hoy», «Próximos días» (6), «Más adelante» y «Sin fecha», cada grupo con
  las urgentes primero. La fecha va en palabras («venció hace 3 días», «vence hoy», «vence el vie 23
  oct»), y el rojo es solo para lo vencido. La cabecera trae la fecha larga y solo las cifras que no
  son cero («1 vencida», «2 para hoy», «3 te esperan», «1 pedida por ti»).
- **Hecha con un toque**: el círculo (un botón de 44 px con `aria-pressed`) la manda a «Hechas hoy»,
  plegado al final, de donde se reabre con el mismo botón.
- **Nada espera al servidor** (como `<nx-kanban>`): cada cambio se ve al instante y la barra de
  estado (`role="status"`) lo dice con «Deshacer» durante `undo` ms (se detiene si se la mira o se la
  recorre con el teclado; <kbd>Ctrl</kbd>+<kbd>Z</kbd> también deshace). Al terminar —o si el
  elemento sale del DOM, o la página se cierra— sale `nx-tasks-commit` con una `key`, y la app
  contesta `settle(key, …)`: lo creado toma su `id`, y un `{error}` revierte el cambio y lo dice.
  Marcar algo que todavía se está creando espera a que la creación se confirme. Lo que la app vuelve
  a mandar por `items` no borra lo pendiente ni lo escrito.

```html
<nx-tasks id="dia" heading="Tu día" today="2026-10-19" people-source="/api/personas"
  options-href="/pendientes/nueva" more-href="/pendientes" more-label="Ver todos los pendientes" voice></nx-tasks>
<script>
  dia.items = [{ id: "t1", title: "Enviar el informe de cartera", due: "2026-10-16", by: "Laura Gómez" }];
  dia.links = [{ id: "f1", title: "OC-2291", kind: "Firma", tone: "warning", meta: "Compras · desde ayer", action: "Firmar", href: "/firmas/2291" }];
  dia.requests = [{ id: "p1", title: "Cotizar estibas", due: "2026-10-18", people: [{ name: "Laura Gómez", done: true }, { name: "Andrés Pérez" }] }];
  dia.addEventListener("nx-tasks-commit", async (e) => {
    const res = await fetch("/api/pendientes/cambios", { method: "POST", keepalive: true, body: JSON.stringify(e.detail) });
    const body = await res.json();
    dia.settle(e.detail.key, res.ok ? { id: body.id, href: body.href } : { error: body.message });
  });
</script>
```

| | |
|---|---|
| Propiedades / atributos | `items` (`{id, title, due?, by?, urgent?, done?, href?}`; el getter devuelve lo que se ve, con lo pendiente), `links` (`{id, title, kind, tone?: "warning"\|"info"\|"neutral", meta?, action, href, newTab?}`), `requests` (`{id, title, due?, people: [{name, done?}], href?}`), `heading`, `heading-level` (2), `today` (`YYYY-MM-DD`, la fecha local si no se da), `people-source`, `options-href`, `more-href`, `more-label`, `voice`, `undo` (ms, 7000; 0 = al instante, sin «Deshacer»), `capture` (`quick` · `form`: «Siguiente» lleva lo escrito a `nx-tasks-options` y no crea nada), `understand` (`all` · `mentions`: sólo el `@`), `locale`, `labels` (`TASKS_LABELS`; `hint` vacío = sin explicación) |
| Métodos | `settle(key, {id?, href?} \| {error})` → `false` si no hay un cambio enviado con esa `key` |
| Eventos | `nx-tasks-commit` `{key, type: "create", title, due?, urgent, people}` o `{key, type: "done", id, done}`, `nx-tasks-undo` `{key, type}`, `nx-tasks-open` `{kind: "task"\|"link"\|"request", item}` (cancelable), `nx-tasks-options` `{draft: {title, due?, urgent, people}}` (cancelable) |
| Protocolo | `people-source?q=` → `[{id, name, detail?, avatar?}]` o `{items: […]}` (el de `<nx-thread>`) · una tarea recién creada tiene como `id` la `key` de su `create` hasta su `settle` (una marca que sale con la página cerrándose lo lleva) · lo confirmado se sostiene hasta que `items`/`requests` lo reflejan |
| Funciones | `parseTask(texto, {today, people, resolved, keepDate, keepUrgent, mentionsOnly})`, `taskStrongMatch()`, `groupTasks()`, `taskGroup()`, `taskCounts()`, `taskDueText()`, `taskShortDate()`, `taskRequestSummary()`, `cleanTaskItems()`, `cleanTaskLinks()`, `cleanTaskRequests()`, `TASKS_LABELS`, `TASK_GROUPS` |

## El análisis de causas: `<nx-causes>`, `<nx-evidence>` y `<nx-coach>`

**Un mapa de porqués con su evidencia y una IA que pregunta.** Para cualquier análisis de causa
(una no conformidad, una falla de un equipo, un accidente, un reclamo): los porqués agrupados por
categorías (espina de pescado + cinco porqués), lo que sostiene cada respuesta y una IA que propone
la siguiente pregunta sin escribir la respuesta. Los tres se conectan por el `id` del mapa y sus
eventos: ninguno conoce los tipos de los otros, y cada uno sirve solo.

### `<nx-causes>`

- **Dos vistas de los mismos datos**: el árbol horizontal (el problema a la izquierda, la columna de
  categorías y los porqués por nivel hacia la derecha, con las líneas en SVG detrás de las
  tarjetas) y la espina de pescado (la cabeza a la derecha y las categorías alternadas arriba y
  abajo; se carga con `import()`). La disposición se calcula en el navegador (`causesTreeLayout`).
  Más angosto que 640 px, las dos caen a un esquema vertical por categoría.
- **Cada nodo, una tarjeta**: la pregunta (atenuada), la respuesta (tres renglones; entera al
  enfocarla) y su estado: «Causa raíz» (en el color del acento, con el camino hasta ella resaltado),
  «N evidencias» o «Hipótesis» (borde punteado). La cabecera: «7 porqués · 4 con evidencia · 3
  hipótesis · 1 causa raíz» y el conmutador de vista.
- **Se edita en su lugar**: el nodo enfocado enseña «Siguiente porqué», «Evidencia», «Causa raíz»
  (solo en una hoja), «Editar» y «Quitar» (con confirmación). «Siguiente porqué» abre una tarjeta
  borrador hija con la pregunta propuesta («¿Por qué el filtro estaba tapado?»: la respuesta
  anterior en minúscula y sin el punto final; una sigla no se toca) y el foco en la respuesta. El
  primer porqué de una rama usa la pregunta de su categoría (`prompt`). Una categoría sin ramas
  ofrece «Abrir rama» y «Descartar» (con motivo); una descartada queda atenuada con su motivo y
  «Volver a considerar».
- **Arrastrar** una tarjeta sobre otra la vuelve su hija; sobre una categoría, su primer porqué.
  Nunca sobre algo que cuelga de ella (`canMoveCause`); cerca del borde, el lienzo se desplaza.
- **Teclado**: un `role="tree"` con foco itinerante. ← padre, → hijo, ↑/↓ hermanos, <kbd>Enter</kbd>
  edita, <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Enter</kbd> guarda, <kbd>Esc</kbd> cancela,
  <kbd>Insert</kbd> o <kbd>n</kbd> siguiente porqué, <kbd>r</kbd> causa raíz, <kbd>Supr</kbd> quita.
- **El servidor manda**: cada cambio es un `POST {endpoint}` `{op, …}` que se ve al instante, sale en
  orden y responde el mapa entero `{causes}`. Con `{error}` el mapa vuelve a como estaba y el motivo
  queda junto al nodo (un porqué nuevo que no se guardó vuelve a su borrador con lo escrito).
- **Dos métodos** (`method`): `categories` (por omisión, el mapa por categorías de arriba) y `whys`,
  los cinco porqués: una sola cadena del problema hacia abajo («Primer porqué», «Siguiente porqué»
  con la pregunta propuesta, causa raíz, evidencia y `max-depth`), sin categorías ni conmutador de
  vista; los nodos no llevan `category`. Cada método es su propio mapa: el mismo `causes` se
  limpia según el método.
- **Un porqué en varias categorías**: `category` admite una lista (`["mano", "met"]`). Sigue siendo
  un solo porqué (su pregunta, su respuesta, su evidencia y lo que cuelga de él), pintado en la rama
  de cada categoría con «También en …»; editarlo en una lo cambia en todas, y la causa raíz se marca
  una vez. Al escribirlo, «Va en» ofrece las casillas de las categorías abiertas. Lo que cuelga de
  él sigue sus categorías; arrastrar una de sus tarjetas solo cambia esa categoría.
- **`fixed-view`** deja el mapa en la vista de `view` (sin el conmutador: siempre la espina, por
  ejemplo). **`optional-reason`**: descartar una categoría no exige motivo; sin él dice «No aplica»
  y `dismiss` llega con `reason: ""`.
- **`no-evidence`**: para un análisis que no pide evidencia. Sin «N evidencias» / «Hipótesis» en
  las tarjetas, sin el borde punteado de la hipótesis, sin el botón «Evidencia» y sin «con
  evidencia · hipótesis» en la cabecera («3 porqués · 1 causa raíz»). La causa raíz se sigue
  diciendo. No pinte `<nx-evidence for>` al lado.
- **Varios mapas en una página** no se cruzan: cada `<nx-evidence for>` y `<nx-coach for>` sigue el
  suyo por `id`.

```html
<nx-causes id="mapa" endpoint="/api/analisis/7/causas" view="tree"></nx-causes>
<script>
  mapa.causes = {
    problem: { title: "La línea 2 paró 3 horas" },
    categories: [{ id: "maq", label: "Máquina", prompt: "¿Qué de la máquina falló?" }, { id: "met", label: "Método" }],
    nodes: [{ id: "a", category: "maq", question: "¿Qué de la máquina falló?", answer: "La bomba se recalentó.", evidence: 2 }],
  };
</script>
```

| | |
|---|---|
| Propiedades / atributos | `causes` (`{problem: {title, detail?}, categories: [{id, label, prompt?, dismissed?: {reason, by?}}], nodes: [{id, parent?, category, question, answer, root?, evidence?, author?}]}`; `category` es un `id` o una lista; con `method="whys"`, sin `categories` ni `category`; el getter devuelve lo que se ve), `endpoint`, `method` (`categories` · `whys`), `view` (`tree` · `fishbone`), `fixed-view`, `optional-reason`, `no-evidence`, `readonly`, `disabled`, `max-depth` (9), `locale`, `labels` (`CAUSES_LABELS`; `nextQuestion` = «¿Por qué {answer}?») · getter `selected` |
| Métodos | `draftChild(id, pregunta?)` → `boolean` (el `id` de un nodo o de una categoría), `select(id \| null)`, `setEvidenceCount(id, n)` |
| Eventos | `nx-causes-select` `{node \| null, category?}`, `nx-causes-op` `{op}` (cancelable, antes de aplicar y enviar), `nx-causes-change` `{causes}`, `nx-causes-evidence` `{node}`, `nx-causes-error` `{op, message}`, `nx-causes-view` `{view}` |
| Protocolo | `POST {endpoint}` `{op: "add", parent?, category?, question?, answer}` · `{op: "update", id, question?, answer?, category?}` · `{op: "root", id, root}` · `{op: "move", id, parent, category}` · `{op: "remove", id}` · `{op: "dismiss", category, reason}` (`reason` puede ser `""` con `optional-reason`) · `{op: "undismiss", category}` → `{causes}`; `category` es un `id` o una lista (en `add`, sin ella hereda la del padre; en `whys` no va); un 4xx/5xx o `{error}` revierte |
| Funciones | `cleanCauses(causes, method?)`, `indexCauses()`, `causeChildren(idx, padre, categoría?)`, `causeParent()`, `causeDepth()`, `causeDescendants()`, `causePath()`, `causeCats()`, `causeCatValue()`, `causeMovedCats()`, `causeSpotKey()`, `causeSpotOf()`, `causeCounts()`, `causeNextQuestion()`, `canMoveCause()`, `applyCauseOp()`, `findAddedNode()`, `causeRootChain()`, `causesTreeLayout()`, `isCauseLeaf()`, `CAUSES_LABELS`, `CAUSES_MAX_DEPTH` |

### `<nx-evidence>`

- **La evidencia de un elemento**: archivos (con miniatura si es una imagen), registros enlazados y
  notas, cada uno con lo que prueba, quién y cuándo; se abre en otra pestaña y se quita con
  confirmación.
- **Agregar**: soltar un archivo en el panel, pegarlo (<kbd>Ctrl</kbd>+<kbd>V</kbd>), elegirlo o,
  con `handoff`, tomar la foto con el celular (`<nx-handoff>`). «¿Qué prueba?» es obligatorio.
  Un registro se busca en `link-source`; una nota es solo texto.
- **El elemento no sube nada**: el archivo sale en `nx-evidence-file` (cancelable); la app lo sube y
  llama `add({kind: "file", text, file: {key, name, type, size}})`. Si nadie cancela el evento,
  avisa que ahí no se adjuntan archivos.
- **Con `for`** (el `id` de un `<nx-causes>`) sigue el nodo enfocado («Sostiene: la bomba falló»),
  «Evidencia» en un nodo abre la captura, y cada cambio actualiza el contador de ese nodo.

| | |
|---|---|
| Propiedades / atributos | `items` (`{id, subject, kind: "file" \| "link" \| "note", text, name?, href?, thumb?, by?, at?}`, de todos los elementos), `subject` o `for`, `endpoint`, `link-source`, `handoff`, `accept`, `max-size` (bytes, 20 MB), `readonly`, `locale`, `labels` (`EVIDENCE_LABELS`) |
| Métodos | `add({subject?, kind, text, file?, link?})` → `Promise<items \| null>`, `remove(id)` → `Promise<boolean>` (sin `id`, el `remove()` del DOM), `openAdd(subject?)` |
| Eventos | `nx-evidence-file` `{subject, file, text}` (cancelable), `nx-evidence-change` `{items, subject, for?}`, `nx-evidence-error` `{op, message}`, `nx-evidence-open` `{item}` (cancelable) |
| Protocolo | `POST {endpoint}` `{op: "add", subject, kind, text, file?: {key, name, type, size}, link?: {id, label}}` · `{op: "remove", id}` → `{items}` · `link-source?q=` → `{options: [{value, label, detail?}]}` |
| Funciones | `cleanEvidence()`, `evidenceFor()`, `evidenceCounts()`, `evidenceAddBody()`, `cleanEvidenceLinkOptions()`, `EVIDENCE_LABELS`, `EVIDENCE_KINDS`, `EVIDENCE_MAX_SIZE` |

### `<nx-coach>`

- **La IA pregunta; las respuestas y la causa las escribe la persona** (lo dice siempre, al pie).
- Con `for`, al quedarse en un nodo ~600 ms pide la siguiente pregunta (en caché por nodo y
  respuesta: volver no repite la consulta). «Revisar todo el análisis» pide una revisión del mapa
  entero.
- Cada sugerencia lleva su ícono y su tipo (pregunta, aviso, pista). «Usar esta pregunta» abre en el
  mapa la tarjeta borrador con esa pregunta (`draftChild`); «Descartar» la esconde.

```html
<nx-evidence for="mapa" endpoint="/api/analisis/7/evidencia" link-source="/api/registros"></nx-evidence>
<nx-coach for="mapa" endpoint="/api/analisis/7/ia"></nx-coach>
```

| | |
|---|---|
| Propiedades / atributos | `endpoint`, `for`, `auto` (por defecto sí; `auto="false"` no pide al enfocar), `readonly` (sin «Usar esta pregunta»), `locale`, `labels` (`COACH_LABELS`) |
| Métodos | `ask(focus?, intent?)`, `clear()` |
| Eventos | `nx-coach-request` `{intent, focus}` (cancelable), `nx-coach-use` `{suggestion, target}` (cancelable), `nx-coach-error` `{intent, message}` |
| Protocolo | `POST {endpoint}` `{intent: "next" \| "review", method: "categories" \| "whys", focus: {id, question, answer, category, categories, depth, root, evidence} \| null}` (`category`, la primera de `categories`; `""` en `whys`) → `{suggestions: [{id, kind: "question" \| "warning" \| "tip", text, target?, use?: {value}}], note?}` o `{error}` |
| Funciones | `coachKey()`, `coachFocus()`, `cleanCoachResponse()`, `COACH_LABELS`, `COACH_DELAY` |

## Desarrollo

**Galería en línea:** https://dl21hex.github.io/nx32-elements/ — la documentación con todos los ejemplos
funcionando. Se publica sola en cada push a `main` (`.github/workflows/pages.yml`). Los ejemplos que
«hablan con un servidor» (la IA, la captura, el agente, el impacto…) usan una API de mentira que
corre en el navegador (`gallery/demo-api.ts`), así que no hace falta backend ni en local ni en Pages.

```bash
npm install
npm run dev            # galería en http://localhost:5173
npm run build:gallery  # dist-gallery/: la galería como archivos estáticos (la publica GitHub Pages)
npm run build          # dist/: ESM, IIFE, CSS, adaptador Solid, tipos y chequeo de tamaño
npm test               # vitest: lógica (node), render/ARIA (happy-dom) y dist/ si existe
npm run typecheck
npm run bench          # rendimiento de la lógica con datos grandes (mediana de varias corridas)
npm run e2e            # Playwright sobre la galería en Chromium, con axe
npm run contrast       # contraste AA de los tokens de texto, en claro y oscuro y en las 9 paletas
npm run check          # todo lo anterior + build y peso, en Chromium
npm run check:all      # lo mismo en Chromium, Firefox y WebKit (si la máquina lo abre)
npm run check:nx32     # solo lo de los componentes que usa nx32 (no sirve para publicar)
```

Las verificaciones corren en local. En GitHub solo corre el despliegue de la galería a Pages
(`.github/workflows/pages.yml`), sin pruebas. `npm install` activa el hook `pre-push`
(`.githooks/`), que corre `npm run check` antes de cada `git push` y no deja enviar si algo falla.
Por defecto el navegador es solo Chromium (Chrome, Edge y Brave son casi todos los usuarios de
escritorio); `NX_CHECK_ALL=1 git push` (o `npm run check:all`) suma Firefox y WebKit. WebKit se
prueba si la máquina lo puede abrir; en Linux necesita `sudo npx playwright install-deps webkit`. En
iPhone todos los navegadores son WebKit por dentro: lo que se use en el celular conviene pasarlo
por `check:all` en una máquina que lo abra.

`npm run check:nx32` lee del código de nx32 (`NX32_DIR`, por defecto `../nx32/frontend/src`) los
componentes que importa o pinta, y deja fuera las pruebas que son solo de otros; lo común (núcleo,
API, dist, SSR, transversal y accesibilidad) corre siempre. Con `-- --all`, también en Firefox.

En `npm run check`, Playwright abre menos navegadores a la vez (uno por cada 4 núcleos y por cada
2,5 GB de RAM, lo que alcance primero; `NX_E2E_WORKERS` lo fija), espera más (10 s por aserción,
60 s por prueba) y reintenta una vez: así una máquina cargada por la propia verificación no hace
vencer pruebas que no tienen nada roto. Lo que pasa al reintentar sale como «flaky» en el resumen:
si una prueba aparece ahí seguido, hay algo que mirar (así salió la carrera de `<nx-inbox>` de la 0.6.1).

**Publicar una versión.** Una versión es oficial cuando su etiqueta `vX.Y.Z` está en GitHub, sobre
un commit de `main`. Con la versión subida en `package.json` y su entrada en `CHANGELOG.md`, en
`main` y con todo en commit:

```bash
npm run release                 # empuja main (con el hook) y pone la etiqueta vX.Y.Z
npm run release -- --no-verify  # lo mismo, sin el hook
```

No sale si la etiqueta ya existe en otro commit (dos versiones distintas con el mismo número) ni si
GitHub tiene en `main` commits que aquí faltan. Las apps no empaquetan una carpeta de trabajo: traen
la etiqueta desde GitHub y la compilan (en nx32, `./nx elements X.Y.Z`; su auditoría rechaza un
paquete que no venga de una etiqueta de `main`).

```bash
npm run example:solid  # ejemplo con @solidjs/router sobre dist/ (hace falta build antes)
```

`examples/html/index.html` es una página HTML sin build: se sirve la raíz del repo con cualquier
servidor estático y se abre `/examples/html/`.

```
src/core/            h() y safeHref(), registro de íconos, define() seguro para SSR
src/components/      un directorio por componente: lógica pura, render y CSS
src/styles/          tokens.css y nx32-elements.css (tokens + todos los componentes)
src/solid/           adaptador para SolidJS (un archivo por componente; jsx.ts, los tipos JSX)
src/bdui.ts          adaptador BDUI
gallery/             la galería (usa <nx-sidemenu> como su propia navegación)
```

**Navegadores:** Chrome/Edge 123+, Safari 17.5+ y Firefox 125+. Importar la librería en el
servidor (SSR) no lanza errores: los elementos solo se registran en el navegador.

En uno más viejo no hay plan B por componente: los colores se pierden (todo sale de
`light-dark()`) y los menús no abren (Popover API), sin un error a la vista. Que la app lo pregunte
una vez al arrancar y avise con sus palabras:

```js
import { nxSupported } from "nx32-elements/core";
const { ok, missing, minimum } = nxSupported();
if (!ok) mostrarAviso(`Usa Chrome o Edge ${minimum.chrome}+, Safari ${minimum.safari}+ o Firefox ${minimum.firefox}+`, missing);
```

`missing` dice qué falta (`custom-elements`, `popover`, `light-dark`), útil para el registro de
errores. Lo que se degrada solo (`@starting-style`, `field-sizing`) no cuenta. En el servidor
responde `ok`. Un navegador que ni siquiera entiende ES2022 (anterior a 2021) no llega a ejecutar el
bundle: si importa cubrirlo, el aviso tiene que ir en un `<script>` aparte, fuera del bundle.

Los íconos de `nx32-elements/icons` y `nx32-elements/icons/lucide` son de [Lucide](https://lucide.dev)
(licencia ISC, ver [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md)). Para regenerarlos, también al
subir `@iconify-json/lucide`: `node scripts/gen-icons.mjs`.

## Licencia

[MIT](LICENSE).

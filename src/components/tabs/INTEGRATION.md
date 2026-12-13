# `<nx-tabs>`: integración

Pestañas para separar temas de una ficha. Los paneles son los hijos del autor con `data-tab` (no se
mueven); el componente agrega la lista al final y el CSS la sube con `order`. Teclado de la APG,
`nx-tabs-change` cancelable, contadores (`data-count`) y errores (`data-errors`), y `sticky` para que
la lista se quede arriba (en un `<nx-dialog>`, bajo su cabecera: el diálogo pone `--nx-sticky-top`).

Orden de Tab: cuando la lista queda después de los paneles en el DOM (módulo diferido, SSR), Tab la
recorre igual primero. Lo hace `reading-flow: flex-visual` (tabs.css) donde existe; si no, el
componente corrige Tab donde el documento no va en el orden en que se ve (al entrar, de la lista al
panel y al salir, con `src/core/order.ts`) y deja al navegador lo demás (dentro de un panel, o lo que
sigue afuera). Dentro de un `<nx-dialog>` no hace nada: el diálogo ordena Tab en todo su contenido.
Un panel con `tabindex="-1"` apaga `reading-flow` (Chrome se saltaría todo lo de adentro) y el orden
lo pone el componente. Desde una fecha (`<input type=date>` y afines), Tab primero recorre sus
segmentos y el componente solo corrige adónde va al salir de ella. Pruebas en navegador: `e2e/tabs.spec.ts`.
El lector de pantalla también lee la lista primero: `aria-owns` en `<nx-tabs>` (la lista y luego los
paneles, si todos sus hijos tienen id) ordena el árbol de accesibilidad sin mover nodos.

Archivos: `tabs.ts`, `types.ts`, `tabs.css`, `index.ts`. Pruebas: `test/tabs.dom.test.ts`,
`test/tabs.page.dom.test.ts` (fases, ciclos) y `test/bdui.slots.dom.test.ts` (y el caso de hijos en
`test/solid-children.test.tsx`). Galería: página «Ficha lateral» (`gallery/demo-drawer.ts`).

## Bloque de página: fases y ciclos

- **`done`** (`data-done`): el chulito (`.nx-tabs__done`) en la tira y «, Completado» para el lector
  (`labels.done`).
- **`locked`** (`data-locked="motivo"`, o `true` sin motivo): la pestaña lleva `data-locked`, el
  candado, el motivo en `title` y «, Bloqueada» para el lector (`labels.locked`). Se puede elegir
  (no es `disabled`): en lugar de su panel, que queda `hidden`, se ve `.nx-tabs__locked`
  (`role="tabpanel"`, con el motivo; `aria-controls` de la pestaña apunta a él). Sin `value`, la
  elegida es la primera no bloqueada. Al desbloquearse, su panel aparece.
- **`heading`** (con `heading-level`, 3 por omisión; `badge`/`badge-tone` con un `<nx-badge>`;
  `subheading` en gris): `.nx-tabs__head` arriba de la lista (`order: -2`), primero en `aria-owns`.
  Con `collapsible`, el título es un botón (`aria-expanded`, `aria-controls` = la lista) que alterna
  `collapsed` y emite `nx-tabs-toggle` `{collapsed}`. Plegadas (`collapsed` + `collapsible` +
  `heading`; `data-folded` en el host), la lista y el motivo se esconden y todos los paneles quedan
  `hidden`.
- **`show-status`**: en la tira horizontal, la línea de `status` debajo de la etiqueta (en el índice
  vertical ya se ve).
- **Ciclos**: un `<nx-tabs>` por ciclo, apilados; cada uno es independiente (su `value`, su plegado,
  sus eventos con `e.target`).

## BDUI

`Tabs: "tabs"` en el registro de `src/bdui.ts` (las props salen de los setters: `value`, `tabs`,
`sticky`, `label`, `labels`, `heading`, `headingLevel`, `subheading`, `badge`, `badgeTone`,
`collapsible`, `collapsed`, `showStatus`). Con `tabs`, la lista sale del payload. Los paneles van en
`slots` (`{causa: [...], plan: [...]}`): `render` crea un `<div data-value="causa">` por clave y pinta
sus nodos la primera vez que el panel queda sin `hidden` (un `MutationObserver` sobre `hidden`, y una
revisión en microtarea después del primer pintado de las pestañas). Plegadas o bloqueadas, nada se
pinta. Sin slots, la app pinta el contenido al oír `nx-tabs-change` (o pone paneles con
`data-value`). Un renderizador propio (Solid en nx32) que quiera lo mismo tiene que leer `slots` y
crear esos paneles.

## Peso

| Pieza | Tamaño (min + gzip) | Presupuesto |
|---|---|---|
| `dist/tabs.js` (con el núcleo, el locale y el orden de Tab) | 7,95 KB | 2,75 KB |
| `dist/tabs.css` (con el de `<nx-badge>`, para la píldora del título) | 2,03 KB | 1,50 KB |

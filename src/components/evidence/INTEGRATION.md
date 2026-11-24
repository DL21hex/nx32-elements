# `<nx-evidence>`: integración

La evidencia de un elemento: archivos, registros enlazados y notas, cada uno con lo que prueba. Con
`subject` muestra la de ese elemento; con `for` (el `id` de un `<nx-causes>`) sigue lo enfocado en
el mapa.

Archivos: `evidence.ts` (el elemento), `logic.ts` (limpiar, agrupar, el cuerpo de un `add`, la
respuesta de `link-source`; sin DOM), `evidence-link.ts` (la búsqueda de registros, con `import()`
al elegir «Enlace»), `types.ts`, `evidence.css`, `index.ts`. Pruebas: `test/evidence.logic.test.ts`,
`test/evidence.dom.test.ts`. Solid: `src/solid/evidence.tsx`. Galería: `#/causes`.

## Datos

`items`: `[{id, subject, kind: "file" | "link" | "note", text, name?, href?, thumb?, by?, at?}]`,
la de todos los elementos; se muestra la del que está a la vista. Un `kind` desconocido pasa a
`note`; sin `id` o sin `subject`, se descarta. `href` pasa por `safeHref` (abre en otra pestaña con
`rel="noopener noreferrer"`) y `thumb` por `safeImageSrc` (`referrerpolicy="no-referrer"`).

## El protocolo

- `POST {endpoint}` `{op: "add", subject, kind, text, file?: {key, name, type, size}, link?: {id,
  label}}` → `{items}`.
- `POST {endpoint}` `{op: "remove", id}` → `{items}`.
- Un 4xx/5xx (o `{error}`) es un rechazo: el mensaje se ve en el panel y sale `nx-evidence-error`
  `{op, message}`. Un 200 sin `{items}` se toma como aceptado.
- `link-source`: `GET ?q=` → `{options: [{value, label, detail?}]}` (también el arreglo, o
  `{items}`), como `<nx-select source>`. Mismo origen (o `allowOrigins`).
- Sin `endpoint`, todo es local: `add` y `remove` cambian la lista y sale `nx-evidence-change`.

## Archivos: el elemento no sube nada

1. Se suelta un archivo en el panel, se pega con Ctrl+V (con el foco adentro) o se elige. Se revisa
   el tipo (`accept`; por defecto, cualquiera) y el tamaño (`max-size`, 20 MB).
2. «¿Qué prueba?» es obligatorio. Al enviar sale `nx-evidence-file` `{subject, file, text}`,
   **cancelable**. La app lo cancela (`preventDefault()`), sube el archivo por su lado y llama
   `add({subject, kind: "file", text, file: {key, name, type, size}})`. Mientras tanto el panel dice
   «Adjuntando {name}…», hasta el `add()` o la próxima asignación de `items`.
3. Si nadie lo cancela, el panel avisa «Aquí no se pueden adjuntar archivos» y el archivo se queda.

Con `handoff` (el endpoint de `<nx-handoff>`), un `<nx-handoff kind="photo">` (que se carga con
`import()`) deja la foto del celular en el mismo `<input type=file>` y sigue el mismo camino.

## Con `<nx-causes>`

- `for="mapa"`: escucha `nx-causes-select` del elemento con ese `id` y muestra la evidencia del nodo
  enfocado, nombrado por su respuesta («Sostiene: la bomba falló», leída de su propiedad `causes`).
  Sin nada enfocado, «Elige un porqué del mapa…». Al conectarse lee su getter `selected`.
- «Evidencia» en un nodo (`nx-causes-evidence`) abre aquí la captura para ese nodo (`openAdd`).
- Cada cambio emite `nx-evidence-change` `{items, subject, for}`: el `<nx-causes>` con ese `id`
  actualiza el contador del nodo solo.

## Métodos

- `add(entrada)` → `Promise<items | null>`: la lista nueva, o `null` si no se pudo (el motivo en
  `nx-evidence-error`). Con `endpoint` se ve «Guardando…» mientras.
- `remove(id)` → `Promise<boolean>`, sin preguntar (la confirmación es del botón, con `nxConfirm`).
  **Sin argumento es el `remove()` del DOM** (saca el elemento): el nombre choca con
  `Element.remove()` y un framework lo llama al desmontar.
- `openAdd(subject?)`: lleva el foco a «¿Qué prueba?», con `subject` para ese elemento.

## BDUI

`Evidence: "evidence"` en `src/bdui.ts`. Props: `items`, `subject`, `for`, `endpoint`, `linkSource`,
`handoff`, `accept`, `maxSize`, `readonly`, `locale`, `labels`. `linkSource` está en `URL_PROPS`.

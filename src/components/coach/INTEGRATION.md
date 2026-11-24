# `<nx-coach>`: integración

La IA que pregunta. No escribe respuestas ni causas: propone la siguiente pregunta, avisa de un salto
en la cadena o da una pista. Siempre a la vista: «La IA pregunta; las respuestas y la causa las
escribes tú».

Archivos: `coach.ts` (el elemento), `logic.ts` (la llave de la caché, el foco armado desde el mapa,
la respuesta limpia; sin DOM), `types.ts`, `coach.css`, `index.ts`. Pruebas:
`test/coach.logic.test.ts`, `test/coach.dom.test.ts`. Solid: `src/solid/coach.tsx`. Galería:
`#/causes`.

## El protocolo

`POST {endpoint}` `{intent: "next" | "review", focus: {id, question, answer, category, depth, root,
evidence} | null}` → `{suggestions: [{id, kind: "question" | "warning" | "tip", text, target?, use?:
{value}}], note?}` o `{error}` (también con un 4xx/5xx).

- `category` es el `id` de la categoría; `depth` es 1 para el primer porqué.
- Una sugerencia sin texto se descarta; un `kind` desconocido pasa a `tip`; un `id` repetido se
  desambigua. Hasta 20.
- `nx-coach-request` `{intent, focus}` sale antes, cancelable: cancelado, no se pide.

## Interacción

- Con `for` (el `id` de un `<nx-causes>`) y `auto` (por defecto; `auto="false"` lo apaga): cuando un
  nodo queda enfocado 600 ms (`COACH_DELAY`) se pide `intent: "next"`. La respuesta queda en caché
  por nodo y respuesta (`coachKey`, hasta 100): volver a un nodo no repite la consulta, y editar su
  respuesta sí. Una consulta nueva cancela la anterior.
- «Revisar todo el análisis» pide `intent: "review"` con `focus: null`; la revisión no se guarda en
  caché (el análisis cambia con cada porqué).
- «Usar esta pregunta» (solo en una `question`, y no en `readonly`): `nx-coach-use` `{suggestion,
  target}` (cancelable; `target` es el de la sugerencia o el nodo enfocado) y, si nadie lo cancela,
  `draftChild(target, use.value ?? text)` en el `<nx-causes>`: la tarjeta borrador con esa pregunta.
- «Descartar» la esconde aquí (también si vuelve de la caché); el foco pasa a la siguiente.
- Un error se ve en su lugar con «Reintentar» y sale `nx-coach-error` `{intent, message}`.
- Mientras espera, la espera común (`.nx-wait`, «Pensando preguntas…»). Al llegar, el lector anuncia
  cuántas sugerencias hay.

## Métodos

`ask(focus?, intent?)` → `Promise<void>` (sin `focus`, el nodo enfocado; `null`, todo el análisis;
`intent` por defecto `next` con foco y `review` sin él). `clear()` olvida lo pedido, la caché y lo
descartado.

## BDUI

`Coach: "coach"` en `src/bdui.ts`. Props: `endpoint`, `for`, `auto`, `readonly`, `locale`, `labels`.

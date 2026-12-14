# `<nx-causes>`: integración

El mapa de causas: un árbol de porqués agrupado por categorías (espina de pescado + cinco porqués)
que se edita en su lugar. Dos vistas de los mismos datos: el árbol horizontal (`view="tree"`, por
defecto) y la espina de pescado (`view="fishbone"`). Más angosto que 640 px, las dos caen a un
esquema vertical por categoría.

Archivos: `causes.ts` (el elemento), `logic.ts` (limpiar, el árbol, contar, `nextQuestion`,
`canMove`, `applyCauseOp`, la disposición del árbol; sin DOM), `causes-fishbone.ts` (la
disposición de la espina, con `import()` al pasar a esa vista), `types.ts`, `causes.css`,
`index.ts`. Pruebas: `test/causes.logic.test.ts`, `test/causes.dom.test.ts`,
`test/causes.methods.test.ts` y `test/causes.methods.dom.test.ts` (métodos, varias categorías,
dos mapas en una página). Solid:
`src/solid/causes.tsx`. Galería: `#/causes` («Análisis de causas», con `<nx-evidence>` y
`<nx-coach>`).

## Datos

`causes`: `{problem: {title, detail?}, categories: [{id, label, prompt?, dismissed?: {reason,
by?}}], nodes: [{id, parent?, category, question, answer, root?, evidence?, author?}]}`.

- La lista de nodos es plana: el árbol sale de `parent` (`null` o ausente = primer porqué de su
  categoría). `cleanCauses` descarta lo que no se puede pintar: un `id` repetido, una categoría que
  no existe; un `parent` que no existe, es de otra categoría o cierra un ciclo deja al nodo como
  primer porqué. Un `id` numérico pasa a texto.
- `evidence` (0 o ausente = hipótesis, con borde punteado). `root` marca la causa raíz: el
  componente solo la ofrece en una hoja.
- El getter `causes` devuelve lo que se ve, con lo que está en camino al servidor encima.
- **Varias categorías**: `category` es un `id` o una lista (`["mano", "met"]`, ordenada como
  `categories`; una que no existe se quita, y si no queda ninguna, el nodo se descarta). El nodo es
  uno solo y se pinta en cada una: bajo su padre donde el padre también está, como primer porqué
  donde no. Un `parent` que no comparte ninguna categoría con el nodo lo deja como primer porqué.
  El índice (`indexCauses`) separa los hijos por categoría: `causeChildren(idx, padre, categoría?)`,
  `causeParent(idx, id, categoría?)`, `causeDepth`/`causePath` por categoría. Cada tarjeta es un
  lugar: `causeSpotKey(idx, id, categoría)` (`id` en su primera categoría, `id␟categoría` en las
  demás; `␟` es U+001F, que un `id` no puede llevar) y `causeSpotOf(idx, key)` al revés.
- **`method="whys"`** (cinco porqués): sin `categories`; `cleanCauses(causes, "whys")` quita
  `category` de los nodos y un `parent` solo necesita existir. Cambiar `method` vuelve a limpiar lo
  último que llegó (los datos de un método no sirven en el otro).
- `dismissed.reason` puede ser `""` (con `optional-reason`): la categoría dice «No aplica».

## El protocolo

Toda mutación es `POST {endpoint}` con `{op, …}` (JSON) y responde `{causes}`, el mapa entero: lo
que manda es el servidor. Un 4xx/5xx (o un 200 con `{error}`) es un rechazo: el mapa vuelve a como
estaba, el mensaje queda junto al nodo («No se guardó: …») y sale `nx-causes-error`.

| `op` | Cuerpo |
|---|---|
| `add` | `{parent?, category?, question?, answer}` (sin `category`, la del padre; en `whys` no va) |
| `update` | `{id, question?, answer?, category?}` (solo lo que cambió) |
| `root` | `{id, root: boolean}` |
| `move` | `{id, parent: id \| null, category}` (la lista entera de categorías del nodo) |
| `remove` | `{id}` (el servidor quita también lo que cuelga) |
| `dismiss` | `{category, reason}` (`reason` puede ser `""` con `optional-reason`) |
| `undismiss` | `{category}` |

`category` es un `id` (una sola) o una lista (varias), igual que en los datos.

- **Optimista y en orden.** Cada operación se ve al instante y sale una a la vez, en el orden en que
  se hizo. Un `add` crea un nodo provisional (ocupado, sin acciones) hasta que llega el mapa; su `id`
  definitivo sale del mapa nuevo (el nodo nuevo con esa respuesta, `findAddedNode`) y lo que estaba
  en camino con el provisional pasa a usar el definitivo.
- Un `add` que falla vuelve a su tarjeta borrador con lo escrito.
- Un 200 sin `{causes}` (o un 204) se toma como aceptado y queda lo optimista.
- `nx-causes-op` `{op}` sale antes, cancelable: cancelado, ni se aplica ni se envía.
- Sin `endpoint` todo es local: el cambio se aplica aquí y sale en `nx-causes-change`.
- Lo local imita a un servidor sensato: agregar un hijo a una causa raíz le quita la marca, mover
  un nodo se lleva a sus hijos a la otra categoría y quitarlo quita su rama.
- **Cambiar las categorías de un nodo** (`update` o `move` con `category`): lo que cuelga de él
  pierde las que el nodo dejó y gana las que sumó; si a un descendiente no le queda ninguna, toma
  las del nodo. Arrastrar una tarjeta de un nodo en varias categorías solo cambia la de esa tarjeta
  (`causeMovedCats(cats, de, a)`): el `move` lleva la lista resultante.

## Interacción

- El nodo enfocado enseña sus acciones: «Siguiente porqué», «Evidencia», «Causa raíz» (solo en una
  hoja, `aria-pressed`), «Editar» y «Quitar» (con `nxConfirm`, que se carga con `import()`). En
  solo lectura queda «Evidencia».
- «Siguiente porqué» abre la tarjeta borrador hija con la pregunta propuesta: `labels.nextQuestion`
  («¿Por qué {answer}?») con la respuesta anterior en minúscula y sin el punto final (una sigla o un
  código no se tocan). El primer porqué de una categoría usa su `prompt`, o `labels.firstQuestion`.
- `draftChild(id, question?)` hace lo mismo desde código (lo usa `<nx-coach>`): con el `id` de un
  nodo, un hijo; con el de una categoría, un primer porqué. `false` si no se puede (solo lectura,
  la rama llegó a `max-depth`, no existe, categoría descartada).
- `no-evidence` apaga todo lo de evidencia: el estado «N evidencias» / «Hipótesis» de cada tarjeta,
  su borde punteado, el botón «Evidencia» (y por tanto `nx-causes-evidence`) y esas dos cifras de
  la cabecera. `evidence` en los nodos se ignora al pintar (se conserva en los datos). La página no
  pinta `<nx-evidence for>`; si hay `<nx-coach>`, su servidor no debería pedir evidencia.
- Una categoría sin ramas muestra «Abrir rama» y «Descartar» (pide el motivo; con
  `optional-reason`, opcional); una con ramas, «Otro porqué»; una descartada, su motivo (o «No
  aplica») y «Volver a considerar».
- **Varias categorías al escribir**: el editor de un porqué (nuevo o editado) muestra «Va en», las
  casillas de las categorías abiertas (solo si hay más de una); Guardar se apaga sin ninguna. Cada
  tarjeta de un nodo en varias dice «También en …» con las otras. Quitarlo avisa «También sale de
  …». Los errores de un nodo se ven en su primera tarjeta.
- **`method="whys"`**: el problema arriba con «Primer porqué» (si no hay ninguno), y la cadena hacia
  abajo, numerada, con el camino a la causa raíz resaltado. «Siguiente porqué» solo en el último
  (una sola cadena); sin arrastre ni conmutador de vista; ↑/↓ recorren la cadena.
  `draftChild(id)` con un `id` que no es de un nodo (el del problema) abre el primer porqué, si la
  cadena está vacía: así `<nx-coach>` también propone la primera pregunta.
- **`fixed-view`**: sin el conmutador; la vista es la de `view`.
- **Teclado**: `role="tree"` con foco itinerante (un solo `tabindex="0"`). ← padre, → primer hijo,
  ↑/↓ hermanos, Inicio/Fin el primero y el último. Enter edita la respuesta (en una categoría, abre
  una rama), Ctrl/⌘+Enter guarda, Esc cancela, Insert o «n» = siguiente porqué, «r» = causa raíz,
  Supr = quitar. Los botones de una tarjeta que no está enfocada no entran al orden de tabulación.
- **Arrastrar** (puntero; con el dedo, sosteniendo 400 ms): sobre un nodo lo vuelve su hijo, sobre
  una categoría su primer porqué. La tarjeta de abajo dice si se puede (`data-drop="ok" | "no"`);
  nunca sobre algo que cuelga de él, ni a una categoría descartada, ni pasando de `max-depth` con
  todo lo que arrastra (`canMove`). Esc cancela.
- `nx-causes-select` `{node | null, category?}` sale al cambiar el enfocado (con una categoría,
  `node` es `null` y viene `category`). La selección se queda aunque el foco salga del mapa (para
  que el panel de evidencia la siga). `select(id)` y el getter `selected` (el `id` del nodo, o
  `null`).
- `nx-evidence-change` con `for` igual al `id` de este elemento actualiza el contador de evidencia
  de cada nodo que viene en `items` (y el de `subject`, a 0 si ya no tiene). `setEvidenceCount(id,
  n)` lo hace desde código. Ninguno de los dos emite `nx-causes-change`.

## Disposición

El layout se calcula en TS (`treeLayout`, `fishboneLayout`) con tarjetas de alto fijo: cada hoja
ocupa un renglón y cada padre queda a la mitad de sus hijos; en la espina, las categorías se
alternan arriba y abajo con sus porqués apilados a lo largo del hueso, con sangría por nivel. El
texto largo se recorta y se ve entero al enfocar la tarjeta (que sube encima de las vecinas). Las
líneas son un SVG detrás de las tarjetas (`aria-hidden`); el camino a una causa raíz va en el color
del acento. Cada tarjeta lleva `--x`, `--y`, `--w`, `--h` y el lienzo `--nx-causes-w`/`-h`: el CSS
las usa solo por encima de 640 px (consulta de contenedor), así que el esquema angosto es el mismo
DOM. `--nx-causes-height` (640 px) es el alto máximo del lienzo.

## BDUI

`Causes: "causes"` en `src/bdui.ts`. Props: `causes`, `endpoint`, `method`, `view`, `fixedView`,
`optionalReason`, `noEvidence`, `readonly`, `disabled`, `maxDepth`, `locale`, `labels`.

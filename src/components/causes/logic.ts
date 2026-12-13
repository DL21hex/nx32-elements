/**
 * `<nx-causes>`: lo que no toca el DOM. Limpiar el mapa que llega, armar el árbol desde la lista
 * plana, contar, proponer la siguiente pregunta, decidir si un nodo se puede soltar en otro sitio,
 * aplicar una operación en local (lo optimista, y el modo sin `endpoint`) y la disposición del árbol.
 */
import type { CauseCategory, CauseNode, CausesData, CausesMethod, CausesOp } from "./types";

/** Cuántos porqués caben en una rama, por defecto. */
export const CAUSES_MAX_DEPTH = 9;

/**
 * Separador interno: un porqué que está en varias categorías tiene una tarjeta por categoría, y la
 * clave de cada una que no es la primera es `n:<id>␟<categoría>`. Un `id` no puede llevarlo.
 */
export const SPOT = "\u001f";

/**
 * Las categorías de un porqué, como lista: `"met"` → `["met"]`, `["met", "man"]` tal cual. Sin
 * categoría (el método `whys`), `[""]`: la cadena única.
 */
export function causeCats(n: Pick<CauseNode, "category">): string[] {
  const c = n.category;
  return c === undefined ? [""] : Array.isArray(c) ? c : [c];
}

/** Una lista de categorías como va en un nodo o una operación: una sola como texto, varias como lista. */
export function catValue(list: readonly string[]): string | string[] {
  return list.length === 1 ? list[0] : [...list];
}

/** Lo que dice `category` (texto o lista) como lista sin repetidos ni vacíos. */
function catList(v: unknown): string[] {
  const raw = Array.isArray(v) ? v : [v];
  return [...new Set(raw.filter((x): x is string => typeof x === "string").map((x) => x.trim()).filter(Boolean))];
}

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

// ---------------------------------------------------------------- limpiar

/**
 * El mapa tal como se puede pintar: categorías con `id` únicos, nodos con `id` únicos de al menos una
 * categoría que existe (`category` es un `id` o una lista; las que no existen se quitan y quedan en
 * el orden de `categories`), y un `parent` que existe, comparte una categoría con el nodo y no
 * cierra un ciclo (si no, el nodo queda como primer porqué). Con `method: "whys"` no hay categorías:
 * los nodos pierden `category` y basta con que el padre exista. Nunca lanza.
 */
export function cleanCauses(v: unknown, method: CausesMethod = "categories"): CausesData {
  const whys = method === "whys";
  const o = isObj(v) ? v : {};
  const p = isObj(o.problem) ? o.problem : {};
  const problem = { title: str(p.title), ...(str(p.detail) ? { detail: str(p.detail) } : null) };
  const categories: CauseCategory[] = [];
  const order = new Map<string, number>();
  for (const c of Array.isArray(o.categories) ? o.categories : []) {
    if (!isObj(c)) continue;
    const id = str(c.id).trim();
    if (!id || order.has(id) || id.includes(SPOT)) continue;
    order.set(id, categories.length);
    const cat: CauseCategory = { id, label: str(c.label).trim() || id };
    if (str(c.prompt).trim()) cat.prompt = str(c.prompt).trim();
    if (isObj(c.dismissed)) cat.dismissed = { reason: str(c.dismissed.reason).trim(), ...(str(c.dismissed.by) ? { by: str(c.dismissed.by) } : null) };
    categories.push(cat);
  }
  const nodes: CauseNode[] = [];
  const seen = new Set<string>();
  for (const n of Array.isArray(o.nodes) ? o.nodes : []) {
    if (!isObj(n)) continue;
    const id = typeof n.id === "number" ? String(n.id) : str(n.id).trim();
    if (!id || seen.has(id) || id.includes(SPOT)) continue;
    const cats = whys ? [] : catList(n.category).filter((c) => order.has(c)).sort((a, b) => order.get(a)! - order.get(b)!);
    if (!whys && !cats.length) continue;
    seen.add(id);
    const node: CauseNode = { id, parent: typeof n.parent === "number" ? String(n.parent) : str(n.parent) || null, question: str(n.question), answer: str(n.answer) };
    if (!whys) node.category = catValue(cats);
    if (n.root === true) node.root = true;
    const ev = Number(n.evidence);
    if (Number.isFinite(ev) && ev > 0) node.evidence = Math.floor(ev);
    if (str(n.author)) node.author = str(n.author);
    nodes.push(node);
  }
  const byId = new Map(nodes.map((n) => [n.id, n]));
  for (const n of nodes) {
    const par = n.parent ? byId.get(n.parent) : undefined;
    if (!par || (!whys && !causeCats(n).some((c) => causeCats(par).includes(c)))) n.parent = null;
  }
  // Ciclos: se sube por los padres; el que vuelve a un nodo ya visto pasa a ser raíz de su rama.
  for (const n of nodes) {
    const path = new Set<string>([n.id]);
    let cur = n;
    while (cur.parent) {
      if (path.has(cur.parent)) {
        cur.parent = null;
        break;
      }
      path.add(cur.parent);
      cur = byId.get(cur.parent)!;
    }
  }
  return { problem, categories, nodes };
}

// ---------------------------------------------------------------- el árbol

export interface CauseIndex {
  byId: Map<string, CauseNode>;
  /**
   * Los hijos de cada nodo en todas sus categorías (por `id`), y por lugar: los primeros porqués de
   * una categoría (`␟<categoría>`) y los hijos de un nodo en una de ellas (`<id>␟<categoría>`).
   */
  kids: Map<string, CauseNode[]>;
  /** Las categorías de cada nodo, en el orden de `categories` (`[""]` sin categorías). */
  cats: Map<string, string[]>;
}

/**
 * El árbol armado una vez: quién es quién y los hijos de cada uno, en el orden de la lista. Un
 * porqué de varias categorías está en cada una: bajo su padre donde el padre también está, y como
 * primer porqué donde no.
 */
export function indexCauses(data: CausesData): CauseIndex {
  const byId = new Map<string, CauseNode>();
  const kids = new Map<string, CauseNode[]>();
  const cats = new Map<string, string[]>();
  const push = (k: string, n: CauseNode) => {
    const list = kids.get(k);
    if (list) list.push(n);
    else kids.set(k, [n]);
  };
  for (const n of data.nodes) byId.set(n.id, n), cats.set(n.id, causeCats(n));
  for (const n of data.nodes) {
    const par = n.parent ? byId.get(n.parent) : undefined;
    if (par) push(par.id, n);
    const pc = par ? cats.get(par.id)! : [];
    for (const c of cats.get(n.id)!) push(pc.includes(c) ? `${par!.id}${SPOT}${c}` : `${SPOT}${c}`, n);
  }
  return { byId, kids, cats };
}

/**
 * Los hijos de un nodo. Sin `category`, en todas sus categorías; con ella, los de esa categoría. Con
 * `parent` `null`, los primeros porqués de `category` (sin categorías, `""`).
 */
export function causeChildren(idx: CauseIndex, parent: string | null, category?: string): CauseNode[] {
  if (parent === null) return idx.kids.get(SPOT + (category ?? "")) ?? [];
  return idx.kids.get(category === undefined ? parent : parent + SPOT + category) ?? [];
}

/** El padre de un nodo en una categoría: `undefined` si ahí es el primer porqué. */
function parentIn(idx: CauseIndex, n: CauseNode, category?: string): CauseNode | undefined {
  const p = n.parent ? idx.byId.get(n.parent) : undefined;
  return p && (category === undefined || idx.cats.get(p.id)!.includes(category)) ? p : undefined;
}

/** El `id` del padre de un nodo en una categoría; `null` si ahí es el primer porqué (o no existe). */
export function causeParent(idx: CauseIndex, id: string, category?: string): string | null {
  const n = idx.byId.get(id);
  return (n && parentIn(idx, n, category)?.id) ?? null;
}

/**
 * El nivel de un porqué: 1 el primero de su categoría (0 si no existe). Con `category`, el de su
 * tarjeta en esa categoría (en otra puede estar más arriba).
 */
export function causeDepth(idx: CauseIndex | CausesData, id: string, category?: string): number {
  const ix = "byId" in idx ? idx : indexCauses(idx);
  let n = ix.byId.get(id);
  let d = 0;
  // El tope corta un ciclo que no pasó por `cleanCauses`.
  while (n && d <= ix.byId.size) {
    d++;
    n = parentIn(ix, n, category);
  }
  return d;
}

/** Los `id` de todo lo que cuelga de un nodo (sin él), en todas sus categorías. */
export function causeDescendants(idx: CauseIndex, id: string): Set<string> {
  const out = new Set<string>();
  const stack = [...causeChildren(idx, id)];
  while (stack.length) {
    const n = stack.pop()!;
    if (out.has(n.id)) continue;
    out.add(n.id);
    stack.push(...causeChildren(idx, n.id));
  }
  return out;
}

/** Cuántos niveles cuelgan de un nodo (0 si es una hoja). */
export function causeHeight(idx: CauseIndex, id: string): number {
  let best = 0;
  const walk = (k: string, d: number, guard: Set<string>) => {
    for (const c of causeChildren(idx, k)) {
      if (guard.has(c.id)) continue;
      guard.add(c.id);
      best = Math.max(best, d + 1);
      walk(c.id, d + 1, guard);
    }
  };
  walk(id, 0, new Set([id]));
  return best;
}

/** Una hoja: nada cuelga de él (la causa raíz solo se marca en una hoja). */
export function isCauseLeaf(idx: CauseIndex, id: string): boolean {
  return causeChildren(idx, id).length === 0;
}

/** El camino de la categoría al nodo: sus antepasados, del primer porqué a él (con `category`, en esa). */
export function causePath(idx: CauseIndex, id: string, category?: string): CauseNode[] {
  const out: CauseNode[] = [];
  let n = idx.byId.get(id);
  while (n && out.length <= idx.byId.size) {
    out.unshift(n);
    n = parentIn(idx, n, category);
  }
  return out;
}

/**
 * La clave de la tarjeta de un porqué en una categoría: `n:<id>` en la primera de las suyas (o sin
 * categorías) y `n:<id>␟<categoría>` en las demás.
 */
export function spotKey(idx: CauseIndex, id: string, category: string): string {
  return (idx.cats.get(id)?.[0] ?? "") === category ? `n:${id}` : `n:${id}${SPOT}${category}`;
}

/** El porqué y la categoría de la clave de una tarjeta (`null` si no es de un porqué). */
export function spotOf(idx: CauseIndex, key: string): { id: string; category: string } | null {
  if (!key.startsWith("n:")) return null;
  const s = key.indexOf(SPOT, 2);
  const id = s < 0 ? key.slice(2) : key.slice(2, s);
  return { id, category: s < 0 ? (idx.cats.get(id)?.[0] ?? "") : key.slice(s + 1) };
}

export interface CauseCounts {
  whys: number;
  withEvidence: number;
  hypotheses: number;
  roots: number;
}

/** Lo que dice la cabecera: porqués, con evidencia, hipótesis (sin evidencia) y causas raíz. */
export function causeCounts(data: CausesData): CauseCounts {
  let withEvidence = 0;
  let roots = 0;
  for (const n of data.nodes) {
    if ((n.evidence ?? 0) > 0) withEvidence++;
    if (n.root) roots++;
  }
  return { whys: data.nodes.length, withEvidence, hypotheses: data.nodes.length - withEvidence, roots };
}

/**
 * La pregunta que sigue a una respuesta: «La bomba falló.» → «¿Por qué la bomba falló?». La
 * respuesta pierde el punto final y su primera letra pasa a minúscula, salvo que la palabra vaya toda
 * en mayúsculas o lleve otra mayúscula («PLC sin respaldo», «OC-2291 llegó tarde»): una sigla no se
 * toca.
 */
export function nextQuestion(answer: string, template = "¿Por qué {answer}?", locale?: string): string {
  let a = str(answer).trim().replace(/[\s.。…!¡?¿;:,]+$/u, "").replace(/^[¿¡\s]+/u, "");
  const word = /^\S+/u.exec(a)?.[0] ?? "";
  const rest = word.slice(1);
  if (word && !/\p{Lu}/u.test(rest) && !/\d/.test(word)) a = word[0].toLocaleLowerCase(locale || undefined) + a.slice(1);
  return template.replace(/\{answer\}/g, a);
}

/** Las categorías de un nodo al mover su tarjeta de `from` a `to` (sin repetir, en el orden de `order`). */
export function movedCats(cats: readonly string[], from: string, to: string, order?: readonly CauseCategory[]): string[] {
  return sortCats([...cats.filter((c) => c !== from), to], order);
}

function sortCats(list: readonly string[], order?: readonly CauseCategory[]): string[] {
  const uniq = [...new Set(list)];
  if (!order?.length) return uniq;
  const at = new Map(order.map((c, i) => [c.id, i]));
  return uniq.sort((a, b) => (at.get(a) ?? 1e9) - (at.get(b) ?? 1e9));
}

/**
 * ¿Se puede soltar la tarjeta del nodo `id` que está en la categoría `from` (por defecto, la
 * primera de las suyas) como hijo de `parent` (o, con `null`, como primer porqué de `category`)? No
 * sobre sí mismo ni sobre algo que cuelga de él, no en una categoría descartada o que no existe, no
 * bajo un padre que no está en `category`, no donde ya está, y sin pasar de `maxDepth` con todo lo
 * que arrastra. Las demás categorías del nodo se quedan: solo cambia `from` por `category`.
 */
export function canMove(data: CausesData | CauseIndex, id: string, parent: string | null, category: string, maxDepth = CAUSES_MAX_DEPTH, categories?: readonly CauseCategory[], from?: string): boolean {
  const idx = "byId" in data ? data : indexCauses(data);
  const cats = categories ?? ("categories" in data ? data.categories : []);
  const node = idx.byId.get(id);
  if (!node) return false;
  const cat = cats.find((c) => c.id === category);
  if (!cat || cat.dismissed) return false;
  if (parent !== null) {
    if (parent === id) return false;
    if (!idx.byId.has(parent) || !idx.cats.get(parent)!.includes(category)) return false;
    if (causeDescendants(idx, id).has(parent)) return false;
  }
  const own = idx.cats.get(id)!;
  const here = from ?? own[0];
  const next = movedCats(own, here, category);
  // Donde ya está: en su misma categoría, bajo el mismo padre de ahí (aunque en los datos cuelgue de
  // otro que no está en esa categoría); a otra, si no cambia nada.
  if (here === category ? causeParent(idx, id, category) === parent : (node.parent ?? null) === parent && next.length === own.length && next.every((c) => own.includes(c))) return false;
  const depth = (parent === null ? 0 : causeDepth(idx, parent, category)) + 1;
  return depth + causeHeight(idx, id) <= maxDepth;
}

// ---------------------------------------------------------------- aplicar en local

/** Un `id` nuevo para lo creado en el navegador (`n` + tiempo + contador). */
let seq = 0;
export function newCauseId(): string {
  return `n${Date.now().toString(36)}${(++seq).toString(36)}`;
}

/**
 * La operación aplicada al mapa, sin mutarlo: lo que se ve mientras el servidor contesta, y todo el
 * cambio cuando no hay `endpoint`. `add` usa `newId`. Agregar un hijo a una causa raíz le quita la
 * marca (la causa raíz es la última respuesta de su rama); quitar un nodo quita lo que cuelga de él.
 *
 * Las categorías: un `add` sin `category` toma las de su padre (y sin padre ni categoría, ninguna:
 * la cadena de `whys`). Un `update` con `category` o un `move` cambian las del nodo, y lo que cuelga
 * de él lo sigue: pierde las categorías que el nodo dejó y gana las que sumó.
 */
export function applyCauseOp(data: CausesData, op: CausesOp, newId = newCauseId()): CausesData {
  const nodes = data.nodes.map((n) => ({ ...n }));
  const categories = data.categories.map((c) => ({ ...c }));
  const out: CausesData = { problem: { ...data.problem }, categories, nodes };
  const find = (id: string) => nodes.find((n) => n.id === id);
  const put = (n: CauseNode, list: readonly string[]) => {
    const l = list.filter(Boolean);
    if (l.length) n.category = catValue(sortCats(l, categories));
    else delete n.category;
  };
  /** Cambia las categorías de `n`; lo que cuelga lo sigue. */
  const recat = (n: CauseNode, next: string[]) => {
    const old = causeCats(n).filter(Boolean);
    const gone = old.filter((c) => !next.includes(c));
    const added = next.filter((c) => !old.includes(c));
    put(n, next);
    if (!gone.length && !added.length) return;
    for (const id of causeDescendants(indexCauses(data), n.id)) {
      const d = find(id);
      if (!d || d.category === undefined) continue;
      const mine = causeCats(d).filter((c) => !gone.includes(c));
      put(d, mine.length || added.length ? [...mine, ...added] : next);
    }
  };
  switch (op.op) {
    case "add": {
      const parent = op.parent ? find(op.parent) : undefined;
      if (parent?.root) delete parent.root;
      const node: CauseNode = { id: newId, parent: parent ? parent.id : null, question: op.question ?? "", answer: op.answer };
      put(node, op.category !== undefined ? catList(op.category) : parent ? causeCats(parent) : []);
      nodes.push(node);
      break;
    }
    case "update": {
      const n = find(op.id);
      if (!n) break;
      if (typeof op.question === "string") n.question = op.question;
      if (typeof op.answer === "string") n.answer = op.answer;
      if (op.category !== undefined && catList(op.category).length) recat(n, catList(op.category));
      break;
    }
    case "root": {
      const n = find(op.id);
      if (n) {
        if (op.root) n.root = true;
        else delete n.root;
      }
      break;
    }
    case "move": {
      const n = find(op.id);
      if (!n) break;
      n.parent = op.parent;
      const next = catList(op.category);
      if (next.length) recat(n, next);
      break;
    }
    case "remove": {
      const gone = causeDescendants(indexCauses(data), op.id);
      gone.add(op.id);
      out.nodes = nodes.filter((n) => !gone.has(n.id));
      break;
    }
    case "dismiss": {
      const c = categories.find((x) => x.id === op.category);
      if (c) c.dismissed = { reason: typeof op.reason === "string" ? op.reason.trim() : "" };
      break;
    }
    case "undismiss": {
      const c = categories.find((x) => x.id === op.category);
      if (c) delete c.dismissed;
      break;
    }
  }
  return out;
}

/** La operación con `from` cambiado por `to` (el `id` provisional de un nodo que el servidor ya creó). */
export function remapCauseOp(op: CausesOp, from: string, to: string): CausesOp {
  const o = { ...op } as Record<string, unknown>;
  for (const k of ["id", "parent"]) if (o[k] === from) o[k] = to;
  return o as unknown as CausesOp;
}

/** El nodo que creó un `add`, en el mapa que devolvió el servidor: el nuevo con esa respuesta (o el único nuevo). */
export function findAddedNode(prev: CausesData, next: CausesData, op: CausesOp): string | null {
  if (op.op !== "add") return null;
  const had = new Set(prev.nodes.map((n) => n.id));
  const fresh = next.nodes.filter((n) => !had.has(n.id));
  const exact = fresh.find((n) => n.answer === op.answer && (n.parent ?? null) === (op.parent ?? null));
  return (exact ?? fresh.find((n) => n.answer === op.answer) ?? (fresh.length === 1 ? fresh[0] : undefined))?.id ?? null;
}

/**
 * Las tarjetas que llevan a una causa raíz (ella y sus antepasados, en cada categoría donde está):
 * el camino que se resalta. Cada una como su clave sin `n:` (el `id`, o `<id>␟<categoría>`).
 */
export function rootChain(idx: CauseIndex): Set<string> {
  const out = new Set<string>();
  for (const n of idx.byId.values()) {
    if (!n.root) continue;
    for (const c of idx.cats.get(n.id)!) for (const p of causePath(idx, n.id, c)) out.add(spotKey(idx, p.id, c).slice(2));
  }
  return out;
}

// ---------------------------------------------------------------- disposición del árbol

/** Una caja ya ubicada. `key`: `p` (el problema), `c:<id>` (categoría), `n:<id>` (nodo), `d` (borrador). */
export interface CauseBox {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Una línea entre dos cajas (`from` → `to`), ya como trazo SVG. */
export interface CauseWire {
  from: string;
  to: string;
  d: string;
  kind?: "spine" | "bone";
}
export interface CausesLayout {
  width: number;
  height: number;
  boxes: Map<string, CauseBox>;
  wires: CauseWire[];
}
/** Dónde va la tarjeta borrador: hija de `parent`, o primer porqué de `category`. */
export interface CauseDraftSpot {
  parent: string | null;
  category: string;
}

/** Medidas del árbol (px). La tarjeta de un nodo tiene alto fijo: el texto largo se recorta y se ve entero al enfocarla. */
export const TREE = { pad: 8, problemW: 200, problemH: 132, catW: 184, catH: 76, nodeW: 228, nodeH: 116, gapX: 52, gapY: 16 } as const;

const r1 = (n: number) => Math.round(n * 10) / 10;
/** Una curva de la derecha de `a` a la izquierda de `b`. */
export function curve(a: CauseBox, b: CauseBox): string {
  const x1 = a.x + a.w;
  const y1 = a.y + a.h / 2;
  const x2 = b.x;
  const y2 = b.y + b.h / 2;
  const mx = (x1 + x2) / 2;
  return `M${r1(x1)} ${r1(y1)}C${r1(mx)} ${r1(y1)} ${r1(mx)} ${r1(y2)} ${r1(x2)} ${r1(y2)}`;
}

/**
 * El árbol horizontal: el problema a la izquierda, la columna de categorías y las cadenas de
 * porqués hacia la derecha, una columna por nivel. Cada hoja (o categoría sin ramas) ocupa un
 * renglón y cada padre queda a la mitad de sus hijos.
 */
export function treeLayout(data: CausesData, draft?: CauseDraftSpot | null, idx: CauseIndex = indexCauses(data)): CausesLayout {
  const T = TREE;
  const row = T.nodeH + T.gapY;
  const catX = T.pad + T.problemW + T.gapX;
  const colX = (depth: number) => catX + T.catW + T.gapX + (depth - 1) * (T.nodeW + T.gapX);
  const boxes = new Map<string, CauseBox>();
  const wires: CauseWire[] = [];
  let rows = 0;
  let maxDepth = 0;
  const slot = () => T.pad + rows++ * row + T.nodeH / 2;
  const put = (key: string, x: number, cy: number, w: number, h: number) => {
    const b = { key, x, y: cy - h / 2, w, h };
    boxes.set(key, b);
    return b;
  };
  type Item = { key: string; id?: string };
  const kidsOf = (parent: string | null, category: string): Item[] => {
    const list: Item[] = causeChildren(idx, parent, category).map((n) => ({ key: spotKey(idx, n.id, category), id: n.id }));
    if (draft && draft.parent === parent && draft.category === category) list.push({ key: "d" });
    return list;
  };
  // Un porqué de varias categorías se pinta en cada una: la guarda (contra ciclos) es por tarjeta.
  const guard = new Set<string>();
  const place = (it: Item, depth: number, category: string): number => {
    maxDepth = Math.max(maxDepth, depth);
    const kids = it.id && !guard.has(it.key) ? (guard.add(it.key), kidsOf(it.id, category)) : [];
    const cys = kids.map((k) => place(k, depth + 1, category));
    const cy = cys.length ? (cys[0] + cys[cys.length - 1]) / 2 : slot();
    const b = put(it.key, colX(depth), cy, T.nodeW, T.nodeH);
    for (const k of kids) wires.push({ from: it.key, to: k.key, d: curve(b, boxes.get(k.key)!) });
    return cy;
  };
  const catCys: number[] = [];
  for (const c of data.categories) {
    const roots = kidsOf(null, c.id);
    const cys = roots.map((r) => place(r, 1, c.id));
    const cy = cys.length ? (cys[0] + cys[cys.length - 1]) / 2 : slot();
    const b = put(`c:${c.id}`, catX, cy, T.catW, T.catH);
    for (const r of roots) wires.push({ from: b.key, to: r.key, d: curve(b, boxes.get(r.key)!) });
    catCys.push(cy);
  }
  const pcy = catCys.length ? (catCys[0] + catCys[catCys.length - 1]) / 2 : T.pad + T.problemH / 2;
  const p = put("p", T.pad, Math.max(pcy, T.pad + T.problemH / 2), T.problemW, T.problemH);
  for (const c of data.categories) wires.unshift({ from: "p", to: `c:${c.id}`, d: curve(p, boxes.get(`c:${c.id}`)!) });
  const right = maxDepth ? colX(maxDepth) + T.nodeW : data.categories.length ? catX + T.catW : T.pad + T.problemW;
  const bottom = Math.max(T.pad + rows * row - T.gapY, p.y + p.h);
  return { width: right + T.pad, height: bottom + T.pad, boxes, wires };
}

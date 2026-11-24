/**
 * `<nx-causes>`: lo que no toca el DOM. Limpiar el mapa que llega, armar el árbol desde la lista
 * plana, contar, proponer la siguiente pregunta, decidir si un nodo se puede soltar en otro sitio,
 * aplicar una operación en local (lo optimista, y el modo sin `endpoint`) y la disposición del árbol.
 */
import type { CauseCategory, CauseNode, CausesData, CausesOp } from "./types";

/** Cuántos porqués caben en una rama, por defecto. */
export const CAUSES_MAX_DEPTH = 9;

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

// ---------------------------------------------------------------- limpiar

/**
 * El mapa tal como se puede pintar: categorías con `id` únicos, nodos con `id` únicos de una
 * categoría que existe, y un `parent` que existe, es de la misma categoría y no cierra un ciclo
 * (si no, el nodo queda como primer porqué de su categoría). Nunca lanza.
 */
export function cleanCauses(v: unknown): CausesData {
  const o = isObj(v) ? v : {};
  const p = isObj(o.problem) ? o.problem : {};
  const problem = { title: str(p.title), ...(str(p.detail) ? { detail: str(p.detail) } : null) };
  const categories: CauseCategory[] = [];
  const seenCat = new Set<string>();
  for (const c of Array.isArray(o.categories) ? o.categories : []) {
    if (!isObj(c)) continue;
    const id = str(c.id).trim();
    if (!id || seenCat.has(id)) continue;
    seenCat.add(id);
    const cat: CauseCategory = { id, label: str(c.label).trim() || id };
    if (str(c.prompt).trim()) cat.prompt = str(c.prompt).trim();
    if (isObj(c.dismissed)) cat.dismissed = { reason: str(c.dismissed.reason), ...(str(c.dismissed.by) ? { by: str(c.dismissed.by) } : null) };
    categories.push(cat);
  }
  const nodes: CauseNode[] = [];
  const seen = new Set<string>();
  for (const n of Array.isArray(o.nodes) ? o.nodes : []) {
    if (!isObj(n)) continue;
    const id = typeof n.id === "number" ? String(n.id) : str(n.id).trim();
    const category = str(n.category);
    if (!id || seen.has(id) || !seenCat.has(category)) continue;
    seen.add(id);
    const node: CauseNode = { id, parent: typeof n.parent === "number" ? String(n.parent) : str(n.parent) || null, category, question: str(n.question), answer: str(n.answer) };
    if (n.root === true) node.root = true;
    const ev = Number(n.evidence);
    if (Number.isFinite(ev) && ev > 0) node.evidence = Math.floor(ev);
    if (str(n.author)) node.author = str(n.author);
    nodes.push(node);
  }
  const byId = new Map(nodes.map((n) => [n.id, n]));
  for (const n of nodes) {
    const par = n.parent ? byId.get(n.parent) : undefined;
    if (!par || par.category !== n.category) n.parent = null;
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
  /** Los hijos de cada nodo (por `id`) y los primeros porqués de cada categoría (por `c:<id>`). */
  kids: Map<string, CauseNode[]>;
}

/** El árbol armado una vez: quién es quién y los hijos de cada uno, en el orden de la lista. */
export function indexCauses(data: CausesData): CauseIndex {
  const byId = new Map<string, CauseNode>();
  const kids = new Map<string, CauseNode[]>();
  for (const n of data.nodes) byId.set(n.id, n);
  for (const n of data.nodes) {
    const key = n.parent && byId.has(n.parent) ? n.parent : `c:${n.category}`;
    const list = kids.get(key);
    if (list) list.push(n);
    else kids.set(key, [n]);
  }
  return { byId, kids };
}

/** Los hijos de un nodo, o con `parent` `null` los primeros porqués de `category`. */
export function causeChildren(idx: CauseIndex, parent: string | null, category?: string): CauseNode[] {
  return idx.kids.get(parent ?? `c:${category ?? ""}`) ?? [];
}

/** El nivel de un porqué: 1 el primero de su categoría (0 si no existe). */
export function causeDepth(idx: CauseIndex | CausesData, id: string): number {
  const ix = "byId" in idx ? idx : indexCauses(idx);
  let n = ix.byId.get(id);
  let d = 0;
  // El tope corta un ciclo que no pasó por `cleanCauses`.
  while (n && d <= ix.byId.size) {
    d++;
    n = n.parent ? ix.byId.get(n.parent) : undefined;
  }
  return d;
}

/** Los `id` de todo lo que cuelga de un nodo (sin él). */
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

/** El camino de la categoría al nodo: sus antepasados, del primer porqué a él. */
export function causePath(idx: CauseIndex, id: string): CauseNode[] {
  const out: CauseNode[] = [];
  let n = idx.byId.get(id);
  while (n && out.length <= idx.byId.size) {
    out.unshift(n);
    n = n.parent ? idx.byId.get(n.parent) : undefined;
  }
  return out;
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

/**
 * ¿Se puede soltar el nodo `id` como hijo de `parent` (o, con `null`, como primer porqué de
 * `category`)? No sobre sí mismo ni sobre algo que cuelga de él, no en una categoría descartada o que
 * no existe, no donde ya está, y sin pasar de `maxDepth` con todo lo que arrastra.
 */
export function canMove(data: CausesData | CauseIndex, id: string, parent: string | null, category: string, maxDepth = CAUSES_MAX_DEPTH, categories?: readonly CauseCategory[]): boolean {
  const idx = "byId" in data ? data : indexCauses(data);
  const cats = categories ?? ("categories" in data ? data.categories : []);
  const node = idx.byId.get(id);
  if (!node) return false;
  const cat = cats.find((c) => c.id === category);
  if (!cat || cat.dismissed) return false;
  if (parent !== null) {
    if (parent === id) return false;
    const par = idx.byId.get(parent);
    if (!par || par.category !== category) return false;
    if (causeDescendants(idx, id).has(parent)) return false;
  }
  if ((node.parent ?? null) === parent && node.category === category) return false;
  const depth = (parent === null ? 0 : causeDepth(idx, parent)) + 1;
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
 */
export function applyCauseOp(data: CausesData, op: CausesOp, newId = newCauseId()): CausesData {
  const nodes = data.nodes.map((n) => ({ ...n }));
  const categories = data.categories.map((c) => ({ ...c }));
  const out: CausesData = { problem: { ...data.problem }, categories, nodes };
  const find = (id: string) => nodes.find((n) => n.id === id);
  switch (op.op) {
    case "add": {
      const parent = op.parent ? find(op.parent) : undefined;
      if (parent?.root) delete parent.root;
      nodes.push({ id: newId, parent: parent ? parent.id : null, category: parent ? parent.category : op.category, question: op.question ?? "", answer: op.answer });
      break;
    }
    case "update": {
      const n = find(op.id);
      if (n && typeof op.question === "string") n.question = op.question;
      if (n && typeof op.answer === "string") n.answer = op.answer;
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
      const moved = causeDescendants(indexCauses(data), op.id);
      n.parent = op.parent;
      n.category = op.category;
      for (const m of nodes) if (moved.has(m.id)) m.category = op.category;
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
      if (c) c.dismissed = { reason: op.reason };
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

/** Los `id` de los nodos que llevan a una causa raíz (ella y sus antepasados): el camino que se resalta. */
export function rootChain(idx: CauseIndex): Set<string> {
  const out = new Set<string>();
  for (const n of idx.byId.values()) if (n.root) for (const p of causePath(idx, n.id)) out.add(p.id);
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
export const TREE = { pad: 8, problemW: 200, problemH: 132, catW: 184, catH: 76, nodeW: 228, nodeH: 112, gapX: 52, gapY: 16 } as const;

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
    const list: Item[] = causeChildren(idx, parent, category).map((n) => ({ key: `n:${n.id}`, id: n.id }));
    if (draft && draft.parent === parent && (parent !== null || draft.category === category)) list.push({ key: "d" });
    return list;
  };
  const guard = new Set<string>();
  const place = (it: Item, depth: number, category: string): number => {
    maxDepth = Math.max(maxDepth, depth);
    const kids = it.id && !guard.has(it.id) ? (guard.add(it.id), kidsOf(it.id, category)) : [];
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

/**
 * `<nx-causes>`: el mapa de causas. Un árbol de porqués agrupado por categorías (espina de pescado
 * + cinco porqués) que se edita en su lugar, con dos vistas de los mismos datos: el árbol horizontal
 * (el problema a la izquierda, las categorías y las cadenas de porqués hacia la derecha) y la espina
 * de pescado (que se carga con `import()` al pasar a ella). Más angosto que 640 px, las dos caen a un
 * esquema vertical por categoría: es el mismo DOM, y el CSS deja de ubicar las tarjetas.
 *
 * Cada nodo es una tarjeta con la pregunta, la respuesta y su estado («Causa raíz», «N evidencias» o
 * «Hipótesis»). El árbol es un `role="tree"` con foco itinerante; el nodo enfocado enseña sus
 * acciones. «Siguiente porqué» abre una tarjeta borrador hija con la pregunta propuesta
 * (`nextQuestion`), arrastrar un nodo sobre otro lo vuelve su hijo y sobre una categoría, primer
 * porqué de ella (nunca sobre algo que cuelga de él: `canMove`).
 *
 * Toda mutación es un `POST {endpoint}` `{op, …}` que responde el mapa entero `{causes}`: lo que
 * manda es el servidor. Se ve al instante (optimista) y, si el servidor contesta `{error}`, el mapa
 * vuelve a como estaba y el motivo queda junto al nodo. Las operaciones salen en orden, una a la vez.
 * Sin `endpoint` todo es local: el cambio se aplica aquí y sale en `nx-causes-change`.
 */
import { Base, attrProps, boolAttr, upgrade } from "../../core/define";
import { emit, h, safeEndpoint, setAttr } from "../../core/dom";
import { glyph } from "../../core/icons";
import { mergeLabels } from "../../core/labels";
import { resolveLocale } from "../../core/locale";
import { waitEl } from "../../core/wait";
import {
  CAUSES_MAX_DEPTH,
  applyCauseOp,
  canMove,
  causeChildren,
  causeCounts,
  causeDepth,
  causeDescendants,
  cleanCauses,
  findAddedNode,
  indexCauses,
  isCauseLeaf,
  newCauseId,
  nextQuestion,
  remapCauseOp,
  rootChain,
  treeLayout,
  type CauseBox,
  type CauseDraftSpot,
  type CauseIndex,
  type CausesLayout,
} from "./logic";
import type { CauseCategory, CauseNode, CausesData, CausesErrorDetail, CausesLabels, CausesOp, CausesSelectDetail, CausesView } from "./types";

export const CAUSES_LABELS: CausesLabels = {
  tree: "Mapa de causas",
  view: "Vista",
  viewTree: "Árbol",
  viewFishbone: "Espina de pescado",
  whyOne: "1 porqué",
  whyMany: "{n} porqués",
  withEvidence: "{n} con evidencia",
  hypothesisOne: "1 hipótesis",
  hypothesisMany: "{n} hipótesis",
  rootOne: "1 causa raíz",
  rootMany: "{n} causas raíz",
  nextQuestion: "¿Por qué {answer}?",
  firstQuestion: "¿Qué de «{category}» causó el problema?",
  next: "Siguiente porqué",
  evidence: "Evidencia",
  root: "Causa raíz",
  remove: "Quitar",
  edit: "Editar",
  save: "Guardar",
  cancel: "Cancelar",
  question: "Pregunta",
  answer: "Respuesta",
  answerPlaceholder: "Escribe la respuesta…",
  isRoot: "Causa raíz",
  evidenceOne: "1 evidencia",
  evidenceMany: "{n} evidencias",
  hypothesis: "Hipótesis",
  openBranch: "Abrir rama",
  addWhy: "Otro porqué",
  dismiss: "Descartar",
  dismissReason: "¿Por qué no aplica?",
  dismissed: "Descartada: {reason}",
  reconsider: "Volver a considerar",
  removeTitle: "¿Quitar este porqué?",
  removeMessage: "Se quita «{answer}».",
  removeMessageMany: "Se quita «{answer}» y los {n} porqués que siguen.",
  saving: "Guardando…",
  failed: "No se guardó: {message}",
  maxDepth: "Esta rama ya tiene {n} porqués.",
  noDrop: "No se puede soltar aquí.",
  moved: "Movido.",
  empty: "Todavía no hay categorías.",
  by: "Por {name}",
};

const SVG_NS = "http://www.w3.org/2000/svg";
/** Lo que hay que mover el puntero para que un clic pase a ser arrastre. */
const SLOP = 6;
/** Con el dedo, lo que hay que sostener antes de arrastrar (moverse antes es desplazarse). */
const PRESS_MS = 400;

const G = {
  plus: '<path d="M5 12h14M12 5v14"/>',
  next: '<path d="m15 10 5 5-5 5"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/>',
  clip: '<path d="m16 6-8.4 8.6a2 2 0 0 0 2.8 2.8l8.4-8.6a4 4 0 1 0-5.6-5.6l-8.4 8.5a6 6 0 1 0 8.5 8.5l8.3-8.5"/>',
  root: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  edit: '<path d="M21.2 6.8a2.8 2.8 0 0 0-4-4L3 17v4h4z"/><path d="m15 5 4 4"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  tree: '<rect x="2" y="9" width="6" height="6" rx="1"/><rect x="16" y="3" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M8 12h4M12 5.5v13M12 5.5h4M12 18.5h4"/>',
  fish: '<path d="M2 12h16"/><path d="m18 9 4 3-4 3z"/><path d="m5 12-2-6M11 12 9 6M5 12l-2 6M11 12l-2 6"/>',
};

type Pending = { op: CausesOp; temp?: string; key: string };
type Draft = CauseDraftSpot & { question: string; answer: string };
type Edit = { id: string; question: string; answer: string };
type Drag = { id: string; card: HTMLElement; pid: number; x0: number; y0: number; x: number; y: number; on: boolean; touch: boolean; timer: number; raf: number; ghost?: HTMLElement; dx: number; dy: number; over?: HTMLElement; ok?: boolean; target?: string };
/** Qué tenía el foco antes de repintar, para devolverlo. */
type Focus = { key: string; part: string; start?: number | null; end?: number | null };

let uid = 0;
const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in o ? String(o[k]) : m));
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));
const short = (s: string, n = 80) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
/** Arrastrando cerca de un borde del lienzo, cuánto se desplaza por cuadro (px; negativo hacia atrás). */
const edge = (p: number, lo: number, hi: number, zone = 48, max = 16) => (hi <= lo ? 0 : p < lo + zone ? -Math.ceil(((lo + zone - p) / zone) * max) : p > hi - zone ? Math.ceil(((p - (hi - zone)) / zone) * max) : 0);

export class NxCauses extends Base {
  static observedAttributes = ["causes", "endpoint", "view", "readonly", "disabled", "max-depth", "locale", "labels"];
  static {
    attrProps(this, ["endpoint", "locale"]);
  }
  /** `POST {endpoint}` `{op, …}` → `{causes}`. Mismo origen (o `allowOrigins`). Sin él, todo es local. */
  declare endpoint: string | null;
  /** Para la minúscula de la pregunta propuesta; sin él, el `lang` más cercano. */
  declare locale: string | null;

  /** Lo último que confirmó el servidor (o asignó la app). */
  #confirmed: CausesData = cleanCauses(null);
  /** Lo que se ve: lo confirmado con las operaciones en camino encima. */
  #data: CausesData = this.#confirmed;
  #idx: CauseIndex = indexCauses(this.#data);
  #pending: Pending[] = [];
  #sending = false;
  #labels: CausesLabels = CAUSES_LABELS;
  /** El enfocado (foco itinerante): `n:<id>` o `c:<id>`. */
  #active: string | null = null;
  /** Lo último avisado con `nx-causes-select` (ver `#announce`). */
  #told: string | null = null;
  #draft: Draft | null = null;
  #edit: Edit | null = null;
  #dismissing: { category: string; reason: string } | null = null;
  #errors = new Map<string, string>();
  #fish?: typeof import("./causes-fishbone");
  #fishP?: Promise<unknown>;
  #drag: Drag | null = null;
  #items = new Map<string, HTMLElement>();
  #life?: AbortController;
  #live = false;
  #built = false;
  #queued = false;
  #uid = `nx-causes${++uid}`;
  #head!: HTMLElement;
  #counts!: HTMLElement;
  #views!: HTMLElement;
  #stage!: HTMLElement;
  #sr!: HTMLElement;

  // ---------------------------------------------------------------- propiedades

  /** El mapa: `{problem, categories, nodes}`. El getter devuelve lo que se ve (con lo que está en camino). */
  get causes(): CausesData {
    return this.#data;
  }
  set causes(v: CausesData | null | undefined) {
    this.#confirmed = cleanCauses(v);
    this.#recompute();
    this.#schedule();
  }
  /** `tree` (por defecto) o `fishbone`. */
  get view(): CausesView {
    return this.getAttribute("view") === "fishbone" ? "fishbone" : "tree";
  }
  set view(v: CausesView | null | undefined) {
    setAttr(this, "view", v);
  }
  get readonly(): boolean {
    return boolAttr(this, "readonly");
  }
  set readonly(v: boolean) {
    this.toggleAttribute("readonly", !!v);
  }
  get disabled(): boolean {
    return boolAttr(this, "disabled");
  }
  set disabled(v: boolean) {
    this.toggleAttribute("disabled", !!v);
  }
  /** Cuántos porqués caben en una rama (9). */
  get maxDepth(): number {
    const n = Math.floor(Number(this.getAttribute("max-depth")));
    return Number.isFinite(n) && n > 0 ? Math.min(n, 50) : CAUSES_MAX_DEPTH;
  }
  set maxDepth(v: number | string | null | undefined) {
    setAttr(this, "max-depth", v);
  }
  /** Textos de la interfaz (`CAUSES_LABELS`). */
  get labels(): CausesLabels {
    return this.#labels;
  }
  set labels(v: Partial<CausesLabels> | null | undefined) {
    this.#labels = mergeLabels(CAUSES_LABELS, v);
    this.#schedule();
  }
  /** El `id` del nodo enfocado (`null` si no hay, o si lo enfocado es una categoría). */
  get selected(): string | null {
    return this.#active?.startsWith("n:") ? this.#active.slice(2) : null;
  }

  // ---------------------------------------------------------------- API

  /**
   * Abre la tarjeta borrador hija de `parentId` (un nodo) con la pregunta propuesta, o `question`,
   * y el foco en la respuesta. Con el `id` de una categoría, el borrador es un primer porqué de ella.
   * `false` si no se puede (solo lectura, la rama llegó a `max-depth`, no existe).
   */
  draftChild(parentId: string, question?: string): boolean {
    return this.#draftAt(this.#idx.byId.has(parentId) ? `n:${parentId}` : `c:${parentId}`, question);
  }

  /**
   * El borrador por la CLAVE de la tarjeta (`n:<id>` o `c:<id>`), que dice si es un nodo o una
   * categoría. La interfaz entra por aquí: un nodo y una categoría pueden tener el mismo `id` (el
   * servidor los numera aparte), y «Abrir rama» en la categoría 2 abría el borrador bajo el NODO 2,
   * en otra categoría. `draftChild(id)` es la API pública y resuelve primero un nodo.
   */
  #draftAt(key: string, question?: string): boolean {
    if (this.readonly || this.disabled) return false;
    const L = this.#labels;
    const id = key.slice(2);
    const node = key.startsWith("n:") ? this.#idx.byId.get(id) : undefined;
    let d: Draft;
    if (node) {
      if (causeDepth(this.#idx, node.id) >= this.maxDepth) {
        this.#say(fill(L.maxDepth, { n: this.maxDepth }));
        return false;
      }
      d = { parent: node.id, category: node.category, question: typeof question === "string" ? question : nextQuestion(node.answer, L.nextQuestion, resolveLocale(this)), answer: "" };
    } else {
      if (!key.startsWith("c:")) return false;
      const cat = this.#data.categories.find((c) => c.id === id);
      if (!cat || cat.dismissed) return false;
      d = { parent: null, category: cat.id, question: typeof question === "string" ? question : (cat.prompt ?? fill(L.firstQuestion, { category: cat.label })), answer: "" };
    }
    this.#draft = d;
    this.#edit = null;
    this.#dismissing = null;
    this.#render({ key: "d", part: "a" });
    return true;
  }

  /** Enfoca un nodo (o una categoría) por su `id`; `null` deja el mapa sin selección. */
  select(id: string | null): void {
    const key = id === null ? null : this.#idx.byId.has(id) ? `n:${id}` : this.#data.categories.some((c) => c.id === id) ? `c:${id}` : undefined;
    if (key === undefined) return;
    this.#setActive(key, this.contains(document.activeElement));
  }

  /** Cambia el contador de evidencia de un nodo (lo hace solo `<nx-evidence for>` con este `id`). */
  setEvidenceCount(id: string, n: number): void {
    this.#setCounts(new Map([[id, n]]));
  }

  // ---------------------------------------------------------------- ciclo de vida

  connectedCallback(): void {
    upgrade(this);
    if (!this.#built) this.#build();
    this.#live = true;
    this.#life?.abort();
    const signal = (this.#life = new AbortController()).signal;
    document.addEventListener("nx-evidence-change", (e) => this.#onEvidence(e as CustomEvent), { signal });
    this.#render();
  }

  disconnectedCallback(): void {
    this.#live = false;
    this.#life?.abort();
    this.#endDrag(false);
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    if (name === "causes" || name === "labels") {
      if (value === null) return;
      try {
        (this as unknown as Record<string, unknown>)[name] = JSON.parse(value);
      } catch {
        console.warn(`[nx-causes] el atributo "${name}" no es JSON válido`);
      }
      return;
    }
    if (old !== value) this.#schedule();
  }

  #build(): void {
    this.#built = true;
    this.#counts = h("p", { class: "nx-causes__counts" });
    this.#views = h("div", { class: "nx-causes__views", role: "group" });
    this.#head = h("div", { class: "nx-causes__head" }, this.#counts, this.#views);
    this.#stage = h("div", { class: "nx-causes__stage" });
    this.#sr = h("p", { class: "nx-causes__sr", role: "status" });
    this.replaceChildren(this.#head, this.#stage, this.#sr);
    this.addEventListener("click", (e) => this.#onClick(e));
    this.addEventListener("dblclick", (e) => this.#onDblClick(e));
    this.addEventListener("keydown", (e) => this.#onKey(e));
    this.addEventListener("input", (e) => this.#onInput(e));
    this.addEventListener("focusin", (e) => this.#onFocusIn(e));
    this.addEventListener("pointerdown", (e) => this.#down(e));
    this.addEventListener("dragstart", (e) => e.preventDefault());
    // Con el dedo, una vez levantada la tarjeta, moverse no desplaza la página.
    this.addEventListener("touchmove", (e) => this.#drag?.on && e.preventDefault(), { passive: false });
  }

  #schedule(): void {
    if (this.#queued) return;
    this.#queued = true;
    queueMicrotask(() => {
      if (this.#queued) this.#render();
    });
  }

  // ---------------------------------------------------------------- estado

  /** Lo que se ve = lo confirmado + lo que está en camino. Lo que dejó de existir se suelta. */
  #recompute(): void {
    this.#data = this.#pending.reduce((d, p) => applyCauseOp(d, p.op, p.temp), this.#confirmed);
    this.#idx = indexCauses(this.#data);
    const a = this.#active;
    if (a && !this.#exists(a)) {
      this.#active = null;
      this.#announce();
    }
    if (this.#edit && !this.#idx.byId.has(this.#edit.id)) this.#edit = null;
    if (this.#draft && (this.#draft.parent ? !this.#idx.byId.has(this.#draft.parent) : !this.#data.categories.some((c) => c.id === this.#draft!.category))) this.#draft = null;
  }
  #exists(key: string): boolean {
    return key.startsWith("n:") ? this.#idx.byId.has(key.slice(2)) : this.#data.categories.some((c) => `c:${c.id}` === key);
  }
  #isTemp(id: string): boolean {
    return this.#pending.some((p) => p.temp === id);
  }

  /**
   * Avisa `nx-causes-select` si lo enfocado cambió desde el último aviso. TODO cambio de `#active`
   * acaba aquí —también los de una operación: el porqué recién guardado queda enfocado—, porque
   * `<nx-evidence for>` y `<nx-coach for>` siguen al mapa por este evento y no leen `selected`.
   * Un nodo provisional se avisa cuando llega su `id` del servidor: avisado con el provisional, la
   * evidencia se guardaría contra un nodo que no existe.
   */
  #announce(): void {
    const key = this.#active;
    if (key === this.#told) return;
    if (key?.startsWith("n:") && this.#isTemp(key.slice(2))) return;
    this.#told = key;
    const node = key?.startsWith("n:") ? this.#idx.byId.get(key.slice(2)) : undefined;
    this.#emit("select", (key?.startsWith("c:") ? { node: null, category: key.slice(2) } : { node: node ? { ...node } : null }) satisfies CausesSelectDetail);
  }
  #category(id: string): CauseCategory | undefined {
    return this.#data.categories.find((c) => c.id === id);
  }
  #emit(type: string, detail: unknown, cancelable = false): boolean {
    return emit(this, `nx-causes-${type}`, detail, cancelable);
  }
  #say(text: string): void {
    this.#sr.textContent = "";
    this.#sr.textContent = text;
  }

  #onEvidence(e: CustomEvent): void {
    const d = e.detail as { for?: unknown; items?: unknown; subject?: unknown } | null;
    if (!d || !this.id || d.for !== this.id) return;
    const counts = new Map<string, number>();
    for (const it of Array.isArray(d.items) ? d.items : []) {
      const s = it && typeof it === "object" ? (it as { subject?: unknown }).subject : undefined;
      if (typeof s === "string") counts.set(s, (counts.get(s) ?? 0) + 1);
    }
    if (typeof d.subject === "string" && !counts.has(d.subject)) counts.set(d.subject, 0);
    this.#setCounts(counts);
  }

  #setCounts(counts: Map<string, number>): void {
    let changed = false;
    const nodes = this.#confirmed.nodes.map((n) => {
      if (!counts.has(n.id)) return n;
      const v = Math.max(0, Math.floor(Number(counts.get(n.id)) || 0));
      if ((n.evidence ?? 0) === v) return n;
      changed = true;
      const out = { ...n };
      if (v) out.evidence = v;
      else delete out.evidence;
      return out;
    });
    if (!changed) return;
    this.#confirmed = { ...this.#confirmed, nodes };
    this.#recompute();
    this.#schedule();
  }

  // ---------------------------------------------------------------- mutaciones

  /** Aplica (optimista) y envía una operación. `key` es la tarjeta junto a la que va un error. */
  #mutate(op: CausesOp, key: string, after?: string | null): boolean {
    if (this.readonly || this.disabled) return false;
    if (!this.#emit("op", { op }, true)) return false;
    const temp = op.op === "add" ? newCauseId() : undefined;
    this.#errors.delete(key);
    if (!safeEndpoint(this.endpoint)) {
      this.#confirmed = applyCauseOp(this.#confirmed, op, temp);
      this.#recompute();
      if (temp) this.#active = `n:${temp}`;
      else if (after !== undefined) this.#active = after;
      this.#render(this.#keepItem());
      this.#announce();
      this.#emit("change", { causes: this.#data });
      return true;
    }
    this.#pending.push({ op, temp, key });
    this.#recompute();
    if (temp) this.#active = `n:${temp}`;
    else if (after !== undefined) this.#active = after;
    this.#render(this.#keepItem());
    this.#announce();
    void this.#flush();
    return true;
  }

  /** Si el foco estaba en el mapa, vuelve al enfocado tras repintar. */
  #keepItem(): Focus | undefined {
    return this.contains(document.activeElement) && this.#active ? { key: this.#active, part: "item" } : undefined;
  }

  async #post(op: CausesOp): Promise<CausesData | null> {
    const url = safeEndpoint(this.endpoint);
    if (!url) return null;
    const res = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(op),
    });
    const body = (await res.json().catch(() => null)) as { causes?: unknown; error?: unknown } | null;
    if (!res.ok || (body && typeof body.error === "string" && body.error)) throw new Error(typeof body?.error === "string" && body.error ? body.error : `HTTP ${res.status}`);
    return body && body.causes && typeof body.causes === "object" ? cleanCauses(body.causes) : null;
  }

  /** Envía en orden lo que está en camino, uno a la vez. */
  async #flush(): Promise<void> {
    if (this.#sending) return;
    this.#sending = true;
    try {
      while (this.#pending.length) {
        const p = this.#pending[0];
        let next: CausesData | null = null;
        let error: string | null = null;
        try {
          next = await this.#post(p.op);
        } catch (e) {
          error = errText(e);
        }
        if (this.#pending[0] !== p) continue;
        this.#pending.shift();
        let focus = this.#keepItem();
        if (error !== null) {
          // El mapa vuelve a como estaba (la operación sale de lo que está en camino) y el motivo queda junto al nodo.
          this.#errors.set(p.key, fill(this.#labels.failed, { message: error }));
          const wasTemp = !!p.temp && this.#active === `n:${p.temp}`;
          // Un porqué que no se guardó vuelve a su borrador: lo escrito no se pierde.
          if (p.op.op === "add" && !this.#draft) {
            this.#draft = { parent: p.op.parent ?? null, category: p.op.category, question: p.op.question ?? "", answer: p.op.answer };
            if (focus) focus = { key: "d", part: "a" };
          }
          this.#recompute();
          if (wasTemp && this.#exists(p.key)) this.#active = p.key;
          this.#render(focus);
          this.#announce();
          this.#say(fill(this.#labels.failed, { message: error }));
          this.#emit("error", { op: p.op, message: error } satisfies CausesErrorDetail);
          continue;
        }
        if (next) {
          if (p.temp) {
            const real = findAddedNode(this.#confirmed, next, p.op);
            if (real) this.#remap(p.temp, real);
          }
          this.#confirmed = next;
        } else this.#confirmed = applyCauseOp(this.#confirmed, p.op, p.temp);
        this.#recompute();
        this.#render(focus ? { ...focus, key: this.#active ?? focus.key } : undefined);
        this.#announce();
        this.#emit("change", { causes: this.#data });
      }
    } finally {
      this.#sending = false;
    }
  }

  /** El nodo provisional ya tiene su `id` del servidor: lo que lo nombraba pasa a nombrar el nuevo. */
  #remap(from: string, to: string): void {
    this.#pending = this.#pending.map((p) => ({ ...p, op: remapCauseOp(p.op, from, to), key: p.key === `n:${from}` ? `n:${to}` : p.key }));
    if (this.#active === `n:${from}`) this.#active = `n:${to}`;
    if (this.#edit?.id === from) this.#edit.id = to;
    if (this.#draft?.parent === from) this.#draft.parent = to;
    const err = this.#errors.get(`n:${from}`);
    if (err) this.#errors.set(`n:${to}`, err), this.#errors.delete(`n:${from}`);
  }

  // ---------------------------------------------------------------- pintar

  #render(focus?: Focus): void {
    this.#queued = false;
    if (!this.#built) return;
    focus ??= this.#focused();
    const L = this.#labels;
    const data = this.#data;
    const c = causeCounts(data);
    const parts = [c.whys === 1 ? L.whyOne : fill(L.whyMany, { n: c.whys }), fill(L.withEvidence, { n: c.withEvidence }), c.hypotheses === 1 ? L.hypothesisOne : fill(L.hypothesisMany, { n: c.hypotheses }), c.roots === 1 ? L.rootOne : fill(L.rootMany, { n: c.roots })];
    this.#counts.textContent = parts.join(" · ");
    const view = this.view;
    this.#views.setAttribute("aria-label", L.view);
    this.#views.replaceChildren(
      ...(["tree", "fishbone"] as const).map((v) => h("button", { type: "button", class: "nx-causes__view", "data-view": v, "aria-pressed": String(v === view) }, glyph(v === "tree" ? G.tree : G.fish), h("span", null, v === "tree" ? L.viewTree : L.viewFishbone))),
    );
    this.toggleAttribute("data-fishbone", view === "fishbone");
    if (view === "fishbone" && !this.#fish) {
      this.#fishP ??= import("./causes-fishbone").then(
        (m) => {
          this.#fish = m;
          this.#schedule();
        },
        (e) => console.warn("[nx-causes] no se pudo cargar la espina de pescado", e),
      );
      this.#stage.replaceChildren(waitEl());
      return;
    }
    if (!data.categories.length) {
      this.#items.clear();
      this.#stage.replaceChildren(h("p", { class: "nx-causes__empty" }, L.empty));
      return;
    }
    const spot = this.#draft ? { parent: this.#draft.parent, category: this.#draft.category } : null;
    const lay: CausesLayout = view === "fishbone" && this.#fish ? this.#fish.fishboneLayout(data, spot, this.#idx) : treeLayout(data, spot, this.#idx);
    if (this.#active && !this.#exists(this.#active)) this.#active = null;
    this.#items.clear();

    const canvas = h("div", { class: "nx-causes__canvas" });
    canvas.style.setProperty("--nx-causes-w", `${lay.width}px`);
    canvas.style.setProperty("--nx-causes-h", `${lay.height}px`);
    const chain = rootChain(this.#idx);
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "nx-causes__wires");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", String(lay.width));
    svg.setAttribute("height", String(lay.height));
    svg.setAttribute("viewBox", `0 0 ${lay.width} ${lay.height}`);
    for (const w of lay.wires) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", w.d);
      const hot = w.to.startsWith("n:") && chain.has(w.to.slice(2));
      const cls = [w.kind ? `is-${w.kind}` : "", hot ? "is-root" : "", w.to === "d" ? "is-draft" : ""].filter(Boolean).join(" ");
      if (cls) path.setAttribute("class", cls);
      svg.append(path);
    }
    const titleId = `${this.#uid}-title`;
    const p = data.problem;
    const problem = h("div", { class: "nx-causes__problem" }, h("p", { class: "nx-causes__ptitle", id: titleId }, p.title || L.tree), p.detail ? h("p", { class: "nx-causes__pdetail" }, p.detail) : null);
    this.#place(problem, lay.boxes.get("p"));
    // El primero en el orden de tabulación: el enfocado, o la primera categoría.
    if (!this.#active) this.#tabKey = `c:${data.categories[0].id}`;
    else this.#tabKey = this.#active;
    const tree = h("ul", { class: "nx-causes__tree", role: "tree", "aria-labelledby": titleId });
    data.categories.forEach((cat, i) => tree.append(this.#catItem(cat, i, data.categories.length, lay)));
    canvas.append(svg, problem, tree);
    this.#stage.replaceChildren(canvas);
    if (focus) this.#refocus(focus);
  }

  #tabKey = "";

  #place(el: HTMLElement, b: CauseBox | undefined): void {
    if (!b) return;
    el.style.setProperty("--x", `${b.x}px`);
    el.style.setProperty("--y", `${b.y}px`);
    el.style.setProperty("--w", `${b.w}px`);
    el.style.setProperty("--h", `${b.h}px`);
  }

  #btn(a: string, label: string, g: string, extra: Record<string, string | boolean | null> = {}, tab = true): HTMLButtonElement {
    return h("button", { type: "button", class: "nx-causes__btn", "data-a": a, tabindex: tab ? null : "-1", ...extra }, glyph(g), h("span", null, label));
  }

  #catItem(cat: CauseCategory, i: number, n: number, lay: CausesLayout): HTMLLIElement {
    const L = this.#labels;
    const key = `c:${cat.id}`;
    const roots = causeChildren(this.#idx, null, cat.id);
    const draftHere = !!this.#draft && this.#draft.parent === null && this.#draft.category === cat.id;
    const labelId = `${this.#uid}-c${i}`;
    const active = this.#active === key;
    const li = h("li", {
      role: "treeitem",
      class: "nx-causes__item is-cat",
      "data-key": key,
      "aria-level": 1,
      "aria-posinset": i + 1,
      "aria-setsize": n,
      "aria-labelledby": labelId,
      "aria-selected": String(active),
      "aria-expanded": roots.length || draftHere ? "true" : null,
      tabindex: this.#tabKey === key ? 0 : -1,
    });
    const card = h("div", { class: `nx-causes__card is-cat${cat.dismissed ? " is-dismissed" : ""}${active ? " is-active" : ""}`, "data-key": key }, h("p", { class: "nx-causes__cat", id: labelId }, cat.label));
    this.#place(card, lay.boxes.get(key));
    const can = !this.readonly && !this.disabled;
    if (cat.dismissed) {
      card.append(h("p", { class: "nx-causes__why" }, fill(L.dismissed, { reason: cat.dismissed.reason })));
      if (can) card.append(h("div", { class: "nx-causes__acts" }, this.#btn("reconsider", L.reconsider, G.undo, {}, active)));
    } else if (this.#dismissing?.category === cat.id && can) {
      const input = h("input", { class: "nx-causes__reason", "data-f": "reason", "aria-label": L.dismissReason, placeholder: L.dismissReason, maxlength: 500 });
      input.value = this.#dismissing.reason;
      card.append(input, h("div", { class: "nx-causes__acts" }, h("button", { type: "button", class: "nx-causes__btn is-primary", "data-a": "dismiss-ok", disabled: !this.#dismissing.reason.trim() }, L.dismiss), h("button", { type: "button", class: "nx-causes__btn", "data-a": "dismiss-cancel" }, L.cancel)));
      card.classList.add("is-editing");
    } else if (can) {
      // «Descartar» va solo con su ícono (y su nombre para el lector): en una fila con «Abrir rama».
      const dismiss = roots.length ? null : h("button", { type: "button", class: "nx-causes__btn is-icon", "data-a": "dismiss", "aria-label": L.dismiss, title: L.dismiss, tabindex: active ? null : "-1" }, glyph(G.ban));
      card.append(h("div", { class: "nx-causes__acts" }, this.#btn("open", roots.length ? L.addWhy : L.openBranch, G.plus, {}, active), dismiss));
    }
    const err = this.#errors.get(key);
    if (err) card.append(h("p", { class: "nx-causes__error", role: "alert" }, err));
    li.append(card);
    this.#items.set(key, li);
    if (roots.length || draftHere) {
      const group = h("ul", { role: "group", class: "nx-causes__group" });
      roots.forEach((r, j) => group.append(this.#nodeItem(r, 2, j, roots.length, lay)));
      if (draftHere) group.append(this.#draftItem(lay));
      li.append(group);
    }
    return li;
  }

  #nodeItem(node: CauseNode, level: number, i: number, n: number, lay: CausesLayout): HTMLLIElement {
    const L = this.#labels;
    const key = `n:${node.id}`;
    const kids = causeChildren(this.#idx, node.id);
    const draftHere = this.#draft?.parent === node.id;
    const id = `${this.#uid}-n${node.id.replace(/[^\w-]/g, "_")}`;
    const active = this.#active === key;
    const temp = this.#isTemp(node.id);
    const ev = node.evidence ?? 0;
    const li = h("li", {
      role: "treeitem",
      class: "nx-causes__item",
      "data-key": key,
      "aria-level": level,
      "aria-posinset": i + 1,
      "aria-setsize": n,
      "aria-labelledby": `${id}-a`,
      "aria-describedby": `${id}-q ${id}-s`,
      "aria-selected": String(active),
      "aria-expanded": kids.length || draftHere ? "true" : null,
      "aria-busy": temp ? "true" : null,
      tabindex: this.#tabKey === key ? 0 : -1,
    });
    const cls = ["nx-causes__card", node.root ? "is-root" : "", ev ? "" : "is-hypothesis", active ? "is-active" : "", temp ? "is-busy" : ""].filter(Boolean).join(" ");
    const card = h("div", { class: cls, "data-key": key });
    this.#place(card, lay.boxes.get(key));
    if (this.#edit?.id === node.id && !this.readonly && !this.disabled) {
      card.classList.add("is-editing");
      card.append(this.#editor(this.#edit.question, this.#edit.answer, `${id}-a`));
      card.prepend(h("span", { class: "nx-causes__sr", id: `${id}-q` }, node.question), h("span", { class: "nx-causes__sr", id: `${id}-s` }));
    } else {
      const state = h("p", { class: "nx-causes__state", id: `${id}-s` });
      if (node.root) state.append(h("span", { class: "nx-causes__tag is-root" }, glyph(G.root), L.isRoot));
      state.append(h("span", { class: `nx-causes__tag${ev ? " is-ev" : ""}` }, ev ? (ev === 1 ? L.evidenceOne : fill(L.evidenceMany, { n: ev })) : L.hypothesis));
      if (temp) state.append(h("span", { class: "nx-causes__tag is-saving" }, L.saving));
      card.append(h("p", { class: "nx-causes__q", id: `${id}-q` }, node.question), h("p", { class: "nx-causes__a", id: `${id}-a`, title: node.answer.length > 90 ? node.answer : null }, node.answer), state);
      if (node.author) card.append(h("p", { class: "nx-causes__by" }, fill(L.by, { name: node.author })));
      if (active) card.append(this.#actions(node));
    }
    const err = this.#errors.get(key);
    if (err) card.append(h("p", { class: "nx-causes__error", role: "alert" }, err));
    li.append(card);
    this.#items.set(key, li);
    if (kids.length || draftHere) {
      const group = h("ul", { role: "group", class: "nx-causes__group" });
      kids.forEach((k, j) => group.append(this.#nodeItem(k, level + 1, j, kids.length, lay)));
      if (draftHere) group.append(this.#draftItem(lay));
      li.append(group);
    }
    return li;
  }

  /** Las acciones del nodo enfocado. */
  #actions(node: CauseNode): HTMLElement {
    const L = this.#labels;
    const bar = h("div", { class: "nx-causes__acts" });
    if (this.disabled || this.#isTemp(node.id)) return bar;
    const leaf = isCauseLeaf(this.#idx, node.id);
    if (!this.readonly) bar.append(this.#btn("next", L.next, G.next, { disabled: causeDepth(this.#idx, node.id) >= this.maxDepth }));
    bar.append(this.#btn("evidence", L.evidence, G.clip));
    if (!this.readonly && leaf) bar.append(this.#btn("root", L.root, G.root, { "aria-pressed": String(!!node.root) }));
    if (!this.readonly) bar.append(this.#btn("edit", L.edit, G.edit), this.#btn("remove", L.remove, G.trash, { class: "nx-causes__btn is-danger" }));
    return bar;
  }

  #editor(question: string, answer: string, answerId?: string): HTMLElement {
    const L = this.#labels;
    const q = h("input", { class: "nx-causes__qin", "data-f": "q", "aria-label": L.question, maxlength: 500 });
    q.value = question;
    const a = h("textarea", { class: "nx-causes__ain", "data-f": "a", "aria-label": L.answer, placeholder: L.answerPlaceholder, rows: 3, maxlength: 2000, id: answerId ?? null });
    a.value = answer;
    return h("div", { class: "nx-causes__editor" }, q, a, h("div", { class: "nx-causes__acts" }, h("button", { type: "button", class: "nx-causes__btn is-primary", "data-a": "save", disabled: !answer.trim() }, L.save), h("button", { type: "button", class: "nx-causes__btn", "data-a": "cancel" }, L.cancel)));
  }

  #draftItem(lay: CausesLayout): HTMLLIElement {
    const d = this.#draft!;
    const li = h("li", { class: "nx-causes__item is-draft", role: "none", "data-key": "d" });
    const card = h("div", { class: "nx-causes__card is-draft is-editing", "data-key": "d" }, this.#editor(d.question, d.answer));
    this.#place(card, lay.boxes.get("d"));
    const err = this.#errors.get(d.parent ? `n:${d.parent}` : `c:${d.category}`);
    if (err) card.append(h("p", { class: "nx-causes__error", role: "alert" }, err));
    li.append(card);
    return li;
  }

  /** Lo que tenía el foco dentro del componente. */
  #focused(): Focus | undefined {
    const a = document.activeElement as HTMLElement | null;
    if (!a || !this.contains(a)) return undefined;
    const key = a.closest<HTMLElement>("[data-key]")?.dataset.key;
    if (a.dataset.view) return { key: "", part: `view:${a.dataset.view}` };
    if (!key) return undefined;
    if (a.getAttribute("role") === "treeitem") return { key, part: "item" };
    if (a.dataset.f) {
      const t = a as HTMLInputElement;
      return { key, part: a.dataset.f, start: t.selectionStart, end: t.selectionEnd };
    }
    if (a.dataset.a) return { key, part: `a:${a.dataset.a}` };
    return { key, part: "item" };
  }

  #refocus(f: Focus): void {
    if (f.part.startsWith("view:")) return this.#views.querySelector<HTMLElement>(`[data-view="${f.part.slice(5)}"]`)?.focus();
    const scope = f.key === "d" ? this.#stage.querySelector<HTMLElement>('[data-key="d"]') : this.#items.get(f.key);
    if (!scope) return;
    let el: HTMLElement | null = null;
    if (f.part === "item") el = scope.getAttribute("role") === "treeitem" ? scope : null;
    else if (f.part.startsWith("a:")) el = scope.querySelector<HTMLElement>(`:scope > .nx-causes__card [data-a="${f.part.slice(2)}"]`) ?? scope;
    else el = scope.querySelector<HTMLElement>(`[data-f="${f.part}"]`) ?? scope;
    if (!el) return;
    if (el.getAttribute("role") === "treeitem") this.#tabTo(el);
    el.focus({ preventScroll: true });
    const t = el as HTMLInputElement;
    if (f.part !== "item" && "value" in t && typeof t.setSelectionRange === "function") {
      const end = t.value.length;
      try {
        t.setSelectionRange(f.start ?? end, f.end ?? end);
      } catch {
        /* sin selección */
      }
    }
    this.#reveal(el);
  }

  /** Lleva a la vista la tarjeta del elemento (el `<li>` no tiene caja propia: sus tarjetas están ubicadas). */
  #reveal(el: HTMLElement): void {
    const card = el.closest<HTMLElement>(".nx-causes__card") ?? el.querySelector<HTMLElement>(":scope > .nx-causes__card");
    card?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }

  #tabTo(li: HTMLElement): void {
    for (const it of this.#items.values()) if (it !== li && it.tabIndex === 0) it.tabIndex = -1;
    li.tabIndex = 0;
    this.#tabKey = li.dataset.key ?? "";
  }

  /**
   * Cambia el enfocado EN SU LUGAR (sin repintar): el foco itinerante, la clase, las acciones del
   * nodo y los botones de la categoría. Un clic sobre un botón de otra tarjeta llega a su botón.
   */
  #setActive(key: string | null, focus: boolean): void {
    const prev = this.#active;
    if (prev !== key) {
      this.#active = key;
      const old = prev ? this.#items.get(prev) : undefined;
      const now = key ? this.#items.get(key) : undefined;
      if (old) this.#paintActive(old, false);
      if (now) this.#paintActive(now, true);
      if (now) this.#tabTo(now);
      this.#announce();
    }
    const li = key ? this.#items.get(key) : undefined;
    if (focus && li) {
      li.focus({ preventScroll: true });
      this.#reveal(li);
    }
  }

  #paintActive(li: HTMLElement, on: boolean): void {
    li.setAttribute("aria-selected", String(on));
    const card = li.querySelector<HTMLElement>(":scope > .nx-causes__card");
    if (!card) return;
    card.classList.toggle("is-active", on);
    const key = li.dataset.key ?? "";
    if (key.startsWith("c:")) {
      for (const b of card.querySelectorAll<HTMLElement>("[data-a]")) if (!card.classList.contains("is-editing")) b.tabIndex = on ? 0 : -1;
      return;
    }
    if (card.classList.contains("is-editing")) return;
    card.querySelector(":scope > .nx-causes__acts")?.remove();
    const node = this.#idx.byId.get(key.slice(2));
    if (on && node) {
      const err = card.querySelector(":scope > .nx-causes__error");
      card.insertBefore(this.#actions(node), err);
    }
  }

  // ---------------------------------------------------------------- interacción

  #onFocusIn(e: FocusEvent): void {
    const li = (e.target as Element).closest?.<HTMLElement>("[role=treeitem]");
    if (!li || !this.contains(li)) return;
    const key = li.dataset.key ?? null;
    if (key && key !== this.#active) this.#setActive(key, false);
  }

  #onInput(e: Event): void {
    const t = e.target as HTMLInputElement | HTMLTextAreaElement;
    const f = t.dataset?.f;
    if (!f) return;
    const card = t.closest<HTMLElement>("[data-key]");
    if (f === "reason" && this.#dismissing) {
      this.#dismissing.reason = t.value;
      card?.querySelector<HTMLButtonElement>('[data-a="dismiss-ok"]')?.toggleAttribute("disabled", !t.value.trim());
      return;
    }
    const target = card?.dataset.key === "d" ? this.#draft : this.#edit;
    if (!target) return;
    if (f === "q") target.question = t.value;
    if (f === "a") {
      target.answer = t.value;
      card?.querySelector<HTMLButtonElement>('[data-a="save"]')?.toggleAttribute("disabled", !t.value.trim());
    }
  }

  #onClick(e: MouseEvent): void {
    const t = e.target as Element;
    const viewBtn = t.closest?.<HTMLElement>("[data-view]");
    if (viewBtn && this.#views.contains(viewBtn)) {
      const v = viewBtn.dataset.view as CausesView;
      if (v !== this.view) {
        this.view = v;
        this.#emit("view", { view: v });
      }
      return;
    }
    const b = t.closest?.<HTMLButtonElement>("button[data-a]");
    const key = t.closest?.<HTMLElement>("[data-key]")?.dataset.key;
    if (b && key && !b.disabled) return void this.#act(b.dataset.a!, key, b);
    // Un clic en la tarjeta (fuera de sus controles) la enfoca.
    if (key && key !== "d" && !t.closest("input, textarea, button, a")) this.#setActive(key, true);
  }

  #onDblClick(e: MouseEvent): void {
    const t = e.target as Element;
    const key = t.closest?.<HTMLElement>("[data-key]")?.dataset.key;
    if (key?.startsWith("n:") && t.closest(".nx-causes__a, .nx-causes__q")) this.#startEdit(key.slice(2));
  }

  #act(a: string, key: string, origin: Element): void {
    const id = key.slice(2);
    const node = key.startsWith("n:") ? this.#idx.byId.get(id) : undefined;
    switch (a) {
      case "next":
        if (node) this.#draftAt(key);
        return;
      case "evidence":
        if (node) this.#emit("evidence", { node: { ...node } });
        return;
      case "root":
        if (node && isCauseLeaf(this.#idx, node.id)) this.#mutate({ op: "root", id: node.id, root: !node.root }, key);
        return;
      case "edit":
        if (node) this.#startEdit(node.id);
        return;
      case "remove":
        if (node) void this.#remove(node, origin);
        return;
      case "open":
        this.#draftAt(key);
        return;
      case "dismiss":
        if (this.readonly || this.disabled) return;
        this.#dismissing = { category: id, reason: "" };
        this.#draft = this.#draft?.category === id && !this.#draft.parent ? null : this.#draft;
        this.#render({ key, part: "reason" });
        return;
      case "dismiss-ok": {
        const reason = this.#dismissing?.reason.trim();
        if (!reason) return;
        this.#dismissing = null;
        this.#mutate({ op: "dismiss", category: id, reason }, key);
        this.#refocusItem(key);
        return;
      }
      case "dismiss-cancel":
        this.#dismissing = null;
        this.#render({ key, part: "item" });
        return;
      case "reconsider":
        this.#mutate({ op: "undismiss", category: id }, key);
        return;
      case "save":
        return this.#save(key);
      case "cancel":
        return this.#cancel(key);
    }
  }

  #refocusItem(key: string): void {
    const li = this.#items.get(key);
    if (li) (this.#tabTo(li), li.focus({ preventScroll: true }));
  }

  #startEdit(id: string): void {
    const node = this.#idx.byId.get(id);
    if (!node || this.readonly || this.disabled || this.#isTemp(id)) return;
    this.#edit = { id, question: node.question, answer: node.answer };
    this.#draft = null;
    this.#dismissing = null;
    this.#active = `n:${id}`;
    this.#render({ key: `n:${id}`, part: "a" });
    this.#announce();
  }

  #save(key: string): void {
    if (key === "d") {
      const d = this.#draft;
      if (!d) return;
      const answer = d.answer.trim();
      if (!answer) return void this.#stage.querySelector<HTMLElement>('[data-key="d"] [data-f="a"]')?.focus();
      this.#draft = null;
      const op: CausesOp = { op: "add", category: d.category, answer, ...(d.parent ? { parent: d.parent } : null), ...(d.question.trim() ? { question: d.question.trim() } : null) };
      if (!this.#mutate(op, d.parent ? `n:${d.parent}` : `c:${d.category}`)) {
        this.#draft = d;
        return;
      }
      if (this.#active) this.#refocusItem(this.#active);
      return;
    }
    const ed = this.#edit;
    const node = ed && this.#idx.byId.get(ed.id);
    if (!ed || !node) return;
    const answer = ed.answer.trim();
    if (!answer) return;
    this.#edit = null;
    const question = ed.question.trim();
    const op: Extract<CausesOp, { op: "update" }> = { op: "update", id: node.id };
    if (question !== node.question) op.question = question;
    if (answer !== node.answer) op.answer = answer;
    if (op.question === undefined && op.answer === undefined) return this.#render({ key, part: "item" });
    if (!this.#mutate(op, key)) {
      this.#edit = ed;
      return;
    }
    this.#refocusItem(key);
  }

  #cancel(key: string): void {
    const back = key === "d" ? (this.#draft?.parent ? `n:${this.#draft.parent}` : this.#draft ? `c:${this.#draft.category}` : null) : key;
    if (key === "d") this.#draft = null;
    else this.#edit = null;
    if (back) this.#active = back;
    this.#render(back ? { key: back, part: "item" } : undefined);
    this.#announce();
  }

  async #remove(node: CauseNode, origin: Element | null): Promise<void> {
    if (this.readonly || this.disabled || this.#isTemp(node.id)) return;
    const L = this.#labels;
    const n = causeDescendants(this.#idx, node.id).size;
    const after = node.parent ? `n:${node.parent}` : `c:${node.category}`;
    const { nxConfirm } = await import("../confirm/index");
    const ok = await nxConfirm({ heading: L.removeTitle, message: fill(n ? L.removeMessageMany : L.removeMessage, { answer: short(node.answer), n }), confirmLabel: L.remove, cancelLabel: L.cancel, hold: 0, origin });
    if (!ok || !this.#idx.byId.has(node.id)) return;
    if (this.#mutate({ op: "remove", id: node.id }, after, after)) this.#refocusItem(after);
  }

  /** Teclado: el árbol (foco itinerante y atajos) y el editor (Ctrl/⌘+Enter guarda, Esc cancela). */
  #onKey(e: KeyboardEvent): void {
    const t = e.target as HTMLElement;
    const f = t.dataset?.f;
    if (f) {
      const key = t.closest<HTMLElement>("[data-key]")?.dataset.key ?? "";
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (f === "reason") return this.#act("dismiss-cancel", key, t);
        return this.#cancel(key);
      }
      if (e.key === "Enter" && f === "reason") {
        e.preventDefault();
        return this.#act("dismiss-ok", key, t);
      }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        return this.#save(key);
      }
      if (e.key === "Enter" && f === "q") {
        e.preventDefault();
        t.closest(".nx-causes__editor")?.querySelector<HTMLElement>('[data-f="a"]')?.focus();
      }
      return;
    }
    if (t.getAttribute("role") !== "treeitem" || this.#drag?.on) return;
    const key = t.dataset.key ?? "";
    const isNode = key.startsWith("n:");
    const node = isNode ? this.#idx.byId.get(key.slice(2)) : undefined;
    const go = (k: string | null | undefined) => {
      if (!k) return;
      e.preventDefault();
      this.#setActive(k, true);
    };
    const sibs = (): string[] => (node ? causeChildren(this.#idx, node.parent ?? null, node.category).map((n) => `n:${n.id}`) : this.#data.categories.map((c) => `c:${c.id}`));
    const plain = !e.ctrlKey && !e.metaKey && !e.altKey;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        const s = sibs();
        const i = s.indexOf(key) + (e.key === "ArrowDown" ? 1 : -1);
        return go(s[i]);
      }
      case "Home":
        return go(sibs()[0]);
      case "End": {
        const s = sibs();
        return go(s[s.length - 1]);
      }
      case "ArrowRight": {
        const kids = node ? causeChildren(this.#idx, node.id) : causeChildren(this.#idx, null, key.slice(2));
        return go(kids[0] ? `n:${kids[0].id}` : null);
      }
      case "ArrowLeft":
        return go(node ? (node.parent ? `n:${node.parent}` : `c:${node.category}`) : null);
      case "Enter":
        if (!plain) return;
        e.preventDefault();
        if (node) return this.#startEdit(node.id);
        this.#draftAt(key);
        return;
      case "Insert":
      case "n":
      case "N":
        if (!plain && e.key !== "Insert") return;
        e.preventDefault();
        this.#draftAt(key);
        return;
      case "r":
      case "R":
        if (!plain || !node) return;
        e.preventDefault();
        if (isCauseLeaf(this.#idx, node.id)) this.#mutate({ op: "root", id: node.id, root: !node.root }, key);
        return;
      case "Delete":
        if (!node) return;
        e.preventDefault();
        void this.#remove(node, t);
        return;
    }
  }

  // ---------------------------------------------------------------- arrastrar

  #down(e: PointerEvent): void {
    const t = e.target as Element;
    const card = t.closest?.<HTMLElement>(".nx-causes__card");
    const key = card?.dataset.key;
    if (e.button !== 0 || !card || !key?.startsWith("n:") || this.#drag || this.readonly || this.disabled) return;
    if (t.closest("button, input, textarea, a, select") || card.classList.contains("is-editing") || this.#isTemp(key.slice(2))) return;
    const r = card.getBoundingClientRect();
    const d: Drag = { id: key.slice(2), card, pid: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false, touch: e.pointerType === "touch", timer: 0, raf: 0, dx: e.clientX - r.left, dy: e.clientY - r.top };
    this.#drag = d;
    if (d.touch) d.timer = window.setTimeout(() => this.#drag === d && this.#startDrag(e.clientX, e.clientY), PRESS_MS);
    addEventListener("pointermove", this.#onMove, { passive: false });
    addEventListener("pointerup", this.#onUp);
    addEventListener("pointercancel", this.#onCancel);
    addEventListener("keydown", this.#onDragKey, true);
  }

  #onMove = (e: PointerEvent): void => {
    const d = this.#drag;
    if (!d || e.pointerId !== d.pid) return;
    if (!d.on) {
      const far = Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > SLOP;
      if (far && d.touch) return this.#endDrag(false);
      if (!far) return;
      this.#startDrag(e.clientX, e.clientY);
    }
    e.preventDefault();
    this.#track(e.clientX, e.clientY);
  };
  #onUp = (e: PointerEvent): void => {
    if (this.#drag && e.pointerId === this.#drag.pid) {
      if (this.#drag.on) this.#track(e.clientX, e.clientY);
      this.#endDrag(true);
    }
  };
  #onCancel = (e: PointerEvent): void => {
    if (this.#drag && e.pointerId === this.#drag.pid) this.#endDrag(false);
  };
  #onDragKey = (e: KeyboardEvent): void => {
    if (e.key !== "Escape" || !this.#drag?.on) return;
    e.preventDefault();
    e.stopPropagation();
    this.#endDrag(false);
  };

  #startDrag(x: number, y: number): void {
    const d = this.#drag!;
    d.on = true;
    const ghost = d.card.cloneNode(true) as HTMLElement;
    ghost.className = "nx-causes__card nx-causes__ghost";
    ghost.removeAttribute("data-key");
    for (const el of ghost.querySelectorAll("[id]")) el.removeAttribute("id");
    ghost.querySelector(".nx-causes__acts")?.remove();
    ghost.setAttribute("aria-hidden", "true");
    const r = d.card.getBoundingClientRect();
    if (r.width) ghost.style.inlineSize = `${r.width}px`;
    d.ghost = ghost;
    this.append(ghost);
    d.card.setAttribute("data-lifted", "");
    this.setAttribute("data-dragging", "");
    getSelection?.()?.removeAllRanges();
    // Cerca de un borde, el lienzo se desplaza solo: el destino puede estar fuera de la vista.
    const tick = () => {
      if (this.#drag !== d) return;
      const r = this.#stage.getBoundingClientRect();
      const sx = edge(d.x, r.left, r.right);
      const sy = edge(d.y, r.top, r.bottom);
      const x0 = this.#stage.scrollLeft;
      const y0 = this.#stage.scrollTop;
      if (sx) this.#stage.scrollLeft += sx;
      if (sy) this.#stage.scrollTop += sy;
      if (this.#stage.scrollLeft !== x0 || this.#stage.scrollTop !== y0) this.#track(d.x, d.y);
      d.raf = requestAnimationFrame(tick);
    };
    if (typeof requestAnimationFrame === "function") d.raf = requestAnimationFrame(tick);
    this.#track(x, y);
  }

  /** La sombra sigue al puntero; la tarjeta debajo dice si se puede soltar ahí. */
  #track(x: number, y: number): void {
    const d = this.#drag!;
    d.x = x;
    d.y = y;
    if (d.ghost) d.ghost.style.transform = `translate(${x - d.dx}px, ${y - d.dy}px)`;
    const under = (typeof document.elementFromPoint === "function" ? document.elementFromPoint(x, y) : null)?.closest?.<HTMLElement>(".nx-causes__card[data-key]");
    const over = under && this.contains(under) && under !== d.card ? under : undefined;
    if (over === d.over) return;
    d.over?.removeAttribute("data-drop");
    d.over = over;
    d.ok = false;
    d.target = undefined;
    if (!over) return;
    const key = over.dataset.key!;
    if (key === "d") return;
    const parent = key.startsWith("n:") ? key.slice(2) : null;
    const node = parent ? this.#idx.byId.get(parent) : undefined;
    const category = node ? node.category : key.slice(2);
    d.ok = (!parent || !this.#isTemp(parent)) && canMove(this.#idx, d.id, parent, category, this.maxDepth, this.#data.categories);
    d.target = key;
    over.setAttribute("data-drop", d.ok ? "ok" : "no");
  }

  #endDrag(drop: boolean): void {
    const d = this.#drag;
    if (!d) return;
    this.#drag = null;
    clearTimeout(d.timer);
    if (d.raf) cancelAnimationFrame(d.raf);
    removeEventListener("pointermove", this.#onMove);
    removeEventListener("pointerup", this.#onUp);
    removeEventListener("pointercancel", this.#onCancel);
    removeEventListener("keydown", this.#onDragKey, true);
    if (!d.on) return;
    d.ghost?.remove();
    d.over?.removeAttribute("data-drop");
    d.card.removeAttribute("data-lifted");
    this.removeAttribute("data-dragging");
    // El clic que sigue a soltar no enfoca la tarjeta de abajo.
    const swallow = (e: Event) => (e.stopPropagation(), e.preventDefault());
    addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => removeEventListener("click", swallow, { capture: true }), 0);
    if (!drop || !d.target) return;
    if (!d.ok) return this.#say(this.#labels.noDrop);
    const parent = d.target.startsWith("n:") ? d.target.slice(2) : null;
    const category = parent ? this.#idx.byId.get(parent)!.category : d.target.slice(2);
    if (this.#mutate({ op: "move", id: d.id, parent, category }, `n:${d.id}`, `n:${d.id}`)) {
      this.#say(this.#labels.moved);
      this.#refocusItem(`n:${d.id}`);
    }
  }
}

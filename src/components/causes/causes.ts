/**
 * `<nx-causes>`: el mapa de causas. Un árbol de porqués agrupado por categorías (espina de pescado
 * + cinco porqués) que se edita en su lugar, con dos vistas de los mismos datos: el árbol horizontal
 * (el problema a la izquierda, las categorías y las cadenas de porqués hacia la derecha) y la espina
 * de pescado (que se carga con `import()` al pasar a ella). Más angosto que 640 px, las dos caen a un
 * esquema vertical por categoría: es el mismo DOM, y el CSS deja de ubicar las tarjetas.
 *
 * Cada nodo es una tarjeta con la pregunta, la respuesta y su estado («Causa raíz», «N evidencias» o
 * «Hipótesis»; con `no-evidence`, nada de evidencia: ni el estado, ni el borde punteado, ni el
 * botón, ni las cifras de la cabecera). El árbol es un `role="tree"` con foco itinerante; el nodo enfocado enseña sus
 * acciones. «Siguiente porqué» abre una tarjeta borrador hija con la pregunta propuesta
 * (`nextQuestion`), arrastrar un nodo sobre otro lo vuelve su hijo y sobre una categoría, primer
 * porqué de ella (nunca sobre algo que cuelga de él: `canMove`).
 *
 * Dos métodos: `categories` (por defecto, el de arriba: 6M / espina de pescado, y un porqué puede ir
 * en varias categorías: se pinta en cada una, con «También en …») y `whys` (los 5 porqués: una sola
 * cadena del problema a la causa raíz, sin categorías, en un esquema vertical a todo lo ancho).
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
  catValue,
  causeChildren,
  causeCounts,
  causeDepth,
  causeDescendants,
  causeParent,
  cleanCauses,
  findAddedNode,
  indexCauses,
  isCauseLeaf,
  movedCats,
  newCauseId,
  nextQuestion,
  remapCauseOp,
  rootChain,
  spotKey,
  spotOf,
  treeLayout,
  type CauseBox,
  type CauseDraftSpot,
  type CauseIndex,
  type CausesLayout,
} from "./logic";
import type { CauseCategory, CauseNode, CausesData, CausesErrorDetail, CausesLabels, CausesMethod, CausesOp, CausesSelectDetail, CausesView } from "./types";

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
  dismissReasonOptional: "Motivo (opcional)",
  dismissed: "Descartada: {reason}",
  notApplicable: "No aplica",
  alsoIn: "También en {categories}",
  appliesTo: "Va en",
  removeAlso: "También sale de {categories}.",
  firstWhy: "Primer porqué",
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
  also: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
};

/** `key`: junto a qué va un error. `place`: en qué categoría queda enfocado el nodo después. */
type Pending = { op: CausesOp; temp?: string; key: string; place?: string };
/** `category`: la categoría de la tarjeta donde se abrió; `cats`: las que lleva el porqué nuevo. */
type Draft = CauseDraftSpot & { cats: string[]; question: string; answer: string };
/** `key`: la tarjeta (de las de ese porqué) donde se edita. */
type Edit = { id: string; key: string; cats: string[]; question: string; answer: string };
type Drag = { id: string; from: string; card: HTMLElement; pid: number; x0: number; y0: number; x: number; y: number; on: boolean; touch: boolean; timer: number; raf: number; ghost?: HTMLElement; dx: number; dy: number; over?: HTMLElement; ok?: boolean; target?: string };
/** Qué tenía el foco antes de repintar, para devolverlo. */
type Focus = { key: string; part: string; start?: number | null; end?: number | null; value?: string };

let uid = 0;
const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in o ? String(o[k]) : m));
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));
const short = (s: string, n = 80) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
/** Arrastrando cerca de un borde del lienzo, cuánto se desplaza por cuadro (px; negativo hacia atrás). */
const edge = (p: number, lo: number, hi: number, zone = 48, max = 16) => (hi <= lo ? 0 : p < lo + zone ? -Math.ceil(((lo + zone - p) / zone) * max) : p > hi - zone ? Math.ceil(((p - (hi - zone)) / zone) * max) : 0);

export class NxCauses extends Base {
  static observedAttributes = ["causes", "endpoint", "method", "view", "fixed-view", "optional-reason", "no-evidence", "readonly", "disabled", "max-depth", "locale", "labels"];
  static {
    attrProps(this, ["endpoint", "locale"]);
  }
  /** `POST {endpoint}` `{op, …}` → `{causes}`. Mismo origen (o `allowOrigins`). Sin él, todo es local. */
  declare endpoint: string | null;
  /** Para la minúscula de la pregunta propuesta; sin él, el `lang` más cercano. */
  declare locale: string | null;

  /** El mapa tal como llegó (para limpiarlo otra vez si cambia `method`). */
  #raw: unknown = null;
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
  /** Las tarjetas del camino a una causa raíz (claves sin `n:`), del último pintado. */
  #chain = new Set<string>();
  #life?: AbortController;
  #live = false;
  #built = false;
  #queued = false;
  #uid = `nx-causes${++uid}`;
  /** Para los `id` de cada tarjeta (un porqué de varias categorías tiene varias). */
  #seq = 0;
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
    this.#raw = v;
    this.#confirmed = cleanCauses(v, this.method);
    this.#recompute();
    this.#schedule();
  }
  /** `categories` (por defecto: 6M / espina de pescado) o `whys` (los 5 porqués: una sola cadena). */
  get method(): CausesMethod {
    return this.getAttribute("method") === "whys" ? "whys" : "categories";
  }
  set method(v: CausesMethod | null | undefined) {
    setAttr(this, "method", v === "whys" ? "whys" : null);
  }
  /** Sin el conmutador árbol / espina: se ve siempre en `view`. */
  get fixedView(): boolean {
    return boolAttr(this, "fixed-view");
  }
  set fixedView(v: boolean) {
    this.toggleAttribute("fixed-view", !!v);
  }
  /** «Descartar» una categoría sin escribir el motivo: sin él, dice «No aplica». */
  get optionalReason(): boolean {
    return boolAttr(this, "optional-reason");
  }
  set optionalReason(v: boolean) {
    this.toggleAttribute("optional-reason", !!v);
  }
  /** Sin evidencia (un análisis que no la pide): ni «N evidencias» / «Hipótesis» en las tarjetas,
   *  ni su borde punteado, ni el botón «Evidencia», ni esas cifras en la cabecera. */
  get noEvidence(): boolean {
    return boolAttr(this, "no-evidence");
  }
  set noEvidence(v: boolean) {
    this.toggleAttribute("no-evidence", !!v);
  }
  get #whys(): boolean {
    return this.method === "whys";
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
    return (this.#active && spotOf(this.#idx, this.#active)?.id) ?? null;
  }

  // ---------------------------------------------------------------- API

  /**
   * Abre la tarjeta borrador hija de `parentId` (un nodo) con la pregunta propuesta, o `question`,
   * y el foco en la respuesta. Con el `id` de una categoría, el borrador es un primer porqué de ella.
   * En `whys`, un `id` que no es de un nodo (el del problema) abre el primer porqué, si no hay.
   * `false` si no se puede (solo lectura, la rama llegó a `max-depth`, no existe).
   */
  draftChild(parentId: string, question?: string): boolean {
    return this.#draftAt(this.#idx.byId.has(parentId) ? this.#nodeKey(parentId) : this.#whys ? "p" : `c:${parentId}`, question);
  }

  /** La tarjeta de un porqué: la enfocada si es de él (puede estar en varias categorías), si no la primera. */
  #nodeKey(id: string): string {
    return this.#active && spotOf(this.#idx, this.#active)?.id === id ? this.#active : `n:${id}`;
  }
  /** La tarjeta de un porqué en una categoría, o la primera si no está en ella; `null` si ya no existe. */
  #land(id: string, category?: string): string | null {
    const cats = this.#idx.cats.get(id);
    if (!cats) return null;
    return spotKey(this.#idx, id, category !== undefined && cats.includes(category) ? category : cats[0]);
  }
  /** Junto a qué va el error de una operación hecha desde una tarjeta: el porqué (cualquiera de sus tarjetas). */
  #errKey(key: string): string {
    const s = spotOf(this.#idx, key);
    return s ? `n:${s.id}` : key;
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
    const spot = spotOf(this.#idx, key);
    const node = spot ? this.#idx.byId.get(spot.id) : undefined;
    const asked = typeof question === "string";
    let d: Draft;
    if (node) {
      if (causeDepth(this.#idx, node.id, spot!.category) >= this.maxDepth) {
        this.#say(fill(L.maxDepth, { n: this.maxDepth }));
        return false;
      }
      // Los 5 porqués son una sola cadena: el siguiente va solo después del último.
      if (this.#whys && !isCauseLeaf(this.#idx, node.id)) return false;
      d = { parent: node.id, category: spot!.category, cats: this.#whys ? [] : [...this.#idx.cats.get(node.id)!], question: asked ? question : nextQuestion(node.answer, L.nextQuestion, resolveLocale(this)), answer: "" };
    } else if (key === "p") {
      if (!this.#whys || causeChildren(this.#idx, null, "").length) return false;
      d = { parent: null, category: "", cats: [], question: asked ? question : nextQuestion(this.#data.problem.title, L.nextQuestion, resolveLocale(this)), answer: "" };
    } else {
      if (!key.startsWith("c:") || this.#whys) return false;
      const cat = this.#data.categories.find((c) => c.id === id);
      if (!cat || cat.dismissed) return false;
      d = { parent: null, category: cat.id, cats: [cat.id], question: asked ? question : (cat.prompt ?? fill(L.firstQuestion, { category: cat.label })), answer: "" };
    }
    this.#draft = d;
    this.#edit = null;
    this.#dismissing = null;
    this.#render({ key: "d", part: "a" });
    return true;
  }

  /** Enfoca un nodo (o una categoría) por su `id`; `null` deja el mapa sin selección. */
  select(id: string | null): void {
    const key = id === null ? null : this.#idx.byId.has(id) ? this.#nodeKey(id) : !this.#whys && this.#data.categories.some((c) => c.id === id) ? `c:${id}` : undefined;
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
    if (name === "method" && old !== value) {
      // Otro método: el mismo mapa se limpia de nuevo (en `whys` los nodos no llevan categoría).
      this.#confirmed = cleanCauses(this.#raw, this.method);
      this.#draft = this.#edit = this.#dismissing = null;
      this.#recompute();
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
    if (this.#edit && !this.#exists(this.#edit.key)) this.#edit = null;
    const d = this.#draft;
    if (d && (d.parent ? !this.#idx.cats.get(d.parent)?.includes(d.category) : !this.#whys && !this.#data.categories.some((c) => c.id === d.category))) this.#draft = null;
  }
  #exists(key: string): boolean {
    const s = spotOf(this.#idx, key);
    if (s) return !!this.#idx.cats.get(s.id)?.includes(s.category);
    return !this.#whys && this.#data.categories.some((c) => `c:${c.id}` === key);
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
    const spot = key ? spotOf(this.#idx, key) : null;
    if (spot && this.#isTemp(spot.id)) return;
    this.#told = key;
    const node = spot ? this.#idx.byId.get(spot.id) : undefined;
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

  /**
   * Aplica (optimista) y envía una operación. `key` es la tarjeta junto a la que va un error;
   * `after`, la que queda enfocada; `place`, la categoría en la que queda enfocado el nodo de la
   * operación (el nuevo de un `add`, o el de un `update` o un `move`), si sigue en ella.
   */
  #mutate(op: CausesOp, key: string, after?: string | null, place?: string): boolean {
    if (this.readonly || this.disabled) return false;
    if (!this.#emit("op", { op }, true)) return false;
    const temp = op.op === "add" ? newCauseId() : undefined;
    key = this.#errKey(key);
    this.#errors.delete(key);
    const land = () => {
      const id = temp ?? (place !== undefined && "id" in op ? op.id : undefined);
      if (id !== undefined) this.#active = this.#land(id, place);
      else if (after !== undefined) this.#active = after;
    };
    if (!safeEndpoint(this.endpoint)) {
      this.#confirmed = applyCauseOp(this.#confirmed, op, temp);
      this.#recompute();
      land();
      this.#render(this.#keepItem());
      this.#announce();
      this.#emit("change", { causes: this.#data });
      return true;
    }
    this.#pending.push({ op, temp, key, place });
    this.#recompute();
    land();
    this.#render(this.#keepItem());
    this.#announce();
    void this.#flush();
    return true;
  }

  /** Si el foco estaba en el mapa, vuelve al enfocado tras repintar. */
  #keepItem(): Focus | undefined {
    return this.contains(document.activeElement) && this.#active ? { key: this.#active, part: "item" } : undefined;
  }

  async #post(op: CausesOp): Promise<{ raw: unknown; data: CausesData } | null> {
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
    return body && body.causes && typeof body.causes === "object" ? { raw: body.causes, data: cleanCauses(body.causes, this.method) } : null;
  }

  /** Envía en orden lo que está en camino, uno a la vez. */
  async #flush(): Promise<void> {
    if (this.#sending) return;
    this.#sending = true;
    try {
      while (this.#pending.length) {
        const p = this.#pending[0];
        let next: { raw: unknown; data: CausesData } | null = null;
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
          const wasTemp = !!p.temp && !!this.#active && spotOf(this.#idx, this.#active)?.id === p.temp;
          // Un porqué que no se guardó vuelve a su borrador: lo escrito no se pierde.
          if (p.op.op === "add" && !this.#draft) {
            const cats = p.op.category === undefined ? [] : Array.isArray(p.op.category) ? p.op.category : [p.op.category];
            this.#draft = { parent: p.op.parent ?? null, category: p.place ?? cats[0] ?? "", cats, question: p.op.question ?? "", answer: p.op.answer };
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
            const real = findAddedNode(this.#confirmed, next.data, p.op);
            if (real) this.#remap(p.temp, real);
          }
          this.#raw = next.raw;
          this.#confirmed = next.data;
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
    // La clave de una tarjeta del provisional (`n:<from>` o `n:<from>␟<categoría>`) pasa a nombrar el nuevo.
    const re = (k: string) => (k === `n:${from}` || k.startsWith(`n:${from}\u001f`) ? `n:${to}${k.slice(2 + from.length)}` : k);
    this.#pending = this.#pending.map((p) => ({ ...p, op: remapCauseOp(p.op, from, to), key: re(p.key) }));
    if (this.#active) this.#active = re(this.#active);
    if (this.#edit?.id === from) (this.#edit.id = to), (this.#edit.key = re(this.#edit.key));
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
    const evidence = this.noEvidence ? [] : [fill(L.withEvidence, { n: c.withEvidence }), c.hypotheses === 1 ? L.hypothesisOne : fill(L.hypothesisMany, { n: c.hypotheses })];
    const parts = [c.whys === 1 ? L.whyOne : fill(L.whyMany, { n: c.whys }), ...evidence, c.roots === 1 ? L.rootOne : fill(L.rootMany, { n: c.roots })];
    this.#counts.textContent = parts.join(" · ");
    const whys = this.#whys;
    const view = whys ? "tree" : this.view;
    this.#seq = 0;
    this.#views.setAttribute("aria-label", L.view);
    this.#views.hidden = whys || this.fixedView;
    this.#views.replaceChildren(
      ...(this.#views.hidden ? [] : (["tree", "fishbone"] as const).map((v) => h("button", { type: "button", class: "nx-causes__view", "data-view": v, "aria-pressed": String(v === view) }, glyph(v === "tree" ? G.tree : G.fish), h("span", null, v === "tree" ? L.viewTree : L.viewFishbone)))),
    );
    this.toggleAttribute("data-fishbone", view === "fishbone");
    this.toggleAttribute("data-whys", whys);
    if (whys) return this.#renderWhys(focus);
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
    const chain = (this.#chain = rootChain(this.#idx));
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

  /**
   * Los 5 porqués: el problema arriba y la cadena debajo, un porqué por renglón y a todo lo ancho
   * (el CSS no ubica nada: es el esquema del árbol). Sin porqués, el problema ofrece el primero.
   */
  #renderWhys(focus?: Focus): void {
    const L = this.#labels;
    const data = this.#data;
    if (this.#active && !this.#exists(this.#active)) this.#active = null;
    this.#items.clear();
    const roots = causeChildren(this.#idx, null, "");
    this.#chain = rootChain(this.#idx);
    const titleId = `${this.#uid}-title`;
    const p = data.problem;
    const can = !this.readonly && !this.disabled;
    const problem = h("div", { class: "nx-causes__problem", "data-key": "p" }, h("p", { class: "nx-causes__ptitle", id: titleId }, p.title || L.tree), p.detail ? h("p", { class: "nx-causes__pdetail" }, p.detail) : null);
    if (can && !roots.length && !this.#draft) problem.append(h("div", { class: "nx-causes__acts" }, this.#btn("first", L.firstWhy, G.next)));
    const err = this.#errors.get("p");
    if (err) problem.append(h("p", { class: "nx-causes__error", role: "alert" }, err));
    this.#tabKey = this.#active ?? (roots[0] ? spotKey(this.#idx, roots[0].id, "") : "");
    const canvas = h("div", { class: "nx-causes__canvas" }, problem);
    if (roots.length || this.#draft) {
      const tree = h("ul", { class: "nx-causes__tree", role: "tree", "aria-labelledby": titleId });
      roots.forEach((r, j) => tree.append(this.#nodeItem(r, 1, j, roots.length, null, "")));
      if (this.#draft?.parent === null) tree.append(this.#draftItem(null));
      canvas.append(tree);
    }
    this.#stage.replaceChildren(canvas);
    if (focus) this.#refocus(focus);
  }

  #tabKey = "";

  #place(el: HTMLElement, b: CauseBox | undefined | null): void {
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
      card.append(h("p", { class: "nx-causes__why" }, cat.dismissed.reason ? fill(L.dismissed, { reason: cat.dismissed.reason }) : L.notApplicable));
      if (can) card.append(h("div", { class: "nx-causes__acts" }, this.#btn("reconsider", L.reconsider, G.undo, {}, active)));
    } else if (this.#dismissing?.category === cat.id && can) {
      const optional = this.optionalReason;
      const input = h("input", { class: "nx-causes__reason", "data-f": "reason", "aria-label": optional ? L.dismissReasonOptional : L.dismissReason, placeholder: optional ? L.dismissReasonOptional : L.dismissReason, maxlength: 500 });
      input.value = this.#dismissing.reason;
      card.append(input, h("div", { class: "nx-causes__acts" }, h("button", { type: "button", class: "nx-causes__btn is-primary", "data-a": "dismiss-ok", disabled: !optional && !this.#dismissing.reason.trim() }, L.dismiss), h("button", { type: "button", class: "nx-causes__btn", "data-a": "dismiss-cancel" }, L.cancel)));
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
      roots.forEach((r, j) => group.append(this.#nodeItem(r, 2, j, roots.length, lay, cat.id)));
      if (draftHere) group.append(this.#draftItem(lay));
      li.append(group);
    }
    return li;
  }

  /** La tarjeta de un porqué en una categoría (`""` sin categorías) y lo que cuelga de él ahí. */
  #nodeItem(node: CauseNode, level: number, i: number, n: number, lay: CausesLayout | null, cat: string): HTMLLIElement {
    const L = this.#labels;
    const key = spotKey(this.#idx, node.id, cat);
    const kids = causeChildren(this.#idx, node.id, cat);
    const draftHere = this.#draft?.parent === node.id && this.#draft.category === cat;
    const id = `${this.#uid}-n${++this.#seq}`;
    const active = this.#active === key;
    const temp = this.#isTemp(node.id);
    const ev = node.evidence ?? 0;
    const evidence = !this.noEvidence;
    const li = h("li", {
      role: "treeitem",
      class: `nx-causes__item${this.#chain.has(key.slice(2)) ? " is-chain" : ""}`,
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
    const cls = ["nx-causes__card", node.root ? "is-root" : "", ev || !evidence ? "" : "is-hypothesis", active ? "is-active" : "", temp ? "is-busy" : ""].filter(Boolean).join(" ");
    const card = h("div", { class: cls, "data-key": key });
    this.#place(card, lay?.boxes.get(key));
    if (this.#edit?.key === key && !this.readonly && !this.disabled) {
      card.classList.add("is-editing");
      card.append(this.#editor(this.#edit.question, this.#edit.answer, `${id}-a`, this.#edit.cats));
      card.prepend(h("span", { class: "nx-causes__sr", id: `${id}-q` }, node.question), h("span", { class: "nx-causes__sr", id: `${id}-s` }));
    } else {
      const state = h("p", { class: "nx-causes__state", id: `${id}-s` });
      if (node.root) state.append(h("span", { class: "nx-causes__tag is-root" }, glyph(G.root), L.isRoot));
      if (evidence) state.append(h("span", { class: `nx-causes__tag${ev ? " is-ev" : ""}` }, ev ? (ev === 1 ? L.evidenceOne : fill(L.evidenceMany, { n: ev })) : L.hypothesis));
      if (temp) state.append(h("span", { class: "nx-causes__tag is-saving" }, L.saving));
      // En varias categorías: dónde más está (es el mismo porqué; editarlo aquí lo cambia allá).
      const also = (this.#idx.cats.get(node.id) ?? []).filter((c) => c && c !== cat).map((c) => this.#category(c)?.label ?? c);
      if (also.length) state.append(h("span", { class: "nx-causes__tag is-also" }, glyph(G.also), fill(L.alsoIn, { categories: also.join(", ") })));
      // En la cadena de 5 porqués, el número de cada uno (el lector ya dice el nivel).
      const q = h("p", { class: "nx-causes__q", id: `${id}-q` }, this.#whys ? h("span", { class: "nx-causes__n", "aria-hidden": "true" }, String(level)) : null, node.question);
      card.append(q, h("p", { class: "nx-causes__a", id: `${id}-a`, title: node.answer.length > 90 ? node.answer : null }, node.answer), state);
      if (node.author) card.append(h("p", { class: "nx-causes__by" }, fill(L.by, { name: node.author })));
      if (active) card.append(this.#actions(node, cat));
    }
    const err = this.#errors.get(`n:${node.id}`);
    if (err) card.append(h("p", { class: "nx-causes__error", role: "alert" }, err));
    li.append(card);
    this.#items.set(key, li);
    if (kids.length || draftHere) {
      const group = h("ul", { role: "group", class: "nx-causes__group" });
      kids.forEach((k, j) => group.append(this.#nodeItem(k, level + 1, j, kids.length, lay, cat)));
      if (draftHere) group.append(this.#draftItem(lay));
      li.append(group);
    }
    return li;
  }

  /** Las acciones del nodo enfocado (en su tarjeta de la categoría `cat`). */
  #actions(node: CauseNode, cat: string): HTMLElement {
    const L = this.#labels;
    const bar = h("div", { class: "nx-causes__acts" });
    if (this.disabled || this.#isTemp(node.id)) return bar;
    const leaf = isCauseLeaf(this.#idx, node.id);
    // En los 5 porqués, «Siguiente porqué» solo en el último: la cadena es una sola.
    if (!this.readonly && (leaf || !this.#whys)) bar.append(this.#btn("next", L.next, G.next, { disabled: causeDepth(this.#idx, node.id, cat) >= this.maxDepth }));
    if (!this.noEvidence) bar.append(this.#btn("evidence", L.evidence, G.clip));
    if (!this.readonly && leaf) bar.append(this.#btn("root", L.root, G.root, { "aria-pressed": String(!!node.root) }));
    if (!this.readonly) bar.append(this.#btn("edit", L.edit, G.edit), this.#btn("remove", L.remove, G.trash, { class: "nx-causes__btn is-danger" }));
    return bar;
  }

  /**
   * El editor de un porqué: la pregunta, la respuesta y, con categorías, en cuáles va (casillas; al
   * menos una). Las casillas salen solo si hay más de una categoría donde se puede escribir.
   */
  #editor(question: string, answer: string, answerId?: string, cats?: string[]): HTMLElement {
    const L = this.#labels;
    const q = h("input", { class: "nx-causes__qin", "data-f": "q", "aria-label": L.question, maxlength: 500 });
    q.value = question;
    const a = h("textarea", { class: "nx-causes__ain", "data-f": "a", "aria-label": L.answer, placeholder: L.answerPlaceholder, rows: 3, maxlength: 2000, id: answerId ?? null });
    a.value = answer;
    const open = this.#whys ? [] : this.#data.categories.filter((c) => !c.dismissed || cats?.includes(c.id));
    const picks = cats && open.length > 1 ? cats : null;
    const pick = picks
      ? h(
          "div",
          { class: "nx-causes__cats", role: "group", "aria-label": L.appliesTo },
          h("span", { class: "nx-causes__cats-t", "aria-hidden": "true" }, L.appliesTo),
          ...open.map((c) => {
            const box = h("input", { type: "checkbox", "data-f": "cat", value: c.id });
            box.checked = picks.includes(c.id);
            return h("label", { class: "nx-causes__chip" }, box, h("span", null, c.label));
          }),
        )
      : null;
    return h("div", { class: "nx-causes__editor" }, q, a, pick, h("div", { class: "nx-causes__acts" }, h("button", { type: "button", class: "nx-causes__btn is-primary", "data-a": "save", disabled: !answer.trim() || (!!picks && !picks.length) }, L.save), h("button", { type: "button", class: "nx-causes__btn", "data-a": "cancel" }, L.cancel)));
  }

  #draftItem(lay: CausesLayout | null): HTMLLIElement {
    const d = this.#draft!;
    const li = h("li", { class: "nx-causes__item is-draft", role: "none", "data-key": "d" });
    const card = h("div", { class: "nx-causes__card is-draft is-editing", "data-key": "d" }, this.#editor(d.question, d.answer, undefined, this.#whys ? undefined : d.cats));
    this.#place(card, lay?.boxes.get("d"));
    const err = this.#errors.get(d.parent ? `n:${d.parent}` : this.#whys ? "p" : `c:${d.category}`);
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
      if (t.type === "checkbox") return { key, part: a.dataset.f, value: t.value };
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
    else if (f.value !== undefined) el = [...scope.querySelectorAll<HTMLInputElement>(`[data-f="${f.part}"]`)].find((x) => x.value === f.value) ?? scope;
    else el = scope.querySelector<HTMLElement>(`[data-f="${f.part}"]`) ?? scope;
    if (!el) return;
    if (el.getAttribute("role") === "treeitem") this.#tabTo(el);
    el.focus({ preventScroll: true });
    const t = el as HTMLInputElement;
    if (f.part !== "item" && f.value === undefined && "value" in t && typeof t.setSelectionRange === "function") {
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
    const spot = spotOf(this.#idx, key);
    const node = spot ? this.#idx.byId.get(spot.id) : undefined;
    if (on && node) {
      const err = card.querySelector(":scope > .nx-causes__error");
      card.insertBefore(this.#actions(node, spot!.category), err);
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
      card?.querySelector<HTMLButtonElement>('[data-a="dismiss-ok"]')?.toggleAttribute("disabled", !this.optionalReason && !t.value.trim());
      return;
    }
    const target = card?.dataset.key === "d" ? this.#draft : this.#edit;
    if (!target) return;
    if (f === "q") target.question = t.value;
    if (f === "a") target.answer = t.value;
    if (f === "cat") {
      const on = new Set(target.cats);
      if ((t as HTMLInputElement).checked) on.add(t.value);
      else on.delete(t.value);
      target.cats = this.#data.categories.map((c) => c.id).filter((c) => on.has(c));
    }
    const picks = !!card?.querySelector('[data-f="cat"]');
    card?.querySelector<HTMLButtonElement>('[data-a="save"]')?.toggleAttribute("disabled", !target.answer.trim() || (picks && !target.cats.length));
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
    if (key && key !== "d" && key !== "p" && !t.closest("input, textarea, button, a, label")) this.#setActive(key, true);
  }

  #onDblClick(e: MouseEvent): void {
    const t = e.target as Element;
    const key = t.closest?.<HTMLElement>("[data-key]")?.dataset.key;
    const spot = key ? spotOf(this.#idx, key) : null;
    if (spot && t.closest(".nx-causes__a, .nx-causes__q")) this.#startEdit(spot.id, key);
  }

  #act(a: string, key: string, origin: Element): void {
    const id = key.slice(2);
    const spot = spotOf(this.#idx, key);
    const node = spot ? this.#idx.byId.get(spot.id) : undefined;
    switch (a) {
      case "next":
        if (node) this.#draftAt(key);
        return;
      case "first":
        this.#draftAt("p");
        return;
      case "evidence":
        if (node) this.#emit("evidence", { node: { ...node } });
        return;
      case "root":
        if (node && isCauseLeaf(this.#idx, node.id)) this.#mutate({ op: "root", id: node.id, root: !node.root }, key);
        return;
      case "edit":
        if (node) this.#startEdit(node.id, key);
        return;
      case "remove":
        if (node) void this.#remove(node, key, origin);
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
        if (reason === undefined || (!reason && !this.optionalReason)) return;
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

  /** Edita un porqué en una de sus tarjetas (`key`; por defecto la enfocada, o la primera). */
  #startEdit(id: string, key = this.#nodeKey(id)): void {
    const node = this.#idx.byId.get(id);
    if (!node || this.readonly || this.disabled || this.#isTemp(id) || !this.#exists(key)) return;
    this.#edit = { id, key, cats: this.#whys ? [] : [...this.#idx.cats.get(id)!], question: node.question, answer: node.answer };
    this.#draft = null;
    this.#dismissing = null;
    this.#active = key;
    this.#render({ key, part: "a" });
    this.#announce();
  }

  #save(key: string): void {
    if (key === "d") {
      const d = this.#draft;
      if (!d) return;
      const answer = d.answer.trim();
      if (!answer) return void this.#stage.querySelector<HTMLElement>('[data-key="d"] [data-f="a"]')?.focus();
      if (!this.#whys && !d.cats.length) return;
      this.#draft = null;
      const op: CausesOp = { op: "add", answer, ...(this.#whys ? null : { category: catValue(d.cats) }), ...(d.parent ? { parent: d.parent } : null), ...(d.question.trim() ? { question: d.question.trim() } : null) };
      if (!this.#mutate(op, d.parent ? `n:${d.parent}` : this.#whys ? "p" : `c:${d.category}`, undefined, d.category)) {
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
    if (!answer || (!this.#whys && !ed.cats.length)) return;
    this.#edit = null;
    const question = ed.question.trim();
    const op: Extract<CausesOp, { op: "update" }> = { op: "update", id: node.id };
    if (question !== node.question) op.question = question;
    if (answer !== node.answer) op.answer = answer;
    const had = this.#idx.cats.get(node.id)!;
    if (!this.#whys && (had.length !== ed.cats.length || !had.every((c) => ed.cats.includes(c)))) op.category = catValue(ed.cats);
    if (op.question === undefined && op.answer === undefined && op.category === undefined) return this.#render({ key, part: "item" });
    if (!this.#mutate(op, key, undefined, spotOf(this.#idx, key)?.category)) {
      this.#edit = ed;
      return;
    }
    if (this.#active) this.#refocusItem(this.#active);
  }

  #cancel(key: string): void {
    const d = this.#draft;
    const first = causeChildren(this.#idx, null, "")[0];
    const back = key === "d" ? (d?.parent ? this.#land(d.parent, d.category) : d && !this.#whys ? `c:${d.category}` : first ? spotKey(this.#idx, first.id, "") : null) : key;
    if (key === "d") this.#draft = null;
    else this.#edit = null;
    if (back) this.#active = back;
    this.#render(back ? { key: back, part: "item" } : undefined);
    this.#announce();
  }

  /** Quita un porqué (con lo que cuelga, y de todas sus categorías) desde su tarjeta `key`. */
  async #remove(node: CauseNode, key: string, origin: Element | null): Promise<void> {
    if (this.readonly || this.disabled || this.#isTemp(node.id)) return;
    const L = this.#labels;
    const n = causeDescendants(this.#idx, node.id).size;
    const cat = spotOf(this.#idx, key)?.category ?? "";
    const parent = causeParent(this.#idx, node.id, cat);
    const after = parent ? this.#land(parent, cat) : this.#whys ? null : `c:${cat}`;
    const others = (this.#idx.cats.get(node.id) ?? []).filter((c) => c && c !== cat).map((c) => this.#category(c)?.label ?? c);
    let message = fill(n ? L.removeMessageMany : L.removeMessage, { answer: short(node.answer), n });
    if (others.length) message += ` ${fill(L.removeAlso, { categories: others.join(", ") })}`;
    const { nxConfirm } = await import("../confirm/index");
    const ok = await nxConfirm({ heading: L.removeTitle, message, confirmLabel: L.remove, cancelLabel: L.cancel, hold: 0, origin });
    if (!ok || !this.#idx.byId.has(node.id)) return;
    if (this.#mutate({ op: "remove", id: node.id }, after ?? "p", after) && after) this.#refocusItem(after);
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
    const spot = spotOf(this.#idx, key);
    const node = spot ? this.#idx.byId.get(spot.id) : undefined;
    const cat = spot?.category ?? key.slice(2);
    const go = (k: string | null | undefined) => {
      if (!k) return;
      e.preventDefault();
      this.#setActive(k, true);
    };
    const parent = node ? causeParent(this.#idx, node.id, cat) : null;
    const sibs = (): string[] => (node ? causeChildren(this.#idx, parent, cat).map((n) => spotKey(this.#idx, n.id, cat)) : this.#data.categories.map((c) => `c:${c.id}`));
    const plain = !e.ctrlKey && !e.metaKey && !e.altKey;
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        // La cadena de 5 porqués va de arriba abajo: las flechas siguen el orden en que se ve.
        const s = this.#whys ? [...this.#items.keys()] : sibs();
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
        const kids = causeChildren(this.#idx, node ? node.id : null, cat);
        return go(kids[0] ? spotKey(this.#idx, kids[0].id, cat) : null);
      }
      case "ArrowLeft":
        return go(node ? (parent ? spotKey(this.#idx, parent, cat) : this.#whys ? null : `c:${cat}`) : null);
      case "Enter":
        if (!plain) return;
        e.preventDefault();
        if (node) return this.#startEdit(node.id, key);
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
        void this.#remove(node, key, t);
        return;
    }
  }

  // ---------------------------------------------------------------- arrastrar

  #down(e: PointerEvent): void {
    const t = e.target as Element;
    const card = t.closest?.<HTMLElement>(".nx-causes__card");
    const key = card?.dataset.key;
    const spot = key ? spotOf(this.#idx, key) : null;
    // En los 5 porqués no se arrastra: la cadena es una sola.
    if (e.button !== 0 || !card || !spot || this.#drag || this.readonly || this.disabled || this.#whys) return;
    if (t.closest("button, input, textarea, a, select, label") || card.classList.contains("is-editing") || this.#isTemp(spot.id)) return;
    const r = card.getBoundingClientRect();
    const d: Drag = { id: spot.id, from: spot.category, card, pid: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, on: false, touch: e.pointerType === "touch", timer: 0, raf: 0, dx: e.clientX - r.left, dy: e.clientY - r.top };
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
    if (key === "d" || key === "p") return;
    const spot = spotOf(this.#idx, key);
    const parent = spot?.id ?? null;
    const category = spot ? spot.category : key.slice(2);
    d.ok = (!parent || !this.#isTemp(parent)) && canMove(this.#idx, d.id, parent, category, this.maxDepth, this.#data.categories, d.from);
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
    const spot = spotOf(this.#idx, d.target);
    const parent = spot?.id ?? null;
    const category = spot ? spot.category : d.target.slice(2);
    // Solo cambia la categoría de la tarjeta arrastrada: las demás del porqué se quedan.
    const cats = movedCats(this.#idx.cats.get(d.id) ?? [], d.from, category, this.#data.categories);
    if (this.#mutate({ op: "move", id: d.id, parent, category: catValue(cats) }, `n:${d.id}`, undefined, category)) {
      this.#say(this.#labels.moved);
      if (this.#active) this.#refocusItem(this.#active);
    }
  }
}

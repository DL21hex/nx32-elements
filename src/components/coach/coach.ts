/**
 * `<nx-coach>`: la IA que pregunta. No escribe respuestas ni causas: propone la siguiente pregunta,
 * avisa de un salto en la cadena («esto es un síntoma, no una causa») o da una pista. Lo que se
 * escribe en el mapa lo escribe la persona.
 *
 * Con `for` (el `id` de un `<nx-causes>`), cuando un nodo queda enfocado ~600 ms pide `intent:
 * "next"` (en caché por nodo y respuesta: volver a un nodo no repite la consulta). «Revisar todo el
 * análisis» pide `intent: "review"`. «Usar esta pregunta» abre en el mapa la tarjeta borrador hija
 * con esa pregunta (`draftChild`), salvo que la app cancele `nx-coach-use`. «Descartar» la esconde
 * aquí. `POST {endpoint}` `{intent, focus}` → `{suggestions, note?}` o `{error}`.
 */
import { Base, attrProps, boolAttr, upgrade } from "../../core/define";
import { emit, h, safeEndpoint } from "../../core/dom";
import { glyph } from "../../core/icons";
import { mergeLabels } from "../../core/labels";
import { waitEl } from "../../core/wait";
import type { CausesData, CausesMethod } from "../causes/types";
import { COACH_DELAY, cleanCoachResponse, coachFocus, coachKey } from "./logic";
import type { CoachErrorDetail, CoachFocus, CoachIntent, CoachKind, CoachLabels, CoachRequestDetail, CoachResponse, CoachSuggestion, CoachUseDetail } from "./types";

export const COACH_LABELS: CoachLabels = {
  heading: "Preguntas de la IA",
  review: "Revisar todo el análisis",
  about: "Sobre: «{answer}»",
  reviewing: "Todo el análisis",
  thinking: "Pensando preguntas…",
  idle: "Enfoca un porqué del mapa y te propongo la siguiente pregunta.",
  empty: "Nada que agregar por ahora.",
  list: "Sugerencias",
  use: "Usar esta pregunta",
  dismiss: "Descartar",
  retry: "Reintentar",
  failed: "La IA no respondió: {message}",
  disclaimer: "La IA pregunta; las respuestas y la causa las escribes tú.",
  question: "Pregunta",
  warning: "Aviso",
  tip: "Pista",
  arrivedOne: "1 sugerencia",
  arrivedMany: "{n} sugerencias",
};

const G: Record<CoachKind | "spark", string> = {
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
  warning: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
  tip: '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.5 2.5M15.2 15.2l2.5 2.5M6.3 17.7l2.5-2.5M15.2 8.8l2.5-2.5"/>',
};
/** Cuántas respuestas guarda la caché (las más viejas salen primero). */
const CACHE_MAX = 100;

let uid = 0;
const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in o ? String(o[k]) : m));
const short = (s: string, n = 90) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Lo que se ve: la consulta (en curso o la última) y su resultado. */
type Shown = { key: string | null; intent: CoachIntent; focus: CoachFocus | null; res?: CoachResponse; error?: string; loading?: boolean };

export class NxCoach extends Base {
  static observedAttributes = ["endpoint", "for", "auto", "readonly", "locale", "labels"];
  static {
    attrProps(this, ["endpoint", "for", "locale"]);
  }
  /** `POST {endpoint}` `{intent, focus}` → `{suggestions, note?}`. Mismo origen (o `allowOrigins`). */
  declare endpoint: string | null;
  /** El `id` de un `<nx-causes>`: se pregunta por lo que se enfoca en él. */
  declare for: string | null;
  declare locale: string | null;

  #labels: CoachLabels = COACH_LABELS;
  #focus: CoachFocus | null = null;
  #shown: Shown | null = null;
  #cache = new Map<string, CoachResponse>();
  #dismissed = new Set<string>();
  #ac?: AbortController;
  #timer = 0;
  #life?: AbortController;
  #built = false;
  #queued = false;
  #uid = `nx-coach${++uid}`;
  #head!: HTMLElement;
  #about!: HTMLElement;
  #body!: HTMLElement;
  #foot!: HTMLElement;
  #sr!: HTMLElement;

  /** Pide solo al enfocar un nodo (por defecto sí; `auto="false"` lo apaga). */
  get auto(): boolean {
    return this.getAttribute("auto") !== "false";
  }
  set auto(v: boolean | string | null | undefined) {
    if (v === false || v === "false") this.setAttribute("auto", "false");
    else this.removeAttribute("auto");
  }
  /** Sin «Usar esta pregunta» (el mapa no se edita). */
  get readonly(): boolean {
    return boolAttr(this, "readonly");
  }
  set readonly(v: boolean) {
    this.toggleAttribute("readonly", !!v);
  }
  get labels(): CoachLabels {
    return this.#labels;
  }
  set labels(v: Partial<CoachLabels> | null | undefined) {
    this.#labels = mergeLabels(COACH_LABELS, v);
    this.#schedule();
  }

  // ---------------------------------------------------------------- API

  /**
   * Pide sugerencias. Sin `focus`, las del nodo enfocado; `null`, del análisis entero. `intent`, por
   * defecto, `next` con foco y `review` sin él. Lo que ya está en caché no vuelve a salir.
   */
  async ask(focus?: CoachFocus | null, intent?: CoachIntent): Promise<void> {
    clearTimeout(this.#timer);
    const f = focus === undefined ? this.#focus : focus;
    const it: CoachIntent = intent === "next" || intent === "review" ? intent : f ? "next" : "review";
    const key = coachKey(it, f);
    const hit = key ? this.#cache.get(key) : undefined;
    if (hit) {
      this.#ac?.abort();
      this.#shown = { key, intent: it, focus: f, res: hit };
      return this.#render();
    }
    if (!emit(this, "nx-coach-request", { intent: it, focus: f } satisfies CoachRequestDetail, true)) return;
    const url = safeEndpoint(this.endpoint);
    if (!url) return;
    this.#ac?.abort();
    const ac = (this.#ac = new AbortController());
    this.#shown = { key, intent: it, focus: f, loading: true };
    this.#render();
    try {
      const res = await fetch(url, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        // `method`: si el mapa es de 5 porqués o por categorías (la IA pregunta distinto).
        body: JSON.stringify({ intent: it, focus: f, method: this.#causes()?.method ?? "categories" }),
        signal: ac.signal,
      });
      const body = (await res.json().catch(() => null)) as { error?: unknown } | null;
      if (!res.ok || (body && typeof body.error === "string" && body.error)) throw new Error(typeof body?.error === "string" && body.error ? body.error : `HTTP ${res.status}`);
      const got = cleanCoachResponse(body);
      if (key) {
        this.#cache.set(key, got);
        if (this.#cache.size > CACHE_MAX) this.#cache.delete(this.#cache.keys().next().value!);
      }
      if (ac !== this.#ac) return;
      this.#shown = { key, intent: it, focus: f, res: got };
      this.#render();
      const n = this.#visible().length;
      this.#say(n === 1 ? this.#labels.arrivedOne : n ? fill(this.#labels.arrivedMany, { n }) : this.#labels.empty);
    } catch (e) {
      if (ac.signal.aborted) return;
      const message = e instanceof Error ? e.message : String(e);
      this.#shown = { key, intent: it, focus: f, error: message };
      this.#render();
      emit(this, "nx-coach-error", { intent: it, message } satisfies CoachErrorDetail);
    }
  }

  /** Olvida lo pedido: las sugerencias a la vista, la caché y lo descartado. */
  clear(): void {
    clearTimeout(this.#timer);
    this.#ac?.abort();
    this.#ac = undefined;
    this.#shown = null;
    this.#cache.clear();
    this.#dismissed.clear();
    this.#render();
  }

  // ---------------------------------------------------------------- ciclo de vida

  connectedCallback(): void {
    upgrade(this);
    if (!this.#built) this.#build();
    this.#life?.abort();
    const signal = (this.#life = new AbortController()).signal;
    const mine = (e: Event) => !!this.for && (e.target as Element | null)?.id === this.for;
    document.addEventListener(
      "nx-causes-select",
      (e) => {
        if (!mine(e)) return;
        const node = (e as CustomEvent).detail?.node as { id?: unknown } | null;
        this.#follow(node && typeof node.id === "string" ? node.id : null);
      },
      { signal },
    );
    // Una respuesta editada es otra pregunta: el foco (y su llave) cambian.
    document.addEventListener("nx-causes-change", (e) => mine(e) && this.#focus && this.#follow(this.#focus.id), { signal });
    if (this.for && !this.#focus) {
      const sel = (document.getElementById(this.for) as { selected?: unknown } | null)?.selected;
      if (typeof sel === "string") this.#follow(sel);
    }
    this.#render();
  }

  disconnectedCallback(): void {
    this.#life?.abort();
    clearTimeout(this.#timer);
    this.#ac?.abort();
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    if (name === "labels") {
      if (value === null) return;
      try {
        this.labels = JSON.parse(value);
      } catch {
        console.warn('[nx-coach] el atributo "labels" no es JSON válido');
      }
      return;
    }
    if (old === value) return;
    if (name === "for") {
      this.#focus = null;
      clearTimeout(this.#timer);
    }
    this.#schedule();
  }

  #build(): void {
    this.#built = true;
    const titleId = `${this.#uid}-t`;
    this.#head = h("header", { class: "nx-coach__head" });
    this.#about = h("p", { class: "nx-coach__about" });
    this.#body = h("div", { class: "nx-coach__body" });
    this.#foot = h("p", { class: "nx-coach__disclaimer" });
    this.#sr = h("p", { class: "nx-coach__sr", role: "status" });
    this.setAttribute("role", this.getAttribute("role") ?? "region");
    this.setAttribute("aria-labelledby", titleId);
    this.replaceChildren(this.#head, this.#about, this.#body, this.#foot, this.#sr);
    this.addEventListener("click", (e) => this.#onClick(e));
  }

  #schedule(): void {
    if (this.#queued) return;
    this.#queued = true;
    queueMicrotask(() => {
      if (this.#queued) this.#render();
    });
  }

  #causes(): (HTMLElement & { causes?: CausesData; method?: CausesMethod; draftChild?: (id: string, q?: string) => boolean }) | null {
    return this.for ? (document.getElementById(this.for) as (HTMLElement & { causes?: CausesData }) | null) : null;
  }

  /** Lo enfocado en el mapa cambió: con `auto`, se pide al rato (si se queda ahí). */
  #follow(id: string | null): void {
    const f = coachFocus(this.#causes()?.causes, id);
    const same = coachKey("next", f) === coachKey("next", this.#focus);
    this.#focus = f;
    clearTimeout(this.#timer);
    if (same && this.#shown) return;
    if (f && this.auto) {
      const key = coachKey("next", f)!;
      if (this.#cache.has(key)) return void this.ask(f, "next");
      this.#timer = window.setTimeout(() => void this.ask(f, "next"), COACH_DELAY);
    }
    // Lo a la vista era de otro nodo: se queda hasta que llegue lo nuevo, salvo que ya no haya foco.
    if (!f && this.#shown?.intent === "next") this.#shown = null;
    this.#schedule();
  }

  #say(text: string): void {
    this.#sr.textContent = "";
    this.#sr.textContent = text;
  }

  #visible(): CoachSuggestion[] {
    const s = this.#shown;
    return s?.res ? s.res.suggestions.filter((x) => !this.#dismissed.has(`${s.key ?? "review"}\u0001${x.id}`)) : [];
  }

  // ---------------------------------------------------------------- pintar

  #render(): void {
    this.#queued = false;
    if (!this.#built) return;
    const L = this.#labels;
    const titleId = `${this.#uid}-t`;
    const busy = !!this.#shown?.loading;
    this.#head.replaceChildren(
      h("p", { class: "nx-coach__title", id: titleId }, glyph(G.spark), L.heading),
      h("button", { type: "button", class: "nx-coach__review", "data-a": "review", disabled: busy || !safeEndpoint(this.endpoint) }, L.review),
    );
    const s = this.#shown;
    const f = s ? s.focus : this.#focus;
    this.#about.textContent = s?.intent === "review" ? L.reviewing : f ? fill(L.about, { answer: short(f.answer) }) : "";
    this.#about.hidden = !this.#about.textContent;
    this.#body.setAttribute("aria-busy", String(busy));
    this.#foot.textContent = L.disclaimer;
    if (!s) return void this.#body.replaceChildren(h("p", { class: "nx-coach__idle" }, L.idle));
    if (s.loading) return void this.#body.replaceChildren(waitEl(L.thinking));
    if (s.error !== undefined) {
      return void this.#body.replaceChildren(h("div", { class: "nx-coach__error", role: "alert" }, h("p", null, fill(L.failed, { message: s.error })), h("button", { type: "button", class: "nx-coach__btn", "data-a": "retry" }, L.retry)));
    }
    const list = this.#visible();
    const parts: Node[] = [];
    if (list.length) {
      parts.push(
        h(
          "ul",
          { class: "nx-coach__list", "aria-label": L.list },
          ...list.map((x) => {
            const target = x.target ?? s.focus?.id ?? null;
            const canUse = x.kind === "question" && !!target && !this.readonly;
            return h(
              "li",
              { class: `nx-coach__item is-${x.kind}`, "data-id": x.id },
              h("span", { class: "nx-coach__icon" }, glyph(G[x.kind])),
              h("div", { class: "nx-coach__main" }, h("p", { class: "nx-coach__text" }, h("span", { class: "nx-coach__sr" }, `${L[x.kind]}: `), x.text), h("div", { class: "nx-coach__acts" }, canUse ? h("button", { type: "button", class: "nx-coach__btn is-primary", "data-a": "use" }, L.use) : null, h("button", { type: "button", class: "nx-coach__btn", "data-a": "dismiss", "aria-label": `${L.dismiss}: ${short(x.text, 60)}` }, L.dismiss))),
            );
          }),
        ),
      );
    } else parts.push(h("p", { class: "nx-coach__idle" }, L.empty));
    if (s.res?.note) parts.push(h("p", { class: "nx-coach__note" }, s.res.note));
    this.#body.replaceChildren(...parts);
  }

  #onClick(e: MouseEvent): void {
    const b = (e.target as Element).closest?.<HTMLButtonElement>("button[data-a]");
    if (!b || b.disabled) return;
    const a = b.dataset.a;
    if (a === "review") return void this.ask(null, "review");
    const s = this.#shown;
    if (a === "retry" && s) return void this.ask(s.focus, s.intent);
    const id = b.closest<HTMLElement>("[data-id]")?.dataset.id;
    const sug = s?.res?.suggestions.find((x) => x.id === id);
    if (!s || !sug) return;
    if (a === "dismiss") {
      const items = [...this.#body.querySelectorAll<HTMLElement>("[data-id]")];
      const at = items.findIndex((x) => x.dataset.id === id);
      this.#dismissed.add(`${s.key ?? "review"}\u0001${sug.id}`);
      this.#render();
      // El foco pasa a la siguiente sugerencia (o a la anterior), no a la página.
      const rest = [...this.#body.querySelectorAll<HTMLElement>("[data-id] button")];
      const next = this.#body.querySelectorAll<HTMLElement>("[data-id]")[Math.min(at, items.length - 2)];
      (next?.querySelector<HTMLElement>("button") ?? rest[0] ?? this.#head.querySelector<HTMLElement>("button"))?.focus();
      return;
    }
    if (a === "use") {
      const target = sug.target ?? s.focus?.id ?? null;
      if (!emit(this, "nx-coach-use", { suggestion: sug, target } satisfies CoachUseDetail, true)) return;
      const causes = this.#causes();
      if (target && typeof causes?.draftChild === "function") causes.draftChild(target, sug.use?.value ?? sug.text);
    }
  }
}

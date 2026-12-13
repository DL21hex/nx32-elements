/**
 * `<nx-tabs>`: pestañas para separar temas de una ficha (Resumen, Datos, Documentos, Historial).
 *
 * Los paneles son los hijos con `data-tab="Etiqueta"` (y opcionales `data-value`, `data-count`,
 * `data-errors`, `data-disabled`): no se mueven, la hidratación de Solid sigue intacta. El
 * componente agrega al final la lista de pestañas, que el CSS pone arriba (`order`), y marca los
 * paneles (`role="tabpanel"`, `hidden` en los que no se ven). Con `tabs` (BDUI) la lista sale de
 * ahí y los paneles se buscan por `data-value`; si un panel no está, la app pinta el contenido al
 * oír `nx-tabs-change`.
 *
 * Teclado de la APG: flechas, Inicio y Fin mueven y activan; Tab entra al panel. `nx-tabs-change` es
 * cancelable (cambios sin guardar). Con `sticky`, la lista se queda arriba al desplazarse; dentro
 * de un `<nx-dialog>`, justo debajo de su cabecera.
 *
 * Como la lista va después de los paneles en el DOM, Tab la recorre primero: con `reading-flow`
 * (tabs.css) donde existe, y si no, lo corrige el componente (dentro de un `<nx-dialog>`, lo hace él).
 * El lector de pantalla también la lee primero: `aria-owns` ordena el árbol de accesibilidad sin
 * mover nodos.
 *
 * Como bloque de una página (el avance de un proceso por fases): una pestaña `done` lleva un chulito
 * a la vista; una `locked` («Disponible cuando el plan esté ejecutado») se puede elegir, pero en vez
 * de su panel enseña el motivo. Con `heading` lleva un título arriba (con `badge` y `subheading`);
 * con `collapsible`, el título pliega y despliega todo (`collapsed`): así se apilan los ciclos de un
 * proceso, el actual abierto y los anteriores plegados. Plegadas, ningún panel se ve (todos `hidden`).
 */
import { Base, attrProps, boolAttr, upgrade } from "../../core/define";
import { emit, h } from "../../core/dom";
import { glyph, hasIcon, icon } from "../../core/icons";
import { mergeLabels } from "../../core/labels";
import { nxFormat, resolveLocale, unwatchLang, watchLang } from "../../core/locale";
import { focusFrom, hasStops, readingFlow, stepTab, tabOrder, tabThrough } from "../../core/order";
import type { TabItem, TabsChangeDetail, TabsLabels, TabsOrientation, TabsToggleDetail, TabTone } from "./types";

export const TABS_LABELS: TabsLabels = { errors: "{n} por corregir", done: "Completado", locked: "Bloqueada" };

const WATCH = ["data-tab", "data-value", "data-count", "data-errors", "data-disabled", "data-status", "data-tone", "data-icon", "data-done", "data-locked"];
const G = {
  done: '<path d="M20 6 9 17l-5-5"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
};
const TONES = new Set<TabTone>(["neutral", "info", "success", "warning", "danger"]);
/** Por debajo de este ancho, el índice vertical vuelve a ser la tira de arriba. */
const NARROW = 640;

let uid = 0;
/** En el turno de un Tab: 1 hacia adelante, -1 hacia atrás (para saber cómo entró el foco). */
let tabbing = 0;
let wired = false;
function wire(): void {
  if (wired) return;
  wired = true;
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key !== "Tab") return;
      tabbing = e.shiftKey ? -1 : 1;
      setTimeout(() => (tabbing = 0));
    },
    true,
  );
}

/** El motivo de una pestaña bloqueada (`""` si no tiene), o `null` si no lo está. */
const lockOf = (t: TabItem): string | null => (t.locked === true ? "" : typeof t.locked === "string" && t.locked.trim() ? t.locked.trim() : null);

const num = (v: unknown) => {
  const n = Number(v);
  return v !== null && v !== undefined && v !== "" && Number.isFinite(n) ? n : undefined;
};

export class NxTabs extends Base {
  static observedAttributes = ["value", "tabs", "sticky", "label", "labels", "orientation", "heading", "heading-level", "subheading", "badge", "badge-tone", "collapsible", "collapsed", "show-status"];
  static {
    attrProps(this, ["heading", "subheading", "badge", "badgeTone"]);
  }
  /** Un título arriba de la lista («Ciclo 2»). Con `collapsible`, pliega y despliega. */
  declare heading: string | null;
  /** Lo que va al lado del título, en gris («Cerrado el 12 de nov. · Solo consulta»). */
  declare subheading: string | null;
  /** Una píldora junto al título («No eficaz»), con `badge-tone`. */
  declare badge: string | null;
  declare badgeTone: TabTone | null;

  #uid = `nx-tabs${++uid}`;
  #tabs: TabItem[] | null = null;
  #labels: TabsLabels = TABS_LABELS;
  #list?: HTMLDivElement;
  /** El título (con `heading`) y el panel del motivo de una pestaña bloqueada: van al final, como la lista. */
  #head?: HTMLDivElement;
  #lock?: HTMLDivElement;
  /** Los hijos que entran o salen, y los `data-*` de cada hijo (no lo de adentro de los paneles). */
  #mo?: MutationObserver;
  #queued = false;
  #current: string | null = null;
  #ro?: ResizeObserver;

  // ---------------------------------------------------------------- propiedades

  /** La pestaña activa. Si falta o no existe, la primera habilitada. */
  get value(): string | null {
    return this.#current ?? this.getAttribute("value");
  }
  set value(v: string | null | undefined) {
    if (v == null) this.removeAttribute("value");
    else this.setAttribute("value", String(v));
  }

  /** Las pestañas (BDUI). El atributo acepta el mismo arreglo como JSON. */
  get tabs(): TabItem[] | null {
    return this.#tabs;
  }
  set tabs(v: TabItem[] | null | undefined) {
    this.#tabs = Array.isArray(v) ? v.filter((t) => t && typeof t === "object" && t.value != null && typeof t.label === "string").map((t) => ({ ...t, value: String(t.value) })) : null;
    this.#queue();
  }

  /** `vertical`: el índice al lado de los paneles, con el estado de cada sección; en angosto
   *  (menos de 640 px) vuelve a ser la tira de arriba. */
  get orientation(): TabsOrientation {
    return this.getAttribute("orientation") === "vertical" ? "vertical" : "horizontal";
  }
  set orientation(v: TabsOrientation | null | undefined) {
    if (v === "vertical") this.setAttribute("orientation", "vertical");
    else this.removeAttribute("orientation");
  }

  /** La lista se queda arriba al desplazarse. */
  get sticky(): boolean {
    return boolAttr(this, "sticky");
  }
  set sticky(v: boolean | null | undefined) {
    if (v) this.setAttribute("sticky", "");
    else this.removeAttribute("sticky");
  }

  /** Nombre de la lista para el lector de pantalla («Secciones del empleado»). */
  get label(): string | null {
    return this.getAttribute("label");
  }
  set label(v: string | null | undefined) {
    if (v == null) this.removeAttribute("label");
    else this.setAttribute("label", v);
  }

  get labels(): TabsLabels {
    return this.#labels;
  }
  set labels(v: Partial<TabsLabels> | null | undefined) {
    this.#labels = mergeLabels(TABS_LABELS, v);
    this.#queue();
  }

  /** El nivel del título (2–6; 3 por defecto). */
  get headingLevel(): number {
    const n = Math.floor(Number(this.getAttribute("heading-level")));
    return n >= 2 && n <= 6 ? n : 3;
  }
  set headingLevel(v: number | string | null | undefined) {
    if (v == null || v === "") this.removeAttribute("heading-level");
    else this.setAttribute("heading-level", String(v));
  }

  /** El título pliega y despliega las pestañas (necesita `heading`). */
  get collapsible(): boolean {
    return boolAttr(this, "collapsible");
  }
  set collapsible(v: boolean | null | undefined) {
    this.toggleAttribute("collapsible", !!v);
  }

  /** Plegadas: solo el título (con `collapsible` y `heading`). Ningún panel se ve. */
  get collapsed(): boolean {
    return boolAttr(this, "collapsed");
  }
  set collapsed(v: boolean | null | undefined) {
    this.toggleAttribute("collapsed", !!v);
  }

  /** La línea de estado (`status`) de cada pestaña también en la tira horizontal, debajo de la etiqueta. */
  get showStatus(): boolean {
    return boolAttr(this, "show-status");
  }
  set showStatus(v: boolean | null | undefined) {
    this.toggleAttribute("show-status", !!v);
  }

  /** Plegadas de verdad: hace falta el título para volver a abrirlas. */
  get #folded(): boolean {
    return this.collapsed && this.collapsible && !!this.heading;
  }

  // ---------------------------------------------------------------- ciclo de vida

  connectedCallback(): void {
    upgrade(this);
    wire();
    if (!this.#list) this.#build();
    // Con el script en el <head>, los hijos todavía no existen: se repinta cuando llegan.
    this.#watch();
    // Los contadores van con el formato del locale: si cambia el `lang` de la página, se repintan.
    watchLang(this, () => this.#paint());
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => this.#paint(), { once: true });
    this.#observe();
    this.#paint();
  }

  disconnectedCallback(): void {
    this.#mo?.disconnect();
    this.#ro?.disconnect();
    unwatchLang(this);
  }

  /** En vertical, el ancho decide si va al lado (índice) o arriba (tira). */
  #observe(): void {
    if (this.orientation !== "vertical" || typeof ResizeObserver === "undefined") {
      this.#ro?.disconnect();
      this.removeAttribute("data-narrow");
      return;
    }
    this.#ro ??= new ResizeObserver((entries) => {
      const w = entries[entries.length - 1]?.contentRect.width ?? 0;
      const narrow = w > 0 && w < NARROW;
      if (narrow !== this.hasAttribute("data-narrow")) {
        this.toggleAttribute("data-narrow", narrow);
        this.#queue();
      }
    });
    this.#ro.observe(this);
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === "tabs" || name === "labels") {
      if (value === null) return void (name === "tabs" ? (this.tabs = null) : (this.labels = null));
      try {
        const parsed = JSON.parse(value);
        if (name === "tabs") this.tabs = parsed;
        else this.labels = parsed;
      } catch {
        console.warn(`[nx-tabs] el atributo "${name}" no es JSON válido`);
      }
      return;
    }
    if (name === "value") this.#current = null;
    if (name === "orientation" && this.isConnected) this.#observe();
    this.#queue();
  }

  // ---------------------------------------------------------------- interno

  #build(): void {
    this.#list = h("div", { class: "nx-tabs__list", role: "tablist", id: `${this.#uid}-list` });
    this.#list.addEventListener("click", (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>("[data-v]");
      if (b && !b.disabled) this.#select(b.dataset.v!, false);
    });
    this.#list.addEventListener("keydown", (e) => this.#key(e));
    this.addEventListener("keydown", (e) => this.#tab(e));
    this.addEventListener("focusin", (e) => this.#enter(e));
    this.addEventListener("click", (e) => {
      const b = (e.target as Element).closest?.(".nx-tabs__toggle");
      if (b && this.#head?.contains(b)) this.#toggle();
    });
    if (typeof MutationObserver !== "undefined")
      this.#mo = new MutationObserver((records) => {
        // Agregar lo propio (la lista, el título, el motivo) no cambia nada.
        if (records.some((r) => r.type === "attributes" || ![...r.addedNodes, ...r.removedNodes].every((n) => this.#own(n)))) this.#queue();
      });
  }

  /** Lo que agrega el componente (no es del autor). */
  #own(n: Node): boolean {
    return n === this.#list || n === this.#head || n === this.#lock;
  }

  /** El título plegable: pliega o despliega y avisa con `nx-tabs-toggle`. */
  #toggle(): void {
    const collapsed = !this.collapsed;
    this.collapsed = collapsed;
    emit(this, "nx-tabs-toggle", { collapsed } satisfies TabsToggleDetail);
  }

  /** Observa los hijos directos: cuáles hay y sus `data-*`. Sin `subtree`, lo que pasa dentro de un
   *  panel (una grilla que se desplaza) no llega aquí. Se rehace en cada pintado (cambian los hijos). */
  #watch(): void {
    const mo = this.#mo;
    if (!mo || !this.isConnected) return;
    mo.disconnect();
    mo.observe(this, { childList: true });
    for (const el of this.children) if (!this.#own(el)) mo.observe(el, { attributes: true, attributeFilter: WATCH });
  }

  #queue(): void {
    if (this.#queued || !this.isConnected) return;
    this.#queued = true;
    queueMicrotask(() => {
      this.#queued = false;
      this.#paint();
    });
  }

  /** Los paneles: hijos directos con `data-tab` (o, con `tabs`, con `data-value`). */
  #panels(): HTMLElement[] {
    return [...this.children].filter((el): el is HTMLElement => !this.#own(el) && (el.hasAttribute("data-tab") || (!!this.#tabs && el.hasAttribute("data-value"))));
  }

  #items(panels: HTMLElement[]): TabItem[] {
    if (this.#tabs) return this.#tabs;
    return panels.map((p) => ({
      value: p.dataset.value ?? p.dataset.tab ?? "",
      label: p.dataset.tab ?? "",
      count: num(p.dataset.count),
      errors: num(p.dataset.errors),
      disabled: p.hasAttribute("data-disabled") && p.dataset.disabled !== "false",
      status: p.dataset.status,
      tone: p.dataset.tone as TabTone | undefined,
      icon: p.dataset.icon,
      done: p.hasAttribute("data-done") && p.dataset.done !== "false",
      locked: p.hasAttribute("data-locked") && p.dataset.locked !== "false" ? p.dataset.locked || true : undefined,
    }));
  }

  #panelFor(panels: HTMLElement[], value: string): HTMLElement | undefined {
    return panels.find((p) => (p.dataset.value ?? p.dataset.tab) === value);
  }

  #paint(): void {
    if (!this.#list || !this.isConnected) return;
    const panels = this.#panels();
    const items = this.#items(panels);
    const enabled = items.filter((t) => !t.disabled);
    const want = this.#current ?? this.getAttribute("value");
    // Sin una elegida, la primera que se puede abrir (una bloqueada solo si no hay otra).
    const active = items.find((t) => t.value === want && !t.disabled)?.value ?? (enabled.find((t) => lockOf(t) === null) ?? enabled[0])?.value ?? null;
    this.#current = active;
    const L = this.#labels;
    const folded = this.#folded;
    this.toggleAttribute("data-folded", folded);
    this.#paintHead(folded);

    const label = this.label;
    if (label) this.#list.setAttribute("aria-label", label);
    else this.#list.removeAttribute("aria-label");
    const side = this.orientation === "vertical" && !this.hasAttribute("data-narrow");
    this.#list.setAttribute("aria-orientation", side ? "vertical" : "horizontal");
    const focused = this.#list.contains(document.activeElement);
    const fmt = nxFormat(resolveLocale(this));
    // Los botones que ya están se actualizan en su lugar; solo se crean o quitan los que sobran.
    const buttons = [...this.#list.children] as HTMLButtonElement[];
    for (const b of buttons.splice(items.length)) b.remove();
    items.forEach((t, i) => {
      const on = t.value === active;
      const id = `${this.#uid}-t${i}`;
      const panel = this.#panelFor(panels, t.value);
      const why = lockOf(t);
      const locked = why !== null;
      let b = buttons[i];
      if (!b) {
        b = h("button", { type: "button", role: "tab", class: "nx-tabs__tab", id });
        this.#list!.append(b);
      }
      b.dataset.v = t.value;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      // Una bloqueada elegida enseña su motivo en lugar del panel.
      if (locked && on) b.setAttribute("aria-controls", `${this.#uid}-lock`);
      else if (panel) b.setAttribute("aria-controls", this.#panelId(panel, i));
      else b.removeAttribute("aria-controls");
      b.disabled = !!t.disabled;
      b.toggleAttribute("data-locked", locked);
      b.toggleAttribute("data-done", !!t.done && !locked);
      if (locked && why) b.title = why;
      else b.removeAttribute("title");
      // El contenido (ícono, etiqueta, contador o errores, estado): se rehace solo si cambió lo que
      // dice; el botón se queda (el foco no se pierde).
      const err = !!t.errors && t.errors > 0;
      const n = err ? t.errors : t.count;
      const txt = n === undefined ? "" : fmt.number(n);
      const status = typeof t.status === "string" ? t.status.trim() : "";
      const tone = t.tone && TONES.has(t.tone) ? t.tone : "neutral";
      const glyphName = typeof t.icon === "string" && hasIcon(t.icon) ? t.icon : "";
      const done = !!t.done && !locked;
      const key = JSON.stringify([glyphName, t.label, err, txt, err ? L.errors : "", status, tone, done && L.done, locked && L.locked]);
      if (b.dataset.sig !== key) {
        b.replaceChildren(
          ...(glyphName ? [h("span", { class: "nx-tabs__icon", "aria-hidden": "true" }, icon(glyphName))] : []),
          ...(locked ? [glyph(G.lock, "nx-tabs__lock")] : []),
          h("span", { class: "nx-tabs__label" }, t.label),
          // El chulito se ve sin abrir la pestaña; el lector dice «Completado» (o «Bloqueada»).
          ...(done ? [glyph(G.done, "nx-tabs__done"), h("span", { class: "nx-sr-only" }, `, ${L.done}`)] : []),
          ...(locked ? [h("span", { class: "nx-sr-only" }, `, ${L.locked}`)] : []),
          ...(err ? [h("span", { class: "nx-tabs__count is-error" }, h("span", { "aria-hidden": "true" }, txt), h("span", { class: "nx-sr-only" }, L.errors.replace("{n}", txt)))] : txt ? [h("span", { class: "nx-tabs__count" }, txt)] : []),
          ...(status ? [h("span", { class: "nx-tabs__status", "data-tone": tone }, h("span", { class: "nx-tabs__dot", "aria-hidden": "true" }), h("span", { class: "nx-tabs__status-t" }, status))] : []),
        );
        b.dataset.sig = key;
      }
      if (panel) {
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", id);
        if (!panel.hasAttribute("tabindex")) panel.tabIndex = 0;
        // Plegadas, o bloqueada: ningún panel se ve (quien pinta el contenido al abrirse lo sabe por `hidden`).
        panel.hidden = !on || locked || folded;
      }
    });
    // Paneles que ya no tienen pestaña (cambió `tabs`): ocultos.
    for (const p of panels) if (!items.some((t) => this.#panelFor([p], t.value))) p.hidden = true;
    if (this.#list.parentNode !== this) this.append(this.#list);
    this.#paintLock(items, active, folded);
    // El árbol de accesibilidad, en el orden en que se ve: el título, la lista, el motivo y después
    // los paneles. Solo si todos tienen id (uno sin id quedaría antes de la lista).
    const mine = [this.#head, this.#list, this.#lock].filter((el): el is HTMLDivElement => !!el && el.parentNode === this);
    const kids = [...this.children].filter((el) => !this.#own(el) && el.localName !== "template");
    const owns = this.#list.previousElementSibling && kids.every((el) => el.id) ? [...mine.map((el) => el.id), ...kids.map((el) => el.id)].join(" ") : null;
    if (owns === null) this.removeAttribute("aria-owns");
    else if (this.getAttribute("aria-owns") !== owns) this.setAttribute("aria-owns", owns);
    if (focused) this.#list.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    this.#watch();
  }

  /** El título (con `heading`): con `collapsible`, un botón que pliega y despliega. Se rehace solo si cambió lo que dice. */
  #paintHead(folded: boolean): void {
    const text = this.heading?.trim();
    if (!text) {
      this.#head?.remove();
      this.removeAttribute("data-head");
      return;
    }
    this.setAttribute("data-head", "");
    const can = this.collapsible;
    const sub = this.subheading?.trim() ?? "";
    const badge = this.badge?.trim() ?? "";
    const tone = this.badgeTone && TONES.has(this.badgeTone) ? this.badgeTone : null;
    const level = this.headingLevel;
    this.#head ??= h("div", { class: "nx-tabs__head", id: `${this.#uid}-head` });
    const sig = JSON.stringify([text, can, sub, badge, tone, level]);
    if (this.#head.dataset.sig !== sig) {
      const hn = document.createElement(`h${level}`);
      hn.className = "nx-tabs__heading";
      hn.append(can ? h("button", { type: "button", class: "nx-tabs__toggle", "aria-controls": this.#list!.id }, glyph("chevron", "nx-tabs__chev"), h("span", null, text)) : text);
      const pill = badge ? document.createElement("nx-badge") : null;
      if (pill) {
        if (tone) pill.setAttribute("tone", tone);
        pill.textContent = badge;
      }
      this.#head.replaceChildren(hn, ...(pill ? [pill] : []), ...(sub ? [h("span", { class: "nx-tabs__sub" }, sub)] : []));
      this.#head.dataset.sig = sig;
    }
    this.#head.querySelector(".nx-tabs__toggle")?.setAttribute("aria-expanded", String(!folded));
    if (this.#head.parentNode !== this) this.append(this.#head);
  }

  /** Una pestaña bloqueada elegida: su motivo («Disponible cuando…») en lugar del panel. */
  #paintLock(items: TabItem[], active: string | null, folded: boolean): void {
    const i = items.findIndex((t) => t.value === active);
    const why = i >= 0 ? lockOf(items[i]) : null;
    if (why === null) return void this.#lock?.remove();
    this.#lock ??= h("div", { class: "nx-tabs__locked", role: "tabpanel", id: `${this.#uid}-lock`, tabindex: 0 });
    this.#lock.setAttribute("aria-labelledby", `${this.#uid}-t${i}`);
    const text = why || this.#labels.locked;
    if (this.#lock.textContent !== text) this.#lock.replaceChildren(glyph(G.lock), h("p", null, text));
    this.#lock.hidden = folded;
    if (this.#lock.parentNode !== this) this.append(this.#lock);
  }

  /** Tab sigue el orden en que se ve (la lista primero) cuando el navegador no lo hace solo: sin
   *  `reading-flow`, con la lista después de los paneles y fuera de un `<nx-dialog>` (que ordena
   *  Tab en todo su contenido). */
  #reorder(): boolean {
    return !!this.#list?.previousElementSibling && !readingFlow(this) && !this.closest("nx-dialog");
  }

  /** Tab dentro de las pestañas: al siguiente en el orden en que se ve, o afuera por el lado que toca. */
  #tab(e: KeyboardEvent): void {
    if (e.key !== "Tab" || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !this.#reorder()) return;
    const back = e.shiftKey;
    const { els, to, native } = stepTab(this, document.activeElement, back);
    // Adonde el navegador ya va solo (dentro de un panel), lo hace él.
    if (native) return;
    // Desde una fecha, el navegador primero recorre sus segmentos; al salir de ella, se corrige.
    // (Ese foco lo mueve el componente: `#enter` no lo toma por uno que entra con Tab.)
    if (to && hasStops(document.activeElement)) return tabThrough(this, document.activeElement, () => void ((tabbing = 0), focusFrom(els, els.indexOf(to), back, false)));
    // Si el de destino no acepta el foco, el siguiente en la misma dirección.
    if (to && focusFrom(els, els.indexOf(to), back, false)) return void e.preventDefault();
    // Sale de las pestañas: si están dentro de otras, esas eligen (el evento les llega después).
    if (!this.parentElement?.closest("nx-tabs")) this.#leave(back);
  }

  /** Sale de las pestañas con el Tab del navegador, que sigue con lo de afuera (o con su barra, si son
   *  lo último de la página): solo se le esconde lo que en el documento queda de ese lado dentro de
   *  las pestañas y se ve del otro (la lista, que va al final; o los paneles, hacia atrás). */
  #leave(back: boolean): void {
    const a = document.activeElement;
    if (!a) return;
    const side = back ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING;
    const skip = [...this.children].filter((el) => !el.contains(a) && !el.hasAttribute("inert") && el.compareDocumentPosition(a) & side);
    for (const el of skip) el.toggleAttribute("inert", true);
    setTimeout(() => skip.forEach((el) => el.removeAttribute("inert")));
  }

  /** El foco entra con Tab desde afuera: por la lista (hacia adelante) o por el final del panel (hacia atrás). */
  #enter(e: FocusEvent): void {
    const from = e.relatedTarget as Node | null;
    // Ni el foco que pasa por el elemento mismo (el Tab desde una fecha, ver `tabThrough`) ni el que
    // otro `focusin` ya movió.
    if (!tabbing || e.target === this || document.activeElement !== e.target || (from && this.contains(from)) || !this.#reorder()) return;
    const els = tabOrder(this);
    const want = tabbing > 0 ? els[0] : els[els.length - 1];
    if (want && want !== e.target) want.focus();
  }

  #panelId(panel: HTMLElement, i: number): string {
    if (!panel.id) panel.id = `${this.#uid}-p${i}`;
    return panel.id;
  }

  #select(value: string, focus: boolean): void {
    const previous = this.#current;
    if (value === previous) return;
    const detail: TabsChangeDetail = { value, previous };
    if (!this.dispatchEvent(new CustomEvent("nx-tabs-change", { detail, bubbles: true, composed: true, cancelable: true }))) return;
    this.#current = value;
    this.#paint();
    const tab = this.#list!.querySelector<HTMLElement>('[aria-selected="true"]');
    if (focus) tab?.focus();
    tab?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    // Con la lista pegada arriba, el panel nuevo empieza a la vista (no a media altura del anterior).
    const panel = this.#panelFor(this.#panels(), value);
    if (this.sticky && panel && panel.getBoundingClientRect().top < this.#list!.getBoundingClientRect().bottom) panel.scrollIntoView?.({ block: "start" });
  }

  #key(e: KeyboardEvent): void {
    const tabs = [...this.#list!.querySelectorAll<HTMLButtonElement>("[data-v]")].filter((b) => !b.disabled);
    const i = tabs.findIndex((b) => b === document.activeElement);
    if (i < 0) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    // En el índice vertical, arriba y abajo; las de los lados también sirven (en angosto es una tira).
    const vertical = this.orientation === "vertical";
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ...(vertical ? { ArrowDown: 1, ArrowUp: -1 } : {}) }[e.key];
    const to = step !== undefined ? (i + step + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    this.#select(tabs[to].dataset.v!, true);
    tabs[to].focus();
  }
}

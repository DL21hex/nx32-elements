/**
 * `<nx-evidence>`: la evidencia de un elemento (un porqué de `<nx-causes>`, un paso, un hallazgo
 * de auditoría): archivos, registros enlazados y notas, cada uno con lo que prueba.
 *
 * Con `subject` muestra la de ese elemento; con `for` (el `id` de un `<nx-causes>`) sigue lo
 * enfocado en el mapa y nombra el nodo por su respuesta («Sostiene: la bomba falló»); «Evidencia» en
 * un nodo abre aquí la captura.
 *
 * El elemento no sube nada: un archivo (soltado, pegado con Ctrl+V o elegido) sale en
 * `nx-evidence-file` (cancelable) con lo que prueba; la app lo sube y llama `add({kind: "file",
 * file: {key, name, type, size}})`. Si nadie cancela el evento, avisa que aquí no se adjuntan
 * archivos. Los enlaces se buscan en `link-source` (`?q=`, la búsqueda se carga con `import()`) y
 * las notas son solo texto. `POST {endpoint}` `{op: "add" | "remove", …}` → `{items}`; sin
 * `endpoint`, todo es local y sale en `nx-evidence-change`.
 */
import { Base, attrProps, boolAttr, upgrade } from "../../core/define";
import { emit, h, safeEndpoint, safeHref, safeImageSrc, setAttr } from "../../core/dom";
import { glyph } from "../../core/icons";
import { mergeLabels } from "../../core/labels";
import { resolveLocale } from "../../core/locale";
import { acceptsFile, formatBytes } from "../capture/logic";
import type { EvidenceLinkPicker } from "./evidence-link";
import { EVIDENCE_MAX_SIZE, cleanEvidence, evidenceAddBody, evidenceFor } from "./logic";
import type { EvidenceChangeDetail, EvidenceEntry, EvidenceErrorDetail, EvidenceFileDetail, EvidenceItem, EvidenceKind, EvidenceLabels, EvidenceLinkOption } from "./types";

export const EVIDENCE_LABELS: EvidenceLabels = {
  heading: "Evidencia",
  about: "Sostiene: {name}",
  pick: "Elige un porqué del mapa para ver y agregar su evidencia.",
  empty: "Todavía no hay evidencia.",
  list: "Evidencias",
  kind: "Tipo de evidencia",
  kindFile: "Archivo",
  kindLink: "Enlace",
  kindNote: "Nota",
  what: "¿Qué prueba?",
  whatPlaceholder: "Qué muestra y por qué sostiene la respuesta…",
  notePlaceholder: "Escribe lo que se comprobó…",
  choose: "Elige un archivo",
  drop: "o suéltalo aquí",
  paste: "También puedes pegarlo (Ctrl+V).",
  limits: "Hasta {max}",
  clearFile: "Quitar el archivo",
  link: "Registro",
  linkPlaceholder: "Busca el registro…",
  linkNone: "Sin resultados.",
  linkSearching: "Buscando…",
  clearLink: "Quitar el registro",
  add: "Agregar evidencia",
  remove: "Quitar",
  removeTitle: "¿Quitar esta evidencia?",
  removeMessage: "Se quita «{text}».",
  cancel: "Cancelar",
  open: "Abrir",
  badType: "Ese tipo de archivo no sirve aquí.",
  tooBig: "El archivo pasa de {max}.",
  noUpload: "Aquí no se pueden adjuntar archivos.",
  uploading: "Adjuntando {name}…",
  saving: "Guardando…",
  failed: "No se guardó: {message}",
  needText: "Escribe qué prueba.",
  needFile: "Falta el archivo.",
  needLink: "Falta el registro.",
  countOne: "1 evidencia",
  countMany: "{n} evidencias",
};

const G: Record<EvidenceKind | "trash" | "up" | "x", string> = {
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  note: '<path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8z"/><path d="M15 3v6h6"/><path d="M7 13h8M7 17h5"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
  up: '<path d="M12 15V3"/><path d="m7 8 5-5 5 5"/><path d="M20 15v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
};

let uid = 0;
const fill = (s: string, o: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in o ? String(o[k]) : m));
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));
const short = (s: string, n = 70) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);
const dates = new Map<string, Intl.DateTimeFormat>();

type Focus = { f: string; start?: number | null; end?: number | null } | { id: string } | { kind: EvidenceKind };

export class NxEvidence extends Base {
  static observedAttributes = ["items", "subject", "for", "endpoint", "link-source", "handoff", "accept", "max-size", "readonly", "locale", "labels"];
  static {
    attrProps(this, ["subject", "for", "endpoint", "linkSource", "handoff", "accept", "locale"]);
  }
  /** El elemento al que sostiene, fijo. */
  declare subject: string | null;
  /** El `id` de un `<nx-causes>`: muestra la evidencia del nodo enfocado. */
  declare for: string | null;
  /** `POST {endpoint}` `{op: "add" | "remove", …}` → `{items}`. Sin él, todo es local. */
  declare endpoint: string | null;
  /** `GET ?q=` → `{options: [{value, label, detail?}]}`: los registros que se pueden enlazar. */
  declare linkSource: string | null;
  /** El endpoint de `<nx-handoff kind="photo">`: «Usar el celular» para la foto. */
  declare handoff: string | null;
  /** Los archivos que sirven, con la sintaxis de `<input accept>` (por defecto, cualquiera). */
  declare accept: string | null;
  declare locale: string | null;

  #items: EvidenceItem[] = [];
  #labels: EvidenceLabels = EVIDENCE_LABELS;
  /** Lo que se muestra con `for` (o tras `openAdd`): el elemento y su nombre. */
  #current: string | null = null;
  #name = "";
  #kind: EvidenceKind = "file";
  #text = "";
  #file: File | null = null;
  #link: EvidenceLinkOption | null = null;
  #error = "";
  #status = "";
  #saving: EvidenceItem[] = [];
  #removing = new Set<string>();
  #picker?: EvidenceLinkPicker;
  #pickerP?: Promise<unknown>;
  #life?: AbortController;
  #built = false;
  #queued = false;
  #uid = `nx-evidence${++uid}`;
  #head!: HTMLElement;
  #list!: HTMLElement;
  #form!: HTMLFormElement;
  #sr!: HTMLElement;

  // ---------------------------------------------------------------- propiedades

  /** La evidencia: `{id, subject, kind, text, name?, href?, thumb?, by?, at?}` (de todos los elementos). */
  get items(): EvidenceItem[] {
    return this.#items;
  }
  set items(v: EvidenceItem[] | null | undefined) {
    this.#items = cleanEvidence(v);
    this.#status = "";
    this.#schedule();
  }
  /** El tamaño máximo de un archivo, en bytes (20 MB). */
  get maxSize(): number {
    const n = Number(this.getAttribute("max-size"));
    return this.hasAttribute("max-size") && Number.isFinite(n) && n > 0 ? n : EVIDENCE_MAX_SIZE;
  }
  set maxSize(v: number | string | null | undefined) {
    setAttr(this, "max-size", v);
  }
  get readonly(): boolean {
    return boolAttr(this, "readonly");
  }
  set readonly(v: boolean) {
    this.toggleAttribute("readonly", !!v);
  }
  get labels(): EvidenceLabels {
    return this.#labels;
  }
  set labels(v: Partial<EvidenceLabels> | null | undefined) {
    this.#labels = mergeLabels(EVIDENCE_LABELS, v);
    this.#picker?.stop();
    this.#picker = undefined;
    this.#pickerP = undefined;
    this.#schedule();
  }

  /** El elemento que se está mostrando (`subject`, o lo enfocado en el `<nx-causes>` de `for`). */
  #subject(): string | null {
    if (this.for) return this.#current;
    return this.#current ?? (this.subject || null);
  }

  // ---------------------------------------------------------------- API

  /**
   * Agrega una evidencia: `{subject?, kind, text, file?: {key, name, type, size}, link?: {id,
   * label}}`. Con `endpoint` va al servidor (y se ve «Guardando…» mientras); sin él, queda en la
   * lista. Devuelve la lista nueva, o `null` si no se pudo (el motivo sale en `nx-evidence-error`).
   */
  async add(entry: EvidenceEntry): Promise<EvidenceItem[] | null> {
    const subject = (typeof entry?.subject === "string" && entry.subject) || this.#subject();
    const text = typeof entry?.text === "string" ? entry.text.trim() : "";
    if (!subject || !entry || !["file", "link", "note"].includes(entry.kind) || !text) return null;
    const e: EvidenceEntry = { ...entry, text };
    if (entry.kind === "file") this.#status = "";
    const local: EvidenceItem = {
      id: `e${Date.now().toString(36)}${(++uid).toString(36)}`,
      subject,
      kind: entry.kind,
      text,
      at: new Date().toISOString(),
    };
    const name = entry.file?.name ?? entry.link?.label ?? entry.name;
    if (name) local.name = name;
    if (safeHref(entry.href)) local.href = entry.href;
    if (entry.thumb) local.thumb = entry.thumb;
    if (!safeEndpoint(this.endpoint)) {
      this.#items = [...this.#items, local];
      this.#render();
      this.#changed(subject);
      return this.#items;
    }
    this.#saving.push(local);
    this.#render();
    try {
      const got = await this.#post(evidenceAddBody(e, subject));
      this.#saving = this.#saving.filter((x) => x !== local);
      this.#items = got ?? [...this.#items, local];
      this.#error = "";
      this.#render();
      this.#changed(subject);
      return this.#items;
    } catch (err) {
      this.#saving = this.#saving.filter((x) => x !== local);
      this.#fail("add", err);
      return null;
    }
  }

  /**
   * Quita una evidencia (sin preguntar: la confirmación es del botón). `true` si se quitó. Sin `id`
   * es el `remove()` de siempre: saca el elemento del DOM (lo llaman los frameworks).
   */
  remove(): void;
  remove(id: string): Promise<boolean>;
  remove(id?: string): void | Promise<boolean> {
    if (id === undefined) return super.remove();
    return this.#removeItem(id);
  }

  async #removeItem(id: string): Promise<boolean> {
    const it = this.#items.find((x) => x.id === id);
    if (!it) return false;
    if (!safeEndpoint(this.endpoint)) {
      this.#items = this.#items.filter((x) => x !== it);
      this.#render();
      this.#changed(it.subject);
      return true;
    }
    this.#removing.add(id);
    this.#render();
    try {
      const got = await this.#post({ op: "remove", id });
      this.#removing.delete(id);
      this.#items = got ?? this.#items.filter((x) => x.id !== id);
      this.#error = "";
      this.#render();
      this.#changed(it.subject);
      return true;
    } catch (err) {
      this.#removing.delete(id);
      this.#fail("remove", err);
      return false;
    }
  }

  /** Lleva a la captura (el foco en «¿Qué prueba?»); con `subject`, para ese elemento. */
  openAdd(subject?: string): void {
    if (typeof subject === "string" && subject) {
      this.#current = subject;
      this.#name = this.#nameOf(subject);
    }
    this.#render();
    if (!this.#subject() || this.readonly) return;
    const ta = this.#form.querySelector<HTMLElement>('[data-f="text"]');
    ta?.focus();
    ta?.scrollIntoView?.({ block: "nearest" });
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
        const node = (e as CustomEvent).detail?.node as { id?: unknown; answer?: unknown } | null;
        this.#follow(node && typeof node.id === "string" ? node.id : null, node && typeof node.answer === "string" ? node.answer : "");
      },
      { signal },
    );
    document.addEventListener(
      "nx-causes-evidence",
      (e) => {
        if (!mine(e)) return;
        const node = (e as CustomEvent).detail?.node as { id?: unknown } | null;
        if (node && typeof node.id === "string") this.openAdd(node.id);
      },
      { signal },
    );
    document.addEventListener(
      "nx-causes-change",
      (e) => {
        if (!mine(e) || !this.#current) return;
        const name = this.#nameOf(this.#current);
        if (name !== this.#name) (this.#name = name), this.#schedule();
      },
      { signal },
    );
    if (this.for && this.#current === null) {
      const sel = (document.getElementById(this.for) as { selected?: unknown } | null)?.selected;
      if (typeof sel === "string") this.#follow(sel, this.#nameOf(sel));
    }
    this.#render();
  }

  disconnectedCallback(): void {
    this.#life?.abort();
    this.#picker?.stop();
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    if (name === "items" || name === "labels") {
      if (value === null) return;
      try {
        (this as unknown as Record<string, unknown>)[name] = JSON.parse(value);
      } catch {
        console.warn(`[nx-evidence] el atributo "${name}" no es JSON válido`);
      }
      return;
    }
    if (old === value) return;
    if (name === "subject") this.#current = null;
    if (name === "for") {
      this.#current = null;
      this.#name = "";
    }
    if (name === "link-source" && !value && this.#kind === "link") this.#kind = "file";
    this.#schedule();
  }

  #build(): void {
    this.#built = true;
    this.#head = h("header", { class: "nx-evidence__head" });
    this.#list = h("div", { class: "nx-evidence__body" });
    this.#form = h("form", { class: "nx-evidence__add", novalidate: true });
    this.#sr = h("p", { class: "nx-evidence__sr", role: "status" });
    this.replaceChildren(this.#head, this.#list, this.#form, this.#sr);
    this.#form.addEventListener("submit", (e) => (e.preventDefault(), this.#submit()));
    this.addEventListener("click", (e) => this.#onClick(e));
    this.addEventListener("input", (e) => this.#onInput(e));
    this.addEventListener("change", (e) => this.#onChange(e));
    this.addEventListener("paste", (e) => this.#onPaste(e));
    this.addEventListener("dragover", (e) => this.#onDragOver(e));
    this.addEventListener("dragleave", (e) => {
      if (!this.contains(e.relatedTarget as Node | null)) this.removeAttribute("data-over");
    });
    this.addEventListener("drop", (e) => this.#onDrop(e));
  }

  #schedule(): void {
    if (this.#queued) return;
    this.#queued = true;
    queueMicrotask(() => {
      if (this.#queued) this.#render();
    });
  }

  // ---------------------------------------------------------------- red

  async #post(body: Record<string, unknown>): Promise<EvidenceItem[] | null> {
    const url = safeEndpoint(this.endpoint);
    if (!url) return null;
    const res = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    const got = (await res.json().catch(() => null)) as { items?: unknown; error?: unknown } | null;
    if (!res.ok || (got && typeof got.error === "string" && got.error)) throw new Error(typeof got?.error === "string" && got.error ? got.error : `HTTP ${res.status}`);
    return got && Array.isArray(got.items) ? cleanEvidence(got.items) : null;
  }

  #fail(op: EvidenceErrorDetail["op"], err: unknown): void {
    const message = errText(err);
    this.#error = fill(this.#labels.failed, { message });
    this.#render();
    this.#say(this.#error);
    emit(this, "nx-evidence-error", { op, message } satisfies EvidenceErrorDetail);
  }

  #changed(subject: string | null): void {
    const d: EvidenceChangeDetail = { items: this.#items, subject };
    if (this.for) d.for = this.for;
    emit(this, "nx-evidence-change", d);
  }

  #say(text: string): void {
    this.#sr.textContent = "";
    this.#sr.textContent = text;
  }

  // ---------------------------------------------------------------- seguir a <nx-causes>

  #nameOf(subject: string): string {
    if (!this.for) return "";
    const causes = (document.getElementById(this.for) as { causes?: { nodes?: unknown } } | null)?.causes;
    const nodes = Array.isArray(causes?.nodes) ? (causes.nodes as { id?: unknown; answer?: unknown }[]) : [];
    const n = nodes.find((x) => x && x.id === subject);
    return typeof n?.answer === "string" ? n.answer : "";
  }

  #follow(id: string | null, name: string): void {
    if (id === this.#current && name === this.#name) return;
    if (id !== this.#current) this.#resetDraft();
    this.#current = id;
    this.#name = id ? name || this.#nameOf(id) : "";
    this.#schedule();
  }

  #resetDraft(): void {
    this.#text = "";
    this.#file = null;
    this.#link = null;
    this.#error = "";
  }

  // ---------------------------------------------------------------- pintar

  #render(focus?: Focus): void {
    this.#queued = false;
    if (!this.#built) return;
    focus ??= this.#focused();
    const L = this.#labels;
    const subject = this.#subject();
    const shown = this.for && !subject ? [] : [...evidenceFor(this.#items, subject), ...this.#saving.filter((s) => s.subject === subject)].filter((i) => !this.#removing.has(i.id));
    const titleId = `${this.#uid}-t`;
    const count = shown.length;
    this.#head.replaceChildren(h("p", { class: "nx-evidence__title", id: titleId }, L.heading, count ? h("span", { class: "nx-evidence__count" }, count === 1 ? L.countOne : fill(L.countMany, { n: count })) : null));
    if (this.#name) this.#head.append(h("p", { class: "nx-evidence__about" }, fill(L.about, { name: short(this.#name, 120) })));
    if (this.for && !subject) {
      this.#list.replaceChildren(h("p", { class: "nx-evidence__empty" }, L.pick));
    } else if (!shown.length) {
      this.#list.replaceChildren(h("p", { class: "nx-evidence__empty" }, L.empty));
    } else {
      this.#list.replaceChildren(h("ul", { class: "nx-evidence__list", "aria-labelledby": titleId }, ...shown.map((it) => this.#item(it))));
    }
    if (this.#status) this.#list.append(h("p", { class: "nx-evidence__status", role: "status" }, this.#status));
    this.#form.hidden = this.readonly || !subject;
    if (!this.#form.hidden) this.#paintForm();
    else this.#form.replaceChildren();
    if (focus) this.#refocus(focus);
  }

  #item(it: EvidenceItem): HTMLLIElement {
    const L = this.#labels;
    const saving = this.#saving.includes(it);
    const thumb = it.thumb ? safeImageSrc(it.thumb) : undefined;
    const href = safeHref(it.href);
    const meta: string[] = [];
    if (it.by) meta.push(it.by);
    if (it.at) meta.push(this.#date(it.at));
    if (saving) meta.push(L.saving);
    const name = it.name || (href ? L.open : "");
    const li = h(
      "li",
      { class: `nx-evidence__item is-${it.kind}`, "data-id": it.id, "aria-busy": saving ? "true" : null },
      h("span", { class: "nx-evidence__thumb" }, thumb ? h("img", { src: thumb, alt: "", loading: "lazy", referrerpolicy: "no-referrer", decoding: "async" }) : glyph(G[it.kind])),
      h(
        "div",
        { class: "nx-evidence__main" },
        h("p", { class: "nx-evidence__text" }, it.text),
        name ? h("p", { class: "nx-evidence__name" }, href ? h("a", { href, target: "_blank", rel: "noopener noreferrer", "data-open": it.id }, name) : name) : null,
        meta.length ? h("p", { class: "nx-evidence__meta" }, meta.filter(Boolean).join(" · ")) : null,
      ),
    );
    if (!this.readonly && !saving) li.append(h("button", { type: "button", class: "nx-evidence__remove", "data-remove": it.id, "aria-label": `${L.remove}: ${short(it.text, 60)}`, title: L.remove }, glyph(G.trash)));
    return li;
  }

  #date(at: string): string {
    const d = new Date(at);
    if (Number.isNaN(d.getTime())) return "";
    const loc = resolveLocale(this);
    let f = dates.get(loc);
    if (!f) {
      try {
        f = new Intl.DateTimeFormat(loc, { day: "numeric", month: "short", year: "numeric" });
      } catch {
        f = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric" });
      }
      dates.set(loc, f);
    }
    return f.format(d);
  }

  #paintForm(): void {
    const L = this.#labels;
    const id = this.#uid;
    const kinds: EvidenceKind[] = this.linkSource ? ["file", "link", "note"] : ["file", "note"];
    if (!kinds.includes(this.#kind)) this.#kind = "file";
    const kindName = { file: L.kindFile, link: L.kindLink, note: L.kindNote };
    const parts: (Node | null)[] = [
      h("div", { class: "nx-evidence__kinds", role: "group", "aria-label": L.kind }, ...kinds.map((k) => h("button", { type: "button", class: "nx-evidence__kind", "data-kind": k, "aria-pressed": String(k === this.#kind) }, glyph(G[k]), h("span", null, kindName[k])))),
    ];
    if (this.#kind === "file") parts.push(this.#fileZone());
    if (this.#kind === "link") parts.push(this.#linkZone());
    const ta = h("textarea", { id: `${id}-text`, class: "nx-evidence__what", "data-f": "text", rows: 2, required: true, "aria-required": "true", maxlength: 2000, placeholder: this.#kind === "note" ? L.notePlaceholder : L.whatPlaceholder, "aria-invalid": this.#error === L.needText ? "true" : null, "aria-describedby": this.#error ? `${id}-err` : null });
    ta.value = this.#text;
    parts.push(h("label", { class: "nx-evidence__label", for: `${id}-text` }, L.what), ta);
    if (this.#error) parts.push(h("p", { class: "nx-evidence__error", id: `${id}-err`, role: "alert" }, this.#error));
    parts.push(h("div", { class: "nx-evidence__foot" }, h("button", { type: "submit", class: "nx-evidence__submit" }, L.add)));
    this.#form.replaceChildren(...parts.filter((p): p is Node => !!p));
  }

  #fileZone(): HTMLElement {
    const L = this.#labels;
    const id = `${this.#uid}-file`;
    const accept = (this.accept ?? "").trim();
    const max = formatBytes(this.maxSize, resolveLocale(this));
    if (this.#file) {
      const f = this.#file;
      return h(
        "div",
        { class: "nx-evidence__chosen" },
        glyph(G.file),
        h("span", { class: "nx-evidence__fname" }, f.name, h("span", { class: "nx-evidence__fsize" }, ` · ${formatBytes(f.size, resolveLocale(this))}`)),
        h("button", { type: "button", class: "nx-evidence__clear", "data-clear": "file", "aria-label": `${L.clearFile}: ${f.name}`, title: L.clearFile }, glyph(G.x)),
      );
    }
    const zone = h(
      "div",
      { class: "nx-evidence__zone" },
      h(
        "label",
        { class: "nx-evidence__drop", for: id },
        h("input", { type: "file", id, class: "nx-evidence__input", "data-f": "file", accept: accept || null, "aria-describedby": `${id}-lim` }),
        h("span", { class: "nx-evidence__up", "aria-hidden": "true" }, glyph(G.up)),
        h("span", null, h("strong", null, L.choose), ` ${L.drop}`, h("br"), h("span", { class: "nx-evidence__lim", id: `${id}-lim` }, `${fill(L.limits, { max })} · ${L.paste}`)),
      ),
    );
    const endpoint = (this.handoff ?? "").trim();
    if (endpoint) {
      void import("../handoff/index");
      zone.append(h("nx-handoff", { endpoint, kind: "photo", for: id, accept: accept || "image/*" }));
    }
    return zone;
  }

  #linkZone(): HTMLElement {
    const L = this.#labels;
    if (this.#link) {
      const o = this.#link;
      return h(
        "div",
        { class: "nx-evidence__chosen" },
        glyph(G.link),
        h("span", { class: "nx-evidence__fname" }, o.label, o.detail ? h("span", { class: "nx-evidence__fsize" }, ` · ${o.detail}`) : null),
        h("button", { type: "button", class: "nx-evidence__clear", "data-clear": "link", "aria-label": `${L.clearLink}: ${o.label}`, title: L.clearLink }, glyph(G.x)),
      );
    }
    const slot = h("div", { class: "nx-evidence__linkslot" });
    if (this.#picker) slot.append(this.#picker.el);
    else {
      this.#pickerP ??= import("./evidence-link").then(
        ({ EvidenceLinkPicker }) => {
          this.#picker = new EvidenceLinkPicker({
            uid: this.#uid,
            source: () => this.linkSource,
            labels: () => this.#labels,
            pick: (o) => {
              this.#link = o;
              this.#error = "";
              this.#render({ f: "text" });
            },
            error: (message) => emit(this, "nx-evidence-error", { op: "link", message } satisfies EvidenceErrorDetail),
          });
          this.#schedule();
        },
        (e) => console.warn("[nx-evidence] no se pudo cargar la búsqueda de registros", e),
      );
    }
    return slot;
  }

  #focused(): Focus | undefined {
    const a = document.activeElement as HTMLElement | null;
    if (!a || !this.contains(a)) return undefined;
    if (a.dataset.f) {
      const t = a as HTMLTextAreaElement;
      return { f: a.dataset.f, start: a.dataset.f === "text" ? t.selectionStart : null, end: a.dataset.f === "text" ? t.selectionEnd : null };
    }
    if (a.dataset.kind) return { kind: a.dataset.kind as EvidenceKind };
    return undefined;
  }

  #refocus(f: Focus): void {
    let el: HTMLElement | null = null;
    if ("f" in f) el = this.querySelector<HTMLElement>(`[data-f="${f.f}"]`);
    else if ("kind" in f) el = this.querySelector<HTMLElement>(`[data-kind="${f.kind}"]`);
    if (!el) return;
    el.focus({ preventScroll: true });
    if ("f" in f && f.f === "text") {
      const t = el as HTMLTextAreaElement;
      try {
        t.setSelectionRange(f.start ?? t.value.length, f.end ?? t.value.length);
      } catch {
        /* sin selección */
      }
    }
  }

  // ---------------------------------------------------------------- interacción

  #onInput(e: Event): void {
    const t = e.target as HTMLTextAreaElement;
    if (t.dataset?.f !== "text") return;
    this.#text = t.value;
    if (this.#error && t.value.trim() && this.#error === this.#labels.needText) {
      this.#error = "";
      this.#render();
    }
  }

  #onChange(e: Event): void {
    const t = e.target as HTMLInputElement;
    if (t.dataset?.f !== "file" || t.type !== "file") return;
    const file = t.files?.[0];
    if (file) this.#take(file);
  }

  #canTake(): boolean {
    return !this.readonly && !!this.#subject();
  }

  #onPaste(e: ClipboardEvent): void {
    if (!this.#canTake()) return;
    const file = e.clipboardData?.files?.[0];
    if (!file) return;
    e.preventDefault();
    this.#take(file);
  }

  #onDragOver(e: DragEvent): void {
    if (!this.#canTake() || ![...(e.dataTransfer?.types ?? [])].includes("Files")) return;
    e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    this.setAttribute("data-over", "");
  }

  #onDrop(e: DragEvent): void {
    this.removeAttribute("data-over");
    if (!this.#canTake()) return;
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    e.preventDefault();
    this.#take(file);
  }

  /** Un archivo soltado, pegado o elegido: se revisa y queda esperando lo que prueba. */
  #take(file: File): void {
    const L = this.#labels;
    const accept = (this.accept ?? "").trim();
    this.#kind = "file";
    if (accept && !acceptsFile(accept, file.name, file.type)) this.#error = L.badType;
    else if (file.size > this.maxSize) this.#error = fill(L.tooBig, { max: formatBytes(this.maxSize, resolveLocale(this)) });
    else {
      this.#file = file;
      this.#error = "";
    }
    this.#render({ f: this.#file === file ? "text" : "file" });
  }

  #onClick(e: MouseEvent): void {
    const t = e.target as Element;
    const kind = t.closest?.<HTMLElement>("[data-kind]")?.dataset.kind as EvidenceKind | undefined;
    if (kind) {
      if (kind !== this.#kind) {
        this.#kind = kind;
        this.#error = "";
        this.#render({ kind });
      }
      return;
    }
    const clear = t.closest?.<HTMLElement>("[data-clear]")?.dataset.clear;
    if (clear) {
      if (clear === "file") this.#file = null;
      else this.#link = null;
      this.#render({ f: clear === "file" ? "file" : "link" });
      return;
    }
    const rm = t.closest?.<HTMLElement>("[data-remove]");
    if (rm) return void this.#confirmRemove(rm.dataset.remove!, rm);
    const open = t.closest?.<HTMLElement>("a[data-open]");
    if (open) {
      const item = this.#items.find((x) => x.id === open.dataset.open);
      if (item && !emit(this, "nx-evidence-open", { item }, true)) e.preventDefault();
    }
  }

  async #confirmRemove(id: string, origin: Element): Promise<void> {
    const it = this.#items.find((x) => x.id === id);
    if (!it || this.readonly) return;
    const L = this.#labels;
    const { nxConfirm } = await import("../confirm/index");
    const ok = await nxConfirm({ heading: L.removeTitle, message: fill(L.removeMessage, { text: short(it.text) }), confirmLabel: L.remove, cancelLabel: L.cancel, hold: 0, origin });
    if (ok) void this.remove(id);
  }

  #submit(): void {
    const L = this.#labels;
    const subject = this.#subject();
    if (!subject || this.readonly) return;
    const text = this.#text.trim();
    const need = (msg: string, f: string) => {
      this.#error = msg;
      this.#render({ f });
    };
    if (this.#kind === "file" && !this.#file) return need(L.needFile, "file");
    if (this.#kind === "link" && !this.#link) return need(L.needLink, "link");
    if (!text) return need(L.needText, "text");
    if (this.#kind === "file") {
      const file = this.#file!;
      // Nadie lo canceló: no hay quien suba el archivo.
      if (emit(this, "nx-evidence-file", { subject, file, text } satisfies EvidenceFileDetail, true)) return need(L.noUpload, "text");
      this.#status = fill(L.uploading, { name: file.name });
      this.#say(this.#status);
      this.#resetDraft();
      this.#render({ f: "text" });
      return;
    }
    const entry: EvidenceEntry = this.#kind === "link" ? { subject, kind: "link", text, link: { id: this.#link!.value, label: this.#link!.label } } : { subject, kind: "note", text };
    this.#resetDraft();
    void this.add(entry);
    this.#render({ f: "text" });
  }
}

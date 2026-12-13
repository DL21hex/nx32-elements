/**
 * `<nx-uploads>`: muchos archivos de una vez —elegidos o soltados—, cada uno subido por la app con
 * su propio estado: en cola, subiendo, listo (con lo que dijo el servidor) o con error (y
 * «Reintentar»). Van de uno en uno o de N a la vez (`concurrency`).
 *
 * El elemento no sube nada (principio 2): por cada archivo que sale emite `nx-uploads-file`
 * `{id, file, attempt}`, **cancelable**; la app lo cancela para decir «me encargo», lo envía y
 * contesta `settle(id, {message?, tone?, href?} | {error})`. Si nadie lo cancela, la fila dice que
 * aquí no se puede subir y la cola se detiene. Un archivo que no sirve (tipo, tamaño, vacío) entra a
 * la lista con su motivo y nunca sale; uno que ya estaba no se agrega otra vez.
 *
 * La cola arranca con el botón «Subir N archivos» (o `start()`), o sola al agregar con `auto`. Lo
 * que se agrega mientras corre se suma a la cola. «Pausar» deja terminar lo que va y no empieza
 * más. Al vaciarse sale `nx-uploads-done`; cada cambio, `nx-uploads-change`. `removeFile(id)` quita
 * uno de la lista y `clear()` la vacía (nunca lo que está subiendo).
 *
 * Dentro de un `<nx-dialog>` lleva su propia cuenta de lo pendiente (`dirty`, `markClean()`), como
 * un `<nx-form>`: su `<input type="file">` no marca el diálogo, que solo avisa al cerrar si queda
 * algo en cola, subiendo o con error.
 */
import { attrProps, Base, boolAttr, upgrade } from "../../core/define";
import { emit, h, setAttr } from "../../core/dom";
import { glyph } from "../../core/icons";
import { mergeLabels } from "../../core/labels";
import { resolveLocale } from "../../core/locale";
import { formatBytes } from "../capture/logic";
import { acceptText, cleanResult, concurrencyOf, fileKey, fileProblem, fillLabel as fill, nextToStart, positiveOr, summarize, summaryText, UPLOADS_MAX_FILES, UPLOADS_MAX_SIZE } from "./logic";
import type { UploadItem, UploadResult, UploadsChangeDetail, UploadsDoneDetail, UploadsFileDetail, UploadsLabels, UploadsOpenDetail, UploadsSummary } from "./types";

export const UPLOADS_LABELS: UploadsLabels = {
  choose: "Elige archivos",
  drop: "o suéltalos aquí",
  limits: "{accept} · hasta {max} cada uno",
  limitsAny: "Hasta {max} cada uno",
  start: "Subir {n} archivos",
  startOne: "Subir 1 archivo",
  pause: "Pausar",
  resume: "Continuar",
  retryFailed: "Reintentar {n} con error",
  clear: "Vaciar la lista",
  remove: "Quitar",
  retry: "Reintentar",
  open: "Ver",
  queued: "En cola",
  running: "Subiendo…",
  done: "Listo",
  failed: "No se pudo subir",
  badType: "Este tipo de archivo no sirve aquí: elige {accept}",
  tooBig: "Pasa de {max}",
  empty: "El archivo está vacío",
  noHandler: "Aquí no se pueden subir archivos",
  duplicates: "{n} ya estaban en la lista",
  duplicatesOne: "1 ya estaba en la lista",
  tooMany: "Caben {max} archivos: {n} quedaron fuera",
  progress: "Subiendo · {done} de {total}",
  sumQueued: "{n} en cola",
  sumDone: "{n} listos",
  sumDoneOne: "1 listo",
  sumFailed: "{n} con error",
  sumRejected: "{n} no sirven",
  sumRejectedOne: "1 no sirve",
  list: "{n} archivos",
};

const UPLOAD = '<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>';
const CHECK = '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>';
const ALERT = '<circle cx="12" cy="12" r="10"/><path d="M12 8v4"/><path d="M12 16h.01"/>';
const BAN = '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>';
const CLOCK = '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>';

/** Un archivo de la cola, con lo que la app no ve (el `File` y su huella). */
type Entry = UploadItem & { file: File; key: string; hrefLabel?: string };

let uid = 0;

export class NxUploads extends Base {
  static {
    attrProps(this, ["accept"]);
  }
  /** Los archivos que sirven, con la sintaxis de `<input accept>` (`.txt,text/plain`). Sin él, todos. */
  declare accept: string | null;
  static observedAttributes = ["accept", "max-size", "max-files", "concurrency", "auto", "disabled", "locale", "labels"];

  #uid = `nx-uploads${++uid}`;
  #items: Entry[] = [];
  #labels: UploadsLabels = UPLOADS_LABELS;
  /** La cola corre: lo que está en cola va saliendo. */
  #active = false;
  /** Algo salió en esta corrida (para avisar `done` una sola vez al vaciarse). */
  #ranSome = false;
  /** Se pausó con cosas en cola: el botón dice «Continuar». */
  #paused = false;
  #pumping = false;
  #again = false;
  #note = "";
  #seq = 0;
  #rows = new Map<string, HTMLLIElement>();
  #input?: HTMLInputElement;
  #zone?: HTMLButtonElement;
  #lim?: HTMLSpanElement;
  #bar?: HTMLDivElement;
  #sum?: HTMLSpanElement;
  #meter?: HTMLSpanElement;
  #acts?: HTMLDivElement;
  #noteEl?: HTMLParagraphElement;
  #list?: HTMLUListElement;

  // ---------------------------------------------------------------- propiedades

  /** El tope de cada archivo, en bytes (20 MB por defecto). */
  get maxSize(): number {
    return positiveOr(this.getAttribute("max-size"), UPLOADS_MAX_SIZE);
  }
  set maxSize(v: number | null | undefined) {
    setAttr(this, "max-size", v);
  }
  /** Cuántos archivos caben en la lista (200 por defecto). */
  get maxFiles(): number {
    return positiveOr(this.getAttribute("max-files"), UPLOADS_MAX_FILES);
  }
  set maxFiles(v: number | null | undefined) {
    setAttr(this, "max-files", v);
  }
  /** Cuántos suben a la vez: 1 (por defecto, uno detrás de otro) a 6. */
  get concurrency(): number {
    return concurrencyOf(this.getAttribute("concurrency"));
  }
  set concurrency(v: number | null | undefined) {
    setAttr(this, "concurrency", v);
  }
  /** La cola arranca sola al agregar archivos (sin el botón «Subir»). */
  get auto(): boolean {
    return boolAttr(this, "auto");
  }
  set auto(v: boolean) {
    this.toggleAttribute("auto", !!v);
  }
  /** No deja agregar ni empezar (lo que va subiendo termina). */
  get disabled(): boolean {
    return boolAttr(this, "disabled");
  }
  set disabled(v: boolean) {
    this.toggleAttribute("disabled", !!v);
  }
  get locale(): string {
    return resolveLocale(this);
  }
  set locale(v: string | null | undefined) {
    setAttr(this, "locale", v);
  }
  get labels(): UploadsLabels {
    return this.#labels;
  }
  set labels(v: Partial<UploadsLabels> | null | undefined) {
    this.#labels = mergeLabels(UPLOADS_LABELS, v);
    if (this.#list) this.#render(true);
  }
  /** La lista, sin los archivos: `{id, name, size, state, message, tone?, href?, attempts}`. */
  get items(): UploadItem[] {
    return this.#items.map(({ file: _f, key: _k, hrefLabel: _l, ...it }) => ({ ...it }));
  }
  /** Cuántos hay en cada estado. */
  get summary(): UploadsSummary {
    return summarize(this.#items);
  }
  /** La cola corre o hay archivos subiendo (para no dejar cerrar un panel a mitad de camino). */
  get running(): boolean {
    return this.#active || this.#items.some((e) => e.state === "running");
  }
  /**
   * Hay archivos que no se cargaron: en cola, subiendo o con error. Un `<nx-dialog>` lo suma a su
   * propio `dirty` (como el de un `<nx-form>`): cerrar el panel con todo cargado no pide confirmar, y
   * con algo pendiente sí. Elegir archivos no marca el diálogo por su cuenta: la cuenta es esta.
   */
  get dirty(): boolean {
    return this.#items.some((e) => e.state === "queued" || e.state === "running" || e.state === "failed");
  }
  /**
   * Suelta lo que no se cargó y no está subiendo (en cola y con error). Lo llama un `<nx-dialog>` al
   * abrirse, al descartar y al pasar de registro. Lo que sube termina; lo cargado queda en la lista.
   */
  markClean(): void {
    const keep = this.#items.filter((e) => e.state !== "queued" && e.state !== "failed");
    if (keep.length === this.#items.length) return;
    this.#items = keep;
    this.#pump();
  }

  // ---------------------------------------------------------------- API

  /** Agrega archivos a la lista. Devuelve cuántos quedaron en cola (los que no sirven no cuentan). */
  add(files: Iterable<File> | ArrayLike<File> | null | undefined): number {
    if (!files || this.disabled) return 0;
    const L = this.#labels;
    const seen = new Set(this.#items.map((e) => e.key));
    let room = this.maxFiles - this.#items.length;
    let queued = 0;
    let dupes = 0;
    let over = 0;
    for (const file of Array.from(files as ArrayLike<File>)) {
      if (!file || typeof file.name !== "string") continue;
      const key = fileKey(file);
      if (seen.has(key)) {
        dupes++;
        continue;
      }
      if (room <= 0) {
        over++;
        continue;
      }
      seen.add(key);
      room--;
      const problem = fileProblem(file, this.accept ?? "", this.maxSize, L, this.locale);
      this.#items.push({ id: `${this.#uid}-${++this.#seq}`, name: file.name, size: file.size, state: problem ? "rejected" : "queued", message: problem, attempts: 0, file, key });
      if (!problem) queued++;
    }
    const notes = [];
    if (dupes) notes.push(dupes === 1 ? L.duplicatesOne : fill(L.duplicates, { n: dupes }));
    if (over) notes.push(fill(L.tooMany, { max: this.maxFiles, n: over }));
    this.#note = notes.join(" · ");
    if (queued && this.auto) this.#active = true;
    this.#pump();
    return queued;
  }

  /** Empieza (o continúa) la cola. */
  start(): void {
    if (this.disabled || !this.#items.some((e) => e.state === "queued")) return;
    this.#active = true;
    this.#paused = false;
    this.#pump();
  }

  /** Deja terminar lo que va subiendo y no empieza más. */
  pause(): void {
    if (!this.#active) return;
    this.#active = false;
    this.#paused = this.#items.some((e) => e.state === "queued");
    this.#pump();
  }

  /** Vuelve a la cola un archivo con error (o todos, sin `id`) y la arranca. Devuelve cuántos. */
  retry(id?: string): number {
    let n = 0;
    for (const e of this.#items) {
      if (e.state !== "failed" || (id !== undefined && e.id !== id)) continue;
      e.state = "queued";
      e.message = "";
      n++;
    }
    if (!n) return 0;
    if (!this.disabled) {
      this.#active = true;
      this.#paused = false;
    }
    this.#pump();
    return n;
  }

  /** Quita un archivo de la lista (no uno que está subiendo). */
  removeFile(id: string): boolean {
    const i = this.#items.findIndex((e) => e.id === id);
    if (i < 0 || this.#items[i].state === "running") return false;
    this.#items.splice(i, 1);
    this.#pump();
    return true;
  }

  /** Vacía la lista, salvo lo que está subiendo, y detiene la cola. */
  clear(): void {
    this.#items = this.#items.filter((e) => e.state === "running");
    this.#active = false;
    this.#paused = false;
    this.#note = "";
    this.#pump();
  }

  /** La respuesta de la app para un archivo que salió: `{message?, tone?, href?, hrefLabel?}` o `{error}`. */
  settle(id: string, result?: UploadResult | null): boolean {
    const e = this.#items.find((x) => x.id === id);
    if (!e || e.state !== "running") return false;
    const r = cleanResult(result, this.#labels);
    e.state = r.ok ? "done" : "failed";
    e.message = r.message;
    if (r.ok) {
      e.tone = r.tone;
      e.href = r.href;
      e.hrefLabel = r.hrefLabel;
    }
    this.#pump();
    return true;
  }

  // ---------------------------------------------------------------- ciclo de vida

  connectedCallback(): void {
    upgrade(this);
    if (!this.#list) this.#build();
    this.#render(true);
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === "labels") {
      if (value === null) return void (this.labels = null);
      try {
        this.labels = JSON.parse(value);
      } catch {
        console.warn('[nx-uploads] el atributo "labels" no es JSON válido');
      }
      return;
    }
    if (!this.#list) return;
    // Más a la vez, o quitar `disabled`, puede dejar salir a otros.
    if (name === "concurrency" || name === "disabled") return this.#pump();
    this.#render(name === "locale");
  }

  // ---------------------------------------------------------------- la cola

  /** Saca lo que cabe, avisa el fin de una corrida y repinta. Reentrante: un `settle` dentro del
   *  manejador de `nx-uploads-file` no saca dos veces el mismo archivo. */
  #pump(): void {
    if (this.#pumping) {
      this.#again = true;
      return;
    }
    this.#pumping = true;
    try {
      do {
        this.#again = false;
        if (!this.#active || this.disabled) break;
        for (const id of nextToStart(this.#items, this.concurrency)) {
          const e = this.#items.find((x) => x.id === id);
          if (!e || e.state !== "queued") continue;
          e.state = "running";
          e.message = "";
          e.tone = undefined;
          e.href = undefined;
          e.attempts++;
          this.#ranSome = true;
          this.#render();
          const detail: UploadsFileDetail = { id: e.id, file: e.file, attempt: e.attempts };
          const claimed = !emit(this, "nx-uploads-file", detail, true);
          if (!claimed && e.state === "running") {
            e.state = "failed";
            e.message = this.#labels.noHandler;
            this.#active = false;
            break;
          }
        }
      } while (this.#again);
    } finally {
      this.#pumping = false;
    }
    const s = summarize(this.#items);
    if (!s.running && (!s.queued || !this.#active)) {
      if (!s.queued) {
        this.#active = false;
        this.#paused = false;
      }
      if (this.#ranSome) {
        this.#ranSome = false;
        this.#render();
        this.#changed();
        emit(this, "nx-uploads-done", { items: this.items, summary: s } satisfies UploadsDoneDetail);
        return;
      }
    }
    this.#render();
    this.#changed();
  }

  #changed(): void {
    emit(this, "nx-uploads-change", { items: this.items, summary: summarize(this.#items), running: this.running } satisfies UploadsChangeDetail);
  }

  // ---------------------------------------------------------------- pintar

  #build(): void {
    this.#input = h("input", { type: "file", multiple: true, class: "nx-uploads__input", tabindex: "-1", "aria-hidden": "true" });
    this.#input.addEventListener("change", () => {
      const files = this.#input!.files;
      if (files?.length) this.add(files);
      // El mismo archivo, elegido otra vez, vuelve a avisar.
      try {
        this.#input!.value = "";
      } catch {
        /* algunos navegadores no lo permiten */
      }
    });
    this.#lim = h("small", { class: "nx-uploads__lim", id: `${this.#uid}-lim` });
    this.#zone = h(
      "button",
      { type: "button", class: "nx-uploads__zone", "data-act": "pick", "aria-describedby": `${this.#uid}-lim` },
      glyph(UPLOAD, "nx-uploads__zone-icon"),
      h("span", { class: "nx-uploads__say" }, h("strong", null), " ", h("span", null), this.#lim),
    );
    this.#sum = h("span", { class: "nx-uploads__sum", role: "status" });
    this.#meter = h("span", { class: "nx-uploads__meter-fill" });
    this.#acts = h("div", { class: "nx-uploads__acts" });
    this.#bar = h("div", { class: "nx-uploads__bar", hidden: true }, h("div", { class: "nx-uploads__head" }, this.#sum, this.#acts), h("span", { class: "nx-uploads__meter", "aria-hidden": "true" }, this.#meter));
    this.#noteEl = h("p", { class: "nx-uploads__note", role: "status", hidden: true });
    this.#list = h("ul", { class: "nx-uploads__list", role: "list" });

    this.addEventListener("click", (ev) => this.#onClick(ev));
    this.addEventListener("dragover", (ev) => this.#onDrag(ev, true));
    this.addEventListener("dragleave", (ev) => this.#onDrag(ev, false));
    this.addEventListener("drop", (ev) => this.#onDrop(ev));
  }

  #onClick(ev: Event): void {
    const t = ev.target as Element;
    const act = t.closest?.<HTMLElement>("[data-act]");
    if (!act || !this.contains(act)) return;
    const id = act.closest<HTMLElement>(".nx-uploads__item")?.dataset.id;
    switch (act.dataset.act) {
      case "pick":
        if (!this.disabled) this.#input?.click();
        return;
      case "start":
        return this.start();
      case "pause":
        return this.pause();
      case "retry-all":
        return void this.retry();
      case "clear":
        return this.clear();
      case "retry":
        if (id) this.#keepFocus(id, () => this.retry(id));
        return;
      case "remove":
        if (id) this.#keepFocus(id, () => this.removeFile(id), true);
        return;
      case "open": {
        const href = act.getAttribute("href");
        if (id && href && !emit(this, "nx-uploads-open", { id, href } satisfies UploadsOpenDetail, true)) ev.preventDefault();
        return;
      }
    }
  }

  /** Tras una acción de fila, el foco sigue en esa fila (o, si se fue, en la siguiente o en la zona). */
  #keepFocus(id: string, run: () => unknown, leaving = false): void {
    const next = leaving ? (this.#rows.get(id)?.nextElementSibling ?? this.#rows.get(id)?.previousElementSibling) : null;
    run();
    const row = leaving ? (next as HTMLElement | null) : this.#rows.get(id);
    (row?.querySelector<HTMLElement>("[data-act]") ?? this.#zone)?.focus();
  }

  #onDrag(ev: DragEvent, over: boolean): void {
    if (this.disabled) return;
    if (over) {
      if (![...(ev.dataTransfer?.types ?? [])].includes("Files")) return;
      ev.preventDefault();
      if (ev.dataTransfer) ev.dataTransfer.dropEffect = "copy";
      this.toggleAttribute("data-over", true);
    } else if (!(ev.relatedTarget instanceof Node && this.contains(ev.relatedTarget))) this.removeAttribute("data-over");
  }

  #onDrop(ev: DragEvent): void {
    this.removeAttribute("data-over");
    if (this.disabled || !ev.dataTransfer?.files?.length) return;
    ev.preventDefault();
    this.add(ev.dataTransfer.files);
  }

  /** Repinta la zona, la barra y las filas; con `all`, también las que no cambiaron (textos, locale). */
  #render(all = false): void {
    if (!this.#list) return;
    const L = this.#labels;
    const locale = this.locale;
    const accept = this.accept ?? "";
    const max = formatBytes(this.maxSize, locale);

    for (const el of [this.#input, this.#zone, this.#bar, this.#noteEl, this.#list]) if (el && el.parentNode !== this) this.append(el);
    if (this.#input) {
      if (accept) this.#input.setAttribute("accept", accept);
      else this.#input.removeAttribute("accept");
    }
    const zone = this.#zone!;
    zone.disabled = this.disabled;
    zone.querySelector("strong")!.textContent = L.choose;
    zone.querySelector(".nx-uploads__say > span")!.textContent = L.drop;
    this.#lim!.textContent = accept ? fill(L.limits, { accept: acceptText(accept), max }) : fill(L.limitsAny, { max });

    const s = summarize(this.#items);
    this.#bar!.hidden = !s.total;
    const sum = summaryText(s, this.#active, L);
    if (this.#sum!.textContent !== sum) this.#sum!.textContent = sum;
    const processed = s.done + s.failed;
    const total = processed + s.queued + s.running;
    this.#meter!.style.inlineSize = `${total ? Math.round((processed / total) * 100) : 0}%`;
    this.#bar!.toggleAttribute("data-active", this.#active || s.running > 0);
    this.#paintActs(s);

    this.#noteEl!.hidden = !this.#note;
    if (this.#noteEl!.textContent !== this.#note) this.#noteEl!.textContent = this.#note;

    this.#list.setAttribute("aria-label", fill(L.list, { n: s.total }));
    this.#list.hidden = !s.total;
    const keep = new Set(this.#items.map((e) => e.id));
    for (const [id, li] of this.#rows)
      if (!keep.has(id)) {
        li.remove();
        this.#rows.delete(id);
      }
    let prev: Element | null = null;
    for (const e of this.#items) {
      let li = this.#rows.get(e.id);
      const sig = `${e.state}|${e.message}|${e.tone ?? ""}|${e.href ?? ""}|${e.hrefLabel ?? ""}`;
      if (!li) {
        li = h("li", { class: "nx-uploads__item", "data-id": e.id });
        this.#rows.set(e.id, li);
      }
      if (all || li.dataset.sig !== sig) {
        li.dataset.sig = sig;
        this.#paintRow(li, e, locale);
      }
      const want: Element | null = prev ? prev.nextElementSibling : this.#list.firstElementChild;
      if (want !== li) this.#list.insertBefore(li, want);
      prev = li;
    }
  }

  #paintActs(s: UploadsSummary): void {
    const L = this.#labels;
    const btns: HTMLButtonElement[] = [];
    const btn = (act: string, label: string, primary = false) => h("button", { type: "button", class: `nx-uploads__btn${primary ? "" : " nx-uploads__btn--soft"}`, "data-act": act, disabled: this.disabled && act !== "pause" }, label);
    if (this.#active && s.queued) btns.push(btn("pause", L.pause));
    if (!this.#active && s.queued) btns.push(btn("start", this.#paused ? L.resume : s.queued === 1 ? L.startOne : fill(L.start, { n: s.queued }), true));
    if (s.failed) btns.push(btn("retry-all", fill(L.retryFailed, { n: s.failed })));
    if (!this.#active && !s.running && s.total) btns.push(btn("clear", L.clear));
    // Sin reemplazar lo que no cambió: el foco de un botón que sigue ahí no se pierde.
    const sig = btns.map((b) => `${b.dataset.act}:${b.textContent}:${b.disabled}`).join("|");
    if (this.#acts!.dataset.sig === sig) return;
    const had = (document.activeElement as HTMLElement | null)?.closest?.(".nx-uploads__acts") === this.#acts ? (document.activeElement as HTMLElement).dataset.act : null;
    this.#acts!.dataset.sig = sig;
    this.#acts!.replaceChildren(...btns);
    if (had) (btns.find((b) => b.dataset.act === had) ?? btns[0] ?? this.#zone)?.focus();
  }

  #paintRow(li: HTMLLIElement, e: Entry, locale: string): void {
    const L = this.#labels;
    li.dataset.state = e.state;
    if (e.state === "done" && e.tone) li.dataset.tone = e.tone;
    else delete li.dataset.tone;
    const mark = e.state === "running" ? h("span", { class: "nx-spinner", "aria-hidden": "true" }) : glyph(e.state === "done" ? CHECK : e.state === "failed" ? ALERT : e.state === "rejected" ? BAN : CLOCK, "nx-uploads__mark");
    const msg = e.message || (e.state === "queued" ? L.queued : e.state === "running" ? L.running : e.state === "done" ? L.done : L.failed);
    let act: HTMLElement | null = null;
    if (e.state === "queued" || e.state === "rejected") act = h("button", { type: "button", class: "nx-uploads__row-act", "data-act": "remove", "aria-label": `${L.remove} ${e.name}` }, L.remove);
    else if (e.state === "failed") act = h("button", { type: "button", class: "nx-uploads__row-act", "data-act": "retry", "aria-label": `${L.retry} ${e.name}` }, L.retry);
    else if (e.state === "done" && e.href) {
      const text = e.hrefLabel || L.open;
      act = h("a", { class: "nx-uploads__row-act", "data-act": "open", href: e.href, "aria-label": `${text} ${e.name}` }, text);
    }
    li.replaceChildren(
      h("span", { class: "nx-uploads__state" }, mark),
      h("span", { class: "nx-uploads__main" }, h("span", { class: "nx-uploads__name" }, h("span", { class: "nx-uploads__file", title: e.name }, e.name), h("span", { class: "nx-uploads__size" }, formatBytes(e.size, locale))), h("span", { class: "nx-uploads__msg" }, msg)),
      act ?? "",
    );
  }
}

/**
 * `<nx-dialog>`: un diálogo que nace del botón que lo abrió y vuelve a él al cerrarse, que se
 * apila como paneles laterales para profundizar sin perder contexto, y que en móvil es una hoja
 * que se arrastra para cerrar. Si hay cambios sin guardar, avisa en el propio diálogo en vez de
 * perderlos.
 *
 * El elemento mismo es la capa superior (Popover API, `popover="manual"`): el contenido del autor
 * nunca se mueve, así que la hidratación de Solid no se rompe. Se comporta como modal:
 * `role="dialog"` + `aria-modal`, foco atrapado y devuelto, Escape, fondo que bloquea y scroll de la
 * página bloqueado. El componente solo agrega su cabecera y el aviso de cambios al final, y los
 * ubica con `order`.
 *
 * Abrir: `<button popovertarget="id">` (sin JS), `dlg.show()` (devuelve una promesa con el valor de
 * cierre) o el atributo `open`. Cerrar: el botón ×, Escape, clic fuera, `[data-nx-close]`,
 * `<form method="dialog">` o `dlg.close(valor)`.
 */
import { Base, boolAttr, upgrade } from "../../core/define";
import { h, safeHref } from "../../core/dom";
import { glyph } from "../../core/icons";
import { mergeLabels } from "../../core/labels";
import { WAIT_DELAY, waitEl, waitLeft, waitText } from "../../core/wait";
import { FOCUSABLE, focusFrom, hasStops, stepTab, tabOrder, tabThrough } from "../../core/order";
import type { BadgeTone } from "../badge/types";
import type { DialogHead } from "./dialog-head";
import type { CloseReason, DialogAction, DialogBadge, DialogLabels, DialogMode, DialogNavDetail, DialogSize } from "./types";

export const DIALOG_LABELS: DialogLabels = {
  close: "Cerrar",
  prev: "Registro anterior",
  next: "Registro siguiente",
  more: "Más acciones",
  unsaved: "Tienes cambios sin guardar",
  discard: "Descartar",
  keep: "Seguir editando",
  stack: "Niveles abiertos",
  loading: "Cargando…",
};

const X = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';
/** Las capas que viven fuera del diálogo y pueden tener el foco encima de él: los avisos, la paleta
 *  de comandos y un popover abierto que cuelga de <body> y no es otro diálogo (la tarjeta de
 *  <nx-explain> o de <nx-trend>, un recorrido). De estos últimos, solo los que se abrieron después
 *  del diálogo (ver `layer()`). */
const LAYER = "nx-toaster, nx-command, body > :popover-open:not(nx-dialog)";
/** Los de adentro que llevan su propia cuenta de cambios sin guardar (`dirty`) y la saben poner en
 *  cero (`markClean()`): un formulario, y una lista de archivos por subir (lo pendiente es lo que no
 *  se cargó, no haber elegido archivos). Lo que pasa dentro de ellos no pone la marca propia. */
const OWN_COUNT = "nx-form, nx-uploads";
/** Cuánto vale «lo último que se pulsó» como origen de un `show()` sin foco (ms). */
const INVOKER_TTL = 10_000;
/** Cerrar arrastrando: esta distancia (px), o un gesto rápido. */
const DRAG_CLOSE = 120;
/** Lo que se pulsa en el fondo hasta este tiempo después de quedar a la vista (ms) no lo cierra: es el
 *  segundo clic de un doble clic sobre el botón que lo abrió (un `nxConfirm` que se cerraba solo, con
 *  `false`), no la persona pulsando el fondo. */
const SETTLE_MS = 300;

let uid = 0;
/** Distingue esta carga de la página: el historial conserva estados de cargas anteriores. */
const SESSION = Math.random().toString(36).slice(2, 8);
/** Los diálogos abiertos, en el orden en que se abrieron (el último está arriba). */
const stack: NxDialog[] = [];
let lastInvoker: Element | null = null;
let invokedAt = 0;
let wired = false;
/** Los saltos de historial que hizo la librería: sus `popstate` no son la persona pulsando «atrás». */
let ownBacks = 0;
/** Las entradas por quitar en el próximo salto, de la de más arriba a la de más abajo. */
let backQueue: string[] = [];

/** Quita la entrada `state` de un diálogo cerrado. Varios cierres seguidos (las migas cierran varios
 *  niveles) van en un solo `history.go(-n)`: los `back()` seguidos el navegador los fusiona.
 *
 *  Solo se retrocede si la entrada de arriba del historial sigue siendo la del diálogo (antes de
 *  encolar y justo antes de saltar). Si la app navegó mientras tanto (un enlace dentro del diálogo,
 *  un router que lo desmonta al cambiar de ruta), retroceder desharía esa navegación: la entrada
 *  del diálogo se queda, y «atrás» sobre ella no hace nada. */
function queueBack(state: string): void {
  const top = backQueue[0] ?? state;
  if (history.state?.nxDialog !== top) return;
  if (backQueue.push(state) > 1) return;
  setTimeout(() => {
    const n = backQueue.length;
    const first = backQueue[0];
    backQueue = [];
    if (history.state?.nxDialog !== first) return;
    ownBacks++;
    history.go(-n);
  });
}

/** La URL de la entrada de historial de un diálogo: del mismo origen (`pushState` no acepta otro, y
 *  lanzaría a medio abrir) y de un esquema navegable. */
function historyUrl(url: string): string | undefined {
  const href = url ? safeHref(url) : location.href;
  if (!href) return undefined;
  try {
    const u = new URL(href, location.href);
    if (u.origin === location.origin) return u.href;
  } catch {
    /* inválida */
  }
  console.warn(`[nx-dialog] url fuera del origen de la página, se ignora: ${url}`);
  return undefined;
}

/** Listeners de documento, una sola vez: Escape y Tab van al diálogo de arriba. */
function wire(): void {
  if (wired || typeof document === "undefined") return;
  wired = true;
  // El botón que abrió el diálogo (para nacer de él y devolverle el foco).
  const invoker = (el: Element | null | undefined) => {
    lastInvoker = el ?? null;
    invokedAt = performance.now();
  };
  document.addEventListener("click", (e) => invoker((e.target as Element).closest?.("[popovertarget], [data-nx-origin]") ?? lastInvoker), true);
  document.addEventListener("pointerdown", (e) => invoker((e.target as Element).closest?.("button, a, [role='button'], [data-nx-origin]")), true);
  document.addEventListener("keydown", (e) => stack[stack.length - 1]?.handleKey(e));
  // El clic en el fondo se mira desde el documento y por posición: el clic sobre el `::backdrop` de
  // un popover no siempre llega al diálogo (en nx32 no le llegaba y el fondo no cerraba nada).
  for (const type of ["pointerdown", "click"]) document.addEventListener(type, (e) => stack[stack.length - 1]?.handleBackdrop(e as MouseEvent), true);
  document.addEventListener("focusin", (e) => {
    const t = e.target as Element;
    // El foco se fue a otro lado (con el teclado, o lo movió la app): el botón pulsado ya no es el origen.
    if (lastInvoker && !lastInvoker.contains(t)) lastInvoker = null;
    const top = stack[stack.length - 1];
    // El foco no se escapa del diálogo de arriba (las capas de `LAYER` sí pueden recibirlo). Si otro
    // `focusin` ya lo movió (el Tab desde una fecha, que lo lleva a su lugar), no se le quita.
    if (top && document.activeElement === t && !top.contains(t) && !top.layer(t)) top.focusFirst();
  });
  addEventListener("popstate", () => {
    if (ownBacks > 0) return void ownBacks--;
    const top = stack[stack.length - 1];
    if (top?.pushedState && history.state?.nxDialog !== top.pushedState) top.close(undefined, "history");
  });
}

/** Profundidad de cada diálogo abierto y migas del panel de arriba. */
function paintStack(): void {
  stack.forEach((d, i) => {
    d.dataset.depth = String(stack.length - 1 - i);
    d.toggleAttribute("data-stacked", i > 0);
    d.paintCrumbs(i === stack.length - 1 ? stack.slice(0, i).filter((x) => x.mode === "panel") : []);
  });
  syncInert();
}

/** Lo que nunca se vuelve `inert` bajo un diálogo: los avisos y la paleta de comandos (capas que
 *  pueden quedar por encima de él). */
const KEEP_LIVE = "nx-toaster, nx-command";
/** Lo que `syncInert` volvió `inert` (y no lo estaba): solo eso se le devuelve al cerrar. */
let inerted: Element[] = [];

/**
 * El fondo del diálogo de arriba, `inert`: ni el lector de pantalla lo recorre como si fuera parte
 * del diálogo ni se activa con el teclado o un clic. Un `showModal()` lo hace solo; el diálogo es un
 * popover (para no mover el contenido del autor), así que se hace a mano: los hermanos de cada
 * ancestro del diálogo, hasta `<body>`. No se tocan los avisos ni la paleta (`KEEP_LIVE`), ni lo que
 * los contiene; las capas que se crean después (un aviso nuevo, un menú que cuelga de `<body>`) no
 * existían y quedan vivas. Un clic en el fondo sigue cerrando: lo `inert` no recibe el evento, y le
 * llega a `<body>`, que es fondo.
 */
function syncInert(): void {
  if (typeof document === "undefined") return;
  for (const el of inerted) el.removeAttribute("inert");
  inerted = [];
  const top = stack[stack.length - 1];
  if (!top?.isConnected) return;
  for (let node: Element = top; node.parentElement && node !== document.body; node = node.parentElement) {
    for (const sib of node.parentElement.children) {
      if (sib === node || sib.hasAttribute("inert") || /^(SCRIPT|STYLE|TEMPLATE|LINK|META)$/.test(sib.tagName)) continue;
      if (sib.matches(KEEP_LIVE) || sib.querySelector(KEEP_LIVE)) continue;
      sib.setAttribute("inert", "");
      inerted.push(sib);
    }
  }
}

/** Lo último que se pulsó, si fue hace poco: un `show()` por temporizador no nace de un botón de hace minutos. */
const recentInvoker = () => (performance.now() - invokedAt < INVOKER_TTL ? lastInvoker : null);
const reduced = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const visible = (el: Element | null | undefined): el is HTMLElement => !!el?.isConnected && (el as HTMLElement).getClientRects?.().length > 0;
/** El popover está en la capa superior (sin la API, o si el selector no existe, se supone que no). */
const popoverOpen = (el: Element): boolean => {
  try {
    return el.matches(":popover-open");
  } catch {
    return false;
  }
};

/**
 * Un cambio de estado con View Transitions: el elemento `from` se convierte en `to` (el botón en el
 * diálogo, o al revés). Sin la API, o con movimiento reducido, el cambio es directo (y el CSS hace
 * su animación de entrada o salida).
 */
function morph(from: Element | null, to: Element | null, update: () => void): void {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void>; ready: Promise<void>; updateCallbackDone: Promise<void> } };
  if (!doc.startViewTransition || reduced() || !visible(from) || !to) return update();
  const name = "nx-dialog-morph";
  (from as HTMLElement).style.viewTransitionName = name;
  (to as HTMLElement).dataset.morph = "";
  const t = doc.startViewTransition(() => {
    (from as HTMLElement).style.viewTransitionName = "";
    (to as HTMLElement).style.viewTransitionName = name;
    update();
  });
  // Si el navegador no puede animar (pestaña oculta, otra transición), la transición se aborta: el
  // cambio igual se aplica, y sus promesas rechazadas no deben quedar sin atender.
  const quiet = () => {};
  t.ready.catch(quiet);
  t.updateCallbackDone.catch(quiet);
  t.finished.catch(quiet).finally(() => {
    (to as HTMLElement).style.viewTransitionName = "";
    delete (to as HTMLElement).dataset.morph;
  });
}

export class NxDialog extends Base {
  static observedAttributes = ["heading", "description", "labels", "open", "mode", "badge", "badge-tone", "badges", "avatar", "nav", "actions", "loading"];

  #uid = `nx-dialog${++uid}`;
  #labels: DialogLabels = DIALOG_LABELS;
  #built = false;
  #open = false;
  #opening = false;
  /** Cada apertura y cada cierre la suben: lo diferido de una sesión anterior (el cambio de View
   *  Transitions de un cierre seguido de una apertura, o al revés) ve que ya no es suyo y no hace nada. */
  #gen = 0;
  /** El componente está poniendo o quitando `open`: no es la app pidiendo abrir o cerrar. */
  #reflecting = false;
  /** El `aria-labelledby` es el del título (no uno del autor). */
  #ownLabel = false;
  #origin: Element | null = null;
  #resolve?: (v: string | undefined) => void;
  #promise?: Promise<string | undefined>;
  #dirty = false;
  /** Lo que espera la respuesta al aviso de cambios sin guardar: un cierre, o pasar de registro. */
  #pending: { value: string | undefined; reason: CloseReason } | { dir: DialogNavDetail["dir"] } | null = null;
  #downOutside = false;
  /** Cuándo quedó a la vista (`performance.now()`); 0 mientras abre. */
  #shownAt = 0;
  #drag: { y: number; t: number; id: number } | null = null;
  /** Los popovers de la página que ya estaban abiertos al abrirse: quedan debajo, el foco no va a ellos. */
  #under = new Set<Element>();
  /** La entrada de historial que agregó al abrirse (`url`), para que «atrás» lo cierre. */
  pushedState: string | null = null;
  returnValue: string | undefined;
  // Nodos propios.
  #head?: HTMLDivElement;
  #crumbs?: HTMLElement;
  #title?: HTMLHeadingElement;
  #desc?: HTMLParagraphElement;
  #closeBtn?: HTMLButtonElement;
  #guard?: HTMLDivElement;
  /** La espera de `loading` (se arma la primera vez que hace falta), desde cuándo y, si el registro
   *  llegó antes de que se viera lo mínimo, el reloj que la quita. */
  #wait?: HTMLDivElement;
  #waitSince = 0;
  #waitTimer?: ReturnType<typeof setTimeout>;
  #actions: DialogAction[] = [];
  #badges: DialogBadge[] = [];
  /** La cabecera de ficha (avatar, estado, pasar de registro, «Más»): un chunk aparte. */
  #extras?: Promise<DialogHead>;

  // ---------------------------------------------------------------- propiedades

  get heading(): string {
    return this.getAttribute("heading") ?? "";
  }
  set heading(v: string) {
    this.#attr("heading", v);
  }
  get description(): string {
    return this.getAttribute("description") ?? "";
  }
  set description(v: string) {
    this.#attr("description", v);
  }
  get mode(): DialogMode {
    return this.getAttribute("mode") === "panel" ? "panel" : "modal";
  }
  set mode(v: DialogMode) {
    this.#attr("mode", v);
  }
  get size(): DialogSize {
    const v = this.getAttribute("size");
    return v === "sm" || v === "lg" || v === "full" ? v : "md";
  }
  set size(v: DialogSize) {
    this.#attr("size", v);
  }
  /** Escape y el clic fuera no lo cierran (solo sus botones). */
  get persistent(): boolean {
    return boolAttr(this, "persistent");
  }
  set persistent(v: boolean) {
    this.toggleAttribute("persistent", !!v);
  }
  /** Al abrirse agrega una entrada al historial con esta URL (o la actual si es `""`): «atrás»
   *  cierra el diálogo, y la URL se puede compartir si la app la sabe abrir. */
  get url(): string | null {
    return this.getAttribute("url");
  }
  set url(v: string | null) {
    this.#attr("url", v);
  }
  get open(): boolean {
    return this.#open;
  }
  set open(v: boolean) {
    if (v) void this.show();
    else this.close(undefined, "api");
  }
  /**
   * Hay cambios sin guardar: la marca propia (se pone sola al escribir en un campo del autor que no
   * es de un `<nx-form>` ni de un `<nx-uploads>`, o la app con `dirty = true`) O algún `<nx-form>`
   * de adentro con `dirty`, también el de una pestaña oculta, o un `<nx-uploads>` con archivos que
   * no se cargaron. `dirty = false` (al guardar) solo quita la marca propia: un
   * formulario se da por guardado cuando la app le vuelve a asignar sus `values`, así que guardar
   * una pestaña no deja sin aviso a otra con cambios. Al abrirse, al descartar y al pasar de
   * registro, todo empieza limpio (los formularios, con `markClean()`).
   */
  get dirty(): boolean {
    return this.#dirty || this.#counted().some((f) => f.dirty === true);
  }
  set dirty(v: boolean) {
    this.#dirty = !!v;
    if (!v && !this.dirty) this.#showGuard(false);
  }
  /** El estado del registro, en una píldora al lado del título («Activa»). */
  get badge(): string | null {
    return this.getAttribute("badge");
  }
  set badge(v: string | null | undefined) {
    this.#attr("badge", v);
  }
  /** Tono de la píldora: `neutral`, `success`, `info`, `warning` o `danger`. */
  get badgeTone(): BadgeTone | null {
    return this.getAttribute("badge-tone") as BadgeTone | null;
  }
  set badgeTone(v: BadgeTone | null | undefined) {
    this.#attr("badge-tone", v);
  }
  /** Otras insignias, después del estado: las señales del registro que no son su estado
   *  («Extemporánea»). Cada una con su tono. El atributo acepta el mismo arreglo como JSON. */
  get badges(): DialogBadge[] {
    return this.#badges;
  }
  set badges(v: DialogBadge[] | null | undefined) {
    this.#badges = Array.isArray(v) ? v.filter((b) => b && typeof b === "object" && typeof b.label === "string" && b.label.trim() !== "").map((b) => ({ label: b.label, tone: b.tone })) : [];
    this.#paint();
  }
  /** Quién o qué es: una imagen (URL https o del mismo origen) o un nombre, del que salen las iniciales. */
  get avatar(): string | null {
    return this.getAttribute("avatar");
  }
  set avatar(v: string | null | undefined) {
    this.#attr("avatar", v);
  }
  /** Pasar al registro anterior o siguiente sin cerrar (abierto desde una tabla): `"prev next"`,
   *  `"next"`, `"prev"` o `""` (los dos botones, deshabilitados). Avisa con `nx-dialog-nav`
   *  (cancelable); con cambios sin guardar, antes pide la misma confirmación que al cerrar. */
  get nav(): string | null {
    return this.getAttribute("nav");
  }
  set nav(v: string | null | undefined) {
    this.#attr("nav", v);
  }
  /** El registro todavía no llega (se abrió la ficha, se pasó al siguiente): en lugar del contenido
   *  del autor, la espera común (una línea bajo la cabecera, una trama de puntos que respira y
   *  `labels.loading`); el diálogo lleva `aria-busy`. La cabecera sigue (cerrar, pasar de registro).
   *  Aparece a los 250 ms; si llegó a verse, se queda al menos medio segundo. */
  get loading(): boolean {
    return boolAttr(this, "loading");
  }
  set loading(v: boolean) {
    this.toggleAttribute("loading", !!v);
  }
  /** El menú «Más» de la cabecera. El atributo acepta el mismo arreglo como JSON. */
  get actions(): DialogAction[] {
    return this.#actions;
  }
  set actions(v: DialogAction[] | null | undefined) {
    this.#actions = Array.isArray(v) ? v.filter((a) => a && typeof a === "object" && a.id != null && typeof a.label === "string").map((a) => ({ ...a, id: String(a.id) })) : [];
    this.#paint();
  }
  get labels(): DialogLabels {
    return this.#labels;
  }
  set labels(v: Partial<DialogLabels> | null | undefined) {
    this.#labels = mergeLabels(DIALOG_LABELS, v);
    this.#paint();
  }

  // ---------------------------------------------------------------- API

  /** Abre el diálogo. `origin`: de dónde nace (por defecto, el botón que se acaba de pulsar).
   *  La promesa se resuelve al cerrarse, con el valor de cierre. */
  show(origin?: Element | null): Promise<string | undefined> {
    if (this.#open && this.#promise) return this.#promise;
    // Fuera del documento no hay capa superior: quedaría en la pila, atrapando Tab en toda la página.
    if (!this.isConnected) return Promise.resolve(undefined);
    wire();
    if (!this.#built) this.#build();
    this.#open = true;
    this.#shownAt = 0;
    this.#clean();
    this.returnValue = undefined;
    // De dónde nace: lo que se pasa, o el control con foco (quien lo abrió con teclado o clic), o
    // lo último que se pulsó (Safari no enfoca los botones al hacer clic).
    const active = document.activeElement;
    this.#origin = origin ?? (active && active !== document.body && !this.contains(active) ? active : recentInvoker());
    // La de esta apertura: si falla en el acto (`showPopover` lanza), `#finish` ya la resolvió y la quitó.
    const promise = (this.#promise = new Promise((r) => (this.#resolve = r)));
    this.#under = new Set([...document.body.children].filter((c) => !c.matches("nx-dialog, nx-toaster, nx-command") && popoverOpen(c)));
    stack.push(this);
    const gen = ++this.#gen;
    const update = () => {
      // Se cerró (o se volvió a abrir) antes de que llegara este cuadro.
      if (gen !== this.#gen) return;
      this.#opening = true;
      try {
        // Ya a la vista: un cierre que se deshizo antes de ocultarlo (`close(); show()`).
        if (!popoverOpen(this)) this.showPopover?.();
      } catch (err) {
        // Se quitó del documento entre `show()` y este cuadro: no queda abierto a medias.
        console.warn("[nx-dialog] no se pudo abrir", err);
        this.#opening = false;
        if (this.#open) this.#finish(undefined, "api", true);
        return;
      } finally {
        this.#opening = false;
      }
      this.#shownAt = performance.now();
      this.#reflect(true);
      paintStack();
      this.focusFirst();
      // Ya en la capa superior: quien escucha (los avisos de `nxToast`, que vuelven a subir) lo
      // hace sobre el diálogo ya visible. Con View Transitions esto llega un cuadro después.
      if (this.#open) this.dispatchEvent(new CustomEvent("nx-open-change", { detail: { open: true }, bubbles: true, composed: true }));
    };
    if (this.url !== null && typeof history !== "undefined" && typeof location !== "undefined") {
      const url = historyUrl(this.url);
      const state = `${SESSION}:${this.#uid}`;
      try {
        if (url) {
          history.pushState({ ...history.state, nxDialog: state }, "", url);
          this.pushedState = state;
        }
      } catch (err) {
        console.warn("[nx-dialog] no se pudo agregar la entrada de historial", err);
      }
    }
    // Los paneles se deslizan desde el borde; el modal nace del botón.
    if (this.mode === "modal") morph(this.#origin, this, update);
    else update();
    return promise;
  }

  /**
   * Cierra con `value`. Devuelve `false` si no se cerró: la app canceló `nx-dialog-close`, o hay
   * cambios sin guardar y la persona debe confirmar (lo que cierra la persona pasa por ese aviso;
   * lo que cierra la app con `close()` no).
   */
  close(value?: string, reason: CloseReason = "api"): boolean {
    return this.#close(value, reason, false);
  }

  /** `discarded`: la persona ya dijo «Descartar»; no se vuelve a preguntar. */
  #close(value: string | undefined, reason: CloseReason, discarded: boolean): boolean {
    if (!this.#open) return true;
    // Primero los que están encima (y cada uno puede negarse).
    for (let top = stack[stack.length - 1]; top && top !== this; top = stack[stack.length - 1]) {
      if (!top.close(undefined, "stack")) return false;
    }
    // La app puede negarse antes de todo, también antes del aviso de cambios (p. ej. mientras guarda).
    if (!discarded && !this.dispatchEvent(new CustomEvent("nx-dialog-beforeclose", { detail: { reason, value }, bubbles: true, composed: true, cancelable: true }))) {
      if (reason === "history" && this.pushedState) history.pushState({ ...history.state, nxDialog: this.pushedState }, "", location.href);
      return false;
    }
    const guarded = reason !== "api" && reason !== "form";
    if (guarded && !discarded && this.dirty) {
      this.#pending = { value, reason };
      this.#showGuard(true);
      if (reason === "history" && this.pushedState) history.pushState({ ...history.state, nxDialog: this.pushedState }, "", location.href);
      return false;
    }
    const ok = this.dispatchEvent(new CustomEvent("nx-dialog-close", { detail: { reason, value }, bubbles: true, composed: true, cancelable: true }));
    if (!ok) {
      if (reason === "history" && this.pushedState) history.pushState({ ...history.state, nxDialog: this.pushedState }, "", location.href);
      return false;
    }
    // Descartado: lo escrito no se protege más (los formularios conservan lo que se ve hasta que la
    // app los recargue; al abrir otra vez empiezan limpios).
    if (discarded) this.#clean();
    this.#finish(value, reason);
    return true;
  }

  /**
   * Pasa al registro anterior o siguiente, como los botones de la cabecera (y J / K): avisa con
   * `nx-dialog-nav` (cancelable: con `preventDefault()` no se pasa). Con cambios sin guardar, antes
   * pide la misma confirmación que al cerrar: «Seguir editando» se queda donde está y «Descartar»
   * pasa. Si pasa, lo que se protegía era del registro que se deja: `dirty` vuelve a `false` (si no,
   * cerrar la ficha siguiente, sin tocarla, preguntaría «¿Descartar?»). Devuelve si pasó.
   */
  requestNav(dir: DialogNavDetail["dir"]): boolean {
    if (this.#open && this.dirty) {
      this.#pending = { dir };
      this.#showGuard(true);
      return false;
    }
    return this.#nav(dir);
  }

  // ---------------------------------------------------------------- ciclo de vida

  connectedCallback(): void {
    upgrade(this);
    wire();
    if (!this.#built) this.#build();
    this.#paint();
    if (this.hasAttribute("open") && !this.#open) queueMicrotask(() => void (this.isConnected && !this.#open && this.show()));
  }

  disconnectedCallback(): void {
    if (this.#open) this.#finish(undefined, "api", true);
  }

  attributeChangedCallback(name: string, _old: string | null, value: string | null): void {
    if (name === "labels" || name === "actions" || name === "badges") {
      // Quitar el atributo vuelve a lo de fábrica (sin acciones ni insignias, los textos por defecto).
      if (value === null) return void (name === "labels" ? (this.labels = null) : name === "actions" ? (this.actions = null) : (this.badges = null));
      try {
        const parsed = JSON.parse(value);
        if (name === "labels") this.labels = parsed;
        else if (name === "actions") this.actions = parsed;
        else this.badges = parsed;
      } catch {
        console.warn(`[nx-dialog] el atributo "${name}" no es JSON válido`);
      }
      return;
    }
    if (name === "open") {
      if (this.#reflecting) return;
      if (value !== null && !this.#open && this.isConnected && this.#built) void this.show();
      else if (value === null && this.#open) this.close(undefined, "api");
      return;
    }
    this.#paint();
  }

  // ---------------------------------------------------------------- usado por el módulo

  /** Escape y Tab mientras es el diálogo de arriba. */
  handleKey(e: KeyboardEvent): void {
    if (e.defaultPrevented || (e.key !== "Escape" && e.key !== "Tab")) return;
    // El foco está en una capa de encima (la tarjeta de <nx-explain>): Escape y Tab son de ella.
    const a = document.activeElement;
    if (a && !this.contains(a) && this.layer(a)) return;
    if (e.key === "Escape") {
      // Un popover del autor abierto adentro (un menú propio): Escape lo cierra a él, no al diálogo.
      if (this.#popoverInside()) return;
      e.preventDefault();
      if (this.#guard && !this.#guard.hidden) return this.#showGuard(false);
      if (this.persistent) return this.#nudge();
      this.close(undefined, "escape");
    } else {
      // Tab recorre el diálogo en el orden en que se ve (la cabecera, que el componente agrega al
      // final, va primero; el pie, al final) y da la vuelta en los extremos. Adonde el navegador ya
      // va solo, lo hace él (así recorre los segmentos de una fecha o un shadow DOM).
      const back = e.shiftKey;
      const { els, to, native } = stepTab(this, a, back);
      if (native) return;
      // Si el de destino no acepta el foco, el siguiente: el foco nunca se queda atascado.
      const go = () => void (focusFrom(els, to ? els.indexOf(to) : back ? els.length - 1 : 0, back, true) || this.focus());
      // Desde una fecha, el navegador primero recorre sus segmentos; al salir de ella, se corrige.
      if (hasStops(a)) return tabThrough(this, a, go);
      e.preventDefault();
      go();
    }
  }

  /** Clic en el fondo mientras es el diálogo de arriba: empezó y terminó fuera de su caja, y no en
   *  algo suyo (un menú que se sale de la caja) ni en una capa de encima (un aviso). Un panel de abajo
   *  de la pila cuenta como fondo: pulsarlo vuelve a ese nivel. */
  handleBackdrop(e: MouseEvent): void {
    const t = e.target as Element;
    const out = (t === this || (!this.contains(t) && !this.layer(t))) && this.#outside(e);
    // Lo que se pulsa mientras abre o recién abierto (`SETTLE_MS`), y el segundo clic de un doble clic
    // (`detail` > 1, por lento que sea), no es un clic en el fondo.
    const early = !this.#shownAt || performance.now() - this.#shownAt < SETTLE_MS;
    if (e.type === "pointerdown") return void (this.#downOutside = out && !early);
    if (!out || !this.#downOutside) return;
    this.#downOutside = false;
    if (e.detail > 1) return;
    // Si el clic le llegó a la página de debajo, no la activa.
    if (t !== this) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (this.persistent) this.#nudge();
    else this.close(undefined, "backdrop");
  }

  /** `el` está en una capa de encima del diálogo (`LAYER`), no en un popover que ya estaba debajo. */
  layer(el: Element): boolean {
    const l = el.closest?.(LAYER);
    return !!l && !this.#under.has(l);
  }

  /** El primer campo (o `[autofocus]`); si no hay, el diálogo mismo. */
  focusFirst(): void {
    // `[autofocus]` puede ser un envoltorio (un <nx-button>): se enfoca lo enfocable de adentro.
    const auto = this.querySelector<HTMLElement>("[autofocus]");
    const inner = auto && (auto.matches(FOCUSABLE) ? auto : auto.querySelector<HTMLElement>(FOCUSABLE));
    // El primero en el orden en que se ve (no el pie, aunque el autor lo haya puesto antes en el DOM).
    const body = tabOrder(this).filter((el) => !this.#head?.contains(el));
    (inner ?? body[0] ?? this).focus({ preventScroll: true });
  }

  paintCrumbs(below: NxDialog[]): void {
    if (!this.#crumbs) return;
    this.#crumbs.hidden = !below.length || this.mode !== "panel";
    this.#crumbs.replaceChildren(...below.map((d) => h("button", { type: "button", class: "nx-dialog__crumb", "data-crumb": d.#uid }, d.heading || "…")));
  }

  // ---------------------------------------------------------------- interno

  #attr(name: string, v: string | null | undefined): void {
    if (v === null || v === undefined) this.removeAttribute(name);
    else this.setAttribute(name, v);
  }

  /** Un popover del autor abierto dentro del diálogo, que Escape cierra (no uno `manual`). */
  #popoverInside(): boolean {
    try {
      return !!this.querySelector(":popover-open:not(nx-dialog, [popover='manual'])");
    } catch {
      return false;
    }
  }

  /** Pone o quita `open` sin que `attributeChangedCallback` lo tome por un pedido de la app. */
  #reflect(on: boolean): void {
    this.#reflecting = true;
    try {
      this.toggleAttribute("open", on);
    } finally {
      this.#reflecting = false;
    }
  }

  #build(): void {
    this.#built = true;
    if (!this.hasAttribute("popover")) this.setAttribute("popover", "manual");
    this.setAttribute("role", this.getAttribute("role") ?? "dialog");
    this.setAttribute("aria-modal", "true");
    // El nombre sale del título; si el autor puso su `aria-labelledby`, ese manda (y sin título, su `aria-label`).
    this.#ownLabel = !this.hasAttribute("aria-labelledby");
    if (!this.hasAttribute("tabindex")) this.tabIndex = -1;

    this.#crumbs = h("nav", { class: "nx-dialog__crumbs", hidden: true });
    this.#title = h("h2", { class: "nx-dialog__title", id: `${this.#uid}-h` });
    this.#desc = h("p", { class: "nx-dialog__desc", id: `${this.#uid}-d` });
    this.#closeBtn = h("button", { type: "button", class: "nx-dialog__x nx-dialog__tool" }, glyph(X));
    // `__id`, `__trow` y `__tools` reciben lo de la cabecera de ficha cuando se carga.
    this.#head = h(
      "div",
      { class: "nx-dialog__head" },
      h("span", { class: "nx-dialog__handle", "aria-hidden": "true" }),
      this.#crumbs,
      h("div", { class: "nx-dialog__id" }, h("div", { class: "nx-dialog__titles" }, h("div", { class: "nx-dialog__trow" }, this.#title), this.#desc)),
      h("div", { class: "nx-dialog__tools" }, this.#closeBtn),
    );
    this.#guard = h(
      "div",
      { class: "nx-dialog__guard", role: "alert", hidden: true },
      h("span"),
      h("button", { type: "button", class: "nx-dialog__keep", "data-guard": "keep" }),
      h("button", { type: "button", class: "nx-dialog__discard", "data-guard": "discard" }),
    );
    this.append(this.#head, this.#guard);
    // Si la app reemplaza el contenido (`replaceChildren`, `innerHTML`), la cabecera vuelve.
    if (typeof MutationObserver !== "undefined")
      new MutationObserver(() => {
        if (this.#head!.parentNode !== this) this.append(this.#head!);
        if (this.#guard!.parentNode !== this) this.append(this.#guard!);
        if (this.hasAttribute("data-nx-wait") && this.#wait && this.#wait.parentNode !== this) this.append(this.#wait);
      }).observe(this, { childList: true });

    this.#closeBtn.addEventListener("click", () => this.close(undefined, "button"));
    // La cabecera es pegajosa: las pestañas (`<nx-tabs sticky>`) se pegan justo debajo.
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => this.style.setProperty("--nx-sticky-top", `${this.#head!.offsetHeight}px`)).observe(this.#head);
    this.#crumbs.addEventListener("click", (e) => {
      const id = (e.target as Element).closest<HTMLElement>("[data-crumb]")?.dataset.crumb;
      const target = stack.find((d) => d.#uid === id);
      // Volver a un nivel: se cierran los de encima (cada uno puede pedir confirmación).
      while (target && stack[stack.length - 1] !== target) if (!stack[stack.length - 1].close(undefined, "stack")) break;
    });
    this.#guard.addEventListener("click", (e) => {
      const act = (e.target as Element).closest<HTMLElement>("[data-guard]")?.dataset.guard;
      if (act === "keep") return this.#showGuard(false), this.focusFirst();
      if (act === "discard") {
        const p = this.#pending ?? { value: undefined, reason: "button" as CloseReason };
        this.#showGuard(false);
        if ("dir" in p) {
          // Si la app no lo deja pasar, lo escrito sigue ahí: `dirty` no cambia.
          this.#nav(p.dir);
          // El foco vuelve al botón que pasó de registro (J / K siguen a mano), o al primer campo.
          const b = this.querySelector<HTMLButtonElement>(`.nx-dialog__tool[data-tool="${p.dir}"]`);
          return b && !b.hidden && !b.disabled ? b.focus() : this.focusFirst();
        }
        this.#close(p.value, p.reason === "history" ? "button" : p.reason, true);
      }
    });

    // Cambios sin guardar: lo que se escribe en los campos del autor.
    // No cuentan los controles de consulta de los componentes de adentro (`data-nx-ephemeral`: el
    // buscador de un <nx-select>, las facetas o las casillas de una <nx-grid>): buscar o
    // filtrar no es cambiar datos. Sí cuentan sus cambios de valor: los controles de la librería
    // (nx-select, nx-number, nx-date-range…) emiten también el `change` nativo; la tabla, `nx-grid-change`.
    const touch = (e: Event) => {
      const t = e.target as Element;
      if (this.#head!.contains(t) || this.#guard!.contains(t) || t.closest?.("[data-nx-ephemeral]")) return;
      // Un `<nx-form>` lleva su propia cuenta (`dirty`), que sabe cuándo escribir y borrar es no
      // cambiar nada; un `<nx-uploads>`, la de lo que falta cargar (elegir archivos y que se carguen
      // todos no deja nada pendiente): lo de adentro no pone la marca propia.
      if ((t.closest?.(OWN_COUNT) as { dirty?: unknown } | null)?.dirty !== undefined) return;
      if (e.type === "nx-grid-change" && e.defaultPrevented) return;
      this.#dirty = true;
    };
    for (const type of ["input", "change", "nx-grid-change"]) this.addEventListener(type, touch);
    this.addEventListener("reset", () => (this.dirty = false));
    // `<form method="dialog">`: cierra con el valor del botón que lo envió.
    this.addEventListener("submit", (e) => {
      const form = e.target as HTMLFormElement;
      if (form.getAttribute("method")?.toLowerCase() !== "dialog") return;
      e.preventDefault();
      this.#dirty = false;
      this.close((e as SubmitEvent).submitter?.getAttribute("value") ?? "", "form");
    });
    this.addEventListener("click", (e) => {
      const t = e.target as Element;
      const c = t.closest<HTMLElement>("[data-nx-close]");
      if (c && this.contains(c)) return void this.close(c.getAttribute("data-nx-close") || c.getAttribute("value") || undefined, "button");
      // El clic en el fondo lo atiende `handleBackdrop()`, desde el documento.
    });
    this.addEventListener("pointerdown", (e) => {
      const handle = (e.target as Element).closest(".nx-dialog__handle, .nx-dialog__head");
      if (handle && !(e.target as Element).closest("button") && this.#sheet()) {
        this.#drag = { y: e.clientY, t: performance.now(), id: e.pointerId };
        this.setPointerCapture?.(e.pointerId);
        this.dataset.dragging = "";
      }
    });
    this.addEventListener("pointermove", (e) => {
      if (this.#drag?.id === e.pointerId) this.style.translate = `0 ${Math.max(0, e.clientY - this.#drag.y)}px`;
    });
    const endDrag = (e: PointerEvent) => {
      const d = this.#drag;
      if (!d || d.id !== e.pointerId) return;
      this.#drag = null;
      delete this.dataset.dragging;
      const dy = Math.max(0, e.clientY - d.y);
      const fast = dy / Math.max(1, performance.now() - d.t) > 0.6;
      this.style.translate = "";
      if (dy > DRAG_CLOSE || (fast && dy > 30)) this.close(undefined, "drag");
    };
    this.addEventListener("pointerup", endDrag);
    this.addEventListener("pointercancel", endDrag);

    // `<button popovertarget>`: el navegador lo abriría solo; se intercepta para abrir por `show()`.
    this.addEventListener("beforetoggle", (e) => {
      const ev = e as ToggleEvent;
      if (ev.newState === "open" && !this.#opening && !this.#open) {
        e.preventDefault();
        void this.show(lastInvoker);
      }
    });
    // Si alguien lo cierra por fuera (`hidePopover()`), se termina igual.
    // El `toggle` llega en otra tarea: si mientras tanto se volvió a mostrar, ese cierre ya no aplica.
    this.addEventListener("toggle", (e) => {
      if ((e as ToggleEvent).newState === "closed" && this.#open && !popoverOpen(this)) this.#finish(undefined, "api", true);
    });
  }

  /** Avisa `nx-dialog-nav`; si nadie lo cancela, el registro cambia y lo que se protegía ya no está. */
  #nav(dir: DialogNavDetail["dir"]): boolean {
    const detail: DialogNavDetail = { dir };
    if (!this.dispatchEvent(new CustomEvent("nx-dialog-nav", { detail, bubbles: true, composed: true, cancelable: true }))) return false;
    this.#clean();
    return true;
  }

  /** Los `<nx-form>` y `<nx-uploads>` de este diálogo (no los de otro diálogo de adentro), también
   *  los ocultos: los que llevan su propia cuenta (`OWN_COUNT`). */
  #counted(): { dirty?: unknown; markClean?: () => void }[] {
    if (!this.#built) return [];
    return [...this.querySelectorAll(OWN_COUNT)].filter((f) => f.closest("nx-dialog") === this) as { dirty?: unknown; markClean?: () => void }[];
  }

  /** Empezar limpio: sin la marca propia y con los formularios dando lo que se ve por cargado. */
  #clean(): void {
    this.#dirty = false;
    for (const f of this.#counted()) if (f.dirty === true) f.markClean?.();
    this.#showGuard(false);
  }

  #outside(e: MouseEvent): boolean {
    const r = this.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  }

  #sheet(): boolean {
    return typeof matchMedia !== "undefined" && matchMedia("(max-width: 767px)").matches;
  }

  /** Un pequeño rebote: «no me puedo cerrar así». */
  #nudge(): void {
    this.classList.remove("is-nudge");
    void this.offsetWidth;
    this.classList.add("is-nudge");
  }

  #showGuard(on: boolean): void {
    if (!this.#guard) return;
    this.#guard.hidden = !on;
    if (on) {
      this.#nudge();
      this.#guard.querySelector<HTMLElement>("[data-guard='keep']")!.focus();
    } else this.#pending = null;
  }

  #finish(value: string | undefined, reason: CloseReason, silent = false): void {
    this.#open = false;
    this.#shownAt = 0;
    this.#under.clear();
    const gen = ++this.#gen;
    this.returnValue = value;
    this.#showGuard(false);
    const i = stack.indexOf(this);
    if (i >= 0) stack.splice(i, 1);
    // El fondo vuelve antes de devolver el foco (a un botón que estaba `inert`).
    syncInert();
    delete this.dataset.depth;
    this.removeAttribute("data-stacked");
    const origin = this.#origin;
    const hide = () => {
      // Se volvió a abrir antes de que llegara este cuadro: el diálogo sigue a la vista.
      if (gen !== this.#gen) return;
      if (!silent) {
        try {
          this.hidePopover?.();
        } catch {
          /* ya estaba oculto */
        }
      }
      this.#reflect(false);
      paintStack();
    };
    if (this.mode === "modal" && !silent) morph(this, origin, hide);
    else hide();
    // «Atrás» ya quitó la entrada; si se cerró de otra forma, se quita aquí (si sigue arriba: ver
    // `queueBack`, que también resuelve varios niveles cerrados seguidos).
    if (this.pushedState && reason !== "history") queueBack(this.pushedState);
    this.pushedState = null;
    // El foco vuelve a quien abrió: en la página, o dentro del diálogo que queda arriba (el botón
    // «Ver proveedor» del panel del pedido). Si no está, al primer campo del diálogo de arriba.
    const top = stack[stack.length - 1];
    if (origin instanceof HTMLElement && origin.isConnected && (!top || top.contains(origin))) {
      // El origen puede ser un envoltorio (<nx-button>): el foco va a lo enfocable de adentro.
      const target = origin.matches(FOCUSABLE) ? origin : origin.querySelector<HTMLElement>(FOCUSABLE);
      (target ?? origin).focus({ preventScroll: true });
    } else top?.focusFirst();
    this.#resolve?.(value);
    this.#resolve = undefined;
    this.#promise = undefined;
    this.dispatchEvent(new CustomEvent("nx-open-change", { detail: { open: false, value, reason }, bubbles: true, composed: true }));
  }

  /** `loading`: en lugar del contenido del autor (el CSS lo esconde, sin moverlo: la hidratación
   *  sigue intacta) va la espera común —la línea bajo la cabecera, la trama de puntos y
   *  `labels.loading`—, que aparece a los 250 ms. Si llegó a verse, se queda al menos medio segundo
   *  y el contenido entra con un fundido corto; si el registro llegó antes, ni se ve. */
  #paintLoading(): void {
    if (this.loading) {
      clearTimeout(this.#waitTimer);
      this.#waitTimer = undefined;
      if (!this.hasAttribute("data-nx-wait")) this.#waitSince = performance.now();
      this.#wait ??= waitEl(this.#labels.loading);
      this.#wait.classList.add("nx-dialog__loading");
      waitText(this.#wait, this.#labels.loading);
      if (this.#wait.parentNode !== this) this.append(this.#wait);
      this.removeAttribute("data-nx-arrived");
      this.setAttribute("data-nx-wait", "");
      this.setAttribute("aria-busy", "true");
      return;
    }
    if (!this.hasAttribute("data-nx-wait") || this.#waitTimer) return;
    const left = waitLeft(this.#waitSince);
    const seen = performance.now() - this.#waitSince > WAIT_DELAY;
    const done = () => {
      this.#waitTimer = undefined;
      if (this.loading) return;
      this.#wait?.remove();
      this.removeAttribute("data-nx-wait");
      this.removeAttribute("aria-busy");
      if (!seen) return;
      this.setAttribute("data-nx-arrived", "");
      setTimeout(() => this.removeAttribute("data-nx-arrived"), 700);
    };
    if (left) this.#waitTimer = setTimeout(done, left);
    else done();
  }

  #paint(): void {
    if (!this.#built) return;
    const L = this.#labels;
    this.#title!.textContent = this.heading;
    this.#title!.hidden = !this.heading;
    // Sin título, un `aria-labelledby` a un h2 vacío no nombra nada: queda el `aria-label` del autor.
    if (this.#ownLabel) {
      if (this.heading) this.setAttribute("aria-labelledby", this.#title!.id);
      else this.removeAttribute("aria-labelledby");
    }
    this.#desc!.textContent = this.description;
    this.#desc!.hidden = !this.description;
    if (this.description) this.setAttribute("aria-describedby", this.#desc!.id);
    else this.removeAttribute("aria-describedby");
    this.#closeBtn!.setAttribute("aria-label", L.close);

    // Cabecera de ficha: se trae solo si el diálogo la usa (los modales no la pagan).
    if (this.#extras || this.avatar || this.badge || this.#badges.length || this.nav !== null || this.#actions.length) {
      // Si el chunk no llega (la red), se avisa y el próximo pintado lo vuelve a pedir.
      const extras = (this.#extras ??= import("./dialog-head").then((m) => new m.DialogHead(this, this.#head!, this.#uid)));
      extras.then(
        (x) => x.paint(this.#labels),
        (err) => {
          if (this.#extras !== extras) return;
          this.#extras = undefined;
          console.warn("[nx-dialog] no se pudo cargar la cabecera de ficha", err);
        },
      );
    }
    this.#crumbs!.setAttribute("aria-label", L.stack);
    this.#paintLoading();
    const [msg, keep, discard] = this.#guard!.children;
    msg.textContent = L.unsaved;
    keep.textContent = L.keep;
    discard.textContent = L.discard;
  }
}

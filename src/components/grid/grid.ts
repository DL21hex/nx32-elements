/**
 * `<nx-grid>`: una tabla de datos que se explora sola. Cada cabecera trae un embudo que abre el
 * filtro de su columna (una lista, un rango, fechas o «contiene», según el dato); se filtra también
 * con el panel de facetas o desde una celda (clic derecho); se navega, selecciona, copia, pega y
 * edita como una hoja de cálculo;
 * se agrupa con subtotales y exporta a Excel (.xlsx real).
 *
 * Datos: `rows` (en el cliente; filtra, ordena y agrega aquí) o `source` (en el servidor: POST
 * `{offset, limit, sort, filters}` → `GridPage`, por bloques a medida que se desplaza). Con
 * `client-max`, si la consulta completa cabe en ese tope se trae una vez y se sigue en el cliente.
 *
 * Un solo modelo de filtros (`GridFilter[]`): el filtro de una columna, una casilla de faceta o el
 * menú de una celda producen el mismo filtro y el mismo chip, que la persona ve, vuelve a abrir y
 * puede quitar.
 * El panel del filtro se carga aparte (`grid-filter.ts`), la primera vez que hace falta.
 *
 * Vistas: `grid.view` es el estado que se puede guardar (filtros, orden, agrupación, columnas
 * ocultas y anchos). Con `views-storage`, la persona lo guarda con un nombre en `localStorage` y lo
 * aplica con un clic; el menú y el selector de columnas se cargan aparte (`grid-views.ts`).
 *
 * Las filas se virtualizan (solo existen en el DOM las visibles); todo el texto va por
 * `textContent`.
 */
import { Base, boolAttr, upgrade, attrProps } from "../../core/define";
import { h, safeEndpoint, safeHref } from "../../core/dom";
import { glyph, hasIcon, icon, initials } from "../../core/icons";
import { mergeLabels } from "../../core/labels";
import { nxFormat, resolveLocale, type NxFormat } from "../../core/locale";
import { extent } from "../../core/time";
import { waitEl, waitText } from "../../core/wait";
import {
  applyFilters,
  colType,
  crossfilter,
  DATE_RELS,
  dotOf,
  facetColumns,
  facetOrder,
  filterLabel,
  filterParts,
  forgetFolds,
  formulaSafe,
  formatCell,
  groupRows,
  isNumeric,
  knowsAllValues,
  matrixCells,
  normalizer,
  searchableText,
  num,
  parseInput,
  parseTSV,
  resolveRel,
  rowTexter,
  selection,
  sortRows,
  stats,
  toggleFacet,
  toHTMLTable,
  toTSV,
  unformulaSafe,
  withColumn,
  type GridFacet,
  type GridGroup,
  type HtmlCell,
} from "./logic";
import { clockTime, isTime, nextStep, readTime, sequenceMarks, sequences, sequenceState, stepsAround, type StepMark, type TimeReading } from "./time";
import type { FilterHost, FilterKind, FilterPanel } from "./grid-filter";
import type { MatrixConfig, MatrixHost, MatrixUI, MatrixView } from "./grid-matrix";
import type { ViewsHost, ViewsUI } from "./grid-views";
import type { GridAccents, GridAction, GridChange, GridChangeSource, GridColumn, GridColumnsDetail, GridDateRel, GridErrorDetail, GridExportDetail, GridFilter, GridHistogram, GridLabels, GridLayout, GridLayoutDetail, GridListSlot, GridMatrix, GridMatrixCell, GridMatrixLabels, GridNarrow, GridPage, GridPreset, GridRow, GridSavedView, GridSort, GridTone, GridTruncatedDetail, GridView, GridViewLabels } from "./types";

export const GRID_LABELS: GridLabels = {
  filters: "Filtros",
  groupBy: "Agrupar por {col}",
  noGroup: "Sin agrupar",
  sortBy: "Ordenar por {col}",
  noSort: "Sin ordenar",
  sortAsc: "Orden ascendente",
  sortDesc: "Orden descendente",
  seeRows: "Ver {rows}",
  export: "Exportar",
  exporting: "Exportando…",
  exported: "Se exportaron {n} filas",
  exportedMatrix: "Se exportó la matriz",
  exportError: "No se pudo exportar",
  rows: "{n} filas",
  of: "{n} de {total} filas",
  cells: "{n} celdas",
  sum: "Suma",
  avg: "Promedio",
  min: "Mín",
  max: "Máx",
  total: "Total",
  clear: "Limpiar todo",
  remove: "Quitar",
  search: "Buscar",
  searchTable: "Buscar en la tabla",
  clearSearch: "Borrar la búsqueda",
  searchMinChars: "Escribe al menos {n} letras",
  more: "Ver {n} más",
  less: "Ver menos",
  empty: "Ninguna fila coincide con los filtros",
  noRows: "No hay filas",
  loading: "Cargando…",
  loadError: "No se pudieron cargar las filas",
  retry: "Reintentar",
  truncated: "Se muestran las primeras {shown} de {total} filas: los filtros y la búsqueda solo miran estas.",
  presets: "Atajos",
  presetsAll: "Todos",
  selected: "{n} seleccionadas",
  selectedOne: "1 seleccionada",
  selectAll: "Seleccionar las {n}",
  clearSelection: "Quitar selección",
  selectRow: "Seleccionar fila",
  undo: "Deshacer",
  redo: "Rehacer",
  undone: "Deshecho",
  redone: "Rehecho",
  editLost: "Lo que se editaba ya no está: no se guardó lo escrito",
  stepMissing: "Faltante",
  stepOrder: "Antes de «{step}»",
  timeInvalid: "Esa hora no se entiende: escribe 640, 6:40, 6:40 pm, +20 o ahora.",
  timeHint: "Escribe la hora: 640, 6:40 pm, +20 o ahora.",
  timeEmpty: "Al confirmar, la celda queda sin hora.",
  timeNowButton: "Ahora · {time}",
  timeClear: "Dejar vacía",
  timeIsNow: "La hora de ahora.",
  timeAfternoon: "Se tomó de la tarde: va después de «{step}» ({time}).",
  timeAfter: "{d} después de «{step}» ({time}).",
  timeAgo: "Hace {d}.",
  timeBeforePrev: "Queda antes de «{step}» ({time}).",
  timeAfterNext: "Queda después de «{step}» ({time}).",
  timeFuture: "Es más tarde que ahora ({time}).",
  timeNoPrev: "No hay un paso anterior con hora al cual sumarle.",
  stepNext: "El paso que sigue",
  stepCount: "{n} de {total} con «{step}»",
  stateIdle: "Sin empezar",
  stateLive: "En curso",
  stateDone: "Terminado",
  stateReview: "Por revisar",
  timelineNow: "Ahora, {time}",
  saving: "Guardando…",
  saved: "Guardado",
  saveError: "No se guardó",
  views: "Vistas",
  columns: "Columnas",
  saveView: "Guardar como vista",
  resize: "Ancho de {col}",
  gone: "La vista usaba {cols}, que ya no está en la tabla.",
  filterBy: "Filtrar {col}",
  filterOn: "Cambiar el filtro «{filter}»",
  left: "Quedan {n} de {total}",
  done: "Listo",
  reset: "Limpiar",
  allValues: "Seleccionar todo",
  allMatching: "Todos los que coinciden ({n})",
  only: "Solo",
  onlyValue: "Solo «{v}»",
  exceptValue: "Sin «{v}»",
  searchIn: "Buscar en {n} valores",
  enterOnly: "Enter deja marcados solo estos.",
  noValues: "Ningún valor coincide.",
  moreValues: "Y {n} más: busca para verlos.",
  from: "Desde",
  to: "Hasta",
  fromValue: "Desde {v}",
  toValue: "Hasta {v}",
  noMin: "Sin mínimo",
  noMax: "Sin máximo",
  amountHint: "Acepta 5.000.000, 5 M o 5 millones.",
  anyDate: "Cualquier fecha",
  between: "Entre dos fechas…",
  past: "Antes de hoy",
  last30: "Últimos 30 días",
  next30: "Próximos 30 días",
  month: "Este mes",
  lastMonth: "Mes pasado",
  year: "Este año",
  barHint: "Clic en una barra para quedarte con ese tramo.",
  contains: "Contiene…",
  containsHint: "Escribe parte del texto. No distingue mayúsculas ni tildes.",
  containsHintExact: "Escribe parte del texto. No distingue mayúsculas; las tildes y la ñ sí cuentan.",
  containsValue: "Contiene «{v}»",
  matches: "1 fila coincide|{n} filas coinciden",
  moreFilters: "Más filtros de {col}…",
  relax: "Quitar {filter}: vuelve 1 fila|Quitar {filter}: vuelven {n} filas",
  actions: "Acciones",
  rowActions: "Acciones de la fila",
  layout: "Ver como",
  layoutTable: "Tabla",
  layoutMatrix: "Matriz",
};

const SLIDERS = '<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>';
const DOWNLOAD = '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>';
const X = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';
const ARROW = '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>';
const OUT = '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>';
const UNDO = '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>';
const REDO = '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>';
const BOOKMARK = '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>';
const COLUMNS = '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/>';
const CHECK = '<path d="M20 6 9 17l-5-5"/>';
/** Límites del ancho que la persona elige para una columna (px). */
const MIN_W = 60;
const MAX_W = 800;
const FUNNEL = '<path d="M10 20a1 1 0 0 0 .553.895l2 1A1 1 0 0 0 14 21v-7a2 2 0 0 1 .517-1.341L21.74 4.67A1 1 0 0 0 21 3H3a1 1 0 0 0-.742 1.67l7.225 7.989A2 2 0 0 1 10 14z"/>';
/** En modo servidor, el filtro de una columna espera esto tras el último cambio antes de pedir. */
const SERVER_WAIT = 250;
/** Pasos que se pueden deshacer. */
const HISTORY = 100;

const ROW_H = 32;
/** El alto de un renglón de la lista (`narrow`): dos líneas. Fijo, como el de la tabla: la
 *  virtualización es la misma. El CSS lo repite (`.nx-grid__lrow`). */
const LIST_H = 60;
/** La tabla se pinta como lista cuando el componente mide menos de esto (px), y vuelve a ser tabla
 *  desde `LIST_OUT`: el margen evita que cambie una y otra vez justo en el borde. */
const LIST_IN = 480;
const LIST_OUT = 496;
const LIST_SLOTS = new Set<GridListSlot>(["title", "meta", "end", "end-meta"]);
const OVERSCAN = 8;
const BLOCK = 100;
/** Bloques del servidor que se guardan: al pasar de esto se sueltan los más lejanos a la vista
 *  (recorrer una tabla de un millón de filas no las deja todas en memoria). */
const KEEP = 50;
/** Intentos automáticos de un bloque que falla (el primero y sus reintentos). */
const TRIES = 5;
/** Plazo de una petición a `source` si la tabla no trae `timeout`: pasado esto se corta y cuenta como
 *  un fallo de la red (se repite solo). Sin plazo, un servidor que no contesta dejaba «Cargando…»
 *  para siempre, sin error ni reintento. */
const TIMEOUT = 30_000;
/** Lo más que se espera por un `Retry-After` (un 429 o un 503 que pide horas no deja la tabla muda
 *  tanto tiempo: después de esto se intenta, y quedan los intentos de siempre). */
const RETRY_AFTER_MAX = 10 * 60_000;

/** La espera antes del intento `n + 1` de un bloque que falló: 1 s, 2 s, 4 s… hasta 30 s, con una
 *  variación al azar de hasta la mitad hacia abajo (muchas pestañas que vieron caer al servidor a la
 *  vez no vuelven todas en el mismo instante). Con `Retry-After`, lo que pidió el servidor (nunca
 *  antes), más una variación de hasta un segundo. */
function retryWait(n: number, retryAfter?: number): number {
  if (retryAfter !== undefined) return Math.min(RETRY_AFTER_MAX, retryAfter) + Math.random() * 1000;
  const base = Math.min(30_000, 1000 * 2 ** (n - 1));
  return base / 2 + Math.random() * (base / 2);
}

/** `Retry-After` en ms: segundos («120») o una fecha HTTP. `undefined` si no viene o no se entiende. */
function retryAfterMs(v: string | null): number | undefined {
  if (!v || !v.trim()) return undefined;
  const s = Number(v.trim());
  if (Number.isFinite(s)) return s >= 0 ? s * 1000 : undefined;
  const at = Date.parse(v);
  return Number.isNaN(at) ? undefined : Math.max(0, at - Date.now());
}
/** Tope del alto del cuerpo (px): los navegadores no pintan elementos más altos (Firefox, ~17,9 M), y
 *  Firefox deja de fijar la cabecera (`sticky`) pasados ~8,9 M de desplazamiento: con 15 M, al fondo
 *  de un millón de filas la cabecera se iba con el scroll. Más allá, el cuerpo se queda en este alto
 *  y el desplazamiento se escala. */
const MAX_H = 8_000_000;
const FACET_SHOWN = 6;
/** Desde este ancho (el de `nx-grid`, que es el contenedor) el panel de filtros va AL LADO de la tabla;
 *  más angosto va encima. Es el umbral de la `@container (width < 640px)` de grid.css. */
const FACETS_BESIDE = 640;
/** Exportar pide las filas al servidor de a este tanto, hasta el tope de filas de una hoja de Excel. */
const EXPORT_BLOCK = 5000;
const EXPORT_MAX = 1_048_575;
const WIDTH: Record<string, number> = { text: 180, number: 110, money: 140, date: 120, time: 96, status: 130, timeline: 240 };
const OPS = new Set(["in", "notIn", "range", "contains"]);

type Item = { g: GridGroup } | { r: GridRow };
/** Las columnas del renglón de la lista (ver `#listSlots`). */
type ListSlots = { title: GridColumn; meta: GridColumn[]; end?: GridColumn; endMeta?: GridColumn };
type Pos = { r: number; c: number };
/** Una edición en curso: la posición (para moverse al terminar) y la fila misma, por su objeto y su
 *  id: si mientras tanto cambian los datos, los filtros o el orden, el campo sigue a esa fila (ver
 *  `#track`) y lo escrito no cae sobre la que hoy ocupa su lugar. `text`: lo que traía el campo al
 *  abrirlo (sin tocarlo no se guarda); `list`: las opciones de un estado. */
type Editing = { r: number; c: number; key: string; row: GridRow; id: string; text: string | null; input: HTMLInputElement; list?: HTMLElement; quick: boolean };

let uid = 0;

/** El borde de un tramo que llega de afuera: un número, una fecha ISO o un número escrito como texto
 *  («50000» de un JSON se compararía como texto: «9000» ≥ «50000»). Lo demás no sirve. */
function bound(v: unknown): number | string | undefined {
  if (typeof v === "number") return Number.isFinite(v) ? v : undefined;
  if (typeof v !== "string" || !v.trim()) return undefined;
  if (/^\d{4}-\d{2}(-\d{2})?/.test(v)) return v;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

/** Los filtros que llegan de afuera (atributo, una vista guardada, BDUI) se validan y se llevan a sus
 *  tipos: los valores de una lista como texto (las filas se comparan como texto: `[1]` no encontraba
 *  `1`), los bordes de un tramo como arriba y `rel` solo si es uno conocido. Los tramos relativos
 *  («este mes») se recalculan con la fecha de hoy. */
function validFilters(v: unknown): GridFilter[] {
  if (!Array.isArray(v)) return [];
  const out: GridFilter[] = [];
  for (const f of v as Record<string, unknown>[]) {
    if (!f || typeof f !== "object" || typeof f.key !== "string" || !OPS.has(f.op as string)) continue;
    const key = f.key;
    if (f.op === "range") {
      const min = bound(f.min);
      const max = bound(f.max);
      const rel = DATE_RELS.includes(f.rel as GridDateRel) ? (f.rel as GridDateRel) : undefined;
      if (min === undefined && max === undefined && !rel) continue;
      out.push({ key, op: "range", ...(min !== undefined ? { min } : {}), ...(max !== undefined ? { max } : {}), ...(rel ? { rel } : {}) });
    } else if (f.op === "contains") {
      if (typeof f.value === "string" || typeof f.value === "number") out.push({ key, op: "contains", value: String(f.value) });
    } else if (Array.isArray(f.values)) {
      const values = f.values.filter((x) => typeof x === "string" || typeof x === "number" || typeof x === "boolean").map(String);
      out.push({ key, op: f.op as "in" | "notIn", values });
    }
  }
  return resolveRel(out);
}

const TYPES = new Set(["text", "number", "money", "date", "time", "status", "timeline"]);
const KINDS = new Set(["list", "range", "date", "text"]);
const TONES = new Set<GridTone>(["neutral", "info", "success", "warning", "danger"]);

/** «singular|plural»: el singular si `count` es 1; un texto sin «|», tal cual. */
function plural(t: string, count: number): string {
  const bar = t.indexOf("|");
  return bar < 0 ? t : count === 1 ? t.slice(0, bar) : t.slice(bar + 1);
}

/** Las palabras de una búsqueda ya normalizada (separadas por espacios, sin repetir). Un salto de
 *  línea separa las columnas en el texto de una fila (`rowTexter`): una palabra nunca lo contiene,
 *  así que encontrarla en ese texto es encontrarla dentro de una columna. */
function searchWords(q: string): string[] {
  return [...new Set(q.split(/\s+/).filter(Boolean))];
}

/** ¿La consulta pide algo más que todas las filas (filtros, una búsqueda, un orden)? */
function asksSomething(q: { sort: GridSort | null; filters: GridFilter[]; search?: string }): boolean {
  return q.filters.length > 0 || !!q.sort || !!q.search?.trim();
}

/** Una respuesta del servidor que no fue 2xx: su estado y lo que dijo (el JSON leído o el texto). El
 *  `message` del `Error` sigue siendo «HTTP 500», como antes de la 0.17.0 (`nx-grid-error.error`). */
class SourceError extends Error {
  constructor(
    readonly status: number,
    readonly body: unknown,
    /** `Retry-After` de la respuesta, en ms (un 429, un 503). */
    readonly retryAfter?: number,
  ) {
    super(`HTTP ${status}`);
  }
}

/** La petición pasó del plazo (`timeout`): como la red caída (estado 0, se repite sola). */
class TimeoutError extends Error {
  constructor(ms: number) {
    super(`Sin respuesta en ${Math.round(ms / 100) / 10} s`);
  }
}

/** Con `client-only` y sin `client-max`: cuántas filas se traen como mucho (el resto no entra). */
const CLIENT_ONLY_MAX = 20_000;

/** Lo que el servidor explica de su rechazo: el `error` o el `message` de su JSON (una línea, sin
 *  pasar de 300 caracteres: se pinta en el aviso de la tabla). */
function serverMessage(body: unknown): string {
  if (!body || typeof body !== "object") return "";
  const b = body as Record<string, unknown>;
  const m = [b.error, b.message].find((x): x is string => typeof x === "string" && !!x.trim());
  return m ? m.trim().replace(/\s+/g, " ").slice(0, 300) : "";
}

/** El fallo de un bloque, para `nx-grid-error`: estado (0 sin respuesta), lo que dijo el servidor y
 *  si vale la pena repetirlo solo: la red, el plazo vencido, un 5xx, un 408 o un 429 pueden pasar;
 *  otro 4xx, no. `retryAfter`: lo que pidió esperar el servidor (`Retry-After`), en ms. */
function failureOf(error: unknown): { status: number; body: unknown; error: string; message: string; transient: boolean; retryAfter?: number } {
  const line = String((error as Error)?.message ?? error);
  const status = error instanceof SourceError ? error.status : 0;
  const body = error instanceof SourceError ? error.body : null;
  const retryAfter = error instanceof SourceError ? error.retryAfter : undefined;
  return { status, body, error: line, message: serverMessage(body) || line, transient: status === 0 || status === 408 || status === 429 || status >= 500, ...(retryAfter !== undefined ? { retryAfter } : {}) };
}

/** Una columna que llega de afuera (BDUI: JSON). Sin `key` y `label` de texto no sirve; lo demás que
 *  no tenga la forma correcta se arregla o se quita: unas `options` que no son lista lanzaban al
 *  ordenar, y un `width` de texto se sumaba como texto («0200140px»). Una columna correcta queda
 *  como llegó (el mismo objeto). */
function cleanColumn(c: unknown): GridColumn | null {
  if (!c || typeof c !== "object") return null;
  const x = c as Record<string, unknown>;
  if (typeof x.key !== "string" || typeof x.label !== "string") return null;
  const fix: Record<string, unknown> = {};
  if (x.type !== undefined && !TYPES.has(x.type as string)) fix.type = undefined;
  if (x.width !== undefined && typeof x.width !== "number") fix.width = Number(x.width);
  const w = (fix.width ?? x.width) as number | undefined;
  if (w !== undefined && !(w > 0 && Number.isFinite(w))) fix.width = undefined;
  if (x.options !== undefined) {
    const list = Array.isArray(x.options) ? (x.options as Record<string, unknown>[]) : [];
    const ok = list.filter((o) => o && typeof o === "object" && (typeof o.value === "string" || typeof o.value === "number"));
    if (!Array.isArray(x.options) || ok.length !== list.length || ok.some((o) => typeof o.value !== "string" || (o.label != null && typeof o.label !== "string")))
      fix.options = ok.length ? ok.map((o) => ({ ...o, value: String(o.value), ...(o.label != null ? { label: String(o.label) } : {}) })) : undefined;
  }
  if (x.filter !== undefined && x.filter !== false && !KINDS.has(x.filter as string)) fix.filter = undefined;
  if (x.currency !== undefined && typeof x.currency !== "string") fix.currency = undefined;
  if (x.href !== undefined && (typeof x.href !== "string" || !x.href)) fix.href = undefined;
  if (x.initials !== undefined && (typeof x.initials !== "string" || !x.initials)) fix.initials = undefined;
  if (x.sequence !== undefined && (typeof x.sequence !== "string" || !x.sequence)) fix.sequence = undefined;
  if (x.hours !== undefined && !(Array.isArray(x.hours) && x.hours.length === 2 && x.hours.every(isTime) && x.hours[0] < x.hours[1])) fix.hours = undefined;
  for (const k of ["editable", "link", "histogram", "facet", "newTab", "hidden", "sticky", "dot"]) if (x[k] !== undefined && typeof x[k] !== "boolean") fix[k] = !!x[k];
  if (x.avatar !== undefined && typeof x.avatar !== "boolean" && x.avatar !== "neutral") fix.avatar = !!x.avatar;
  if (x.list !== undefined && !LIST_SLOTS.has(x.list as GridListSlot)) fix.list = undefined;
  if (!Object.keys(fix).length) return c as GridColumn;
  const out: Record<string, unknown> = { ...x, ...fix };
  for (const k of Object.keys(fix)) if (fix[k] === undefined) delete out[k];
  return out as unknown as GridColumn;
}

/** Las acciones de fila que llegan de afuera (BDUI): sin `key` y `label` de texto no sirven, una
 *  `key` repetida tampoco (el evento no diría cuál fue), y lo opcional que no tiene la forma se quita. */
function cleanActions(v: unknown): GridAction[] {
  if (!Array.isArray(v)) return [];
  const seen = new Set<string>();
  const out: GridAction[] = [];
  for (const a of v as Record<string, unknown>[]) {
    if (!a || typeof a !== "object" || typeof a.key !== "string" || !a.key || typeof a.label !== "string" || !a.label || seen.has(a.key)) continue;
    seen.add(a.key);
    out.push({
      key: a.key,
      label: a.label,
      ...(typeof a.icon === "string" && a.icon ? { icon: a.icon } : {}),
      ...(a.tone === "danger" ? { tone: "danger" as const } : {}),
      ...(typeof a.href === "string" && a.href ? { href: a.href } : {}),
      ...(a.newTab === true ? { newTab: true } : {}),
      ...(a.download === true ? { download: true } : {}),
      ...(typeof a.when === "string" && a.when ? { when: a.when } : {}),
    });
  }
  return out;
}

/** El valor de `when` en una fila: lo que un backend manda como «no» (falso, 0, vacío, "0", "false"). */
const truthy = (v: unknown): boolean => !!v && v !== "0" && v !== "false";

/** Ancho de la columna de acciones (px): 30 por botón de ícono, el texto a ojo, y el margen. */
const actionsWidth = (list: readonly GridAction[]): number => list.reduce((w, a) => w + (a.icon ? 30 : Math.min(160, 18 + a.label.length * 7)), 14);

/** Las iniciales del avatar: las que trae la fila en `initials` (hasta tres letras) o, si no, las del texto. */
const avatarInitials = (c: GridColumn, r: GridRow, text: string): string => {
  const v = c.initials ? r[c.initials] : undefined;
  return (typeof v === "string" ? v.trim().slice(0, 3).toUpperCase() : "") || initials(text);
};

/** El punto de color de un valor (`dotOf`), o nada: en la celda, el panel de filtros y el chip. */
const dotEl = (d: ReturnType<typeof dotOf>): HTMLElement[] =>
  d ? [h("span", { class: "nx-grid__dot", "aria-hidden": "true", ...("tone" in d ? { "data-tone": d.tone } : { "data-cat": String(d.cat) }) })] : [];

/** La copia de una fila que guarda la tabla: sin prototipo, para que una columna «constructor» o
 *  «toString» en una fila que no la trae lea `undefined` y no el código de una función. Se copia
 *  con `{...r}` y después se le quita el prototipo: `Object.create(null)` deja el objeto en el modo
 *  diccionario de V8 (20.000 filas de 14 campos ocupaban 16,5 MB en vez de 2,8, y filtrar iba más
 *  lento). */
const own = (r: GridRow): GridRow => Object.setPrototypeOf({ ...r }, null) as GridRow;
/** Deja `next` como hijos de `box` sin sacar del DOM los que ya estaban iguales (`isEqualNode`):
 *  volver a insertar un nodo reinicia su animación de entrada, y los chips de filtro parpadeaban en
 *  cada tecla de la búsqueda, cada orden y cada fila que cambiaba. */
function keepChildren(box: Element, next: Node[]): void {
  const free = new Set(box.childNodes);
  const out = next.map((n) => {
    for (const o of free)
      if (o.isEqualNode(n)) {
        free.delete(o);
        return o;
      }
    return n;
  });
  for (const o of free) o.remove();
  let at = box.firstChild;
  for (const n of out) {
    if (n === at) at = at.nextSibling;
    else box.insertBefore(n, at);
  }
}
/** El mismo valor de una celda (un número, un texto, o una lista u objeto con lo mismo adentro). */
function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  try {
    return JSON.stringify(a) === JSON.stringify(b);
  } catch {
    return false;
  }
}

/** «HH:MM» → minutos desde la medianoche. */
const minOf = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
/** Las horas que abarca una línea de `timeline` (o la regla del recuadro de una hora). */
const DAY: [string, string] = ["04:00", "23:00"];
/** Cada cuántas horas va una marca en la línea, y cuánto se aparta una marca de la hora de ahora
 *  (si no, sus textos se pisan). */
const TICK_H = 4;
const NEAR_NOW = 80;

const clampW = (w: number) => Math.round(Math.min(MAX_W, Math.max(MIN_W, w)));

/** La matriz que llega de afuera (`matrix`, una vista guardada): un objeto con sus columnas y su
 *  medida, o `true` (o el atributo vacío) para que la tabla elija las dos primeras columnas que se
 *  puedan cruzar. `false`, `null` o un JSON roto: sin matriz. Lo que no tiene la forma se descarta. */
function cleanMatrix(v: unknown): GridMatrix | null {
  let x = v;
  if (typeof x === "string") {
    if (!x.trim() || x === "true") return {};
    if (x === "false") return null;
    try {
      x = JSON.parse(x);
    } catch {
      console.warn('[nx-grid] el atributo "matrix" no es JSON válido');
      return null;
    }
  }
  if (x === true) return {};
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  const o = x as Record<string, unknown>;
  const out: GridMatrix = {};
  for (const k of ["rows", "cols", "value"] as const) if (typeof o[k] === "string" && o[k]) out[k] = o[k] as string;
  if (o.agg === "count" || o.agg === "sum" || o.agg === "avg") out.agg = o.agg;
  return out;
}

/** Los cruces que manda el servidor: solo los que tienen la forma (un valor que no es número se
 *  descarta; los valores de los ejes, como texto). */
function cleanCells(list: unknown[]): GridMatrixCell[] {
  const out: GridMatrixCell[] = [];
  for (const c of list) {
    if (!c || typeof c !== "object") continue;
    const x = c as Record<string, unknown>;
    const value = Number(x.value);
    if (!Number.isFinite(value) || x.row === undefined || x.col === undefined) continue;
    const cell: GridMatrixCell = { row: String(x.row ?? ""), col: String(x.col ?? ""), value };
    if (Number.isFinite(Number(x.count)) && x.count !== null && x.count !== "") cell.count = Number(x.count);
    if (typeof x.rowLabel === "string") cell.rowLabel = x.rowLabel;
    if (typeof x.colLabel === "string") cell.colLabel = x.colLabel;
    out.push(cell);
  }
  return out;
}

/** Una vista que llega de afuera (localStorage, la app): solo lo que tiene la forma correcta. */
function cleanView(v: unknown): GridView {
  const x = (v && typeof v === "object" ? v : {}) as Partial<GridView>;
  const sort = x.sort && typeof x.sort.key === "string" ? { key: x.sort.key, dir: x.sort.dir === -1 ? (-1 as const) : (1 as const) } : null;
  const widths: Record<string, number> = {};
  if (x.widths && typeof x.widths === "object") for (const [k, w] of Object.entries(x.widths)) if (typeof w === "number" && w > 0) widths[k] = clampW(w);
  return {
    filters: validFilters(x.filters),
    sort,
    groupBy: typeof x.groupBy === "string" ? x.groupBy : "",
    hidden: Array.isArray(x.hidden) ? x.hidden.filter((k): k is string => typeof k === "string") : [],
    widths,
    ...(x.layout === "matrix" ? { layout: "matrix" as const, matrix: cleanMatrix(x.matrix) ?? {} } : {}),
  };
}

function cleanViews(list: unknown): GridSavedView[] {
  if (!Array.isArray(list)) return [];
  let def = false;
  return list
    .filter((v) => v && typeof v.id === "string" && typeof v.name === "string" && v.name.trim())
    .map((v) => {
      const on = !!v.default && !def;
      def ||= on;
      return { id: v.id, name: String(v.name).trim().slice(0, 80), ...cleanView(v), ...(on ? { default: true } : {}) };
    });
}

export class NxGrid extends Base {
  static {
    attrProps(this, ["height", "heading", "headingIcon", "label"]);
  }
  /** Alto del área con scroll en px, o `fill`: la tabla ocupa el alto de su contenedor (que tiene que
   *  tenerlo: un flex en columna con alto, o un alto fijo) y es lo único que se desplaza. */
  declare height: string | null;
  /** El título de la tabla, en su primera fila, con los atajos como botones a la derecha: para la
   *  tabla que es la página («Empleados»). Sin él, los atajos son tarjetas sobre la barra. */
  declare heading: string | null;
  /** Un ícono del registro (`registerIcons`) junto al título, en un cuadro con el degradado del
   *  acento: el del módulo («users» en Empleados). Sin `heading`, o con un nombre que no está
   *  registrado, no se pinta. */
  declare headingIcon: string | null;
  /** El nombre de la tabla para el lector de pantalla (el `aria-label` de su `role="grid"`). Sin él,
   *  el título (`heading`); sin los dos, la tabla no tiene nombre: una tabla que es la página y cuyo
   *  título pone la cabecera (`segments`) lo trae aquí («Empleados»). */
  declare label: string | null;
  static observedAttributes = ["label", "timeout", "columns", "rows", "filters", "labels", "presets", "actions", "source", "client-max", "client-only", "group-by", "facets-open", "height", "heading", "heading-icon", "heading-level", "segments", "locale", "selectable", "views-storage", "top-scrollbar", "row-key", "accents", "search-min-chars", "matrix", "layout", "no-group", "narrow"];

  #uid = `nx-grid${++uid}`;
  #labels: GridLabels = GRID_LABELS;
  #loc: NxFormat = nxFormat();
  /** Todas las columnas (`#cols`) y las que se ven (`#columns`: sin las ocultas). */
  #cols: GridColumn[] = [];
  #columns: GridColumn[] = [];
  /** Cuántas de `#columns` van fijas a la izquierda (`sticky`): las primeras. */
  #stickyN = 0;
  #hidden = new Set<string>();
  #widths = new Map<string, number>();
  // Vistas guardadas (`views-storage`): la lista leída, la aplicada y la clave ya arrancada.
  #viewList: GridSavedView[] | null = null;
  #activeView: string | null = null;
  #booted = "";
  /** La vista predeterminada espera las primeras columnas (sin ellas no se sabe qué claves valen):
   *  `#bootWait`. `#bootQueued`: ya está pedido el microtask que la aplica (ver `columns`). */
  #bootWait = false;
  #bootQueued = false;
  #quiet = false;
  #viewsUI?: ViewsUI;
  #viewsLoad?: Promise<ViewsUI>;
  #labelsIn: unknown;
  #all: GridRow[] = [];
  #filters: GridFilter[] = [];
  #sort: GridSort | null = null;
  // Buscar en la tabla: lo escrito, lo mismo plegado, las filas que pasan y el texto de cada fila
  // (se arma la primera vez que se busca, y se rehace si cambian las filas, las columnas o el locale).
  #search = "";
  #q = "";
  #base: GridRow[] = [];
  /** De qué búsqueda salió `#base`: mientras no cambien lo buscado, las filas ni su texto, se reutiliza
   *  (el filtro de una columna guarda cálculos por esa lista, que se perdían en cada clic). */
  #baseQ: string | null = null;
  #hay = new WeakMap<GridRow, string>();
  #texter?: (r: GridRow) => string;
  #searchWait?: ReturnType<typeof setTimeout>;
  /** En la caja hay teclas que aún no se buscan: es de la persona hasta que `search` las recoja. */
  #typing = false;
  #built = false;
  // Derivados (modo cliente).
  #facetCols: GridColumn[] = [];
  #order = new Map<string, string[]>();
  #filtered: GridRow[] = [];
  #sorted: GridRow[] = [];
  /** Todas las filas ya ordenadas por `sort`: filtrar o buscar no reordena, solo recorre esto. Se
   *  olvida si cambian las filas, las columnas, el locale o un valor de la columna del orden. */
  #sortedAll: { sort: GridSort; rows: GridRow[] } | null = null;
  #groups: GridGroup[] | null = null;
  #groupMax: Record<string, number> = {};
  #view: Item[] = [];
  #collapsed = new Set<string>();
  // Agregados (las barras llegan del servidor; en el cliente se calculan al abrir un filtro).
  #hist = new Map<string, GridHistogram>();
  #facetList: GridFacet[] = [];
  /** Ya se juzgó si `facets-open` cabe (ver `#fitFacets`). */
  #facetsFitted = false;
  #presets: GridPreset[] = [];
  /** Las acciones de fila (la columna fija a la derecha). */
  #actions: GridAction[] = [];
  /** Conteos de los atajos: del servidor, o calculados aquí sobre `#all` (se olvidan al cambiar los datos). */
  #presetN = new Map<string, number>();
  /** Los conteos que mandó el servidor: los de los atajos que son enlaces solo salen de aquí, y se
   *  conservan cuando la tabla pasa a contar en el navegador (`client-max`). */
  #serverN = new Map<string, number>();
  /** Con `source`: el total de la consulta sin filtros ni búsqueda, el último que llegó (el número de
   *  «Todos» junto al título). Sin haberlo visto, «Todos» va sin número: el total filtrado no lo es. */
  #scopeN: number | undefined;
  #presetKey = "";
  /** Los filtros que había antes de tocar un atajo: tocarlo otra vez los devuelve. */
  #beforePreset: GridFilter[] | null = null;
  #presetBar?: HTMLDivElement;
  /** La primera fila: el título (`heading`) y los atajos que son tarjetas o botones. */
  #top?: HTMLDivElement;
  #headingEl?: HTMLElement;
  /** Lo que tiene pintado el título (texto e ícono): no se rehace en cada pintado. */
  #headingKey = "";
  #totals: Record<string, number> = {};
  // Filas.
  #ids = new WeakMap<GridRow, string>();
  #byId = new Map<string, GridRow>();
  #edited = new Set<string>();
  /** `save()`: las celdas que se están guardando (cuántos guardados lleva cada una en camino), las
   *  que se acaban de guardar (un destello) y las que no se guardaron, con el motivo. Por id + clave. */
  #saving = new Map<string, number>();
  #saved = new Set<string>();
  #saveFailed = new Map<string, string>();
  #savedTimer?: ReturnType<typeof setTimeout>;
  /** Hay un repintado pendiente por lo que se guarda (ver `#paintSaves`). */
  #savesDirty = false;
  /** Los procesos (`sequence`) de las columnas actuales; se recalculan si cambian las columnas. */
  #seqFor: GridColumn[] | null = null;
  #seqs: GridColumn[][] = [];
  /** Cuántas filas tienen cada paso de un proceso (la cabecera del paso), en el cliente. */
  #stepN = new Map<string, number>();
  /** Los pasos recién escritos: su punto en la línea (`timeline`) entra con un destello. */
  #fresh = new Set<string>();
  #freshTimer?: ReturnType<typeof setTimeout>;
  /** Mueve la hora de ahora en las líneas (`timeline`) y en el recuadro de una hora, cada minuto. */
  #tick?: ReturnType<typeof setInterval>;
  /** Bajo la celda de hora que se escribe: qué hora se entendió, por qué y los pasos vecinos. */
  #timePop?: HTMLElement;
  /** Junto a deshacer: «Guardando…», «Guardado» o «No se guardó: …» (`save()`). */
  #saveNote?: HTMLElement;
  #saveNoteTimer?: ReturnType<typeof setTimeout>;
  /** Columnas `timeline` a las que la tabla les puso los estados (sin `options` de la app). */
  #autoStates = new WeakSet<GridColumn>();
  /** Valor antes de la primera edición de cada celda: si vuelve a él, la marca se quita. */
  #orig = new Map<string, unknown>();
  #undo: GridChange[][] = [];
  #redo: GridChange[][] = [];
  // Servidor.
  #total = 0;
  #blocks = new Map<number, GridRow[] | "loading">();
  #gen = 0;
  #wait?: ReturnType<typeof setTimeout>;
  /** Las peticiones de bloques de esta consulta (se cortan al cambiarla o al salir del DOM) y la de
   *  `client-max`; `#resume`: al salir del DOM quedó algo sin pedir, que se pide al volver. */
  #ac?: AbortController;
  #tryAc?: AbortController;
  /** La exportación en curso con la consulta en el servidor (`#fetchAll`). */
  #exportAc?: AbortController;
  #resume = false;
  /** El primer bloque de una consulta nueva espera al final de la tarea (ver `#reload`): la `#gen`
   *  de la consulta que lo espera, o 0 si no hay ninguno en espera. */
  #queued = 0;
  /** Bloques que fallaron: cuántas veces y desde cuándo se pueden volver a pedir (1 s, 2 s, 4 s… hasta
   *  30 s). `hard`: un 4xx, que no se repite solo (ni al desplazarse: ver `#revive`). `#loadError`:
   *  falló el primero y no hay filas que mostrar; `#loadWhy`, lo que dijo el servidor (si dijo algo). */
  #fails = new Map<number, { n: number; at: number; hard?: boolean }>();
  #retry?: ReturnType<typeof setTimeout>;
  #retryAt = 0;
  #loadError = false;
  #loadWhy = "";
  /** La consulta que se pidió la última vez (ver `#refilter`). */
  #asked = "";
  /** Los agregados de la última página pintados: un bloque que trae los mismos no repinta la barra. */
  #pageSig = "";
  /** `client-max`: la consulta completa se trajo y se filtra aquí (`local`); ya se miró el total (`decided`). */
  #local = false;
  #decided = false;
  /** La época de las descargas del conjunto entero que van en `#tryAc` (`#tryLocal`, y `refresh()`
   *  con las filas aquí): cambia al cortarlas (`refresh()`, `#drop()`, salir del DOM) y al empezar
   *  otra. Una descarga que vuelve con otra época ya no dice nada y se tira: si no, una vieja que
   *  llegaba tarde pasaba las guardas y ponía sus filas encima de las nuevas. */
  #wholeGen = 0;
  /** Lo que `patchRow` y `removeRow` cambiaron mientras una de esas descargas iba en camino (por id;
   *  `null`: quitada). Se vuelve a aplicar sobre lo que llega: la descarga pudo leerse antes del cambio. */
  #pending = new Map<string, GridRow | null>();
  /** Un `refresh()` con las filas aquí se cortó al salir del DOM: se pide otra vez al volver. */
  #rewhole = false;
  /** `client-only`: el origen mandó más filas que el tope y se tomaron las primeras (ver `#takeWhole`). */
  #truncated: GridTruncatedDetail | null = null;
  // Filtro por columna (se carga aparte).
  #panel?: FilterPanel;
  #panelLoad?: Promise<FilterPanel>;
  // Hoja de cálculo.
  #act: Pos = { r: 0, c: 0 };
  #anchor: Pos = { r: 0, c: 0 };
  #dragging = false;
  /** Con el dedo: el último toque fue sobre la celda que ya estaba activa (ver `#onPointerDown`). */
  #tap: Pos | null = null;
  #touch = false;
  #editing: Editing | null = null;
  /** El campo de la edición pasa de la fila vieja a la repintada (su `blur` no la termina). */
  #moving = false;
  #win = { start: -1, end: -1 };
  /** Pintada como lista (`narrow`): ver `#fitList`. */
  #list = false;
  /** Qué columna va en cada lugar del renglón de la lista, para el juego de columnas `for`. */
  #slots: { for: GridColumn[]; s: ListSlots | null } | null = null;
  #raf = 0;
  /** El pie se recalcula solo si cambió el rango o esto (datos, textos, grupos). */
  #footDirty = true;
  #footKey = "";
  // Facetas.
  #picked = new Set<string>();
  #lastPick = -1;
  #facetQ = new Map<string, string>();
  #facetMore = new Set<string>();
  // Nodos.
  #searchInput?: HTMLInputElement;
  #searchClear?: HTMLButtonElement;
  /** «Escribe al menos N letras», dentro de la caja, con `search-min-chars`. */
  #searchHint?: HTMLElement;
  #viewsBtn?: HTMLButtonElement;
  #colsBtn?: HTMLButtonElement;
  #facetBtn?: HTMLButtonElement;
  #groupSel?: HTMLSelectElement;
  /** «Ordenar por» y el sentido: en la lista, que no tiene cabecera. */
  #sortSel?: HTMLSelectElement;
  #sortDir?: HTMLButtonElement;
  #sortKey = "";
  /** En la lista, «Filtros» es una hoja desde abajo: el diálogo, donde va el panel, y su botón. */
  #sheet?: HTMLDialogElement;
  #sheetBody?: HTMLDivElement;
  #sheetGo?: HTMLButtonElement;
  #exportBtn?: HTMLButtonElement;
  #undoBtn?: HTMLButtonElement;
  #redoBtn?: HTMLButtonElement;
  #note?: HTMLParagraphElement;
  #chips?: HTMLDivElement;
  #aside?: HTMLElement;
  #scroll?: HTMLDivElement;
  /** La barra horizontal de arriba (`top-scrollbar`) y, de ella y de la tabla, el último `scrollLeft`
   *  que ya está reflejado en la otra. */
  #hbar?: HTMLDivElement;
  #synced = new Map<Element, number>();
  #fill?: HTMLDivElement;
  #head?: HTMLDivElement;
  #body?: HTMLDivElement;
  #rowsEl?: HTMLDivElement;
  /** El aviso sin filas («Cargando…», «Ninguna fila coincide…», «Reintentar»): dentro de la tabla
   *  va como una fila con una celda (un botón suelto dentro de un `role="grid"` no es válido). */
  #empty?: HTMLDivElement;
  #emptyCell?: HTMLSpanElement;
  /** La espera común de la primera carga (la misma de una vez a otra: rearmarla reiniciaría su
   *  aparición a los 250 ms). */
  #loadWait?: HTMLDivElement;
  #foot?: HTMLDivElement;
  #live?: HTMLSpanElement;
  #ths: HTMLElement[] = [];
  #selbar?: HTMLDivElement;
  #headCheck?: HTMLInputElement;
  #ro?: ResizeObserver;
  #copied?: ReturnType<typeof setTimeout>;
  #groupKey = "";
  #main?: HTMLDivElement;
  // La matriz (`matrix`): lo que pidió la app (o eligió la persona), el selector «Tabla | Matriz»,
  // el lugar donde se pinta, su módulo (se carga al usarla) y sus cruces.
  #matrix: GridMatrix | null = null;
  #layoutBar?: HTMLDivElement;
  #matrixEl?: HTMLDivElement;
  #matrixUI?: MatrixUI;
  #matrixLoad?: Promise<MatrixUI>;
  #mxCells: GridMatrixCell[] | null = null;
  /** De qué salieron los cruces: en el cliente, la lista filtrada (con su versión de datos) y la
   *  matriz; en el servidor, la consulta. */
  #mxFor: { rows: GridRow[] | null; key: string; v?: number } = { rows: null, key: "" };
  /** Sube con cada cambio de datos, también los que no cambian de arreglo: sin filtros, `patchRow`,
   *  `removeRow` y una edición tocan `#all` en su lugar y la lista filtrada sigue siendo la misma.
   *  Lo que se guarda según las filas (la matriz, las barras y listas del panel) lo mira. */
  #dataV = 0;
  #mxState: "idle" | "loading" | "failed" = "idle";
  #mxAc?: AbortController;
  #mxGen = 0;
  /** Lo que puso el último cruce tocado (por columna: los filtros de antes y el que puso), para
   *  quitarlo al volver a «Matriz» con el selector: así la matriz vuelve entera después de consultar
   *  un cruce. Se olvida al aplicar una vista o al asignar `filters`. */
  #mxDrill: { key: string; before: GridFilter[]; set: GridFilter }[] | null = null;
  #urls = new Map<string, { raw: string | null; at: string; url: string | undefined }>();

  // ---------------------------------------------------------------- propiedades

  get columns(): GridColumn[] {
    return this.#cols;
  }
  set columns(v: GridColumn[] | null | undefined) {
    const known = new Set(this.#cols.map((c) => c.key));
    this.#cols = Array.isArray(v) ? v.map(cleanColumn).filter((c): c is GridColumn => !!c).map((c) => this.#withStates(c)) : [];
    // Una columna `hidden` empieza escondida la primera vez que llega; si ya estaba, manda lo que
    // eligió la persona (reasignar las columnas no le vuelve a esconder lo que mostró).
    for (const c of this.#cols) if (c.hidden && !known.has(c.key)) this.#hidden.add(c.key);
    // Las primeras columnas de una tabla que se conectó sin ellas (la del HTML del servidor, que la
    // hidratación completa después): la vista predeterminada se aplica al final de esta tarea, encima
    // de los `filters` y `sort` de arranque que la app asigna con las columnas, antes o después de
    // ellas. Este microtask va antes que el de la primera petición (`#reload`, más abajo): esa ya
    // sale con la vista. Lo que la app ponga después (una tarea más tarde, o un microtask encolado
    // después de asignar las columnas) va encima de la vista.
    if (this.#bootWait && this.#built && this.#cols.length && !this.#bootQueued) {
      this.#bootQueued = true;
      queueMicrotask(() => {
        this.#bootQueued = false;
        if (this.#bootWait && this.#cols.length) this.#bootDefault();
      });
    }
    this.#syncColumns();
    // Otro juego de columnas puede traer (o quitar) la línea de un proceso: su valor se recalcula.
    this.#deriveStates(this.#all);
    // Con `source`, las columnas no viajan al servidor: se rehace la cabecera sin volver a pedir.
    this.#dataChanged(true, true);
  }

  /** El estado que se puede guardar: filtros, orden, agrupación, columnas ocultas y anchos. */
  get view(): GridView {
    const matrix = this.layout === "matrix" ? this.matrix : null;
    return { filters: this.#filters, sort: this.#sort, groupBy: this.groupBy, hidden: [...this.#hidden], widths: Object.fromEntries(this.#widths), ...(matrix ? { layout: "matrix" as const, matrix } : {}) };
  }
  set view(v: Partial<GridView> | null | undefined) {
    this.#applyView(v, null);
  }
  /** La clave de `localStorage` donde se guardan las vistas con nombre. Sin ella no hay menú de vistas. */
  get viewsStorage(): string {
    return this.getAttribute("views-storage") ?? "";
  }
  set viewsStorage(v: string | null) {
    this.#attr("views-storage", v);
  }
  /** Las vistas guardadas. Asignarlas las guarda (y emite `nx-grid-views`). */
  get views(): GridSavedView[] {
    if (!this.#viewList) {
      let raw: unknown = null;
      try {
        raw = JSON.parse((this.viewsStorage && localStorage.getItem(this.viewsStorage)) || "null");
      } catch {
        /* guardado roto o sin acceso: sin vistas */
      }
      this.#viewList = cleanViews((raw as { views?: unknown } | null)?.views);
    }
    return this.#viewList;
  }
  set views(v: GridSavedView[] | null | undefined) {
    this.#viewList = cleanViews(v);
    if (this.#activeView && !this.#viewList.some((x) => x.id === this.#activeView)) this.#activeView = null;
    try {
      if (this.viewsStorage) localStorage.setItem(this.viewsStorage, JSON.stringify({ v: 1, views: this.#viewList }));
    } catch {
      /* sin espacio o bloqueado: quedan en esta página */
    }
    this.#emit("nx-grid-views", { views: this.#viewList });
    this.#paintChrome();
  }
  /** La vista guardada que está aplicada (su `id`), o null. La predeterminada de una tabla que se
   *  conectó sin columnas no cuenta hasta aplicarse: al final de la tarea en que llegan. */
  get activeView(): string | null {
    return this.#activeView;
  }
  /** Las filas (modo cliente). Se copian: las ediciones quedan aquí, no en el original. Asignar de nuevo `grid.rows` (el mismo arreglo) recalcula filtros y agregados. */
  get rows(): GridRow[] {
    return this.#all;
  }
  set rows(v: GridRow[] | null | undefined) {
    // `grid.rows = grid.rows` (tras cambiar filas por fuera) recalcula sin copiar: las filas son
    // las mismas que la app ya tiene en la mano.
    // Filas nuevas: se empieza de cero (marcas de edición e historial para deshacer).
    // Una edición abierta sigue abierta en su fila, si la fila sigue (ver `#track`).
    if (v !== this.#all) {
      this.#all = Array.isArray(v) ? v.filter((r) => r && typeof r === "object").map(own) : [];
      this.#edited.clear();
      this.#saved.clear();
      this.#saveFailed.clear();
      this.#orig.clear();
      this.#undo = [];
      this.#redo = [];
    }
    // Con `source`, `rows` no se usa: ni se indexa ni se vuelve a pedir nada.
    if (this.#server) return;
    this.#reindex();
    this.#dataChanged();
  }
  get filters(): GridFilter[] {
    return this.#filters;
  }
  set filters(v: GridFilter[] | null | undefined) {
    this.#mxDrill = null;
    this.#setFilters(validFilters(v), false);
  }
  /**
   * Pone los filtros como si los hubiera puesto la persona: emite `nx-grid-filter`, así la app que
   * los recuerda (o un `<nx-flow>` al lado que sigue a la tabla) se entera. El setter `filters` no
   * emite: es para quien ya sabe lo que asignó.
   */
  applyFilters(v: GridFilter[] | null | undefined): void {
    this.#mxDrill = null;
    this.#setFilters(validFilters(v), true);
  }
  /** Buscar en la tabla, por palabras: quedan las filas en las que CADA palabra (separadas por
   *  espacios, en cualquier orden) aparece en alguna columna visible, sin tildes ni mayúsculas (con
   *  `accents="exact"`, con sus tildes): «jose martinez» encuentra «JOSE LUIS MARTINEZ». Se suma a
   *  los filtros, pero no es uno: no deja chip ni va en las vistas. Con `source`, viaja al servidor
   *  como `search`, y el servidor tiene que buscar con la misma regla. */
  get search(): string {
    return this.#search;
  }
  set search(v: string | null | undefined) {
    this.#search = String(v ?? "");
    clearTimeout(this.#searchWait);
    this.#typing = false;
    this.#paintSearch();
    const q = normalizer(this.accents)(this.#searchable());
    if (q === this.#q) return;
    this.#q = q;
    this.#refilter(true);
  }
  get sort(): GridSort | null {
    return this.#sort;
  }
  set sort(v: GridSort | null | undefined) {
    this.#sort = v && typeof v.key === "string" ? { key: v.key, dir: v.dir === -1 ? -1 : 1 } : null;
    this.#refilter(false, "order");
  }
  /** URL de datos en el servidor. Con ella, `rows` no se usa. */
  get source(): string | null {
    return this.getAttribute("source");
  }
  set source(v: string | null) {
    this.#attr("source", v);
  }
  /** Con `source`: si la consulta sin filtros tiene hasta este tanto de filas, se traen todas una
   *  vez y se sigue en el cliente (conteos exactos, filtros al instante, agrupar). 0: siempre en el
   *  servidor. Cuando la primera página dice que puede caber, se pide la consulta completa
   *  (`{offset: 0, limit: client-max + 1, sort: null, filters: []}`); la fuente contesta las filas
   *  o, si sabe que son más que el tope, solo `{rows: [], total: N}`: con un `total` mayor que el
   *  tope (o menos filas que su `total`) la tabla sigue en el servidor. */
  get clientMax(): number {
    return Math.max(0, Math.floor(Number(this.getAttribute("client-max")) || 0));
  }
  set clientMax(v: number | null) {
    this.#attr("client-max", v ? String(v) : null);
  }
  /** Con `source`: el origen solo sabe responder el conjunto entero (no filtra, ni busca, ni ordena).
   *  La primera petición va sin nada de eso (`{offset: 0, limit: client-max + 1, sort: null,
   *  filters: []}`; sin `client-max`, hasta 20.000 filas) y los filtros, los recordados también, se
   *  aplican aquí. Nunca se le manda un filtro: sin esto, la tabla probaba primero la página filtrada
   *  y el origen la rechazaba (una ida y vuelta de más en cada regreso con filtros). */
  get clientOnly(): boolean {
    return boolAttr(this, "client-only");
  }
  set clientOnly(v: boolean) {
    this.toggleAttribute("client-only", !!v);
  }
  /** Con `source`: el plazo de cada petición, en ms (30.000 por defecto). Vencido, la petición se
   *  corta y cuenta como la red caída: `nx-grid-error` con `status: 0` y se repite sola, como un 5xx. */
  get timeout(): number {
    const n = Number(this.getAttribute("timeout"));
    return n > 0 && Number.isFinite(n) ? Math.floor(n) : TIMEOUT;
  }
  set timeout(v: number | null | undefined) {
    this.#attr("timeout", v ? String(v) : null);
  }
  /** Dónde se filtra ahora: `client` (las filas están en el navegador) o `server`. */
  get mode(): "client" | "server" {
    return this.#server ? "server" : "client";
  }
  /** La matriz: con ella, la barra ofrece «Tabla | Matriz». `{rows, cols}` son dos columnas de pocos
   *  valores (las de los filtros: estados, áreas, ciudades); `agg` (`count`, `sum`, `avg`) y `value`
   *  dicen qué se muestra en cada cruce. `true` (o el atributo vacío): las dos primeras columnas que
   *  se puedan cruzar. Lo que la persona elige después en la matriz queda aquí. */
  get matrix(): GridMatrix | null {
    const c = this.#mxConfig();
    return c ? { rows: c.rows, cols: c.cols, agg: c.agg, ...(c.value ? { value: c.value } : {}) } : this.#matrix && { ...this.#matrix };
  }
  set matrix(v: GridMatrix | boolean | null | undefined) {
    this.#matrix = cleanMatrix(v);
    this.#paintAll();
  }
  /** `table` o `matrix` (solo con `matrix`; si no, siempre `table`). */
  get layout(): GridLayout {
    return this.getAttribute("layout") === "matrix" && this.#mxConfig() ? "matrix" : "table";
  }
  set layout(v: GridLayout | null | undefined) {
    this.#attr("layout", v === "matrix" ? "matrix" : null);
  }
  /** Cuando la tabla mide menos de 480 px (un celular, una columna angosta): `list` (por omisión)
   *  la pinta como lista, un renglón de dos líneas por fila con las columnas de `list` (o las que
   *  elige la tabla), que se abre con un toque; `table` la deja como tabla, para las que se llenan
   *  celda por celda. Vuelve a ser tabla desde 496 px. El atributo `data-list` dice cuál se ve. */
  get narrow(): GridNarrow {
    return this.getAttribute("narrow") === "table" ? "table" : "list";
  }
  set narrow(v: GridNarrow | null | undefined) {
    this.#attr("narrow", v === "table" ? "table" : null);
  }
  get groupBy(): string {
    return this.getAttribute("group-by") ?? "";
  }
  set groupBy(v: string | null) {
    this.#attr("group-by", v);
  }
  /** Sin «Agrupar por»: la tabla no ofrece agrupar ni agrupa (aunque `group-by` o una vista
   *  guardada lo pidan). Para una tabla cuyas filas se leen una a una, como una bandeja. */
  get noGroup(): boolean {
    return boolAttr(this, "no-group");
  }
  set noGroup(v: boolean) {
    this.toggleAttribute("no-group", !!v);
  }
  /** El campo que identifica cada fila (por defecto `id`). */
  get rowKey(): string {
    return this.getAttribute("row-key") || "id";
  }
  set rowKey(v: string) {
    this.#attr("row-key", v);
  }
  get facetsOpen(): boolean {
    return boolAttr(this, "facets-open");
  }
  /** Los atajos como filtro segmentado («Todos» y uno por atajo, con su conteo) aunque la tabla no
   *  lleve título: la tabla de una página cuyo título pone la cabecera (`<nx-page-header>`). Sin él,
   *  los atajos de una tabla sin título son tarjetas. Con `heading`, son segmentos siempre. */
  get segments(): boolean {
    return boolAttr(this, "segments");
  }
  set segments(v: boolean) {
    this.toggleAttribute("segments", !!v);
  }
  set facetsOpen(v: boolean) {
    this.toggleAttribute("facets-open", !!v);
  }
  /** La barra de desplazamiento horizontal también arriba de la tabla (la propia queda al pie de su
   *  caja), solo si las columnas no caben a lo ancho. Viene encendida; `top-scrollbar="false"` la quita. */
  /** Cómo compara lo escrito al buscar y filtrar en el navegador: «Buscar en la tabla», el
   *  «contiene» de una columna (y su muestra), el buscador de la lista de valores y el de las
   *  facetas. Por omisión (`"fold"`), sin tildes ni mayúsculas: «porteria» encuentra «Portería».
   *  `accents="exact"`: sin mayúsculas pero con sus tildes y su ñ, en NFC (`matchText`): «peña»
   *  encuentra «PEÑA» y «Peña», «pena» no; es la regla del servidor para datos de un ERP en
   *  mayúsculas, así que la tabla encuentra lo mismo con `source` que con todas las filas aquí. */
  get accents(): GridAccents {
    return this.getAttribute("accents") === "exact" ? "exact" : "fold";
  }
  set accents(v: GridAccents | null | undefined) {
    this.#attr("accents", v === "exact" ? "exact" : null);
  }
  /** Las letras que necesita una palabra de «Buscar en la tabla» para buscar (`search-min-chars`; 0, sin
   *  mínimo). Las más cortas no cuentan: «m» no filtra nada todavía, «maría de la cruz» busca «maría
   *  cruz» y «maría pe» lo mismo que «maría». Mientras ninguna llega, la caja dice «Escribe al menos N
   *  letras» y con `source` no se pide nada: una o dos letras casan con casi todo y al servidor le
   *  cuestan lo mismo que una búsqueda que filtra. Vale en los dos modos, así la tabla encuentra lo
   *  mismo con `source` que con todas las filas aquí; el servidor tiene que ignorar esas palabras con
   *  la misma regla (`searchableText`). */
  get searchMinChars(): number {
    const n = Math.floor(Number(this.getAttribute("search-min-chars")));
    return Number.isFinite(n) && n > 1 ? Math.min(n, 10) : 0;
  }
  set searchMinChars(v: number | null | undefined) {
    const n = Math.floor(Number(v));
    this.#attr("search-min-chars", Number.isFinite(n) && n > 1 ? String(Math.min(n, 10)) : null);
  }
  /** El nivel del título (`heading`): 2 por defecto; 1 si es el de la página. */
  get headingLevel(): number {
    const n = Number(this.getAttribute("heading-level"));
    return n >= 1 && n <= 6 ? Math.floor(n) : 2;
  }
  set headingLevel(v: number | null | undefined) {
    this.#attr("heading-level", v == null ? null : String(v));
  }
  get topScrollbar(): boolean {
    return this.getAttribute("top-scrollbar") !== "false";
  }
  set topScrollbar(v: boolean | null | undefined) {
    this.#attr("top-scrollbar", v === false ? "false" : null);
  }
  /** Atajos: tarjetas con un filtro y su conteo sobre la tabla. Con `source`, los conteos los manda
   *  el servidor (`presets` en la respuesta); con las filas aquí, se cuentan aquí. */
  get presets(): GridPreset[] {
    return this.#presets;
  }
  set presets(v: GridPreset[] | null | undefined) {
    this.#presets = Array.isArray(v)
      ? v
          .filter((p) => p && typeof p.id === "string" && typeof p.label === "string" && (Array.isArray(p.filters) || p.href !== undefined))
          // Un tono que no existe no pinta nada: se quita, como si no viniera.
          .map((p) => (p.tone === undefined || TONES.has(p.tone) ? p : (({ tone: _, ...rest }) => rest)(p)))
          .map((p) => (p.menu === undefined || typeof p.menu === "boolean" ? p : { ...p, menu: !!p.menu }))
          // Un enlace: con una dirección segura (si no, fuera), sin filtros y nunca en el menú.
          .flatMap((p) => {
            if (p.href === undefined) return [p];
            const href = safeHref(p.href);
            return href ? [{ ...(({ menu: _, ...rest }) => rest)(p), href, filters: [] }] : [];
          })
      : [];
    if (!this.#server) this.#presetN.clear();
    this.#presetKey = "";
    // La barra también: «Vistas» aparece si hay atajos de menú, y su «Seguimiento» se rehace.
    this.#paintChrome();
  }
  /** Acciones de fila: botones (o enlaces) en una columna fija a la derecha. Un botón emite
   *  `nx-grid-action` con la acción y la fila; un enlace (`href`) no emite nada. También salen en el
   *  menú de la celda (clic derecho, Mayús+F10), que es como se llega a ellas con el teclado. */
  get actions(): GridAction[] {
    return this.#actions;
  }
  set actions(v: GridAction[] | null | undefined) {
    this.#actions = cleanActions(v);
    if (this.#built) {
      this.#buildHead();
      this.#paintRows(true);
    }
  }
  /** Nombre del archivo al exportar (sin extensión). */
  get filename(): string {
    return this.getAttribute("filename") || "tabla";
  }
  set filename(v: string) {
    this.#attr("filename", v);
  }
  /** Casillas para seleccionar filas (acciones en lote). Lo que la app ponga con `slot="bulk"` se
   *  muestra junto al conteo mientras haya filas seleccionadas. */
  get selectable(): boolean {
    return boolAttr(this, "selectable");
  }
  set selectable(v: boolean) {
    this.toggleAttribute("selectable", !!v);
  }
  /** Los `id` de las filas seleccionadas (se conservan al filtrar). */
  get selected(): string[] {
    return [...this.#picked];
  }
  set selected(v: string[] | null | undefined) {
    this.#picked = new Set(Array.isArray(v) ? v.map(String) : []);
    this.#paintPicked(false);
  }
  /** Cuántas filas pasan los filtros. */
  get count(): number {
    return this.#rowCount();
  }
  /**
   * Los `id` (según `row-key`) de las filas que pasan la búsqueda y los filtros, en el orden en que
   * se ven: el orden de la tabla y, agrupada, grupo por grupo (también las de un grupo plegado).
   * Para el «anterior / siguiente» de una ficha abierta desde una fila (`<nx-dialog nav>`) sin
   * repetir los filtros ni el orden en la app. Con `source`, los de las filas ya cargadas, en ese
   * orden (no las de las páginas que aún no se pidieron).
   */
  get shownIds(): string[] {
    const rows = this.#server
      ? [...this.#blocks].sort((a, b) => a[0] - b[0]).flatMap(([, b]) => (Array.isArray(b) ? b : []))
      : this.#groups
        ? this.#groups.flatMap((g) => g.rows)
        : this.#sorted;
    return rows.map((r) => this.#ids.get(r)).filter((id): id is string => id !== undefined);
  }
  /** Las filas seleccionadas (las que están cargadas). */
  get selectedRows(): GridRow[] {
    return this.selected.map((id) => this.#byId.get(id)).filter((r): r is GridRow => !!r);
  }
  /** Formato de números, montos, fechas y orden alfabético (`es-CO`, `en-US`…). Por defecto, el
   *  `lang` más cercano, o «es-CO». Los textos de la interfaz van aparte, en `labels`. */
  get locale(): string {
    return resolveLocale(this);
  }
  set locale(v: string | null) {
    this.#attr("locale", v);
  }
  get labels(): GridLabels {
    return this.#labels;
  }
  set labels(v: Partial<GridLabels & GridViewLabels & GridMatrixLabels> | null | undefined) {
    // Los textos de las vistas los toma su propio módulo (se carga aparte), de lo mismo que llegó.
    this.#labelsIn = v;
    this.#labels = mergeLabels(GRID_LABELS, v);
    // Los nombres de los estados que puso la tabla siguen a los textos nuevos.
    this.#cols = this.#cols.map((c) => (this.#autoStates.has(c) ? this.#withStates({ ...c, options: undefined }) : c));
    this.#syncColumns();
    this.#paintAll();
  }
  /** El alto de una fila: el de la tabla o el del renglón de la lista. */
  get #rowH(): number {
    return this.#list ? LIST_H : ROW_H;
  }

  get #server(): boolean {
    return !this.#local && !!this.#url("source");
  }

  /** La URL de un atributo (`source`) si es del mismo origen (o de uno
   *  permitido con `allowOrigins`). Se recuerda por valor y página: se consulta en cada pintado y
   *  `safeEndpoint` avisa por consola cada vez que bloquea una. */
  #url(attr: string): string | undefined {
    const raw = this.getAttribute(attr);
    const at = typeof location === "undefined" ? "" : location.href;
    const hit = this.#urls.get(attr);
    if (hit && hit.raw === raw && hit.at === at) return hit.url;
    const url = raw ? safeEndpoint(raw) : undefined;
    this.#urls.set(attr, { raw, at, url });
    return url;
  }

  // ---------------------------------------------------------------- API

  clearFilters(): void {
    this.#setFilters([]);
  }

  /** Abre el filtro de una columna (el mismo panel que el embudo de su cabecera). */
  async openFilter(key: string): Promise<void> {
    const col = this.#cols.find((c) => c.key === key);
    if (!col || !this.#filterable(col)) return;
    const panel = await this.#loadPanel();
    if (panel.openKey !== key) panel.toggle(col, this.#thOf(key) ?? this.#chips ?? null);
  }

  /** Aplica una vista guardada (por su `id`); `false` si no existe. Antes de que la tabla aplique la
   *  predeterminada (ver `activeView`), la reemplaza: la app eligió esta. */
  applyView(id: string): boolean {
    const v = this.views.find((x) => x.id === id);
    if (v) this.#applyView(v, v.id);
    return !!v;
  }

  removeColumn(key: string): void {
    const col = this.#cols.find((c) => c.key === key);
    if (!col) return;
    this.#cols = this.#cols.filter((c) => c !== col);
    this.#syncColumns();
    // Con `source` solo se vuelve a pedir si la consulta cambia (tenía un filtro o el orden).
    const query = this.#filters.some((f) => f.key === key) || this.#sort?.key === key;
    this.#filters = this.#filters.filter((f) => f.key !== key);
    if (this.#sort?.key === key) this.#sort = null;
    this.#act = this.#anchor = { r: this.#act.r, c: Math.min(this.#act.c, this.#columns.length - 1) };
    this.#dataChanged(true, !query);
    this.#emitColumns();
  }

  /** Vuelve a pedir los datos (con `source`). Con `client-max`, vuelve a mirar si caben en el cliente.
   *  Con las filas ya en el navegador (`client-max` o `client-only`), las que se ven se quedan (y el
   *  desplazamiento, y la celda activa) hasta que llega el conjunto nuevo, que las reemplaza; si ya no
   *  cabe, la tabla pasa al servidor. Lo que seguía en camino de antes se corta. */
  refresh(): void {
    if (!this.#url("source")) return;
    if (this.#local && this.#built) return void this.#refetch();
    this.#abortWhole();
    this.#local = this.#decided = false;
    this.#dataChanged();
  }

  /**
   * Una fila cambió fuera de la tabla (se guardó su ficha, una acción la movió de estado): se
   * reemplaza la que tiene su `id` (según `row-key`) o, si no estaba, se agrega al final (con un
   * orden, va donde le toca). Así la ficha que guarda no obliga a volver a pedir toda la tabla.
   *
   * Con las filas aquí (sin `source`, o ya en el cliente con `client-max` o `client-only`) se
   * recalcula todo lo que depende de ellas: la búsqueda, los filtros, los conteos de las facetas y de
   * los atajos, el orden, los grupos, los totales, la selección y `shownIds`. Con la consulta en el
   * servidor solo se cambia la fila si está cargada, en su lugar.
   *
   * Responde si lo que se ve quedó exacto. `false` quiere decir «pide otra vez» (`refresh()`): la
   * fila no está cargada en el servidor, o cambió un valor del que dependen el orden, un filtro, una
   * faceta, un atajo o un total que calcula el servidor (o hay una búsqueda, o se ve la matriz), o un
   * atajo que es enlace tiene un conteo del servidor. La tabla no deja conteos viejos callada: los
   * marca así. Una fila sin `id` no se toca y responde `false`. Las marcas de edición y el historial
   * para deshacer de esa fila se olvidan: lo que llega es lo guardado.
   *
   * Mientras la tabla trae el conjunto entero (`client-max` decidiendo si cabe, o un `refresh()` con
   * las filas aquí) responde `false`: lo que viene pudo leerse antes del cambio. El cambio se aplica
   * igual a lo que se ve y se vuelve a aplicar sobre lo que llegue; `refresh()` corta esa descarga y
   * pide una que ya lo trae.
   *
   * La celda activa sigue a su fila (por su id) si el cambio la mueve de lugar.
   */
  patchRow(row: GridRow): boolean {
    if (!row || typeof row !== "object") return false;
    const key = this.rowKey;
    const v = Object.hasOwn(row, key) ? row[key] : undefined;
    if (v === null || v === undefined || v === "") return false;
    const id = String(v);
    const next = own(row);
    const old = this.#byId.get(id);
    const whole = this.#noteWhole(id, next);
    if (this.#server) {
      const block = old && [...this.#blocks.values()].find((b): b is GridRow[] => Array.isArray(b) && b.includes(old));
      if (!old || !block) return false;
      block[block.indexOf(old)] = next;
      this.#adopt(id, next);
      this.#footDirty = true;
      this.#paintRows(true);
      this.#paintFoot();
      return !whole && this.#keepsAggregates(old, next);
    }
    this.#followActive(() => {
      const i = old ? this.#all.indexOf(old) : -1;
      if (i >= 0) this.#all[i] = next;
      else this.#all.push(next);
      this.#adopt(id, next);
      this.#rowChanged(old, next);
    });
    return !whole && this.#exactHere();
  }

  /**
   * La fila de ese `id` ya no es de esta tabla (otra persona la tomó, una decisión la sacó de lo que
   * se ve): se quita y se recalcula todo, como en `patchRow()`; si estaba seleccionada, sale de la
   * selección (con `nx-grid-selection`). Con la consulta en el servidor no se quita nada (el total y
   * las páginas cambian) y responde `false`: «pide otra vez». Un `id` que no está responde como si
   * se hubiera quitado. Mientras la tabla trae el conjunto entero, como `patchRow()`: se quita de lo
   * que se ve y de lo que llegue, y responde `false`.
   */
  removeRow(id: string | number): boolean {
    if (id === null || id === undefined) return false;
    const key = String(id);
    const whole = this.#noteWhole(key, null);
    if (this.#server) return false;
    const old = this.#byId.get(key);
    if (!old) return !whole && this.#exactHere();
    let picked = false;
    this.#followActive(() => {
      const i = this.#all.indexOf(old);
      if (i >= 0) this.#all.splice(i, 1);
      this.#byId.delete(key);
      this.#forgetMarks(key);
      picked = this.#picked.delete(key);
      this.#rowChanged(old, null);
    });
    if (picked) this.#paintPicked(true);
    return !whole && this.#exactHere();
  }

  /** Va en camino el conjunto entero (`#tryAc`): el cambio de la fila `id` se anota para volver a
   *  aplicarlo sobre lo que llegue (`null`: quitada). Responde si iba. */
  #noteWhole(id: string, row: GridRow | null): boolean {
    if (!this.#tryAc) return false;
    this.#pending.set(id, row);
    return true;
  }

  /** Las filas que llegan de una descarga completa, con lo que `patchRow`/`removeRow` cambiaron
   *  mientras venía: la descarga pudo leerse antes de esos cambios. */
  #withPending(rows: GridRow[]): GridRow[] {
    if (!this.#pending.size) return rows;
    const key = this.rowKey;
    const at = new Map<string, number>();
    rows.forEach((r, i) => {
      const v = Object.hasOwn(r, key) ? r[key] : undefined;
      if (v !== null && v !== undefined && v !== "") at.set(String(v), i);
    });
    const out = rows.slice();
    const gone = new Set<number>();
    for (const [id, row] of this.#pending) {
      const i = at.get(id);
      if (row === null) {
        if (i !== undefined) gone.add(i);
      } else if (i !== undefined) out[i] = row;
      else out.push(row);
    }
    this.#pending.clear();
    return gone.size ? out.filter((_, i) => !gone.has(i)) : out;
  }

  /** Corta la descarga del conjunto entero que vaya en camino (y la da por vieja si vuelve). */
  #abortWhole(): void {
    this.#tryAc?.abort();
    this.#tryAc = undefined;
    this.#wholeGen++;
    this.#pending.clear();
    this.#scroll?.removeAttribute("aria-busy");
  }

  /** Un cambio de datos que puede mover filas (`patchRow`, `removeRow`, un `refresh()` que llega):
   *  la celda activa (y el otro extremo de la selección) siguen a su fila por su id, como el campo de
   *  una edición (`#track`). Si la fila ya no se ve, queda la posición (la fila que ocupa su lugar). */
  #followActive(change: () => void): void {
    const idAt = (p: Pos) => {
      const it = this.#itemAt(p.r);
      return it && "r" in it ? this.#ids.get(it.r) : undefined;
    };
    const act = idAt(this.#act);
    const anchor = idAt(this.#anchor);
    change();
    const where = (id: string | undefined) => {
      const row = id === undefined ? undefined : this.#byId.get(id);
      return row ? this.#indexOf(row) : -1;
    };
    const r = where(act);
    if (r >= 0) {
      const a = where(anchor);
      this.#act = { r, c: this.#act.c };
      this.#anchor = { r: a >= 0 ? a : r, c: this.#anchor.c };
    }
    this.#clampSel();
    if (this.#built) this.#paintSel();
  }

  /** Cambió una sola fila de `#all` (`old` → `next`; `undefined`: no estaba, `null`: se quitó). No
   *  se rehace lo que no depende de ella, que con miles de filas era casi todo el costo (medido con
   *  20.000 filas, un orden por texto, una búsqueda y dos atajos: ~90 ms por `patchRow`):
   *  - el texto de búsqueda de las demás filas (es por fila; el de la nueva se arma al buscar);
   *  - el orden de todas, si no cambió el valor por el que se ordena (la nueva va en el lugar de la
   *    vieja: el orden es estable y su clave es la misma) o si se quitó;
   *  - los conteos de los atajos: se resta la vieja y se suma la nueva;
   *  - qué columnas son facetas y el orden de sus opciones, si no cambió ninguno de esos valores.
   *  Lo demás (filtros, facetas, totales, grupos) se recalcula como siempre. El resultado es el mismo
   *  que el de recalcular todo (lo fija `grid.gold3.dom.test.ts`). */
  #rowChanged(old: GridRow | undefined, next: GridRow | null): void {
    if (!this.#built || this.#server) return this.#dataChanged();
    this.#dataV++;
    if (this.#presetN.size) {
      const hit = (fs: GridFilter[], r: GridRow | null | undefined) => (r ? applyFilters([r], fs, this.accents).length : 0);
      for (const p of this.#presets) {
        const n = this.#presetN.get(p.id);
        if (p.href || n === undefined) continue;
        const fs = validFilters(p.filters);
        this.#presetN.set(p.id, n - hit(fs, old) + hit(fs, next));
      }
    }
    // Quitar una fila de una lista ordenada (estable) la deja ordenada; reemplazarla por otra con la
    // misma clave, también.
    const sorted = this.#sortedAll;
    const at = sorted && old && (next === null || sameValue(old[sorted.sort.key], next[sorted.sort.key])) ? sorted.rows.indexOf(old) : -1;
    if (at < 0) this.#sortedAll = null;
    else if (next) sorted!.rows[at] = next;
    else sorted!.rows.splice(at, 1);
    this.#baseQ = null;
    const facetish = (c: GridColumn) => c.facet === true || (!isNumeric(c) && colType(c) !== "date");
    if (!old || !next || this.#cols.some((c) => facetish(c) && !sameValue(old[c.key], next[c.key]))) {
      const auto = facetColumns(this.#cols, this.#all);
      this.#facetCols = this.#cols.filter((c) => c.facet === true || (c.facet !== false && auto.includes(c)));
      this.#order = facetOrder(this.#facetCols, this.#all);
    }
    this.#recompute("filter");
  }

  /** La fila nueva toma el lugar de la vieja en el índice. */
  #adopt(id: string, row: GridRow): void {
    this.#ids.set(row, id);
    this.#byId.set(id, row);
    this.#deriveStates([row]);
    this.#forgetMarks(id);
  }

  /** Lo que la tabla recordaba de la fila `id` por haberla editado aquí (marcas, guardados, historial
   *  para deshacer): lo que llega de afuera es lo guardado, y deshacer pisaría ese valor. */
  #forgetMarks(id: string): void {
    const pre = `${id}\u0000`;
    for (const set of [this.#edited, this.#saved]) for (const k of set) if (k.startsWith(pre)) set.delete(k);
    for (const map of [this.#orig, this.#saveFailed]) for (const k of map.keys()) if (k.startsWith(pre)) map.delete(k);
    const drop = (stack: GridChange[][]) => stack.map((g) => g.filter((c) => c.id !== id)).filter((g) => g.length > 0);
    this.#undo = drop(this.#undo);
    this.#redo = drop(this.#redo);
  }

  /** En el cliente todo se recalcula aquí, salvo los conteos de los atajos que son enlaces: esos solo
   *  los sabe el servidor. */
  #exactHere(): boolean {
    return !this.#presets.some((p) => p.href && this.#serverN.has(p.id));
  }

  /** En el servidor: ¿la fila nueva deja igual todo lo que el servidor calculó? Solo si no cambió
   *  ningún valor del que dependen el orden, los filtros, las facetas, los atajos, los totales o las
   *  barras (con una búsqueda, cualquier columna puede sacarla; con la matriz, cualquier cruce). */
  #keepsAggregates(old: GridRow, next: GridRow): boolean {
    if (this.#searchable() || this.layout === "matrix" || !this.#exactHere()) return false;
    const keys = new Set<string>([...this.#filters.map((f) => f.key), ...this.#facetList.map((f) => f.key), ...Object.keys(this.#totals), ...this.#hist.keys()]);
    if (this.#sort) keys.add(this.#sort.key);
    for (const p of this.#presets) for (const f of p.filters ?? []) keys.add(f.key);
    for (const k of keys) if (!sameValue(old[k], next[k])) return false;
    return true;
  }

  /** Descarga lo que se ve como .xlsx (el generador se carga solo en este momento) y resuelve con
   *  cuántas filas llevó. En la tabla, las filas filtradas y ordenadas: en modo servidor las pide por
   *  bloques, y si el servidor falla, la promesa se rechaza. En la matriz, la matriz tal como se ve
   *  (las filas son las de su eje; el nombre, `filename` con «-matriz»). Sale `nx-grid-export` con
   *  el resultado. */
  async exportXlsx(filename?: string): Promise<number> {
    const layout = this.layout;
    const name = filename ?? (layout === "matrix" ? `${this.filename}-${this.#labels.layoutMatrix.toLowerCase()}` : this.filename);
    try {
      const n = layout === "matrix" ? await this.#exportMatrix(name) : await this.#export(name);
      this.#emit("nx-grid-export", { ok: true, count: n, filename: name, layout } satisfies GridExportDetail);
      return n;
    } catch (err) {
      // La tabla salió del DOM a mitad de la exportación: no hay a quién avisar, ni error que contar.
      if (!this.isConnected && (err as Error)?.name === "AbortError") return 0;
      this.#emit("nx-grid-export", { ok: false, count: 0, filename: name, layout, error: String((err as Error)?.message ?? err) } satisfies GridExportDetail);
      throw err;
    }
  }

  /** La matriz como se ve, en una hoja: la fila «Total» queda fuera del autofiltro (ordenar no la
   *  mezcla con las demás). */
  async #exportMatrix(filename: string): Promise<number> {
    const [{ buildXlsx, moneyFormat }, { matrixSheet }] = await Promise.all([import("./xlsx"), import("./grid-matrix")]);
    const sheet = matrixSheet(this.#matrixHost().view(), this.#labelsIn, this.#loc);
    if (!sheet) throw new Error("la matriz no ha llegado");
    const { header, rows, money } = sheet;
    const type = money ? "money" : "number";
    const types = header.map((_, i) => (i ? type : "text"));
    const widths = header.map((t, ci) => {
      let w = Math.max(10, t.length + 3);
      for (const r of rows) w = Math.max(w, String(r[ci] ?? "").length + 2);
      return Math.min(50, w);
    });
    const decimals = rows.some((r) => r.some((v, i) => i > 0 && typeof v === "number" && !Number.isInteger(v))) ? 2 : 0;
    const format = money ? moneyFormat(this.#loc.money(0, money).replace(/[\d\s.,\u00a0\u202f-]/g, ""), decimals) : undefined;
    const blob = await buildXlsx(filename, header, rows, types, widths, header.map((_, i) => (i ? format : undefined)), rows.length ? 1 : 0);
    const a = h("a", { href: URL.createObjectURL(blob), download: `${filename}.xlsx` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return Math.max(0, rows.length - 1);
  }

  async #export(filename: string): Promise<number> {
    const [{ buildXlsx, moneyFormat }, rows] = await Promise.all([import("./xlsx"), this.#server ? this.#fetchAll() : Promise.resolve(this.#sorted)]);
    const cols = this.#columns;
    const cells = rows.map((r) =>
      cols.map((c) => {
        const v = Object.hasOwn(r, c.key) ? r[c.key] : undefined;
        if (v === null || v === undefined || v === "") return null;
        if (isNumeric(c)) return num(v);
        if (colType(c) === "date") return String(v);
        return formatCell(v, c, this.#loc);
      }),
    );
    const types = cols.map((c) => (isNumeric(c) ? (colType(c) as "number" | "money") : colType(c) === "date" ? "date" : "text"));
    const widths = cols.map((c, ci) => {
      let w = Math.max(10, c.label.length + 3);
      for (let i = 0; i < cells.length && i < 200; i++) w = Math.max(w, String(cells[i][ci] ?? "").length + 2);
      return Math.min(50, w);
    });
    // Cada columna de dinero con su moneda (el símbolo que se ve en la tabla) y con decimales solo
    // si alguno de sus montos los tiene.
    const formats = cols.map((c, ci) => {
      if (colType(c) !== "money") return undefined;
      const symbol = this.#loc.money(0, c).replace(/[\d\s.,\u00a0\u202f-]/g, "");
      const decimals = cells.some((r) => typeof r[ci] === "number" && !Number.isInteger(r[ci])) ? 2 : 0;
      return moneyFormat(symbol, decimals);
    });
    const blob = await buildXlsx(filename, cols.map((c) => c.label), cells, types, widths, formats);
    const a = h("a", { href: URL.createObjectURL(blob), download: `${filename}.xlsx` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    return rows.length;
  }

  // ---------------------------------------------------------------- ciclo de vida

  connectedCallback(): void {
    upgrade(this);
    const first = !this.#built;
    if (first) this.#build();
    if (typeof ResizeObserver !== "undefined" && !this.#ro) {
      this.#ro = new ResizeObserver(() => {
        this.#fitList();
        this.#soon();
      });
      this.#ro.observe(this.#scroll!);
      // El modo (tabla o lista) sale del ancho del componente, no del de la tabla.
      this.#ro.observe(this);
    }
    // Antes del primer pintado: una tabla que abre en un celular no se pinta primero como tabla.
    this.#fitList(!first);
    addEventListener("storage", this.#onStorage);
    // La vista de inicio se aplica antes del primer cálculo: la tabla no parpadea sin ella.
    if (first) this.#bootViews();
    // Movido en el DOM (un portal, una lista que se reordena): los datos no cambiaron, no se
    // recalcula ni se vuelve a pedir nada; solo se repintan las filas visibles.
    if (first) this.#dataChanged(true);
    else if (this.#resume) {
      // Al salir del DOM quedó una petición cortada o un filtro sin pedir: se pide ahora.
      this.#resume = false;
      this.#asked = "";
      this.#refilter(true);
    } else this.#paintRows(true);
    if (!first && this.#rewhole) {
      this.#rewhole = false;
      this.refresh();
    }
    // Lo escrito en la búsqueda que no alcanzó a aplicarse antes de salir del DOM.
    if (!first && (this.#typing || this.#searchInput!.value !== this.#search)) this.search = this.#searchInput!.value;
    // La hora de ahora de las líneas (`timeline`) vuelve a moverse.
    this.#clock();
  }

  /** Otra pestaña guardó vistas con la misma clave: la lista se vuelve a leer. */
  #onStorage = (e: StorageEvent) => {
    if (!e.key || e.key !== this.viewsStorage) return;
    this.#viewList = null;
    this.#paintChrome();
  };

  disconnectedCallback(): void {
    this.#ro?.disconnect();
    this.#ro = undefined;
    clearInterval(this.#tick);
    this.#tick = undefined;
    this.#hideTimePop();
    if (this.#timePop?.parentNode === document.body) this.#timePop.remove();
    cancelAnimationFrame(this.#raf);
    this.#raf = 0;
    // Un popover abierto que sale del DOM se oculta sin avisar: el panel se da por cerrado.
    this.#panel?.close();
    if (this.#sheet?.open) this.#sheet.close();
    this.#viewsUI?.close();
    removeEventListener("storage", this.#onStorage);
    // Nada sigue trabajando para una tabla fuera del DOM: las esperas se cancelan y las peticiones
    // se cortan. Si vuelve (un portal, una lista que se reordena), lo que faltaba se pide otra vez.
    clearTimeout(this.#searchWait);
    clearTimeout(this.#retry);
    this.#retry = undefined;
    clearTimeout(this.#copied);
    if (this.#wait !== undefined) {
      clearTimeout(this.#wait);
      this.#wait = undefined;
      this.#resume = true;
    }
    this.#ac?.abort();
    this.#ac = undefined;
    this.#exportAc?.abort();
    this.#exportAc = undefined;
    // El primer bloque que esperaba el final de la tarea no sale: al volver se pide con lo que falte,
    // como una petición cortada.
    if (this.#queued && this.#queued === this.#gen) {
      this.#queued = 0;
      if (this.#blocks.get(0) === "loading") this.#blocks.delete(0);
    }
    // La matriz que venía del servidor se vuelve a pedir al volver.
    this.#mxAc?.abort();
    this.#mxAc = undefined;
    if (this.#mxState === "loading") this.#mxFor = { rows: null, key: "" };
    if (this.#tryAc) {
      // Un `refresh()` con las filas aquí se pide otra vez al volver; la decisión de `client-max`,
      // también (con la consulta, como una petición cortada).
      if (this.#local) this.#rewhole = true;
      else {
        this.#decided = false;
        this.#resume = true;
      }
      this.#abortWhole();
    }
    // Sin tablas en la página, lo plegado de sus textos se suelta (ver `forgetFolds`).
    if (!document.querySelector("nx-grid")) forgetFolds();
  }

  attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    if ((name === "columns" || name === "rows" || name === "filters" || name === "labels" || name === "presets" || name === "actions") && value !== null) {
      try {
        (this as unknown as Record<string, unknown>)[name] = JSON.parse(value);
      } catch {
        console.warn(`[nx-grid] el atributo "${name}" no es JSON válido`);
      }
      return;
    }
    // `row-key` cambia los id: también antes de conectarse (Solid asigna `rows` antes que el atributo).
    // Lo que cuenta es la clave efectiva: sin atributo es «id», así que pasar a `row-key="id"` no
    // cambia ningún id (y no se pierden marcas ni historial).
    if (name === "row-key") return void ((old || "id") !== (value || "id") && this.#rekey());
    // `accents`: lo buscado, el texto de cada fila y los conteos de los atajos, con la otra regla.
    // También antes de conectarse: `search` puede haber llegado antes que el atributo.
    if (name === "accents") {
      if ((old === "exact") === (value === "exact")) return;
      this.#forgetText();
      this.#presetN.clear();
      this.#q = normalizer(this.accents)(this.#searchable());
      if (this.#built) this.#refilter(true);
      return;
    }
    // `search-min-chars`: lo que cuenta de lo escrito cambia; se busca de nuevo solo si cambió.
    if (name === "search-min-chars") {
      const q = normalizer(this.accents)(this.#searchable());
      this.#paintHint(this.#searchInput?.value ?? this.#search);
      if (q === this.#q) return;
      this.#q = q;
      if (this.#built) this.#refilter(true);
      return;
    }
    if (name === "matrix") {
      this.#matrix = cleanMatrix(value);
      if (this.#built) this.#paintAll();
      return;
    }
    if (!this.#built || old === value || this.#quiet || name === "timeout") return;
    if (name === "source" || name === "client-max" || name === "client-only") {
      this.#settle();
      // Lo que seguía en camino de la consulta anterior ya no sirve: un bloque que llegara después
      // indexaría filas del servidor en el modo cliente y cambiaría el total.
      this.#drop();
      this.#serverN.clear();
      this.#scopeN = undefined;
      this.#local = this.#decided = false;
      // Sin `source` las filas vuelven a ser las de `rows`.
      if (!this.#server) this.#reindex();
      this.#dataChanged(true);
    } else if (name === "views-storage") {
      this.#viewList = null;
      this.#activeView = null;
      this.#bootViews();
      this.#paintChrome();
    } else if (name === "top-scrollbar") {
      // Vuelta a encender con la tabla ya desplazada: la barra arranca en 0 y, al tocarla, la tabla saltaría.
      // En el siguiente frame (ya visible y maquetada) toma la posición de la tabla.
      this.#synced.clear();
      requestAnimationFrame(() => this.#follow(this.#scroll!, this.#hbar!));
    } else if (name === "narrow") this.#fitList();
    else if (name === "locale" || name === "selectable") this.#dataChanged(name === "selectable");
    else if (name === "layout") {
      // Lo editado en la tabla (en su lugar, sin otra lista) cuenta al volver a la matriz.
      this.#mxFor = { rows: null, key: "" };
      this.#paintAll();
    }
    else if (name === "group-by" || name === "no-group") {
      this.#collapsed.clear();
      this.#refilter(true, "order");
      if (name === "no-group") this.#paintChrome();
    } else this.#paintAll();
  }

  // ---------------------------------------------------------------- datos

  #index(rows: readonly GridRow[], offset: number): void {
    const key = this.rowKey;
    // Sin `row-key`, el id es la posición. En el servidor la posición cambia con cada filtro u
    // orden: el id lleva la generación de la consulta, para que una selección vieja no caiga
    // sobre otra fila que hoy ocupa ese lugar.
    const pos = this.#server ? `#${this.#gen}:` : "#";
    let dup: string | undefined;
    rows.forEach((r, i) => {
      const v = Object.hasOwn(r, key) ? r[key] : undefined;
      let id = v === null || v === undefined ? `${pos}${offset + i}` : String(v);
      // Un id repetido (un join, un `row-key` que no es único) haría que editar o marcar una fila
      // cayera sobre la otra: la segunda se identifica por su posición, y se avisa.
      const had = this.#byId.get(id);
      if (had && had !== r) {
        dup ??= id;
        id = `${pos}${offset + i}`;
      }
      this.#ids.set(r, id);
      this.#byId.set(id, r);
    });
    this.#deriveStates(rows);
    if (dup !== undefined) console.warn(`[nx-grid] el id «${dup}» (de "${key}") se repite: esas filas se identifican por su posición`);
  }

  /** Las filas de `rows` se vuelven a indexar (filas nuevas, otro `row-key`); las marcas de filas que
   *  ya no están se quitan. */
  #reindex(): void {
    this.#byId.clear();
    this.#index(this.#all, 0);
    for (const id of this.#picked) if (!this.#byId.has(id)) this.#picked.delete(id);
  }

  /** Otro `row-key`: los id cambian, así que las marcas, las ediciones y el historial (que van por
   *  id) ya no significan nada. */
  #rekey(): void {
    this.#settle();
    const had = this.#picked.size > 0;
    this.#picked.clear();
    this.#edited.clear();
    this.#saved.clear();
    this.#saveFailed.clear();
    this.#orig.clear();
    this.#undo = [];
    this.#redo = [];
    if (this.#server) {
      if (this.#built) this.#reload();
    } else {
      this.#reindex();
      this.#paintAll();
    }
    this.#paintPicked(had);
  }

  /** Cambiaron las filas o las columnas: se recalcula todo lo que depende de ellas. `columnsOnly`:
   *  solo las columnas; con `source` no hace falta volver a pedir (no viajan en la consulta), salvo
   *  que aún no se haya pedido nada. */
  #dataChanged(columns = false, columnsOnly = false): void {
    if (!this.#built) return;
    this.#dataV++;
    if (!this.#server) this.#presetN.clear();
    this.#loc = nxFormat(this.locale);
    this.#sortedAll = null;
    this.#forgetText();
    if (columns) this.#buildHead();
    if (this.#server) return columnsOnly && this.#askedFresh() ? this.#paintAll() : this.#reload();
    // Las facetas salen de todas las columnas: esconder una no quita su filtro ni su lista.
    const auto = facetColumns(this.#cols, this.#all);
    this.#facetCols = this.#cols.filter((c) => (c.facet === true || (c.facet !== false && auto.includes(c))));
    this.#order = facetOrder(this.#facetCols, this.#all);
    this.#recompute("filter");
  }

  /** Filtros, orden o agrupación: en el cliente se recalcula; en el servidor se vuelve a pedir.
   *  `order`: solo cambió cómo se ordenan o agrupan las filas, no cuáles pasan. */
  #refilter(emit: boolean, stage: "filter" | "order" = "filter"): void {
    if (!this.#built) return;
    // En el servidor, la misma consulta no se vuelve a pedir: una app (BDUI) que reasigna los mismos
    // filtros u orden en cada repintado guardaba lo escrito a medias y repetía la petición.
    // `client-only`: la consulta no viaja; si el conjunto entero ya va en camino, al llegar se filtra
    // con lo que haya entonces (pedirlo otra vez no traería nada distinto).
    if (this.#server) {
      if (this.clientOnly && this.#blocks.get(0) === "loading") this.#paintAll();
      else if (JSON.stringify(this.#query()) !== this.#asked) this.#reload();
    } else this.#recompute(stage);
    this.#clampSel();
    if (this.#live && !this.#server) this.#live.textContent = this.#rowsText();
    if (emit) this.#emit("nx-grid-filter", { filters: this.#filters, sort: this.#sort, groupBy: this.groupBy, search: this.#search.trim(), count: this.#rowCount() });
  }

  #setFilters(f: GridFilter[], emit = true): void {
    this.#filters = f;
    this.#refilter(emit);
  }

  /** `filter`: qué filas pasan (filtro y facetas en una pasada, histogramas y totales). Después,
   *  siempre: orden, grupos y la lista visible. Ordenar o agrupar no repite la primera etapa. */
  #recompute(stage: "filter" | "order"): void {
    const cols = this.#cols;
    if (stage === "filter") {
      // La búsqueda va primero: las facetas y los filtros de columna cuentan sobre lo que encontró.
      // Por palabras: cada una tiene que estar en alguna columna visible de la fila, en cualquier
      // orden («jose martinez» encuentra «JOSE LUIS MARTINEZ»). Es la regla que se le pide al
      // servidor con `source` (`search`), así la tabla encuentra lo mismo en los dos modos.
      const q = this.#q;
      if (!q) this.#base = this.#all;
      else if (this.#baseQ !== q) {
        const words = searchWords(q);
        this.#base = this.#all.filter((r) => {
          const t = this.#textOf(r);
          return words.every((w) => t.includes(w));
        });
      }
      this.#baseQ = q;
      const x = crossfilter(this.#base, this.#filters, this.#facetCols, this.#order, this.accents);
      this.#filtered = x.filtered;
      this.#facetList = x.facets;
      this.#sumTotals();
    }
    this.#sorted = this.#sortOf(this.#filtered);
    const gc = this.#groupable().find((c) => c.key === this.groupBy);
    this.#groups = gc ? groupRows(this.#sorted, gc, cols, this.#loc) : null;
    this.#groupStats();
    this.#flatten();
    this.#paintAll();
  }

  /** Las filas que pasan, en orden. Filtrar no cambia el orden: se recorre el de todas las filas
   *  (ordenado una vez por orden y datos) y quedan las que pasan; con 100.000 nombres distintos,
   *  ordenar en cada tecla de la búsqueda costaba un cuarto de segundo. Si pasan pocas (y aún no hay
   *  orden de todas), se ordenan solas: un clic en la cabecera no ordena las que no se ven. */
  #sortOf(rows: GridRow[]): GridRow[] {
    const sort = this.#sort;
    if (!sort) return rows;
    // Por clave y sentido, no por identidad: reasignar el mismo orden (una vista, un framework que
    // repinta) volvía a ordenar todas las filas (~30 ms con 20.000 por texto).
    const was = this.#sortedAll;
    let all = was && was.sort.key === sort.key && was.sort.dir === sort.dir ? was.rows : null;
    if (!all && rows.length * 4 < this.#all.length) return sortRows(rows, sort, this.#cols, this.#loc);
    if (!all) this.#sortedAll = { sort, rows: (all = sortRows(this.#all, sort, this.#cols, this.#loc)) };
    if (rows.length === this.#all.length) return all;
    const pass = new Set(rows);
    return all.filter((r) => pass.has(r));
  }

  #textOf(r: GridRow): string {
    let t = this.#hay.get(r);
    if (t === undefined) this.#hay.set(r, (t = (this.#texter ??= rowTexter(this.#columns, this.#loc, this.accents))(r)));
    return t;
  }

  /** Cambiaron las filas, las columnas que se ven o el locale: el texto de búsqueda se rehace. */
  #forgetText(): void {
    this.#baseQ = null;
    this.#hay = new WeakMap();
    this.#texter = undefined;
  }

  #sumTotals(): void {
    this.#totals = {};
    const money = this.#cols.filter((c) => colType(c) === "money");
    for (const r of this.#filtered) for (const c of money) this.#totals[c.key] = (this.#totals[c.key] ?? 0) + (num(r[c.key]) ?? 0);
  }

  /** Subtotales (se recalculan tras una edición) y el mayor de cada columna, para las barras. */
  #groupStats(): void {
    this.#groupMax = {};
    for (const g of this.#groups ?? []) {
      for (const c of this.#cols.filter(isNumeric)) {
        g.sums[c.key] = g.rows.reduce((a, r) => a + (num(r[c.key]) ?? 0), 0);
        this.#groupMax[c.key] = Math.max(this.#groupMax[c.key] ?? 0, Math.abs(g.sums[c.key]));
      }
    }
  }

  #flatten(): void {
    this.#view = this.#groups
      ? this.#groups.flatMap((g): Item[] => [{ g }, ...(this.#collapsed.has(g.key) ? [] : g.rows.map((r) => ({ r })))])
      : this.#sorted.map((r) => ({ r }));
  }

  #groupable(): GridColumn[] {
    if (this.#server || this.noGroup) return [];
    return this.#cols.filter((c) => !isNumeric(c) && (colType(c) === "date" || this.#facetCols.includes(c)));
  }

  #count(): number {
    return this.#server ? this.#total : this.#view.length;
  }
  #rowCount(): number {
    return this.#server ? this.#total : this.#filtered.length;
  }

  #itemAt(i: number): Item | null {
    if (!this.#server) return this.#view[i] ?? null;
    const b = this.#blocks.get(Math.floor(i / BLOCK));
    const r = Array.isArray(b) ? b[i % BLOCK] : undefined;
    return r ? { r } : null;
  }

  // ---------------------------------------------------------------- servidor

  #reload(): void {
    // Sin columnas no se pide nada: no hay qué pintar y quien configura la tabla aún no termina. Una
    // tabla que llega en el HTML del servidor con solo sus atributos se mejora al cargar la librería
    // (`connectedCallback`) y las columnas, los filtros y el orden llegan después, al hidratar, a
    // veces en otras tareas: pedir con lo que había era una consulta vacía y luego una cancelación
    // por cada propiedad. Nada cambia aquí (ni `#gen`, ni `#asked`): las columnas, al llegar, piden
    // (ver `#askedFresh`).
    if (!this.#cols.length) return void this.#paintAll();
    // Las filas de la consulta anterior se sueltan: una edición abierta no puede seguir a la suya.
    this.#settle();
    this.#gen++;
    this.#asked = JSON.stringify(this.#query());
    // Lo que seguía en camino de la consulta anterior ya no sirve: se corta.
    this.#ac?.abort();
    this.#ac = new AbortController();
    this.#blocks.clear();
    this.#fails.clear();
    clearTimeout(this.#retry);
    this.#retry = undefined;
    this.#loadError = false;
    this.#pageSig = "";
    // Solo quedan indexadas las filas de ESTA consulta: «Seleccionar todo», el conteo y las acciones
    // en lote nunca alcanzan filas que ya no pasan el filtro. Las marcas con id real se conservan
    // (pueden volver a aparecer); las posicionales de otra consulta ya no significan nada.
    this.#byId.clear();
    for (const id of this.#picked) if (id.startsWith("#")) this.#picked.delete(id);
    this.#win = { start: -1, end: -1 };
    // El primer bloque se pide al final de esta tarea, no ahora: una app (o su adaptador) conecta la
    // tabla y enseguida le asigna `filters`, `sort` y `search`, y cada asignación es una consulta
    // nueva. Pedido en el acto, cada una cortaba la anterior: tres peticiones por carga, dos
    // canceladas a los ~50 ms. Ahora todas las de la misma tarea son una sola, la última. El bloque
    // queda «cargando» ya (la espera se pinta sin esperar, y el scroll no lo pide otra vez); una
    // consulta nueva antes del microtask lo reemplaza (`#gen`). Una app que asigna lo suyo un cuadro
    // después (dentro de un `Suspense`, tras un `await`) sigue costando una petición cortada: esperar
    // un cuadro más retrasaría la primera pintura de todas las demás. Sale en el SEGUNDO microtask:
    // una app que repone lo suyo en un microtask encolado al montar (después de conectar, en la
    // misma tarea: lo recordado o lo de la URL encima de la vista predeterminada) llega antes. Con
    // uno solo, la primera petición salía con la vista y se cortaba enseguida: una consulta cara de
    // más por visita.
    const gen = (this.#queued = this.#gen);
    this.#blocks.set(0, "loading");
    const still = () => this.#queued === gen && this.#gen === gen;
    queueMicrotask(() => still() && queueMicrotask(() => {
      if (!still()) return;
      this.#queued = 0;
      // Las columnas se quitaron en la misma tarea: no sale, y las próximas columnas lo piden.
      if (!this.#cols.length) {
        this.#blocks.delete(0);
        this.#asked = "";
        return;
      }
      void this.#load(0, true);
    }));
    this.#paintAll();
  }

  /** Lo pedido sirve para la consulta de ahora: se pidió algo con este `source` y con estos filtros,
   *  orden y búsqueda (en `client-only` la consulta no viaja: basta con haber pedido). Si no (nunca
   *  se pidió porque faltaban las columnas, o la consulta cambió mientras faltaban), las columnas
   *  que llegan piden. */
  #askedFresh(): boolean {
    return !!this.#asked && (this.clientOnly || this.#asked === JSON.stringify(this.#query()));
  }

  /** La consulta de ahora (orden, filtros y búsqueda). */
  #query(): { sort: GridSort | null; filters: GridFilter[]; search?: string } {
    const search = this.#searchable();
    return { sort: this.#sort, filters: this.#filters, ...(search ? { search } : {}) };
  }

  async #request(offset: number, limit: number, q: { sort: GridSort | null; filters: GridFilter[]; search?: string } = this.#query(), signal?: AbortSignal, extra?: Record<string, unknown>): Promise<GridPage | null> {
    const url = this.#url("source");
    if (!url) return null;
    // Con plazo (`timeout`): la respuesta entera, cuerpo incluido. Vencido, se corta la petición y
    // falla con `TimeoutError` (estado 0: se repite sola). Se compite con el plazo y no solo se
    // aborta: un `fetch` que no atiende la señal también tiene que soltar a la tabla. La señal de
    // quien pide (otra consulta, la tabla fuera del DOM) sigue cortando como antes.
    const ms = this.timeout;
    const ac = new AbortController();
    const cut = () => ac.abort();
    if (signal?.aborted) ac.abort();
    else signal?.addEventListener("abort", cut, { once: true });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new TimeoutError(ms));
        ac.abort();
      }, ms);
    });
    deadline.catch(() => {});
    try {
      const res = await Promise.race([
        fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ offset, limit, ...q, ...extra }),
          signal: ac.signal,
        }),
        deadline,
      ]);
      if (!res.ok) {
        // Lo que explica el rechazo viaja con el error (`nx-grid-error`): el JSON, o el texto si no lo es.
        let body: unknown = null;
        try {
          const text = await Promise.race([res.text(), deadline]);
          try {
            body = JSON.parse(text);
          } catch {
            body = text || null;
          }
        } catch {
          /* sin cuerpo legible */
        }
        throw new SourceError(res.status, body, retryAfterMs(res.headers?.get?.("Retry-After") ?? null));
      }
      const data = (await Promise.race([res.json(), deadline])) as GridPage;
      return data && Array.isArray(data.rows) ? data : null;
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", cut);
    }
  }

  /** `queued`: el primer bloque de `#reload`, que ya quedó «cargando» al pedirse. */
  async #load(block: number, queued = false): Promise<void> {
    if (!queued) {
      // Sin columnas no se pide (ver `#reload`): tampoco el bloque que el pintado ve vacío.
      if (this.#blocks.has(block) || !this.#cols.length) return;
      // Un bloque que falló espera su turno (no se vuelve a pedir en cada cuadro del scroll).
      const fail = this.#fails.get(block);
      if (fail && fail.at > Date.now()) return fail.at < Infinity ? this.#retryLater(fail.at) : undefined;
      this.#blocks.set(block, "loading");
    }
    const gen = this.#gen;
    const signal = (this.#ac ??= new AbortController()).signal;
    if (this.clientOnly) return this.#loadWhole(gen, signal);
    const q = this.#query();
    const offset = block * BLOCK;
    let page: GridPage | null = null;
    let raw: unknown[] = [];
    let error: unknown = null;
    try {
      page = await this.#request(offset, BLOCK, q, signal);
      raw = page?.rows ?? [];
      // El servidor puede tener un tope por página menor que el bloque: se pide lo que falta, desde
      // donde quedó, hasta llenarlo o llegar al total (si no, el resto del bloque quedaba sin llegar
      // para siempre).
      const total = Number(page?.total) || 0;
      while (page && raw.length && raw.length < BLOCK && offset + raw.length < total) {
        const more = await this.#request(offset + raw.length, BLOCK - raw.length, q, signal);
        if (!more?.rows.length) break;
        raw = raw.concat(more.rows);
      }
    } catch (err) {
      error = err;
    }
    if (gen !== this.#gen) return;
    if (!page || error) {
      // Cortada porque la tabla salió del DOM: se pide otra vez al volver.
      if (signal?.aborted) return void this.#blocks.delete(block);
      // `client-max`: la primera página traía algo que filtrar (filtros recordados al volver, una
      // búsqueda, un orden). Un origen sin modo servidor solo sabe responder la consulta completa y
      // rechaza eso; antes de dar el error se prueba la completa y, si cabe, se filtra aquí. El
      // bloque sigue «cargando» mientras tanto: el scroll no lo vuelve a pedir.
      if (block === 0 && this.clientMax && !this.#decided && asksSomething(q)) {
        this.#decided = true;
        const local = await this.#tryLocal(this.clientMax);
        if (local || gen !== this.#gen) return;
        // La tabla salió del DOM mientras tanto (deja `#decided` en falso): se pide otra vez al volver.
        if (!this.#decided) return void this.#blocks.delete(block);
      }
      this.#blocks.delete(block);
      return this.#failed(block, error ?? new Error("la respuesta no trae rows"));
    }
    const rows = raw.filter((r): r is GridRow => !!r && typeof r === "object").map(own);
    this.#fails.delete(block);
    // El servidor volvió: los bloques que habían agotado sus intentos se piden otra vez.
    this.#revive();
    if (block === 0) this.#loadError = false;
    this.#index(rows, offset);
    this.#blocks.set(block, rows);
    this.#evict();
    this.#total = Math.max(0, Number(page.total) || 0);
    // El conteo para el lector de pantalla, con el total nuevo (al filtrar aún no se sabía).
    if (block === 0 && this.#live) this.#live.textContent = this.#rowsText();
    if (page.histograms && typeof page.histograms === "object") this.#hist = new Map(Object.entries(page.histograms).filter(([, x]) => x && Array.isArray(x.counts)));
    if (Array.isArray(page.facets))
      this.#facetList = page.facets
        .filter((f) => f && typeof f.key === "string" && Array.isArray(f.options))
        .map((f) => ({
          key: f.key,
          label: f.label ?? f.key,
          options: f.options.map((o) => ({ value: String(o.value), label: String(o.label ?? o.value), count: Number(o.count) || 0 })),
          selected: (this.#filters.find((x) => x.key === f.key && x.op === "in") as { values: string[] } | undefined)?.values ?? [],
        }));
    if (page.totals && typeof page.totals === "object") this.#totals = page.totals;
    if (block === 0 && !this.#filters.length && !this.#q.trim()) this.#scopeN = this.#total;
    if (page.presets && typeof page.presets === "object") {
      const got = Object.entries(page.presets).filter((e): e is [string, number] => typeof e[1] === "number");
      // Dos copias: la de la tabla se vacía al pasar a contar en el navegador; la del servidor no.
      this.#presetN = new Map(got);
      this.#serverN = new Map(got);
    }
    // `client-max`: con la primera página se sabe el total (con los filtros, que nunca es mayor que
    // sin ellos). Si puede caber, se pide la consulta completa una vez, sin filtros.
    const max = this.clientMax;
    if (block === 0 && max && !this.#decided) {
      this.#decided = true;
      if (this.#total <= max) void this.#tryLocal(max);
    }
    // Un bloque que llega no rehace todo: el pie, las filas que esperaban sus datos (las que siguen a
    // la vista se reutilizan en el próximo cuadro) y, solo si cambiaron los agregados (o es el primer
    // bloque), la barra, los chips y las facetas.
    this.#footDirty = true;
    const sig = JSON.stringify([this.#total, page.facets, page.presets, page.histograms]);
    if (block === 0 || sig !== this.#pageSig) {
      this.#pageSig = sig;
      this.#paintChrome();
    }
    this.#paintFoot();
    this.#soon();
    this.#paintPicked(false);
  }

  /** `client-only`: el conjunto entero, sin filtros, búsqueda ni orden (el origen no sabe de eso), y
   *  la tabla sigue en el cliente con los filtros que haya al llegar. Hasta `client-max` filas (sin
   *  él, `CLIENT_ONLY_MAX`); si llegan más, se toman esas y se avisa por consola: el origen debería
   *  servir el modo servidor. Si falla, como un primer bloque: `nx-grid-error`, el aviso con
   *  «Reintentar» y los reintentos de siempre. */
  async #loadWhole(gen: number, signal: AbortSignal): Promise<void> {
    const max = this.clientMax || CLIENT_ONLY_MAX;
    const src = this.getAttribute("source");
    let page: GridPage | null = null;
    let error: unknown = null;
    try {
      page = await this.#request(0, max + 1, { sort: null, filters: [] }, signal);
    } catch (err) {
      error = err;
    }
    if (gen !== this.#gen || src !== this.getAttribute("source")) return;
    if (!page || error) {
      this.#blocks.delete(0);
      if (signal.aborted) return;
      return this.#failed(0, error ?? new Error("la respuesta no trae rows"));
    }
    const rows = this.#takeWhole(page, max);
    this.#drop();
    clearTimeout(this.#wait);
    this.#wait = undefined;
    this.#truncated = this.#cut;
    // Los conteos de los atajos que son enlaces solo los sabe el servidor.
    if (page.presets && typeof page.presets === "object") this.#serverN = new Map(Object.entries(page.presets).filter((e): e is [string, number] => typeof e[1] === "number"));
    this.#local = this.#decided = true;
    this.rows = rows;
    this.#sayTruncated();
  }

  /** Lo que `#takeWhole` recortó de la última respuesta (se pasa a `#truncated` al usarla). */
  #cut: GridTruncatedDetail | null = null;

  /** `client-only`: las filas del conjunto entero, hasta `max`. Si el origen mandó más, se toman las
   *  primeras y se recuerda cuántas había (`#cut`): la tabla no presenta el recorte como el total. */
  #takeWhole(page: GridPage, max: number): GridRow[] {
    const rows = page.rows.filter((r) => r && typeof r === "object");
    this.#cut = null;
    if (rows.length <= max) return rows;
    const total = Math.max(rows.length, Number(page.total) || 0);
    console.warn(`[nx-grid] client-only: el origen mandó ${total} filas y caben ${max}; se muestran las primeras ${max} (nx-grid-truncated)`);
    this.#cut = { shown: max, total };
    return rows.slice(0, max);
  }

  /** Avisa el recorte (si lo hubo): `nx-grid-truncated` y la región viva. */
  #sayTruncated(): void {
    const t = this.#truncated;
    if (!t) return;
    this.#emit("nx-grid-truncated", { ...t } satisfies GridTruncatedDetail);
    if (this.#live) this.#live.textContent = this.#truncText(t);
  }

  #truncText(t: GridTruncatedDetail): string {
    return this.#fmt(this.#labels.truncated, { shown: this.#loc.number(t.shown), total: this.#loc.number(t.total) });
  }

  /** `refresh()` con las filas aquí: se pide el conjunto entero otra vez y, mientras llega, se quedan
   *  las de antes (sin «Cargando…», sin perder el desplazamiento ni la celda activa). Si llega y cabe,
   *  reemplaza a las de antes (con lo que cambió `patchRow`/`removeRow` mientras tanto); si ya no
   *  cabe (`client-max`), la tabla pasa al servidor con la consulta de ahora; si falla, se quedan las
   *  de antes y sale `nx-grid-error` (sin reintentos: es una foto que ya se tiene). */
  async #refetch(): Promise<void> {
    this.#abortWhole();
    const epoch = this.#wholeGen;
    const src = this.getAttribute("source");
    const only = this.clientOnly;
    const max = only ? this.clientMax || CLIENT_ONLY_MAX : this.clientMax;
    const ac = (this.#tryAc = new AbortController());
    this.#scroll?.setAttribute("aria-busy", "true");
    let page: GridPage | null = null;
    let error: unknown = null;
    try {
      page = await this.#request(0, max + 1, { sort: null, filters: [] }, ac.signal);
    } catch (err) {
      error = err;
    } finally {
      if (this.#tryAc === ac) {
        this.#tryAc = undefined;
        this.#scroll?.removeAttribute("aria-busy");
      }
    }
    if (epoch !== this.#wholeGen || ac.signal.aborted || src !== this.getAttribute("source") || !this.#local) return;
    if (!page || error) {
      this.#pending.clear();
      const why = failureOf(error ?? new Error("la respuesta no trae rows"));
      this.#sayFailed(serverMessage(why.body));
      this.#emit("nx-grid-error", { offset: 0, limit: max + 1, error: why.error, status: why.status, message: why.message, body: why.body, attempt: 1, retrying: false } satisfies GridErrorDetail);
      return;
    }
    if (only) {
      const rows = this.#withPending(this.#takeWhole(page, max));
      if (page.presets && typeof page.presets === "object") this.#serverN = new Map(Object.entries(page.presets).filter((e): e is [string, number] => typeof e[1] === "number"));
      this.#truncated = this.#cut;
      this.#followActive(() => (this.rows = rows));
      this.#sayTruncated();
      return;
    }
    const rows = page.rows.filter((r) => r && typeof r === "object");
    const total = Number(page.total);
    if (total > max || rows.length > max || rows.length < (total || 0)) {
      // Ya no cabe: sigue en el servidor, con la consulta de ahora (y ese total es el de «Todos»).
      this.#pending.clear();
      if (Number.isFinite(total) && total >= 0) this.#scopeN = total;
      this.#local = false;
      this.#decided = true;
      this.#dataChanged();
      return;
    }
    const next = this.#withPending(rows);
    this.#followActive(() => (this.rows = next));
  }

  /** Se descarta lo del servidor: lo que seguía en camino (y su reintento) y los bloques guardados. */
  #drop(): void {
    this.#abortWhole();
    this.#truncated = null;
    this.#gen++;
    this.#asked = "";
    this.#ac?.abort();
    this.#ac = undefined;
    this.#blocks.clear();
    this.#fails.clear();
    clearTimeout(this.#retry);
    this.#retry = undefined;
    this.#loadError = false;
  }

  /** Un bloque no llegó: se dice (`nx-grid-error`; sin filas, en el aviso, con «Reintentar») y se
   *  vuelve a pedir más tarde, cada vez con más espera, hasta `TRIES` veces: con el servidor caído
   *  del todo, la tabla no sigue pidiendo (ni emitiendo errores) para siempre. Después, otra tanda
   *  al desplazarse o cuando otro bloque llega (`#revive`), «Reintentar» o `refresh()`. */
  #failed(block: number, error: unknown): void {
    const n = (this.#fails.get(block)?.n ?? 0) + 1;
    const why = failureOf(error);
    // Un 4xx no se arregla solo: pedirlo otra vez cada pocos segundos solo repite el rechazo.
    const again = why.transient && n < TRIES && !!this.#url("source");
    const at = again ? Date.now() + retryWait(n, why.retryAfter) : Infinity;
    this.#fails.set(block, { n, at, ...(why.transient ? {} : { hard: true }) });
    if (again) this.#retryLater(at);
    if (block === 0) {
      this.#loadError = true;
      this.#loadWhy = serverMessage(why.body);
      // El aviso de la tabla es una celda, no una región viva: el lector de pantalla se entera aquí,
      // una vez por fallo (no en cada reintento).
      if (n === 1) this.#sayFailed(this.#loadWhy);
    }
    const whole = this.clientOnly && block === 0;
    this.#emit("nx-grid-error", {
      offset: block * BLOCK,
      limit: whole ? (this.clientMax || CLIENT_ONLY_MAX) + 1 : BLOCK,
      error: why.error,
      status: why.status,
      message: why.message,
      body: why.body,
      attempt: n,
      retrying: again,
    } satisfies GridErrorDetail);
    this.#paintChrome();
  }

  /** «No se pudieron cargar las filas», con lo que dijo el servidor si dijo algo, en la región viva. */
  #sayFailed(why: string): void {
    if (this.#live) this.#live.textContent = why ? `${this.#labels.loadError}: ${why}` : this.#labels.loadError;
  }

  /** Los bloques que agotaron sus intentos empiezan otra tanda: cuando otro bloque llega bien (el
   *  servidor volvió) o cuando la persona se desplaza (los vuelve a mirar). Si no, uno del medio
   *  quedaba sin llegar para siempre, sin «Reintentar» (ese solo está en el aviso sin filas). */
  #revive(): void {
    if (!this.#fails.size || !this.#url("source")) return;
    for (const [b, f] of this.#fails) if (f.at === Infinity && !f.hard) this.#fails.delete(b);
  }

  /** Vuelve a pintar (y así a pedir los bloques que faltan) en `at`, si no hay ya un intento antes. */
  #retryLater(at: number): void {
    if (this.#retry !== undefined && this.#retryAt <= at) return;
    clearTimeout(this.#retry);
    this.#retryAt = at;
    this.#retry = setTimeout(() => {
      this.#retry = undefined;
      this.#soon();
    }, Math.max(0, at - Date.now()));
  }

  /** Con más de `KEEP` bloques guardados, se sueltan los más lejanos a la vista (y sus filas del
   *  índice: «seleccionar todo» y las acciones en lote alcanzan las filas cargadas). */
  #evict(): void {
    if (this.#blocks.size <= KEEP) return;
    const mid = Math.floor(Math.max(0, this.#win.start) / BLOCK);
    const far = [...this.#blocks.keys()].filter((b) => Array.isArray(this.#blocks.get(b))).sort((a, b) => Math.abs(b - mid) - Math.abs(a - mid));
    for (const b of far.slice(0, this.#blocks.size - KEEP)) {
      for (const r of this.#blocks.get(b) as GridRow[]) {
        const id = this.#ids.get(r);
        if (id !== undefined && this.#byId.get(id) === r) this.#byId.delete(id);
      }
      this.#blocks.delete(b);
    }
  }

  /** Trae la consulta completa (hasta `max` + 1 filas) y, si cabe, sigue en el cliente con ella.
   *  Devuelve si pasó al cliente.
   *
   *  No cabe si el `total` de la respuesta pasa del tope, aunque `rows` venga corta o vacía: la
   *  primera página decía el total CON los filtros (el «Activo» de una bandeja), y el conjunto sin
   *  ellos puede ser mucho mayor. Una fuente que sabe contar contesta `{rows: [], total: N}` sin leer
   *  las filas; antes leía y mandaba `max + 1` filas que aquí se tiraban (eso sigue sirviendo).
   *  Tampoco cabe si llegan más filas que el tope, o menos que su total (una fuente con tope por
   *  página). Ese total es el de la consulta sin filtros: el número de «Todos». */
  async #tryLocal(max: number): Promise<boolean> {
    const src = this.getAttribute("source");
    // Una descarga anterior que siguiera en camino ya no sirve: esta la reemplaza (y su época).
    this.#abortWhole();
    const epoch = this.#wholeGen;
    const ac = (this.#tryAc = new AbortController());
    let page: GridPage | null = null;
    try {
      page = await this.#request(0, max + 1, { sort: null, filters: [] }, ac.signal);
    } catch {
      if (epoch === this.#wholeGen) this.#pending.clear();
      return false; // se queda en el servidor
    } finally {
      if (this.#tryAc === ac) this.#tryAc = undefined;
    }
    // Mientras tanto la cortaron (`refresh()`, otro origen o tope, la tabla salió del DOM) o empezó
    // otra: esa respuesta ya no dice nada. `#decided` no basta: el bloque 0 de la consulta nueva lo
    // vuelve a poner en `true`.
    if (epoch !== this.#wholeGen || ac.signal.aborted) return false;
    if (!page || src !== this.getAttribute("source") || !this.#server || !this.#decided) {
      this.#pending.clear();
      return false;
    }
    const rows = page.rows.filter((r) => r && typeof r === "object");
    const total = Number(page.total);
    if (total > max || rows.length > max || rows.length < (total || 0)) {
      this.#pending.clear();
      if (Number.isFinite(total) && total >= 0 && total !== this.#scopeN) {
        this.#scopeN = total;
        this.#paintChrome();
      }
      return false;
    }
    // Lo que `patchRow`/`removeRow` cambiaron mientras venía, encima.
    const next = this.#withPending(rows);
    // Lo que falte por llegar del servidor se descarta.
    this.#drop();
    clearTimeout(this.#wait);
    this.#wait = undefined;
    this.#local = true;
    this.rows = next;
    return true;
  }

  /** Todas las filas de la consulta (para exportar), por bloques: nunca una sola respuesta con
   *  millones de filas. Se detiene en el tope de una hoja de Excel. La consulta se toma una vez, al
   *  empezar: si la persona filtra mientras exporta, el archivo no mezcla dos consultas. */
  async #fetchAll(): Promise<GridRow[]> {
    const out: GridRow[] = [];
    const q = this.#query();
    // Se corta si la tabla sale del DOM: seguía pidiendo bloques (con miles de filas, un buen rato)
    // y descargaba el archivo en la página siguiente.
    this.#exportAc?.abort();
    const ac = (this.#exportAc = new AbortController());
    try {
      // El servidor puede mandar menos de lo pedido (un tope por página, p. ej. 100): se sigue desde
      // donde quedó hasta el total, no se corta en el primer bloque corto.
      for (let offset = 0, i = 0; out.length < EXPORT_MAX && i < 20_000; i++) {
        const page = await this.#request(offset, EXPORT_BLOCK, q, ac.signal);
        ac.signal.throwIfAborted();
        if (!page?.rows.length) break;
        for (const r of page.rows) if (r && typeof r === "object" && out.length < EXPORT_MAX) out.push(r);
        offset += page.rows.length;
        if (offset >= (Number(page.total) || 0)) break;
      }
    } finally {
      if (this.#exportAc === ac) this.#exportAc = undefined;
    }
    return out;
  }

  // ---------------------------------------------------------------- vistas y columnas

  /** Las columnas que se ven. Nunca todas ocultas: una tabla sin columnas no se puede arreglar
   *  desde ella misma. */
  #syncColumns(): void {
    this.#forgetText();
    let cols = this.#cols.filter((c) => !this.#hidden.has(c.key));
    if (!cols.length && this.#cols.length) {
      this.#hidden.clear();
      cols = this.#cols;
    }
    // Las fijas (`sticky`) van primero, en su orden. Todas fijas es ninguna: no habría nada que
    // desplazar por debajo de ellas.
    const pinned = cols.filter((c) => c.sticky);
    this.#stickyN = pinned.length < cols.length ? pinned.length : 0;
    this.#columns = this.#stickyN ? [...pinned, ...cols.filter((c) => !c.sticky)] : cols;
  }

  /** Una celda (o cabecera) de la columna `ci` fija a la izquierda, si lo es. Con columnas fijas, la
   *  de las casillas (`ci = -1`) también: si se fuera, dejaría su hueco. */
  #pin(el: HTMLElement, ci: number): HTMLElement {
    if (ci >= this.#stickyN || !this.#stickyN) return el;
    el.classList.add("is-sticky");
    if (ci === this.#stickyN - 1) el.classList.add("is-sticky-end");
    el.style.setProperty("--_at", ci < 0 ? "0px" : `var(--_s${ci})`);
    return el;
  }

  /** Aplica una vista (guardada, con su `id`, o suelta). Lo de columnas que ya no existen se quita,
   *  y se dice. */
  #applyView(v: unknown, id: string | null): void {
    this.#mxDrill = null;
    // Una vista con nombre (la app con `applyView`, la persona en el menú) ya no deja lugar a la
    // predeterminada que esperaba las columnas.
    if (id !== null) this.#bootWait = false;
    const x = cleanView(v);
    const known = (k: string) => !this.#cols.length || this.#cols.some((c) => c.key === k);
    const gone = [...new Set([...x.filters.map((f) => f.key), ...(x.sort ? [x.sort.key] : [])].filter((k) => !known(k)))];
    this.#activeView = id;
    // Una vista que no dice qué columnas esconde (la tabla original, un `view` sin `hidden`) deja
    // escondidas las que la tabla declara `hidden`.
    const says = !!v && typeof v === "object" && Array.isArray((v as Partial<GridView>).hidden);
    this.#hidden = says ? new Set(x.hidden) : this.#defaultHidden();
    this.#widths = new Map(Object.entries(x.widths));
    this.#syncColumns();
    this.#sort = x.sort && known(x.sort.key) ? x.sort : null;
    this.#filters = x.filters.filter((f) => known(f.key));
    if (this.#note) {
      this.#note.hidden = !gone.length;
      this.#note.textContent = gone.length ? this.#fmt(this.#labels.gone, { cols: gone.map((k) => `«${k}»`).join(", ") }) : "";
    }
    if (this.#built) this.#buildHead();
    this.#collapsed.clear();
    // Una vista en matriz la vuelve a abrir (si la tabla tiene matriz); cualquier otra, la tabla.
    if (x.layout === "matrix" && this.#matrix) this.#matrix = { ...this.#matrix, ...x.matrix };
    // `group-by` y `layout` son atributos: se cambian sin que su aviso vuelva a calcular; se calcula una vez aquí.
    this.#quiet = true;
    this.groupBy = x.groupBy;
    this.layout = x.layout === "matrix" && this.#matrix ? "matrix" : "table";
    this.#quiet = false;
    this.#refilter(true);
  }

  /** Con `views-storage`: la vista marcada «abrir con esta vista» se aplica al empezar (una vez por
   *  clave), y el menú se trae en reposo para poner su nombre en el botón.
   *
   *  «Al empezar» es cuando la tabla, ya conectada, tiene columnas: sin ellas no se sabe qué claves
   *  valen. Si ya las tiene al conectarse (una app que asigna todo antes de ponerla en la página), en
   *  el acto, encima de lo asignado. Si no (la tabla del HTML del servidor, que se conecta al cargar la
   *  librería y recibe columnas, filtros y orden al hidratar), espera a las primeras columnas y se
   *  aplica al final de esa tarea (ver `columns`): encima de los filtros y el orden de arranque de esa
   *  tarea, y antes de la primera petición. Antes, aplicada al conectarse, la pisaban esos filtros y
   *  `activeView` seguía nombrándola. */
  #bootViews(): void {
    const key = this.viewsStorage;
    if (!key) return void (this.#bootWait = false);
    if (key === this.#booted) return;
    this.#booted = key;
    this.#viewList = null;
    if (this.#cols.length) this.#bootDefault();
    else this.#bootWait = true;
    void this.#loadViews().catch(() => {});
  }

  /** La vista marcada «abrir con esta vista», si hay. */
  #bootDefault(): void {
    this.#bootWait = false;
    const d = this.views.find((v) => v.default);
    if (d) this.#applyView(d, d.id);
  }

  /** Si el menú ya está cargado, en el mismo clic; si no, al llegar. */
  #withViews(fn: (v: ViewsUI) => void): void {
    if (this.#viewsUI) fn(this.#viewsUI);
    else void this.#loadViews().then(fn, (err) => console.warn("[nx-grid] no se pudo cargar el menú de vistas", err));
  }

  /** Si la carga falla (un corte de red, un despliegue que borró el archivo), no se recuerda: el
   *  siguiente clic lo vuelve a intentar. */
  #loadViews(): Promise<ViewsUI> {
    return (this.#viewsLoad ??= import("./grid-views").then(
      (m) => (this.#viewsUI = new m.ViewsUI(this.#viewsHost())),
      (err) => {
        this.#viewsLoad = undefined;
        throw err;
      },
    ));
  }

  /** Las columnas que la tabla declara `hidden`: las que esconde la tabla original. */
  #defaultHidden(): Set<string> {
    return new Set(this.#cols.filter((c) => c.hidden).map((c) => c.key));
  }

  /** Esconde o muestra una columna. */
  #setHidden(key: string, hidden: boolean): void {
    this.#settle();
    if (hidden) this.#hidden.add(key);
    else this.#hidden.delete(key);
    this.#syncColumns();
    this.#buildHead();
    // La búsqueda mira las columnas que se ven: esconder o mostrar una puede cambiar lo que encuentra.
    if (this.#q && !this.#server) this.#recompute("filter");
    this.#clampSel();
    this.#paintAll();
  }

  /** El ancho de una columna (null: el original). `paint`: al soltar, no en cada paso del arrastre;
   *  solo entonces se avisa (`nx-grid-columns`): el arrastre lo avisa al soltar. */
  #setWidth(key: string, w: number | null, paint = true): void {
    const before = paint ? this.#layoutKey() : "";
    if (w === null) this.#widths.delete(key);
    else this.#widths.set(key, clampW(w));
    this.#applyWidths();
    if (!paint) return;
    this.#paintChrome();
    this.#columnsChanged(before);
  }

  /** Las columnas ocultas y los anchos, para saber si algo que hizo la persona los cambió. */
  #layoutKey(): string {
    return JSON.stringify([[...this.#hidden].sort(), [...this.#widths].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))]);
  }

  /** La persona cambió la disposición de las columnas (desde `before`, de `#layoutKey`): se avisa,
   *  para que la app la guarde en el momento (no al salir, que en el celular no siempre llega). */
  #columnsChanged(before: string): void {
    if (this.#layoutKey() !== before) this.#emitColumns();
  }

  #emitColumns(): void {
    this.#emit("nx-grid-columns", { columns: this.#cols, hidden: [...this.#hidden], widths: Object.fromEntries(this.#widths) } satisfies GridColumnsDetail);
  }

  #widthOf(c: GridColumn): number {
    return this.#widths.get(c.key) ?? c.width ?? WIDTH[colType(c)] ?? 160;
  }

  #applyWidths(): void {
    const widths = this.#columns.map((c) => this.#widthOf(c));
    const check = this.selectable ? "36px " : "";
    const acts = this.#actions.length ? actionsWidth(this.#actions) : 0;
    // Cada columna mide lo suyo; lo que sobra a la derecha es una pista vacía al final (sin celdas):
    // ahí siguen el fondo del encabezado y la línea de cada fila, pero ninguna columna se estira.
    this.#scroll!.style.setProperty("--_cols", check + widths.map((w) => `${w}px`).join(" ") + (acts ? ` ${acts}px` : "") + " 1fr");
    const w = `${widths.reduce((a, b) => a + b, (check ? 36 : 0) + acts)}px`;
    this.#scroll!.style.setProperty("--_w", w);
    // Dónde empieza cada columna fija, y cuánto tapan juntas: el teclado no deja la celda activa
    // debajo de ellas (`scroll-padding`, que respeta `scrollIntoView`).
    let x = check ? 36 : 0;
    for (let i = 0; i < this.#stickyN; i++) {
      this.#scroll!.style.setProperty(`--_s${i}`, `${x}px`);
      x += widths[i];
    }
    this.#scroll!.style.setProperty("--_pin", this.#stickyN ? `${x}px` : "0px");
    // El relleno de la barra de arriba mide lo mismo que las columnas: su barra nativa aparece justo
    // cuando la tabla desborda, en el mismo pase de maquetación (sin medir ni observar nada).
    this.#hbar!.style.setProperty("--_w", w);
    this.#ths.forEach((th, i) => th.querySelector(".nx-grid__resize")?.setAttribute("aria-valuenow", String(widths[i])));
  }

  #viewsHost(): ViewsHost {
    const self = this;
    return {
      el: this,
      get labels() {
        return self.#labels;
      },
      get labelsIn() {
        return self.#labelsIn;
      },
      get cols() {
        return self.#cols;
      },
      get hidden() {
        return self.#hidden;
      },
      get defaultHidden() {
        return self.#defaultHidden();
      },
      get view() {
        return self.view;
      },
      get views() {
        return self.views;
      },
      get active() {
        return self.#activeView;
      },
      apply: (id) => {
        const before = this.#layoutKey();
        const v = id && this.views.find((x) => x.id === id);
        this.#applyView(v || {}, v ? v.id : null);
        this.#columnsChanged(before);
      },
      save: (list, active) => {
        this.views = list;
        this.#activeView = active;
        this.#paintChrome();
      },
      setHidden: (key, hidden) => {
        const before = this.#layoutKey();
        this.#setHidden(key, hidden);
        this.#columnsChanged(before);
      },
      resetColumns: () => {
        const before = this.#layoutKey();
        this.#hidden = this.#defaultHidden();
        this.#widths.clear();
        this.#setHidden("", false);
        this.#columnsChanged(before);
      },
      chipText: (f) => this.#chipText(f),
      get storage() {
        return !!self.viewsStorage;
      },
      get tracking() {
        return self.#presets.filter((p) => p.menu);
      },
      presetOn: (p) => this.#presetOn(p),
      togglePreset: (p) => this.#togglePreset(p),
      viewsBtn: this.#viewsBtn!,
      colsBtn: this.#colsBtn!,
    };
  }

  // ---------------------------------------------------------------- estructura

  #attr(name: string, v: string | null | undefined): void {
    if (v === null || v === undefined || v === "") this.removeAttribute(name);
    else this.setAttribute(name, v);
  }
  #fmt(t: string, vars: Record<string, string | number>): string {
    return t.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
  }
  #emit(type: string, detail: unknown, cancelable = false): boolean {
    return this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true, cancelable }));
  }

  #build(): void {
    this.#built = true;
    const u = this.#uid;
    this.#viewsBtn = h("button", { type: "button", class: "nx-grid__btn nx-grid__views", "aria-haspopup": "dialog", hidden: true }, glyph(BOOKMARK), h("span"));
    this.#viewsBtn.addEventListener("click", () => this.#withViews((v) => v.toggleViews()));
    this.#colsBtn = h("button", { type: "button", class: "nx-grid__btn", "aria-haspopup": "dialog", "data-table-only": "" }, glyph(COLUMNS), h("span"));
    this.#colsBtn.addEventListener("click", () => this.#withViews((v) => v.toggleColumns()));
    this.#facetBtn = h("button", { type: "button", class: "nx-grid__btn", "aria-controls": `${u}-facets` }, glyph(SLIDERS), h("span"), h("span", { class: "nx-grid__badge" }));
    this.#facetBtn.addEventListener("click", () => {
      // Lo que decide quien mira manda: el panel abierto con el botón no se cierra por angosto.
      this.#facetsFitted = true;
      this.facetsOpen = !this.facetsOpen;
    });
    // `data-nx-ephemeral`: filtrar, agrupar o seleccionar no son cambios de datos (un <nx-dialog> que
    // contiene la tabla no los cuenta como «cambios sin guardar»).
    this.#groupSel = h("select", { class: "nx-grid__btn nx-grid__group", "data-nx-ephemeral": "", "data-table-only": "" });
    this.#groupSel.addEventListener("change", () => (this.groupBy = this.#groupSel!.value));
    // «Ordenar por» y el sentido: solo en la lista (en la tabla se ordena desde la cabecera).
    this.#sortSel = h("select", { class: "nx-grid__btn nx-grid__sortby", "data-nx-ephemeral": "", "data-table-only": "", hidden: true });
    this.#sortSel.addEventListener("change", () => {
      const key = this.#sortSel!.value;
      this.#sort = key ? { key, dir: this.#sort?.key === key ? this.#sort.dir : 1 } : null;
      this.#refilter(true, "order");
    });
    this.#sortDir = h("button", { type: "button", class: "nx-grid__btn nx-grid__sortdir", "data-table-only": "", hidden: true }, glyph(ARROW));
    this.#sortDir.addEventListener("click", () => {
      if (!this.#sort) return;
      this.#sort = { key: this.#sort.key, dir: this.#sort.dir === 1 ? -1 : 1 };
      this.#refilter(true, "order");
    });
    this.#exportBtn = h("button", { type: "button", class: "nx-grid__btn" }, glyph(DOWNLOAD), h("span"));
    // Mientras exporta (en modo servidor pide todas las filas, puede tardar), el botón gira y no
    // atiende otro clic. No se usa `disabled`: sacaría el foco del botón al teclado.
    this.#exportBtn.addEventListener("click", () => {
      const b = this.#exportBtn!;
      if (b.hasAttribute("aria-busy")) return;
      b.setAttribute("aria-busy", "true");
      this.#paintChrome();
      // El resultado se dice: en la región viva y, si falló, también en la nota sobre la tabla. La
      // nota es la misma del aviso de una vista: un éxito solo quita el error de una exportación
      // anterior, no ese aviso.
      const say = (text: string, failed: boolean) => {
        if (this.#live) this.#live.textContent = text;
        const note = this.#note!;
        if (failed) note.textContent = text;
        else if (note.textContent === this.#labels.exportError) note.textContent = "";
        note.hidden = !note.textContent;
      };
      const matrix = this.layout === "matrix";
      this.exportXlsx()
        .then(
          (n) => say(matrix ? this.#labels.exportedMatrix : this.#fmt(this.#labels.exported, { n: this.#loc.number(n) }), false),
          (err) => {
            console.warn("[nx-grid] no se pudo exportar", err);
            say(this.#labels.exportError, true);
          },
        )
        .finally(() => {
          b.removeAttribute("aria-busy");
          this.#paintChrome();
        });
    });
    // `data-cells`: de la edición en la celda; la lista no los muestra.
    this.#undoBtn = h("button", { type: "button", class: "nx-grid__btn nx-grid__icon", "data-table-only": "", "data-cells": "" }, glyph(UNDO));
    this.#redoBtn = h("button", { type: "button", class: "nx-grid__btn nx-grid__icon", "data-table-only": "", "data-cells": "" }, glyph(REDO));
    this.#undoBtn.addEventListener("click", () => this.undo());
    this.#redoBtn.addEventListener("click", () => this.redo());
    this.#saveNote = h("span", { class: "nx-grid__save-note", hidden: true, "data-table-only": "", "data-cells": "" });
    // Buscar en la tabla: mientras se escribe (un momento después de la última tecla), o con Enter.
    const input = (this.#searchInput = h("input", { type: "search", class: "nx-grid__search-input", autocomplete: "off", spellcheck: "false", enterkeyhint: "search" }));
    const clear = (this.#searchClear = h("button", { type: "button", class: "nx-grid__search-clear", hidden: true }, glyph(X)));
    const hint = (this.#searchHint = h("span", { class: "nx-grid__search-hint", hidden: true, "aria-live": "polite" }));
    const search = h("div", { class: "nx-grid__search", role: "search", "data-nx-ephemeral": "" }, glyph("search"), input, hint, clear);
    input.addEventListener("input", () => {
      clear.hidden = !input.value;
      this.#paintHint(input.value);
      this.#typing = true;
      clearTimeout(this.#searchWait);
      this.#searchWait = setTimeout(() => (this.search = input.value), this.#server ? SERVER_WAIT : 150);
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.search = input.value;
      else if (e.key === "Escape" && input.value) this.search = "";
      else return;
      e.preventDefault();
      e.stopPropagation();
    });
    clear.addEventListener("click", () => {
      this.search = "";
      input.focus();
    });
    // «Tabla | Matriz» (con `matrix`): se ve una cosa a la vez.
    this.#layoutBar = h(
      "div",
      { class: "nx-grid__segments nx-grid__layout", role: "group", hidden: true },
      h("button", { type: "button", class: "nx-grid__segment", "data-layout": "table" }),
      h("button", { type: "button", class: "nx-grid__segment", "data-layout": "matrix" }),
    );
    this.#layoutBar.addEventListener("click", (e) => {
      const to = (e.target as Element).closest<HTMLElement>("[data-layout]")?.dataset.layout;
      if (to && to !== this.layout) this.#setLayout(to as GridLayout);
    });
    const bar = h("div", { class: "nx-grid__bar" }, this.#layoutBar, this.#viewsBtn, search, this.#facetBtn, this.#groupSel, this.#sortSel, this.#sortDir, this.#colsBtn, this.#undoBtn, this.#redoBtn, this.#saveNote, this.#exportBtn);

    this.#selbar = h("div", { class: "nx-grid__selbar", hidden: true }, h("strong"), h("button", { type: "button", class: "nx-grid__clear", "data-pick": "all" }), h("button", { type: "button", class: "nx-grid__clear", "data-pick": "none" }));
    this.#selbar.addEventListener("click", (e) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-pick]");
      if (b) this.#pickAll(b.dataset.pick === "all");
    });
    this.#note = h("p", { class: "nx-grid__note", hidden: true });
    this.#chips = h("div", { class: "nx-grid__chips" });
    this.#chips.addEventListener("click", (e) => {
      const edit = (e.target as Element).closest<HTMLElement>("[data-edit]");
      if (edit) return void this.#toggleFilter(edit.dataset.edit!, edit);
      if ((e.target as Element).closest("[data-save-view]")) return this.#withViews((v) => v.toggleViews(true));
      const b = (e.target as Element).closest<HTMLElement>("[data-i], [data-clear]");
      if (!b) return;
      if (b.dataset.clear !== undefined) this.clearFilters();
      else this.#setFilters(this.#filters.filter((_, i) => i !== Number(b.dataset.i)));
      this.#scroll?.focus({ preventScroll: true });
    });

    this.#aside = h("aside", { class: "nx-grid__facets", id: `${u}-facets`, "data-nx-ephemeral": "" });
    this.#aside.addEventListener("change", (e) => {
      const t = e.target as HTMLInputElement;
      const key = t.dataset.key;
      if (t.type !== "checkbox" || !key) return;
      const values = this.#facetList.find((f) => f.key === key)?.options.map((o) => o.value);
      // La misma regla que el filtro de la cabecera: con más de la mitad marcada, «sin …».
      const exclude = knowsAllValues(this.#cols.find((c) => c.key === key), this.#server);
      this.#setFilters(toggleFacet(this.#filters, key, t.dataset.value ?? "", values, exclude));
    });
    this.#aside.addEventListener("input", (e) => {
      const t = e.target as HTMLInputElement;
      if (t.dataset.q === undefined) return;
      this.#facetQ.set(t.dataset.q, t.value);
      this.#paintFacets();
    });
    this.#aside.addEventListener("click", (e) => {
      const b = (e.target as Element).closest<HTMLElement>("[data-more], [data-clear]");
      if (!b) return;
      if (b.dataset.clear !== undefined) return this.clearFilters();
      const k = b.dataset.more!;
      if (!this.#facetMore.delete(k)) this.#facetMore.add(k);
      this.#paintFacets();
    });

    this.#head = h("div", { class: "nx-grid__head", role: "row", "aria-rowindex": 1 });
    this.#head.addEventListener("click", (e) => this.#onHeadClick(e));
    // El borde de una cabecera cambia su ancho: arrastrar, doble clic (el original) o flechas.
    this.#head.addEventListener("pointerdown", (e) => {
      const hd = (e.target as Element).closest<HTMLElement>("[data-resize]");
      const col = hd && this.#columns[Number(hd.dataset.resize)];
      if (!hd || !col || e.button !== 0) return;
      e.preventDefault();
      const x0 = e.clientX;
      const w0 = hd.parentElement!.getBoundingClientRect().width;
      const dir = getComputedStyle(this).direction === "rtl" ? -1 : 1;
      const before = this.#layoutKey();
      hd.setPointerCapture?.(e.pointerId);
      const move = (ev: PointerEvent) => this.#setWidth(col.key, w0 + (ev.clientX - x0) * dir, false);
      // Un solo aviso por arrastre, al soltar (no uno por píxel).
      const up = () => {
        hd.removeEventListener("pointermove", move);
        hd.removeEventListener("pointerup", up);
        hd.removeEventListener("pointercancel", up);
        this.#paintChrome();
        this.#columnsChanged(before);
      };
      hd.addEventListener("pointermove", move);
      hd.addEventListener("pointerup", up);
      hd.addEventListener("pointercancel", up);
    });
    this.#head.addEventListener("dblclick", (e) => {
      const hd = (e.target as Element).closest<HTMLElement>("[data-resize]");
      const col = hd && this.#columns[Number(hd.dataset.resize)];
      if (col) this.#setWidth(col.key, null);
    });
    this.#head.addEventListener("keydown", (e) => this.#onHeadKey(e));
    // El panel se trae antes de que haga falta: al acercarse a la cabecera.
    for (const ev of ["pointerenter", "focusin"]) this.#head.addEventListener(ev, () => void this.#loadPanel().catch(() => {}), { once: true });
    this.#rowsEl = h("div", { class: "nx-grid__rows", role: "rowgroup" });
    this.#body = h("div", { class: "nx-grid__body", role: "presentation" }, this.#rowsEl);
    this.#emptyCell = h("span", { role: "gridcell" });
    this.#empty = h("div", { class: "nx-grid__empty", role: "row", "aria-rowindex": 2, hidden: true }, this.#emptyCell);
    this.#empty.addEventListener("click", (e) => {
      if ((e.target as Element).closest("[data-retry]")) {
        this.refresh();
        return this.#scroll!.focus({ preventScroll: true });
      }
      const b = (e.target as Element).closest<HTMLElement>("[data-relax]");
      if (!b) return;
      const k = b.dataset.relax;
      if (k) this.#setFilters(this.#filters.filter((f) => f.key !== k));
      else this.search = "";
    });
    // Las líneas de las columnas hasta el fondo (con pocas filas, sin un recuadro en blanco debajo):
    // un relleno con las mismas columnas, primero en el árbol para quedar detrás de las filas.
    this.#fill = h("div", { class: "nx-grid__fill", "aria-hidden": "true" });
    this.#scroll = h("div", { class: "nx-grid__scroll", role: "grid", tabindex: 0, "aria-multiselectable": "true" }, this.#fill, this.#head, this.#body, this.#empty);
    this.#scroll.addEventListener(
      "scroll",
      () => {
        this.#follow(this.#scroll!, this.#hbar!);
        this.#soon();
      },
      { passive: true },
    );
    // La barra de arriba (`top-scrollbar`) es un espejo: otro scroller con un relleno del ancho de
    // las columnas. Con `top-scrollbar="false"`, el CSS la deja en `display: none`. Fuera de la tabla y del árbol
    // de accesibilidad (el que se recorre es el `role="grid"`), y fuera del orden del teclado: Chrome
    // enfoca un scroller sin hijos enfocables.
    this.#hbar = h("div", { class: "nx-grid__hscroll", "aria-hidden": "true", tabindex: -1 }, h("div"));
    this.#hbar.addEventListener("scroll", () => this.#follow(this.#hbar!, this.#scroll!), { passive: true });
    // La celda activa se enmarca sin foco (para saber dónde se iba) solo cuando alguien ya entró a
    // la tabla: al cargar no la eligió nadie, y el recuadro en la primera celda parecía un borde suelto.
    this.#scroll.addEventListener("focusin", () => this.#scroll!.classList.add("is-visited"), { once: true });
    this.#scroll.addEventListener("keydown", (e) => this.#onKey(e));
    this.#scroll.addEventListener("copy", (e) => this.#copy(e));
    this.#scroll.addEventListener("paste", (e) => this.#paste(e));
    this.#rowsEl.addEventListener("pointerdown", (e) => this.#onPointerDown(e));
    this.#rowsEl.addEventListener("pointerover", (e) => {
      if (!this.#dragging) return;
      const p = this.#posOf(e.target);
      if (p && (p.r !== this.#act.r || p.c !== this.#act.c)) {
        this.#act = p;
        this.#paintSel();
      }
    });
    this.#rowsEl.addEventListener("contextmenu", (e) => {
      // Sobre un enlace, el menú del navegador: abrir en otra pestaña, copiar el enlace.
      if ((e.target as Element).closest?.("a[href]")) return;
      const p = this.#posOf(e.target);
      if (!p || this.#editing || !this.#menuFor(p)) return;
      e.preventDefault();
      this.#act = this.#anchor = p;
      this.#paintSel();
      void this.#cellMenu(p, e.clientX, e.clientY);
    });
    // Doble clic: edita la celda, o abre la fila. No mientras se edita (el doble clic que
    // selecciona una palabra en el campo rehacía el campo y borraba lo escrito) ni con el dedo
    // (lo atiende el segundo toque, abajo; si no, se abriría dos veces).
    this.#rowsEl.addEventListener("dblclick", (e) => {
      if (!this.#list && !this.#editing && !this.#touch && this.#posOf(e.target) && !this.#startEdit()) this.#openRow();
    });
    this.#rowsEl.addEventListener("click", (e) => {
      const t = e.target as Element;
      const tap = this.#tap;
      this.#tap = null;
      const box = t.closest<HTMLInputElement>("input[data-pick]");
      if (box) return this.#pick(Number(box.closest<HTMLElement>("[data-r]")!.dataset.r), box.checked, (e as MouseEvent).shiftKey);
      // Una acción: el enlace lo sigue el navegador; el botón emite `nx-grid-action`.
      const act = t.closest<HTMLElement>(".nx-grid__act");
      if (act) {
        const r = Number(act.closest<HTMLElement>("[data-r]")?.dataset.r);
        const it = this.#itemAt(r);
        const a = this.#actions.find((x) => x.key === act.dataset.act);
        if (act.tagName !== "A" && a && it && "r" in it) this.#runAction(r, a);
        return;
      }
      if (this.#list) return this.#listClick(e as MouseEvent);
      const p = this.#posOf(t);
      // La celda con `href` es un enlace: lo sigue el navegador (o el router de la app).
      if (t.closest("a.nx-grid__link")) return;
      if (t.closest(".nx-grid__link")) {
        if (p) this.#act = this.#anchor = p;
        return this.#openRow();
      }
      // Con el dedo, tocar otra vez la celda activa es el doble clic: en iOS no llega `dblclick`, y
      // así el teclado del celular abre (el foco se pide dentro del toque).
      if (tap && p && p.r === tap.r && p.c === tap.c && !this.#editing && !this.#startEdit()) this.#openRow();
    });
    this.#head.addEventListener("change", (e) => {
      if ((e.target as HTMLInputElement).dataset.pickAll !== undefined) this.#pickAll((e.target as HTMLInputElement).checked);
    });
    this.#matrixEl = h("div", { class: "nx-grid__matrix", hidden: true, "data-nx-ephemeral": "" });
    const main = (this.#main = h("div", { class: "nx-grid__main" }, this.#aside, this.#hbar, this.#scroll, this.#matrixEl));

    this.#foot = h("div", { class: "nx-grid__foot" });
    this.#live = h("span", { class: "nx-sr-only", role: "status" });
    this.#presetBar = h("div", { class: "nx-grid__presets", role: "group", hidden: true });
    this.#presetBar.addEventListener("click", (e) => {
      // «Todos» (junto al título): todas las filas, sin filtros (ver `#paintSegments`).
      if ((e.target as Element).closest("[data-preset-all]")) {
        if (!this.#filters.length) return;
        this.#beforePreset = null;
        this.#setFilters([]);
        return;
      }
      const id = (e.target as Element).closest<HTMLElement>("[data-preset]")?.dataset.preset;
      const p = this.#presets.find((x) => x.id === id);
      // Un enlace lo sigue el navegador (o el router de la app).
      if (p && !p.href) this.#togglePreset(p);
    });
    this.#top = h("div", { class: "nx-grid__top", hidden: true }, this.#presetBar);
    this.append(this.#top, bar, this.#selbar, this.#note, this.#chips, main, this.#foot, this.#live);
  }

  /** La tabla es una sola parada de Tab (patrón grid de la APG): los controles de la cabecera van
   *  con `tabindex="-1"` y se llega a ellos con las flechas (ver `#onHeadKey`). Con `selectable`, la
   *  columna de casillas es la primera: `aria-colcount` y `aria-colindex` la cuentan. */
  #buildHead(): void {
    const cols = this.#columns;
    const off = this.selectable ? 1 : 0;
    const acts = this.#actions.length ? 1 : 0;
    this.#scroll!.setAttribute("aria-colcount", String(this.#colCount()));
    const steps = new Set(this.#sequenceSteps().flat());
    this.#ths = cols.map((c, ci) => {
      // Un paso lleva debajo cuántas filas lo tienen; la línea de un proceso, sus horas.
      const step = steps.has(c);
      const line = c.type === "timeline";
      return h(
        "div",
        { role: "columnheader", class: `nx-grid__th${isNumeric(c) ? " is-num" : ""}${step ? " is-step" : ""}${line ? " is-timeline" : ""}`, "aria-colindex": ci + 1 + off },
        h("button", { type: "button", class: "nx-grid__sort", tabindex: -1, "data-sort": ci }, h("span", { class: "nx-grid__th-label" }, c.label), glyph(ARROW, "nx-grid__sort-icon")),
        this.#filterable(c) ? h("button", { type: "button", class: "nx-grid__funnel", tabindex: -1, "data-filter": ci, "aria-haspopup": "dialog", "aria-expanded": "false" }, glyph(FUNNEL)) : null,
        step ? h("span", { class: "nx-grid__step-n" }, h("span", { class: "nx-grid__step-bar" }, h("i")), h("span", { class: "nx-grid__step-of" })) : null,
        line ? h("span", { class: "nx-grid__tl-axis", "aria-hidden": "true" }) : null,
        h("span", { class: "nx-grid__resize", role: "separator", tabindex: -1, "aria-orientation": "vertical", "aria-valuemin": MIN_W, "aria-valuemax": MAX_W, "data-resize": ci }),
      );
    });
    this.#ths.forEach((th, ci) => this.#pin(th, ci));
    this.#applyWidths();
    this.#panel?.close();
    this.#headCheck = this.selectable ? h("input", { type: "checkbox", tabindex: -1, "data-pick-all": "", "data-nx-ephemeral": "" }) : undefined;
    const actsHead = acts ? h("div", { role: "columnheader", class: "nx-grid__th nx-grid__actions", "aria-colindex": cols.length + 1 + off }, h("span", { class: "nx-sr-only" }, this.#labels.actions)) : null;
    this.#head!.replaceChildren(...(this.#headCheck ? [this.#pin(h("div", { role: "columnheader", class: "nx-grid__th nx-grid__check", "aria-colindex": 1 }, this.#headCheck), -1)] : []), ...this.#ths, ...(actsHead ? [actsHead] : []));
    this.#fill!.replaceChildren(...[...this.#head!.children].map(() => h("i")));
    this.#win = { start: -1, end: -1 };
  }

  // ---------------------------------------------------------------- pintar

  #paintAll(): void {
    if (!this.#built) return;
    this.#footDirty = true;
    this.#paintChrome();
    this.#paintRows(true);
    this.#paintPicked(false);
  }

  /** Todo menos las filas: barra, chips, cabeceras, facetas, historial y el filtro abierto. */
  #paintChrome(): void {
    if (!this.#built) return;
    const L = this.#labels;
    const height = Number(this.getAttribute("height"));
    if (height > 0) this.style.setProperty("--nx-grid-height", `${height}px`);
    else this.style.removeProperty("--nx-grid-height");
    // Barra de herramientas.
    this.#searchInput!.placeholder = L.searchTable;
    this.#searchInput!.setAttribute("aria-label", L.searchTable);
    this.#searchClear!.setAttribute("aria-label", L.clearSearch);
    // El nombre de la tabla: `label` o, sin él, el título.
    const name = (this.label ?? "").trim() || (this.heading ?? "").trim();
    if (name) this.#scroll!.setAttribute("aria-label", name);
    else this.#scroll!.removeAttribute("aria-label");
    const actsHead = this.#head!.querySelector(".nx-grid__actions > .nx-sr-only");
    if (actsHead) actsHead.textContent = L.actions;
    this.#paintSearch();
    const applied = this.#filters.reduce((a, f) => a + ("values" in f ? f.values.length : 1), 0);
    this.#facetBtn!.hidden = !this.#facetList.length;
    this.#fitFacets();
    this.#facetBtn!.setAttribute("aria-expanded", String(this.facetsOpen));
    this.#facetBtn!.children[1].textContent = L.filters;
    this.#facetBtn!.children[2].textContent = applied ? String(applied) : "";
    const groupable = this.#groupable();
    this.#groupSel!.hidden = !groupable.length;
    this.#groupSel!.setAttribute("aria-label", this.#fmt(L.groupBy, { col: "" }).trim());
    // Las opciones se rehacen solo si cambian (no con cada bloque que llega del servidor).
    const groupKey = JSON.stringify([L.noGroup, L.groupBy, groupable.map((c) => [c.key, c.label])]);
    if (groupKey !== this.#groupKey) {
      this.#groupKey = groupKey;
      this.#groupSel!.replaceChildren(h("option", { value: "" }, L.noGroup), ...groupable.map((c) => h("option", { value: c.key }, this.#fmt(L.groupBy, { col: c.label }))));
    }
    this.#groupSel!.value = groupable.some((c) => c.key === this.groupBy) ? this.groupBy : "";
    this.#paintSortBy();
    this.#exportBtn!.lastElementChild!.textContent = this.#exportBtn!.hasAttribute("aria-busy") ? L.exporting : L.export;
    // En la lista (un celular) no se exporta ni se guardan vistas: la barra queda con lo que se usa.
    this.#exportBtn!.hidden = this.#list;
    // Sin `views-storage` también, si hay atajos de menú («Seguimiento»).
    this.#viewsBtn!.hidden = this.#list || (!this.viewsStorage && !this.#presets.some((p) => p.menu));
    if (!this.#viewsUI) this.#viewsBtn!.lastElementChild!.textContent = L.views;
    this.#colsBtn!.hidden = this.#cols.length < 2;
    this.#colsBtn!.lastElementChild!.textContent = L.columns;
    // El resultado: el total y los filtros puestos, con un solo «Limpiar todo». El total no se dice
    // mientras no llega la primera respuesta del servidor (sería «0 filas»).
    const counting = this.#server && this.#blocks.get(0) === "loading" && !this.#count();
    this.#chips!.hidden = !this.#columns.length;
    keepChildren(this.#chips!, [
      ...(counting ? [] : [this.#countEl()]),
      ...this.#filters.map((f, i) => {
        const [named, more] = filterParts(f, this.#colOf(f.key), this.#loc, this.#labels);
        const text = named + more;
        const col = this.#cols.find((c) => c.key === f.key);
        // Un solo valor con color («Estado: Activo») lleva su punto, el mismo de la celda y del panel.
        const dot = f.op === "in" && f.values.length === 1 ? dotEl(dotOf(col, f.values[0])) : [];
        // Lo que nombra se recorta con «…» si no cabe; «y 130 más» queda a la vista.
        const words = [...dot, h("span", { class: "nx-grid__chip-text" }, named), ...(more ? [h("span", { class: "nx-grid__chip-more" }, more)] : [])];
        // El texto del chip vuelve a abrir el filtro de su columna.
        const label = col && this.#filterable(col) ? h("button", { type: "button", class: "nx-grid__chip-edit", "data-edit": f.key, title: this.#fmt(L.filterBy, { col: col.label }) }, ...words) : h("span", null, ...words);
        return h("span", { class: "nx-grid__chip" }, label, h("button", { type: "button", "data-i": i, "aria-label": `${L.remove}: ${text}` }, glyph(X)));
      }),
      ...(this.#filters.length ? [h("button", { type: "button", class: "nx-grid__clear", "data-clear": "" }, L.clear)] : []),
      ...(this.viewsStorage && this.#filters.length && !this.#list ? [h("button", { type: "button", class: "nx-grid__save-view", "data-save-view": "" }, L.saveView)] : []),
      // El recorte de `client-only`, bajo el conteo que lo resume: su propio renglón (el aviso de las
      // vistas y el de la exportación lo pisarían).
      ...(!this.#server && this.#truncated ? [h("span", { class: "nx-grid__truncated" }, this.#truncText(this.#truncated))] : []),
    ]);
    // Cabeceras: cuántas filas tienen cada paso de un proceso (en el cliente, donde están todas).
    this.#stepN.clear();
    if (!this.#server)
      for (const c of this.#sequenceSteps().flat()) {
        let n = 0;
        for (const r of this.#all) if (r[c.key] !== null && r[c.key] !== undefined && r[c.key] !== "") n++;
        this.#stepN.set(c.key, n);
      }
    this.#ths.forEach((th, ci) => this.#paintTh(th, this.#columns[ci]));
    this.#clock();
    // Sin filas todavía porque el servidor no ha respondido: «Cargando…», no una tabla en blanco
    // (parecía que no había datos). Con filas ya contadas, las que faltan se pintan con la trama quieta de la espera.
    const loading = this.#server && this.#blocks.get(0) === "loading" && !this.#count() && this.#columns.length > 0;
    // Si la primera página no llegó, se dice (no «Cargando…» para siempre) y se ofrece reintentar.
    const failed = !loading && this.#server && this.#loadError && !this.#count() && this.#columns.length > 0;
    this.#empty!.hidden = !loading && !failed && (this.#count() > 0 || !this.#columns.length);
    // La cabecera y, si se ve, el aviso (su `aria-rowindex` es 2: no «fila 2 de 1»), con su celda a
    // lo ancho de todas las columnas.
    this.#scroll!.setAttribute("aria-rowcount", String(this.#count() + (this.#empty!.hidden ? 1 : 2)));
    this.#emptyCell!.setAttribute("aria-colspan", this.#scroll!.getAttribute("aria-colcount") || "1");
    // Sin filas, las líneas cruzarían el aviso: solo con filas.
    this.#fill!.hidden = !this.#count();
    this.#empty!.classList.toggle("is-loading", loading);
    // Lo que dijo el servidor (el `error` o el `message` de su JSON), si dijo algo: «no tienes
    // permiso» o «el filtro no es válido» se arreglan distinto que una caída.
    if (failed)
      this.#emptyCell!.replaceChildren(
        L.loadError,
        ...(this.#loadWhy ? [h("span", { class: "nx-grid__why" }, this.#loadWhy)] : []),
        h("span", { class: "nx-grid__relax" }, h("button", { type: "button", class: "nx-grid__btn", "data-retry": "" }, L.retry)),
      );
    // Sin datos (nada filtrado) no es «ninguna coincide»: su propio texto y nada que aflojar.
    else if (!loading && !this.#filters.length && !this.#q.trim()) this.#emptyCell!.replaceChildren(L.noRows);
    // Esperando la primera página: la espera común bajo la cabecera, con «Cargando…» (la celda la
    // anuncia; por eso sin `role="status"` propio).
    else if (loading) {
      this.#loadWait ??= waitEl(L.loading, false);
      waitText(this.#loadWait, L.loading);
      if (this.#emptyCell!.firstChild !== this.#loadWait || this.#emptyCell!.childNodes.length !== 1) this.#emptyCell!.replaceChildren(this.#loadWait);
      this.#empty!.style.setProperty("--_headh", `${this.#head!.offsetHeight}px`);
    } else this.#emptyCell!.replaceChildren(L.empty, ...(this.#empty!.hidden ? [] : this.#relax()));
    this.#paintFacets();
    this.#paintHeading();
    this.#paintPresets();
    this.#paintHistory();
    this.#paintLayout();
    this.#panel?.refresh();
    this.#viewsUI?.refresh();
  }

  /** «Ordenar por» y su sentido, en la lista: las columnas a la vista y «Sin ordenar». El sentido
   *  (una flecha que se voltea) solo con un orden puesto. */
  #paintSortBy(): void {
    const L = this.#labels;
    const sel = this.#sortSel!;
    const dir = this.#sortDir!;
    const cols = this.#columns;
    sel.hidden = !this.#list || !cols.length;
    sel.setAttribute("aria-label", this.#fmt(L.sortBy, { col: "" }).trim());
    const key = JSON.stringify([L.noSort, L.sortBy, cols.map((c) => [c.key, c.label])]);
    if (key !== this.#sortKey) {
      this.#sortKey = key;
      sel.replaceChildren(h("option", { value: "" }, L.noSort), ...cols.map((c) => h("option", { value: c.key }, this.#fmt(L.sortBy, { col: c.label }))));
    }
    const on = !!this.#sort && cols.some((c) => c.key === this.#sort!.key);
    sel.value = on ? this.#sort!.key : "";
    dir.hidden = sel.hidden || !on;
    const down = this.#sort?.dir === -1;
    dir.dataset.dir = down ? "desc" : "asc";
    dir.setAttribute("aria-label", down ? L.sortDesc : L.sortAsc);
    dir.title = down ? L.sortDesc : L.sortAsc;
  }

  // ---------------------------------------------------------------- matriz

  /** Las columnas que se pueden cruzar: las de pocos valores (con `options`, o las del panel de
   *  filtros), y las que la app nombró en `matrix`. Nunca números, fechas ni horas, ni una columna
   *  fuera del panel (`facet: false`) que no se nombró: con `source`, el servidor agrupa por las del
   *  panel, no por cualquiera que traiga `options` («Sin asignar» en «Jefe»). */
  #mxAxes(): GridColumn[] {
    const facet = new Set(this.#server ? this.#facetList.map((f) => f.key) : this.#facetCols.map((c) => c.key));
    const named = [this.#matrix?.rows, this.#matrix?.cols];
    return this.#cols.filter((c) => {
      const t = colType(c);
      if (t === "number" || t === "money" || t === "date" || t === "time" || t === "timeline") return false;
      if (named.includes(c.key)) return true;
      return c.facet !== false && (!!c.options || c.facet === true || facet.has(c.key));
    });
  }

  /** La matriz resuelta contra las columnas de ahora (o `null`: sin matriz, o sin dos columnas que
   *  cruzar). Un eje que no sirve se cambia por el primero que sí; una medida sin su columna, por el conteo. */
  #mxConfig(): MatrixConfig | null {
    const m = this.#matrix;
    if (!m) return null;
    const axes = this.#mxAxes();
    if (axes.length < 2) return null;
    const ok = (k?: string) => !!k && axes.some((c) => c.key === k);
    const rows = ok(m.rows) ? m.rows! : axes.find((c) => c.key !== m.cols)!.key;
    const cols = ok(m.cols) && m.cols !== rows ? m.cols! : axes.find((c) => c.key !== rows)!.key;
    const agg = m.agg && m.agg !== "count" && this.#cols.some((c) => c.key === m.value && isNumeric(c)) ? m.agg : "count";
    return { rows, cols, agg, value: agg === "count" ? "" : m.value! };
  }

  /** Cambia entre la tabla y la matriz por la persona: lo avisa (`nx-grid-layout`). */
  #setLayout(to: GridLayout): void {
    // Volver a la matriz después de tocar un cruce: lo que puso ese clic se quita, si sigue igual (lo
    // que la persona cambió a mano se queda), y la matriz se ve como estaba. Ir a la matriz por otro
    // camino que no sea el selector no lo hace.
    const drill = this.#mxDrill;
    this.#mxDrill = null;
    if (to === "matrix" && drill) {
      let next = this.#filters;
      for (const d of drill) {
        const own = next.filter((f) => f.key === d.key);
        if (JSON.stringify(own) === JSON.stringify([d.set])) next = [...next.filter((f) => f.key !== d.key), ...d.before];
      }
      if (next !== this.#filters) this.#setFilters(next);
    }
    this.layout = to;
    this.#emit("nx-grid-layout", { layout: this.layout, matrix: this.matrix } satisfies GridLayoutDetail);
  }

  /** El selector y cuál de las dos se ve. En la matriz se esconden la tabla, su barra de arriba, el
   *  pie, la selección y los botones que solo sirven en la tabla (el CSS, con `.is-matrix`). */
  #paintLayout(): void {
    const L = this.#labels;
    const bar = this.#layoutBar!;
    const cfg = this.#mxConfig();
    // En la lista (un celular) no hay matriz ni su selector; al volver a la tabla, sigue como estaba.
    const on = !!cfg && this.getAttribute("layout") === "matrix" && !this.#list;
    bar.hidden = !cfg || this.#list;
    bar.setAttribute("aria-label", L.layout);
    for (const b of bar.querySelectorAll<HTMLElement>("[data-layout]")) {
      const mine = b.dataset.layout === "matrix";
      b.textContent = mine ? L.layoutMatrix : L.layoutTable;
      b.setAttribute("aria-pressed", String(mine === on));
    }
    this.#main!.classList.toggle("is-matrix", on);
    this.#matrixEl!.hidden = !on;
    if (on) this.#paintMatrix(cfg);
  }

  /** Los cruces y la matriz: las mismas filas que la tabla (lo buscado y filtrado, también por sus
   *  dos columnas), así que su total es el de la tabla. En el cliente se calculan de nuevo solo si
   *  cambiaron esas filas o la matriz; en el servidor, se piden. */
  #paintMatrix(cfg: MatrixConfig): void {
    const key = JSON.stringify(cfg);
    if (this.#server) this.#askMatrix(cfg);
    else if (this.#mxFor.rows !== this.#filtered || this.#mxFor.v !== this.#dataV || this.#mxFor.key !== key) {
      this.#mxFor = { rows: this.#filtered, key, v: this.#dataV };
      this.#mxCells = matrixCells(this.#filtered, cfg);
      this.#mxState = "idle";
    }
    if (this.#matrixUI) this.#matrixUI.paint();
    else
      void (this.#matrixLoad ??= import("./grid-matrix").then(
        (m) => (this.#matrixUI = new m.MatrixUI(this.#matrixHost())),
        (err) => {
          this.#matrixLoad = undefined;
          throw err;
        },
      )).then(
        (ui) => this.layout === "matrix" && ui.paint(),
        (err) => console.warn("[nx-grid] no se pudo cargar la matriz", err),
      );
  }

  /** Con `source`: la matriz se pide aparte (`limit: 0` y `matrix`), con la búsqueda y los filtros de
   *  la tabla; el servidor responde `matrix` con los cruces. La misma consulta no se repite; mientras
   *  llega otra, se siguen viendo los cruces anteriores de la misma matriz. */
  #askMatrix(cfg: MatrixConfig): void {
    const q = this.#query();
    // `#gen` cambia con cada consulta nueva de la tabla y con `refresh()`: la matriz se vuelve a pedir.
    const key = JSON.stringify([cfg, q, this.#gen]);
    if (key === this.#mxFor.key) return;
    if (!this.#mxFor.key.startsWith(JSON.stringify([cfg]).slice(0, -1))) this.#mxCells = null;
    this.#mxFor = { rows: null, key };
    this.#mxAc?.abort();
    const ac = (this.#mxAc = new AbortController());
    const gen = ++this.#mxGen;
    this.#mxState = "loading";
    // Como el primer bloque (ver `#reload`): se pide al final de la tarea, así las asignaciones
    // seguidas (filtros, orden, búsqueda) son una sola petición. Si mientras tanto llegó otra
    // consulta (`#mxGen`) o la tabla salió del DOM (la señal), esta no sale.
    queueMicrotask(() => {
      if (gen !== this.#mxGen || ac.signal.aborted) return;
      this.#request(0, 0, q, ac.signal, { matrix: { rows: cfg.rows, cols: cfg.cols, agg: cfg.agg, ...(cfg.value ? { value: cfg.value } : {}) } })
        .then((page) => {
          if (!page || !Array.isArray(page.matrix)) throw new Error("la respuesta no trae matrix");
          if (gen !== this.#mxGen) return;
          this.#mxCells = cleanCells(page.matrix);
          this.#mxState = "idle";
        })
        .catch((err) => {
          if (gen !== this.#mxGen || ac.signal.aborted) return;
          console.warn("[nx-grid] no se pudo cargar la matriz", err);
          this.#mxState = "failed";
        })
        .finally(() => {
          if (gen === this.#mxGen && this.layout === "matrix") this.#matrixUI?.paint();
        });
    });
  }

  #matrixHost(): MatrixHost {
    const self = this;
    return {
      el: this.#matrixEl!,
      get labels() {
        return self.#labels;
      },
      get labelsIn() {
        return self.#labelsIn;
      },
      get loc() {
        return self.#loc;
      },
      view: (): MatrixView => {
        const cfg = this.#mxConfig()!;
        return {
          config: cfg,
          axes: this.#mxAxes(),
          measures: this.#cols.filter(isNumeric),
          cells: this.#mxCells,
          loading: this.#mxState === "loading" && !this.#mxCells,
          failed: this.#mxState === "failed",
        };
      },
      configure: (m) => {
        this.#matrix = { ...this.#matrix, ...this.#mxConfig(), ...m };
        if (this.#matrix.agg === "count") delete this.#matrix.value;
        this.#paintChrome();
        this.#emit("nx-grid-layout", { layout: this.layout, matrix: this.matrix } satisfies GridLayoutDetail);
      },
      drill: (row, col) => {
        const cfg = this.#mxConfig()!;
        // El eje tocado pasa a ese valor (era uno de los que dejaban pasar sus filtros, así que solo
        // se angosta); el otro y los demás filtros se quedan como estaban.
        const set: [string, string][] = [];
        if (row !== null) set.push([cfg.rows, row]);
        if (col !== null) set.push([cfg.cols, col]);
        this.layout = "table";
        this.#emit("nx-grid-layout", { layout: "table", matrix: this.matrix } satisfies GridLayoutDetail);
        const drilled = set.map(([key, v]) => ({ key, before: this.#filters.filter((f) => f.key === key), set: { key, op: "in", values: [v] } as GridFilter }));
        if (set.length) this.#setFilters([...this.#filters.filter((f) => !set.some(([k]) => k === f.key)), ...drilled.map((d) => d.set)]);
        this.#mxDrill = drilled.length ? drilled : null;
        this.#scroll!.scrollTop = 0;
        this.#scroll!.focus({ preventScroll: true });
      },
      retry: () => {
        this.#mxFor = { rows: null, key: "" };
        this.#paintChrome();
      },
    };
  }

  /** Si los filtros de ahora son los del atajo (en cualquier orden): su tarjeta queda marcada, y se
   *  desmarca sola si la persona cambia un filtro a mano o aplica una vista. */
  #presetOn(p: GridPreset): boolean {
    if (p.href) return false;
    const canon = (fs: readonly GridFilter[]) =>
      fs
        .map((f) => JSON.stringify(f, Object.keys(f).sort()))
        .sort()
        .join();
    return canon(this.#filters) === canon(validFilters(p.filters));
  }

  /** Aplica el atajo o, si ya es el que se ve, vuelve a los filtros de antes de tocar uno. */
  #togglePreset(p: GridPreset): void {
    if (this.#presetOn(p)) {
      this.#setFilters(this.#beforePreset ?? []);
      this.#beforePreset = null;
    } else {
      if (!this.#presets.some((x) => this.#presetOn(x))) this.#beforePreset = this.#filters;
      this.#setFilters(validFilters(p.filters));
    }
  }

  /** «**9.704** filas», o «**12** de 9.704 filas» con filtros en el navegador: el número en negrita. */
  #countEl(): HTMLElement {
    const L = this.#labels;
    // Con un recorte (`client-only`), el total es el del origen: «20.000 de 25.300 filas».
    const trunc = this.#server ? null : this.#truncated;
    const of = trunc || ((this.#filters.length || this.#q) && !this.#server);
    const n = this.#loc.number(this.#rowCount());
    const all = this.#server ? this.#total : trunc ? trunc.total : this.#all.length;
    const total = this.#loc.number(all);
    const parts = plural(of ? L.of : L.rows, of ? all : this.#rowCount()).split(/(\{n\}|\{total\})/).filter(Boolean);
    return h("span", { class: "nx-grid__count" }, ...parts.map((x) => (x === "{n}" ? h("strong", null, n) : x === "{total}" ? total : x)));
  }

  /** La primera fila: el título (con su nivel y su ícono) y, a su derecha, los atajos como botones. */
  #paintHeading(): void {
    const text = (this.heading ?? "").trim();
    const tag = `h${this.headingLevel}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
    if (!text) this.#headingEl?.remove();
    else {
      if (this.#headingEl?.localName !== tag) {
        this.#headingEl?.remove();
        this.#top!.prepend((this.#headingEl = h(tag, { class: "nx-grid__heading nx-page-title" })));
        this.#headingKey = "";
      }
      // El ícono solo si está registrado: sin él, `icon()` pintaría iniciales, que se leerían con el título.
      const name = (this.headingIcon ?? "").trim();
      const glyphName = hasIcon(name) ? name : "";
      const key = `${glyphName}\u0000${text}`;
      if (key !== this.#headingKey) {
        this.#headingKey = key;
        this.#headingEl.replaceChildren(...(glyphName ? [h("span", { class: "nx-grid__heading-icon nx-page-title__icon", "aria-hidden": "true" }, icon(glyphName))] : []), text);
      }
    }
    if (!text) this.#headingEl = undefined;
    this.#top!.toggleAttribute("data-heading", !!text);
    // Segmentos sin título (`segments`): la misma fila, con los atajos como filtro segmentado.
    this.#top!.toggleAttribute("data-segments", !text && this.segments);
    this.#top!.hidden = !text && !this.#presets.some((p) => !p.menu);
  }

  #paintPresets(): void {
    const bar = this.#presetBar;
    if (!bar) return;
    // Las tarjetas (o los botones junto al título); los de menú van en «Vistas», sin conteo.
    const list = this.#presets.filter((p) => !p.menu);
    const go = !!this.heading?.trim() || this.segments;
    // Con las filas aquí, cada atajo se cuenta una vez por juego de datos (no en cada pintado). Los
    // enlaces no: no tienen filtro; su conteo es el del servidor.
    const counted = list.filter((p) => !p.href);
    if (!this.#server && counted.some((p) => !this.#presetN.has(p.id)))
      for (const p of counted) this.#presetN.set(p.id, applyFilters(this.#all, validFilters(p.filters), this.accents).length);
    const countOf = (p: GridPreset) => (p.href ? this.#serverN.get(p.id) : this.#presetN.get(p.id));
    const state = list.map((p) => [p.id, p.label, p.hint, p.tone, p.href, countOf(p), this.#presetOn(p)]);
    const all = this.#server ? this.#scopeN : this.#truncated ? this.#truncated.total : this.#all.length;
    // «Todos» presionado depende de que no haya filtros (ver `#paintSegments`), no solo de los atajos.
    const key = JSON.stringify([this.#labels.presets, this.#labels.presetsAll, this.locale, go, all, !this.#filters.length, state]);
    if (key === this.#presetKey) return;
    this.#presetKey = key;
    bar.hidden = !list.length;
    bar.setAttribute("aria-label", this.#labels.presets);
    if (go) return this.#paintSegments(bar, list, countOf, all);
    bar.replaceChildren(
      ...list.map((p) => {
        const n = countOf(p);
        const tone = p.tone && p.tone !== "neutral" ? p.tone : null;
        const body = [
          // Un enlace sin conteo del servidor va sin número (no «—» para siempre).
          n === undefined && p.href ? null : h("strong", null, n === undefined ? "—" : this.#loc.number(n)),
          h("span", null, p.label),
          p.hint ? h("small", null, p.hint) : null,
          // Un enlace lleva ↗: sale de la tabla.
          p.href ? h("span", { class: "nx-grid__preset-go", "aria-hidden": "true" }, glyph(OUT)) : null,
        ];
        return p.href
          ? h("a", { class: "nx-grid__preset", href: p.href, "data-preset": p.id, "data-tone": tone, "data-link": "" }, ...body)
          : h("button", { type: "button", class: "nx-grid__preset", "data-preset": p.id, "data-tone": tone, "aria-pressed": String(this.#presetOn(p)) }, ...body);
      }),
    );
  }

  /** Junto al título, los atajos son un filtro segmentado: «Todos» y uno por atajo, cada uno con su
   *  conteo, excluyentes (como pestañas, pero sin salir de la página); su línea corta va al pasar el
   *  mouse (`title`). Los que llevan a otra página van después, como enlaces con ↗.
   *
   *  Cada segmento presionado dice la verdad de lo que se ve: un atajo, si los filtros de ahora son
   *  los suyos; «Todos», si no hay ningún filtro (su número es el del conjunto sin filtros). Con
   *  otros filtros (los de arranque de la app, uno puesto a mano) no hay ninguno presionado, y
   *  «Todos» los quita todos: su clic siempre hace algo cuando no está presionado. Una tabla que
   *  arranca filtrada y quiere ese filtro presionado lo declara como un atajo con los mismos filtros. */
  #paintSegments(bar: HTMLElement, list: GridPreset[], countOf: (p: GridPreset) => number | undefined, all: number | undefined): void {
    const L = this.#labels;
    const num = (n: number | undefined) => h("strong", null, n === undefined ? "—" : this.#loc.number(n));
    const filters = list.filter((p) => !p.href);
    const none = !this.#filters.length;
    const seg = h(
      "div",
      { class: "nx-grid__segments" },
      h("button", { type: "button", class: "nx-grid__segment", "data-preset-all": "", "aria-pressed": String(none) }, h("span", null, L.presetsAll), all === undefined ? null : num(all)),
      ...filters.map((p) =>
        h(
          "button",
          { type: "button", class: "nx-grid__segment", "data-preset": p.id, "data-tone": p.tone && p.tone !== "neutral" ? p.tone : null, "aria-pressed": String(this.#presetOn(p)), title: p.hint || null },
          h("span", null, p.label),
          num(countOf(p)),
        ),
      ),
    );
    const links = list
      .filter((p) => p.href)
      .map((p) => {
        const n = countOf(p);
        const tone = p.tone && p.tone !== "neutral" ? p.tone : null;
        return h("a", { class: "nx-grid__preset-link", href: p.href, "data-preset": p.id, "data-link": "", "data-tone": tone, title: p.hint || null }, h("span", null, p.label), n === undefined ? null : num(n), glyph(OUT));
      });
    bar.replaceChildren(...(filters.length ? [seg] : []), ...links);
  }

  /** Sin filas: qué filtro quitar (o la búsqueda), y cuántas volverían (en el cliente; en el
   *  servidor no se sabe). */
  #relax(): HTMLElement[] {
    if (this.#server || (!this.#filters.length && !this.#q)) return [];
    const opts = [...new Set(this.#filters.map((f) => f.key))].map((key) => ({
      key,
      n: this.#others(key).length,
      what: this.#filters
        .filter((f) => f.key === key)
        .map((f) => `«${this.#chipText(f)}»`)
        .join(", "),
    }));
    // La búsqueda también se puede quitar (su botón lleva la clave vacía).
    if (this.#q) opts.push({ key: "", n: applyFilters(this.#all, this.#filters, this.accents).length, what: `«${this.#searchable()}»` });
    const top = opts
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n)
      .slice(0, 2);
    if (!top.length) return [];
    return [
      h(
        "span",
        { class: "nx-grid__relax" },
        ...top.map(({ key, n, what }) =>
          h("button", { type: "button", class: "nx-grid__btn", "data-relax": key }, this.#fmt(this.#labels.relax.split("|")[n === 1 ? 0 : 1] ?? this.#labels.relax, { filter: what, n: this.#loc.number(n) })),
        ),
      ),
    ];
  }

  /** La caja de búsqueda dice lo mismo que `search` (se asigna también desde código). Mientras hay
   *  teclas sin buscar, la caja no se toca: un repintado (la respuesta del servidor de lo anterior)
   *  le devolvía lo ya buscado y se comía lo que se seguía escribiendo. */
  #paintSearch(): void {
    if (!this.#searchInput || this.#typing) return;
    if (this.#searchInput.value !== this.#search) this.#searchInput.value = this.#search;
    this.#searchClear!.hidden = !this.#search;
    this.#paintHint(this.#search);
  }

  /** Lo escrito que cuenta para buscar: sin las palabras más cortas que `search-min-chars`. */
  #searchable(text: string = this.#search): string {
    return searchableText(text, this.searchMinChars);
  }

  /** El aviso de la caja: solo si hay algo escrito y ninguna palabra llega al mínimo. */
  #paintHint(text: string): void {
    const hint = this.#searchHint;
    if (!hint) return;
    const min = this.searchMinChars;
    const show = min > 1 && !!text.trim() && !this.#searchable(text);
    hint.hidden = !show;
    hint.textContent = show ? this.#labels.searchMinChars.replace("{n}", String(min)) : "";
  }

  #chipText(f: GridFilter): string {
    return filterLabel(f, this.#colOf(f.key), this.#loc, this.#labels);
  }

  /** Los botones de deshacer y rehacer: solo si hay columnas editables. */
  #paintHistory(): void {
    const L = this.#labels;
    const editable = this.#columns.some((c) => c.editable);
    for (const [b, label, on] of [
      [this.#undoBtn!, `${L.undo} (Ctrl+Z)`, this.canUndo],
      [this.#redoBtn!, `${L.redo} (Ctrl+Y)`, this.canRedo],
    ] as const) {
      b.hidden = !editable;
      b.disabled = !on;
      b.setAttribute("aria-label", label);
      b.title = label;
    }
  }

  #colOf(key: string): GridColumn | undefined {
    const c = this.#cols.find((x) => x.key === key);
    const f = this.#facetList.find((x) => x.key === key);
    // En modo servidor, las etiquetas de los valores vienen de las facetas.
    return c && !c.options && f ? { ...c, options: f.options.map((o) => ({ value: o.value, label: o.label })) } : c;
  }

  #paintTh(th: HTMLElement, c: GridColumn): void {
    th.querySelector(".nx-grid__resize")?.setAttribute("aria-label", this.#fmt(this.#labels.resize, { col: c.label }));
    const stepN = th.querySelector<HTMLElement>(".nx-grid__step-n");
    if (stepN) {
      // En el servidor no se ven todas las filas: no hay conteo.
      const n = this.#stepN.get(c.key);
      stepN.hidden = n === undefined;
      if (n !== undefined) {
        const total = this.#all.length;
        const of = `${this.#loc.number(n)}/${this.#loc.number(total)}`;
        const label = stepN.lastElementChild!;
        if (label.textContent && label.textContent !== of) {
          label.classList.remove("is-bump");
          void (label as HTMLElement).offsetWidth;
          label.classList.add("is-bump");
        }
        label.textContent = of;
        (stepN.firstElementChild!.firstElementChild as HTMLElement).style.inlineSize = `${total ? (n / total) * 100 : 0}%`;
        stepN.classList.toggle("is-full", total > 0 && n === total);
        stepN.title = this.#fmt(this.#labels.stepCount, { n: this.#loc.number(n), total: this.#loc.number(total), step: c.label });
      }
    }
    const axis = th.querySelector<HTMLElement>(".nx-grid__tl-axis");
    if (axis) this.#paintAxis(axis, c);
    const dir = this.#sort?.key === c.key ? this.#sort.dir : 0;
    th.setAttribute("aria-sort", dir === 1 ? "ascending" : dir === -1 ? "descending" : "none");
    th.dataset.sort = dir ? (dir === 1 ? "asc" : "desc") : "";
    const funnel = th.querySelector<HTMLElement>(".nx-grid__funnel");
    if (!funnel) return;
    const own = this.#filters.filter((f) => f.key === c.key);
    funnel.classList.toggle("is-on", own.length > 0);
    const label = own.length ? this.#fmt(this.#labels.filterOn, { col: c.label, filter: own.map((f) => this.#chipText(f)).join(", ") }) : this.#fmt(this.#labels.filterBy, { col: c.label });
    funnel.setAttribute("aria-label", label);
    funnel.title = label;
  }

  /** Las horas de la línea de un proceso, en su cabecera: una marca cada `TICK_H` horas y la de
   *  ahora (las que caen cerca de ahora no van: sus textos se pisarían). */
  #paintAxis(axis: HTMLElement, c: GridColumn): void {
    const scale = this.#hoursOf(c);
    const now = this.#nowMin();
    const marks: HTMLElement[] = [];
    for (let m = Math.ceil(scale[0] / 60 / TICK_H) * TICK_H * 60; m < scale[1]; m += TICK_H * 60) {
      if (m <= scale[0] || Math.abs(m - now) < NEAR_NOW) continue;
      marks.push(h("span", { style: `--_x:${this.#at(m, scale)}` }, String(m / 60).padStart(2, "0")));
    }
    if (now >= scale[0] && now <= scale[1]) marks.push(h("span", { class: "is-now", style: `--_x:${this.#at(now, scale)}`, title: this.#fmt(this.#labels.timelineNow, { time: clockTime(this.#now()) }) }, clockTime(this.#now())));
    axis.replaceChildren(...marks);
  }

  /** Con una línea de proceso (`timeline`) a la vista, la hora de ahora se mueve sola cada minuto.
   *  Fuera del DOM no corre (ver `disconnectedCallback`). */
  #clock(): void {
    const needed = this.isConnected && this.#columns.some((c) => c.type === "timeline");
    if (!needed) {
      clearInterval(this.#tick);
      this.#tick = undefined;
      return;
    }
    if (this.#tick) return;
    let last = clockTime(this.#now());
    this.#tick = setInterval(() => {
      const now = clockTime(this.#now());
      if (now === last) return;
      last = now;
      for (const el of this.querySelectorAll<HTMLElement>(".nx-grid__tl-now")) {
        const c = this.#columns[Number(el.closest<HTMLElement>("[data-c]")?.dataset.c)];
        if (c) el.style.setProperty("--_x", this.#at(this.#nowMin(), this.#hoursOf(c)));
      }
      this.#ths.forEach((th, ci) => {
        const axis = th.querySelector<HTMLElement>(".nx-grid__tl-axis");
        if (axis) this.#paintAxis(axis, this.#columns[ci]);
      });
      if (this.#editing) this.#paintTimePop();
    }, 15_000);
  }

  /** `facets-open` abre el panel de arranque sólo si cabe AL LADO de la tabla: más angosto iría
   *  encima y la empujaría hacia abajo (en un celular, fuera de la pantalla); ahí queda cerrado y
   *  lo abre el botón «Filtros». Se juzga una vez, la primera vez que el panel se mostraría, con el
   *  ancho del propio elemento; en 0 (aún sin maquetar, o en un contenedor oculto) se espera al
   *  siguiente pintado. */
  #fitFacets(): void {
    if (this.#facetsFitted || !this.facetsOpen || !this.#facetList.length) return;
    const width = this.getBoundingClientRect().width;
    if (!width) return;
    this.#facetsFitted = true;
    if (width >= FACETS_BESIDE) return;
    // Cerrarlo es pintar lo que ya se está pintando: el aviso del atributo no repinta otra vez.
    this.#quiet = true;
    this.facetsOpen = false;
    this.#quiet = false;
  }

  #paintFacets(): void {
    const aside = this.#aside!;
    const open = this.facetsOpen && this.#facetList.length > 0;
    this.#placeFacets(open);
    aside.hidden = !open;
    if (!open) return;
    const L = this.#labels;
    if (this.#sheetGo) this.#sheetGo.textContent = this.#fmt(L.seeRows, { rows: this.#rowsText() });
    const focused = (document.activeElement as HTMLElement | null)?.closest?.<HTMLElement>("[data-focus]");
    const focusKey = aside.contains(focused ?? null) ? focused!.dataset.focus : undefined;
    // Lo marcado: un `in`, o lo que deja una exclusión («sin Cali», del filtro de la cabecera).
    const sel = (f: GridFacet) => [...(selection(this.#filters, f.key, f.options.map((o) => o.value)) ?? [])];
    aside.setAttribute("aria-label", L.filters);
    aside.replaceChildren(
      h("div", { class: "nx-grid__facets-head" }, h("strong", null, L.filters)),
      ...this.#facetList.flatMap((f) => {
        const selected = sel(f);
        // Las opciones sin filas no se muestran; las marcadas sí, para poder desmarcarlas.
        const avail = f.options.filter((o) => o.count || selected.includes(o.value));
        if (!avail.length) return [];
        const raw = this.#facetQ.get(f.key) ?? "";
        const norm = normalizer(this.accents);
        const q = norm(raw.trim());
        const opts = q ? avail.filter((o) => norm(o.label).includes(q)) : avail;
        const expanded = this.#facetMore.has(f.key);
        const col = this.#cols.find((c) => c.key === f.key);
        const shown = q || expanded ? opts : opts.filter((o, i) => i < FACET_SHOWN || selected.includes(o.value));
        return h(
          "section",
          { class: "nx-grid__facet" },
          h("h3", { class: "nx-grid__facet-title" }, f.label, selected.length ? h("span", { class: "nx-grid__facet-n" }, String(selected.length)) : null),
          avail.length > 8 || raw
            ? h("input", { type: "search", class: "nx-grid__facet-q", placeholder: L.search, value: raw, "aria-label": `${L.search}: ${f.label}`, "data-q": f.key, "data-focus": `q\u0000${f.key}` })
            : null,
          h(
            "ul",
            { class: "nx-grid__opts" },
            ...shown.map((o) => {
              const on = selected.includes(o.value);
              return h(
                "li",
                null,
                h(
                  "label",
                  { class: "nx-grid__opt" },
                  h("input", { type: "checkbox", checked: on, "data-key": f.key, "data-value": o.value, "data-focus": `${f.key}\u0000${o.value}` }),
                  ...dotEl(dotOf(col, o.value)),
                  h("span", { class: "nx-grid__opt-label", title: o.label }, o.label),
                  h("span", { class: "nx-grid__opt-n" }, this.#loc.number(o.count)),
                ),
              );
            }),
          ),
          !q && opts.length > FACET_SHOWN ? h("button", { type: "button", class: "nx-grid__more", "data-more": f.key }, expanded ? L.less : this.#fmt(L.more, { n: opts.length - shown.length })) : null,
        );
      }),
    );
    if (focusKey) {
      const all = [...aside.querySelectorAll<HTMLElement>("[data-focus]")];
      // Al desmarcar una opción sin filas, desaparece: el foco pasa a otra de la misma faceta.
      const key = focused!.dataset.key;
      const el = all.find((x) => x.dataset.focus === focusKey) ?? (key !== undefined ? all.find((x) => x.dataset.key === key) : undefined);
      el?.focus();
      if (el instanceof HTMLInputElement && el.type === "search") el.setSelectionRange(el.value.length, el.value.length);
    }
  }

  /** En la lista, «Filtros» es una hoja desde abajo (un `<dialog>` modal): sobre la lista, con su
   *  propio desplazamiento, y se cierra con «Ver …», tocando fuera o con Escape. Así la lista no
   *  queda reducida a una franja bajo el panel. En la tabla, el panel vuelve a su lugar. */
  #placeFacets(open: boolean): void {
    const aside = this.#aside!;
    if (this.#list && open) {
      const sheet = this.#facetSheet();
      if (aside.parentElement !== this.#sheetBody) this.#sheetBody!.append(aside);
      if (!sheet.open && sheet.isConnected) sheet.showModal();
      return;
    }
    if (this.#sheet?.open) this.#sheet.close();
    if (aside.parentElement !== this.#main) this.#main!.prepend(aside);
  }

  /** La hoja de «Filtros» de la lista, la primera vez que hace falta. El foco va al propio diálogo
   *  (`autofocus`): en un celular, caer en el buscador de una faceta abriría el teclado. */
  #facetSheet(): HTMLDialogElement {
    if (this.#sheet) return this.#sheet;
    const go = (this.#sheetGo = h("button", { type: "button", class: "nx-grid__btn is-primary" }));
    const body = (this.#sheetBody = h("div", { class: "nx-grid__sheet-body" }));
    const sheet = (this.#sheet = h("dialog", { class: "nx-grid__sheet", autofocus: true, "aria-label": this.#labels.filters, "data-nx-ephemeral": "" }, body, h("div", { class: "nx-grid__sheet-foot" }, go)));
    go.addEventListener("click", () => sheet.close());
    // Tocar fuera cierra: en un diálogo modal, el clic en el fondo llega al propio diálogo.
    sheet.addEventListener("click", (e) => {
      if (e.target === sheet) sheet.close();
    });
    // Cerrada en la lista (el botón, el fondo, Escape), el panel queda cerrado. Al pasar a la tabla se
    // cierra sin cambiar `facets-open`: el panel sigue abierto a su lado.
    sheet.addEventListener("close", () => {
      if (this.#list && this.facetsOpen) this.facetsOpen = false;
    });
    this.append(sheet);
    return sheet;
  }

  /** Lleva el desplazamiento horizontal de `from` a `to`, en proporción a sus recorridos: la barra
   *  de arriba es más ancha que el área visible de la tabla (no tiene su barra vertical ni sus bordes)
   *  y así los dos extremos coinciden, también en RTL (`scrollLeft` negativo). Con la barra apagada no
   *  lee nada; un desplazamiento vertical no lee más que `scrollLeft`. */
  #follow(from: HTMLElement, to: HTMLElement): void {
    if (!this.topScrollbar) return;
    const x = from.scrollLeft;
    const seen = this.#synced;
    // Ya reflejado: un desplazamiento vertical, o el eco de lo que se le asignó aquí. El eco llega
    // después, quizá con la persona ya más adelante en la otra: devolverlo la haría retroceder en
    // pleno arrastre. (Sin valor anotado, `x - undefined` es NaN y no lo detiene.)
    if (Math.abs(x - seen.get(from)!) < 1) return;
    seen.set(from, x);
    const k = (to.scrollWidth - to.clientWidth) / (from.scrollWidth - from.clientWidth);
    // Sin recorrido en alguna de las dos (la tabla cabe, o aún sin maquetar): nada que llevar.
    if (!(k > 0 && k < Infinity) || Math.abs(to.scrollLeft - x * k) < 1) return;
    to.scrollLeft = x * k;
    seen.set(to, to.scrollLeft);
  }

  #soon(): void {
    if (this.#raf) return;
    this.#raf = requestAnimationFrame(() => {
      this.#raf = 0;
      this.#paintRows();
    });
  }

  /** Tabla o lista según el ancho del componente (`narrow`): por debajo de `LIST_IN` px, lista; de
   *  vuelta a tabla desde `LIST_OUT`. Sin ancho (oculta, aún sin maquetar) no cambia: se decide
   *  cuando el observador de tamaño la vea. `paint`: falso antes del primer pintado. */
  #fitList(paint = true): void {
    if (!this.#built) return;
    let on = false;
    if (this.narrow === "list") {
      const w = this.getBoundingClientRect().width;
      if (!w) return;
      on = w < (this.#list ? LIST_OUT : LIST_IN);
    }
    if (on !== this.#list) this.#setList(on, paint);
  }

  /** Pasa a lista o a tabla. Lo que se editaba se guarda (la lista no edita), el rango vuelve a una
   *  celda y la fila que estaba arriba sigue arriba. */
  #setList(on: boolean, paint: boolean): void {
    this.#settle();
    const s = this.#scroll!;
    const first = Math.floor((s.scrollTop * this.#ratio()) / this.#rowH);
    this.#list = on;
    this.toggleAttribute("data-list", on);
    this.#dragging = false;
    this.#anchor = this.#act;
    this.#scroll!.setAttribute("aria-colcount", String(this.#colCount()));
    // En la lista, «Filtros» es una hoja que se abre con su botón: no queda abierta al llegar.
    if (on && this.facetsOpen) {
      this.#quiet = true;
      this.facetsOpen = false;
      this.#quiet = false;
    }
    if (!paint) return;
    this.#win = { start: -1, end: -1 };
    this.#footDirty = true;
    this.#paintChrome();
    this.#paintRows(true);
    s.scrollTop = (first * this.#rowH) / this.#ratio();
    this.#paintRows();
  }

  /** Las columnas de la tabla para el lector de pantalla: en la lista, el renglón (y las acciones). */
  #colCount(): number {
    const acts = this.#actions.length ? 1 : 0;
    return this.#list ? 1 + acts : this.#columns.length + (this.selectable ? 1 : 0) + acts;
  }

  /** Pinta solo las filas visibles (y unas de margen). Mientras se edita, la fila de la edición se
   *  queda en su nodo (el campo tiene el foco) y las demás siguen al desplazamiento; si la persona la
   *  saca de la vista, la edición se guarda (sin mover la celda activa). Si hay que rehacer todas
   *  (cambiaron los datos), el campo sigue a su fila (ver `#track`). */
  #paintRows(force = false): void {
    if (!this.#built) return;
    const s = this.#scroll!;
    const n = this.#count();
    const rh = this.#rowH;
    this.#body!.style.blockSize = `${Math.min(n * rh, MAX_H)}px`;
    const vh = s.clientHeight || 420;
    let top = s.scrollTop * this.#ratio();
    let start = Math.max(0, Math.floor(top / rh) - OVERSCAN);
    let end = Math.min(n, Math.ceil((top + vh) / rh) + OVERSCAN);
    const box = this.#rowsEl!;
    const old = this.#win;
    const ed = this.#editing;
    const all = force || old.start < 0;
    const was = ed?.r;
    if (ed && all) {
      if (!this.#track(ed)) return;
      // La fila se movió fuera de la vista (otro orden, filas nuevas): la tabla la sigue.
      if (ed.r < start || ed.r >= end) {
        this.#scrollTo(ed.r);
        top = s.scrollTop * this.#ratio();
        start = Math.max(0, Math.floor(top / rh) - OVERSCAN);
        end = Math.min(n, Math.ceil((top + vh) / rh) + OVERSCAN);
      }
    }
    if (ed && (ed.r < start || ed.r >= end)) return this.#endEdit(true, 0, 0, false);
    if (this.#server) {
      // La persona se desplazó: lo que había agotado sus intentos se vuelve a pedir (ver `#revive`).
      if (old.start >= 0 && (start !== old.start || end !== old.end)) this.#revive();
      for (let b = Math.floor(start / BLOCK); b <= Math.floor(Math.max(start, end - 1) / BLOCK); b++) void this.#load(b);
    }
    // Con el alto escalado (ver `MAX_H`) las filas se corren en cada cuadro, no solo al cambiar la ventana.
    box.style.insetBlockStart = `${start * rh - (top - s.scrollTop)}px`;
    const kids = [...box.children] as HTMLElement[];
    if (!force && start === old.start && end === old.end && !kids.some((el) => this.#stale(el))) return;
    if (force) this.#savesDirty = false;
    this.#win = { start, end };
    if (all || end <= old.start || start >= old.end) {
      const rows: HTMLElement[] = [];
      for (let i = start; i < end; i++) rows.push(this.#rowEl(i));
      // El campo de la edición sale del DOM con su fila vieja: eso no es terminarla.
      const focused = !!ed && document.activeElement === ed.input;
      this.#moving = true;
      try {
        box.replaceChildren(...rows);
      } finally {
        this.#moving = false;
      }
      if (ed) this.#mountEdit(ed, focused, ed.r !== was);
    } else {
      // Al desplazarse se reutilizan las filas que siguen a la vista; solo se crean las que entran
      // (y se rehacen las que esperaban datos que ya llegaron).
      for (const el of kids) {
        const r = Number(el.dataset.r);
        if (r < start || r >= end) el.remove();
        else if (this.#stale(el)) el.replaceWith(this.#rowEl(r));
      }
      const before: HTMLElement[] = [];
      for (let i = start; i < Math.min(old.start, end); i++) before.push(this.#rowEl(i));
      const after: HTMLElement[] = [];
      for (let i = Math.max(old.end, start); i < end; i++) after.push(this.#rowEl(i));
      box.prepend(...before);
      box.append(...after);
    }
    this.#paintSel();
    this.#placeTimePop();
  }

  /** Píxeles de la tabla por píxel de desplazamiento: 1, salvo que todas las filas pasen de `MAX_H`;
   *  entonces el recorrido del scroll cubre las n filas (la última se alcanza). */
  #ratio(): number {
    const extra = this.#count() * this.#rowH - MAX_H;
    if (extra <= 0) return 1;
    const range = this.#scroll!.scrollHeight - this.#scroll!.clientHeight;
    return range > 0 ? 1 + extra / range : 1;
  }

  /** Una fila pintada sin sus datos (un bloque del servidor que no había llegado) que ya los tiene. */
  #stale(el: HTMLElement): boolean {
    return el.classList.contains("is-loading") && !!this.#itemAt(Number(el.dataset.r));
  }

  #rowEl(i: number): HTMLElement {
    if (this.#list) return this.#listRowEl(i);
    const cols = this.#columns;
    const u = this.#uid;
    const it = this.#itemAt(i);
    const row = h("div", { role: "row", class: "nx-grid__row", "aria-rowindex": i + 2, "data-r": i });
    const rid = it && "r" in it ? (this.#ids.get(it.r) ?? "") : "";
    if (this.selectable) {
      const on = !!rid && this.#picked.has(rid);
      const box = rid ? h("input", { type: "checkbox", "data-pick": "", "data-nx-ephemeral": "", checked: on, tabindex: -1, "aria-label": this.#labels.selectRow }) : null;
      row.append(this.#pin(h("div", { role: "gridcell", class: "nx-grid__cell nx-grid__check", "aria-colindex": 1 }, box), -1));
      row.classList.toggle("is-picked", on);
      row.setAttribute("aria-selected", String(on));
    }
    const off = this.selectable ? 1 : 0;
    const cell = (c: GridColumn, ci: number) => this.#pin(h("div", { role: "gridcell", class: `nx-grid__cell${isNumeric(c) ? " is-num" : ""}`, id: `${u}-${i}-${ci}`, "aria-colindex": ci + 1 + off, "data-c": ci }), ci);
    if (!it) {
      row.classList.add("is-loading");
      row.append(...cols.map((c, ci) => cell(c, ci)));
      return row;
    }
    if ("g" in it) {
      const g = it.g;
      row.classList.add("nx-grid__row--group");
      row.setAttribute("aria-expanded", String(!this.#collapsed.has(g.key)));
      // La etiqueta ocupa las columnas de texto hasta la primera numérica (donde van los subtotales).
      const span = Math.max(1, cols.findIndex(isNumeric) < 0 ? cols.length : cols.findIndex(isNumeric));
      row.append(
        ...cols.slice(span - 1).map((c, k) => {
          const ci = k + span - 1;
          const el = cell(c, ci);
          if (k === 0) {
            el.dataset.c = "0";
            el.dataset.to = String(ci);
            el.setAttribute("aria-colindex", String(1 + off));
            if (span > 1) el.setAttribute("aria-colspan", String(span));
            el.style.gridColumn = `span ${span}`;
            // Una etiqueta que ocupa varias columnas no se fija: taparía las que pasan por debajo.
            if (span > 1) {
              el.classList.remove("is-sticky", "is-sticky-end");
              el.style.removeProperty("--_at");
            }
            el.append(glyph("chevron", "nx-grid__chev"), h("span", { class: "nx-grid__g-label" }, g.label), h("span", { class: "nx-grid__g-n" }, this.#loc.number(g.rows.length)));
          } else if (isNumeric(c)) {
            el.append(h("span", null, formatCell(g.sums[c.key] ?? 0, c, this.#loc)));
            el.classList.add("has-bar");
            el.style.setProperty("--_p", String(Math.abs(g.sums[c.key] ?? 0) / (this.#groupMax[c.key] || 1)));
          }
          return el;
        }),
      );
      return row;
    }
    const r = it.r;
    const id = this.#ids.get(r) ?? "";
    const marks = this.#sequenceSteps().length ? sequenceMarks(r, this.#seqs) : null;
    // El paso que sigue de cada proceso (la celda «--:--»), si se escribe en la tabla.
    const next = new Set(this.#seqs.map((s) => nextStep(r, s)).filter((c): c is GridColumn => !!c?.editable));
    row.append(
      ...cols.map((c, ci) => {
        const el = cell(c, ci);
        const v = r[c.key];
        const text = formatCell(v, c, this.#loc);
        const tone = c.options?.find((o) => o.value === String(v))?.tone;
        const mark = marks?.get(c.key);
        if (colType(c) === "time") el.classList.add("is-time");
        if (c.type === "timeline") this.#timeline(el, r, c, id);
        else if (mark) this.#paintMark(el, mark, text);
        else if (!text && next.has(c)) el.append(h("span", { class: "nx-grid__next", title: this.#labels.stepNext }, colType(c) === "time" ? "--:--" : "·"));
        else if (text && c.dot) el.append(...dotEl(dotOf(c, String(v))), text);
        else if (text && (colType(c) === "status" || tone)) el.append(h("span", { class: "nx-grid__pill", "data-tone": tone ?? "neutral" }, text));
        else if (text && (c.link || c.href || c.avatar)) {
          // El tono del avatar sale del texto: la misma persona, siempre el mismo color (o gris, `neutral`).
          if (c.avatar === "neutral") el.append(h("span", { class: "nx-grid__avatar", "data-tone": "neutral", "aria-hidden": "true" }, avatarInitials(c, r, text)));
          else if (c.avatar) {
            const hue = [...text].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 360, 7);
            el.append(h("span", { class: "nx-grid__avatar", style: `--_h:${hue}`, "aria-hidden": "true" }, avatarInitials(c, r, text)));
          }
          // Con dirección, un enlace de verdad (fuera del orden del Tab: la tabla es una sola parada).
          const url = c.href ? safeHref(r[c.href]) : undefined;
          if (url) el.append(h("a", { class: "nx-grid__link", href: url, tabindex: -1, draggable: "false", ...(c.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {}) }, text));
          else el.append(c.link || c.href ? h("span", { class: "nx-grid__link" }, text) : text);
        } else el.textContent = text;
        if (c.editable) el.classList.add("is-editable");
        const k = `${id}\u0000${c.key}`;
        if (this.#edited.has(k)) el.classList.add("is-edited");
        if (this.#saving.has(k)) {
          el.classList.add("is-saving");
          el.setAttribute("aria-busy", "true");
          el.title = this.#labels.saving;
        } else if (this.#saveFailed.has(k)) {
          el.classList.add("is-failed");
          el.title = `${this.#labels.saveError}: ${this.#saveFailed.get(k)}`;
        } else if (this.#saved.has(k)) el.classList.add("is-saved");
        return el;
      }),
    );
    if (this.#actions.length) row.append(this.#actionsCell(r, cols.length + 1 + off));
    return row;
  }

  /** Qué columna va en cada lugar del renglón de la lista. Si alguna columna trae `list`, solo esas
   *  (en `meta`, las dos primeras; sin `title`, la primera columna). Si ninguna, las elige la
   *  tabla: el título es la primera fija (`sticky`), la del avatar o del enlace, o la primera de
   *  texto; a la derecha, el primer estado (`status`, o una lista con tono en cada opción) y el
   *  primer punto (`dot`); debajo, las dos primeras columnas de texto que quedan. Solo columnas a la
   *  vista (no las escondidas). */
  #listSlots(): ListSlots | null {
    const cols = this.#columns;
    if (this.#slots?.for === cols) return this.#slots.s;
    let s: ListSlots | null = null;
    if (cols.length) {
      const by = (k: GridListSlot) => cols.filter((c) => c.list === k);
      if (cols.some((c) => c.list)) {
        const title = by("title")[0] ?? cols[0];
        s = { title, meta: by("meta").filter((c) => c !== title).slice(0, 2), end: by("end")[0], endMeta: by("end-meta")[0] };
      } else {
        // Un estado: `status`, o una lista cerrada con tono en cada opción. Una columna de texto
        // con una sola opción con tono («Sin asignar» en un jefe) es de nombres, no un estado: a la
        // derecha cortaría el título.
        const toned = (c: GridColumn) => colType(c) === "status" || (!!c.options && c.options.length > 1 && c.options.every((o) => o.tone));
        const title = cols.find((c) => c.sticky) ?? cols.find((c) => c.avatar || c.link || c.href) ?? cols.find((c) => colType(c) === "text") ?? cols[0];
        const end = cols.find((c) => c !== title && toned(c));
        const endMeta = cols.find((c) => c !== title && c !== end && c.dot);
        const meta = cols.filter((c) => c !== title && c !== end && c !== endMeta && colType(c) === "text" && !c.dot && !toned(c)).slice(0, 2);
        s = { title, meta, end, endMeta };
      }
    }
    this.#slots = { for: cols, s };
    return s;
  }

  /** Un renglón de la lista: el título arriba y dos datos debajo, un estado y un dato a la derecha.
   *  Una sola celda (la fila se recorre y se abre entera; `data-to` la extiende a todas las columnas
   *  para que la celda activa sea siempre ella). Con `avatar` en el título, su círculo a la
   *  izquierda; con `selectable`, ese círculo es la casilla. Con `href`, el renglón es el enlace. */
  #listRowEl(i: number): HTMLElement {
    const it = this.#itemAt(i);
    const S = this.#listSlots();
    const row = h("div", { role: "row", class: "nx-grid__row nx-grid__lrow", "aria-rowindex": i + 2, "data-r": i });
    const cell = h("div", { role: "gridcell", class: "nx-grid__cell nx-grid__litem", id: `${this.#uid}-${i}-l`, "aria-colindex": 1, "data-c": 0, "data-to": Math.max(0, this.#columns.length - 1) });
    row.append(cell);
    if (!it || !S) {
      row.classList.add("is-loading");
      return row;
    }
    if ("g" in it) {
      const g = it.g;
      row.classList.add("nx-grid__row--group");
      row.setAttribute("aria-expanded", String(!this.#collapsed.has(g.key)));
      // Debajo, los subtotales de las dos primeras columnas numéricas (en la tabla van bajo su columna).
      const sums = this.#columns
        .filter(isNumeric)
        .slice(0, 2)
        .map((c) => `${c.label} ${formatCell(g.sums[c.key] ?? 0, c, this.#loc)}`)
        .join(" · ");
      cell.append(glyph("chevron", "nx-grid__chev"), h("span", { class: "nx-grid__g-label" }, g.label), h("span", { class: "nx-grid__g-n" }, this.#loc.number(g.rows.length)), ...(sums ? [h("span", { class: "nx-grid__g-sums" }, sums)] : []));
      return row;
    }
    const r = it.r;
    const id = this.#ids.get(r) ?? "";
    const t = S.title;
    const text = formatCell(r[t.key], t, this.#loc);
    const face = !!t.avatar && !!text;
    if (face || this.selectable) {
      // El tono del avatar sale del texto, como en la celda: la misma persona, siempre el mismo color.
      const hue = [...text].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 360, 7);
      const lead = h("span", { class: `nx-grid__lav${face ? "" : " is-blank"}`, ...(t.avatar === "neutral" ? { "data-tone": "neutral" } : face ? { style: `--_h:${hue}` } : {}), "aria-hidden": this.selectable ? null : "true" }, face ? h("span", { class: "nx-grid__lav-i", "aria-hidden": "true" }, avatarInitials(t, r, text)) : null);
      if (this.selectable && id) {
        const on = this.#picked.has(id);
        lead.append(h("input", { type: "checkbox", "data-pick": "", "data-nx-ephemeral": "", checked: on, tabindex: -1, "aria-label": this.#labels.selectRow }), glyph(CHECK, "nx-grid__lav-check"));
        row.classList.toggle("is-picked", on);
        row.setAttribute("aria-selected", String(on));
      }
      cell.append(lead);
    }
    const link = this.#listHref(r, S);
    const main = link
      ? h("a", { class: "nx-grid__lmain nx-grid__link", href: link.url, tabindex: -1, draggable: "false", ...(link.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {}) })
      : h("span", { class: "nx-grid__lmain" });
    const meta = S.meta.map((c) => formatCell(r[c.key], c, this.#loc)).filter(Boolean);
    main.append(
      h("span", { class: "nx-grid__lt" }, text),
      ...(S.end ? [h("span", { class: "nx-grid__le" }, ...this.#listValue(S.end, r))] : []),
      h("span", { class: "nx-grid__lm" }, meta.join(" · ")),
      ...(S.endMeta ? [h("span", { class: "nx-grid__lem" }, ...this.#listValue(S.endMeta, r))] : []),
    );
    cell.append(main);
    if (this.#actions.length) row.append(this.#actionsCell(r, 2));
    return row;
  }

  /** El valor de una columna en el renglón: con su punto o en su píldora, como en la celda. */
  #listValue(c: GridColumn, r: GridRow): (Node | string)[] {
    const v = r[c.key];
    const text = formatCell(v, c, this.#loc);
    if (!text) return [];
    const tone = c.options?.find((o) => o.value === String(v))?.tone;
    if (c.dot) return [...dotEl(dotOf(c, String(v))), text];
    if (colType(c) === "status" || tone) return [h("span", { class: "nx-grid__pill", "data-tone": tone ?? "neutral" }, text)];
    return [text];
  }

  /** La dirección del renglón: la del título si es `href`, si no la de la primera columna `href`
   *  con una dirección segura en la fila (la misma que seguiría Enter en la tabla). */
  #listHref(r: GridRow, S: ListSlots): { url: string; newTab: boolean } | null {
    for (const c of [S.title, ...this.#columns]) {
      const url = c.href ? safeHref(r[c.href]) : undefined;
      if (url) return { url, newTab: !!c.newTab };
    }
    return null;
  }

  /** Los procesos (`sequence`) de las columnas: se calculan una vez por juego de columnas. */
  #sequenceSteps(): GridColumn[][] {
    if (this.#seqFor !== this.#cols) {
      this.#seqFor = this.#cols;
      this.#seqs = sequences(this.#cols);
    }
    return this.#seqs;
  }

  /** Los pasos del proceso de una columna (un paso o su `timeline`); vacío si no es de uno. */
  #stepsOf(c: GridColumn | undefined): GridColumn[] {
    if (!c?.sequence) return [];
    return this.#sequenceSteps().find((s) => s[0].sequence === c.sequence) ?? [];
  }

  /** Una columna `timeline` sin `options` de la app lleva los cuatro estados, con los textos de la
   *  tabla (`labels.stateIdle`…) y su tono. */
  #withStates(c: GridColumn): GridColumn {
    if (c.type !== "timeline" || c.options) return c;
    const L = this.#labels;
    const out: GridColumn = {
      ...c,
      options: [
        { value: "idle", label: L.stateIdle, tone: "neutral" },
        { value: "live", label: L.stateLive, tone: "info" },
        { value: "done", label: L.stateDone, tone: "success" },
        { value: "review", label: L.stateReview, tone: "warning" },
      ],
    };
    this.#autoStates.add(out);
    return out;
  }

  /** El valor de cada columna `timeline` es cómo va su proceso en la fila (`sequenceState`): lo
   *  pone la tabla al llegar las filas y al editarlas, y por él se filtra, se cuenta y se ordena. */
  #deriveStates(rows: Iterable<GridRow>): void {
    const lines = this.#cols.filter((c) => c.type === "timeline");
    if (!lines.length) return;
    const steps = lines.map((c) => this.#stepsOf(c));
    for (const r of rows) lines.forEach((c, i) => (r[c.key] = steps[i].length ? sequenceState(r, steps[i]) : null));
  }

  /** Las horas que abarca la línea de un proceso (las de su `timeline`), en minutos. */
  #hoursOf(c: GridColumn | undefined): [number, number] {
    const line = c?.type === "timeline" ? c : this.#cols.find((x) => x.type === "timeline" && !!c?.sequence && x.sequence === c.sequence);
    const [a, b] = line?.hours ?? DAY;
    return [minOf(a), minOf(b)];
  }

  /** Dónde cae una hora en la línea (en %), con lo que se sale del día pegado al borde. */
  #at(min: number, [lo, hi]: [number, number]): string {
    return `${((Math.max(lo, Math.min(hi, min)) - lo) / (hi - lo)) * 100}%`;
  }

  /** La hora del reloj en minutos. */
  #nowMin(): number {
    return minOf(clockTime(this.#now()));
  }

  /** La celda `timeline`: la línea del día con un punto por paso registrado (en ámbar el que va
   *  fuera de orden; el recién escrito entra con un destello), el tramo del primero al último y la
   *  hora de ahora. Lo que dice, para el lector de pantalla, va en `aria-label`. */
  #timeline(el: HTMLElement, r: GridRow, c: GridColumn, id: string): void {
    const steps = this.#stepsOf(c);
    const scale = this.#hoursOf(c);
    const marks = sequenceMarks(r, [steps]);
    const state = String(r[c.key] ?? "");
    const line = h("span", { class: "nx-grid__tl", "data-state": state, "aria-hidden": "true" }, h("i", { class: "nx-grid__tl-track" }));
    const said: string[] = [];
    let lo = Infinity;
    let hi = -Infinity;
    for (const s of steps) {
      const v = r[s.key];
      if (!isTime(v)) continue;
      const m = minOf(v);
      lo = Math.min(lo, m);
      hi = Math.max(hi, m);
      said.push(`${s.label} ${v}`);
    }
    if (said.length) line.append(h("i", { class: "nx-grid__tl-span", style: `--_x:${this.#at(lo, scale)};--_to:${this.#at(hi, scale)}` }));
    for (const s of steps) {
      const v = r[s.key];
      if (!isTime(v)) continue;
      const cls = `nx-grid__tl-dot${marks.get(s.key)?.kind === "order" ? " is-order" : ""}${this.#fresh.has(`${id}\u0000${s.key}`) ? " is-new" : ""}`;
      line.append(h("i", { class: cls, style: `--_x:${this.#at(minOf(v), scale)}`, title: `${s.label} · ${v}` }));
    }
    line.append(h("i", { class: "nx-grid__tl-now", style: `--_x:${this.#at(this.#nowMin(), scale)}` }));
    const label = formatCell(state, c, this.#loc);
    el.classList.add("is-timeline");
    el.setAttribute("aria-label", [label, ...said].filter(Boolean).join(" · "));
    el.append(line);
  }

  /** Una celda de un paso: «Faltante» si se saltó; en ámbar, con el motivo, si va antes que el paso
   *  previo. El motivo va también en el `title` (y lo lee el lector de pantalla). */
  #paintMark(el: HTMLElement, mark: StepMark, text: string): void {
    if (mark.kind === "missing") {
      el.classList.add("is-missing");
      el.append(h("span", { class: "nx-grid__pill", "data-tone": "warning" }, this.#labels.stepMissing));
      return;
    }
    const why = this.#fmt(this.#labels.stepOrder, { step: mark.after });
    el.classList.add("is-out-of-order");
    el.title = why;
    el.append(h("span", { class: "nx-grid__pill", "data-tone": "warning", "aria-label": `${text} · ${why}` }, text));
  }

  /** Las acciones que aplican a una fila (`when`), con la dirección de las que son enlace. Una
   *  acción `href` sin dirección segura en la fila no aplica. */
  #rowActions(r: GridRow): { a: GridAction; url?: string }[] {
    const out: { a: GridAction; url?: string }[] = [];
    for (const a of this.#actions) {
      if (a.when && !truthy(r[a.when])) continue;
      if (!a.href) out.push({ a });
      else {
        const url = safeHref(r[a.href]);
        if (url) out.push({ a, url });
      }
    }
    return out;
  }

  /** La celda de acciones de una fila: un enlace por cada acción con dirección, un botón por las demás. */
  #actionsCell(r: GridRow, colindex: number): HTMLElement {
    const cell = h("div", { role: "gridcell", class: "nx-grid__cell nx-grid__actions", "aria-colindex": colindex });
    for (const { a, url } of this.#rowActions(r)) {
      const attrs = {
        class: `nx-grid__act${a.icon ? " is-icon" : ""}`,
        tabindex: -1,
        "data-act": a.key,
        "data-tone": a.tone === "danger" ? "danger" : undefined,
        "aria-label": a.icon ? a.label : undefined,
        title: a.icon ? a.label : undefined,
      };
      const inner = a.icon ? icon(a.icon, a.label) : a.label;
      cell.append(
        url
          ? h("a", { ...attrs, href: url, draggable: "false", ...(a.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {}), ...(a.download ? { download: "" } : {}) }, inner)
          : h("button", { ...attrs, type: "button" }, inner),
      );
    }
    return cell;
  }

  /** Una acción de la fila `r`: el enlace se sigue con el mismo clic que haría la persona (el del
   *  DOM, para que la app lo intercepte igual: un router, `target`, `download`); el botón emite
   *  `nx-grid-action`. */
  #runAction(r: number, a: GridAction, url?: string): void {
    const it = this.#itemAt(r);
    if (!it || "g" in it) return;
    if (url) {
      const el = [...(this.#rowsEl?.querySelectorAll<HTMLElement>(`[data-r="${r}"] .nx-grid__act`) ?? [])].find((x) => x.dataset.act === a.key);
      if (el) el.click();
      return;
    }
    this.#emit("nx-grid-action", { action: a.key, id: this.#ids.get(it.r), row: it.r });
  }

  #range() {
    const a = this.#anchor;
    const b = this.#act;
    return { r0: Math.min(a.r, b.r), r1: Math.max(a.r, b.r), c0: Math.min(a.c, b.c), c1: Math.max(a.c, b.c) };
  }

  #paintSel(): void {
    const { r0, r1, c0, c1 } = this.#range();
    const multi = r0 !== r1 || c0 !== c1;
    for (const row of this.#rowsEl!.children as HTMLCollectionOf<HTMLElement>) {
      const r = Number(row.dataset.r);
      for (const cell of row.children as HTMLCollectionOf<HTMLElement>) {
        if (cell.dataset.c === undefined) continue;
        const c = Number(cell.dataset.c);
        const to = Number(cell.dataset.to ?? c);
        const inside = r >= r0 && r <= r1 && to >= c0 && c <= c1;
        cell.classList.toggle("is-sel", inside && multi);
        cell.classList.toggle("is-active", r === this.#act.r && this.#act.c >= c && this.#act.c <= to);
        cell.setAttribute("aria-selected", String(inside));
      }
    }
    const has = this.#count() > 0 && this.#columns.length > 0;
    const active = has ? this.#cell(this.#act) : null;
    if (active) this.#scroll!.setAttribute("aria-activedescendant", active.id);
    else this.#scroll!.removeAttribute("aria-activedescendant");
    this.#paintFoot();
  }

  #rowsText(): string {
    const n = this.#loc.number(this.#rowCount());
    const total = this.#server ? this.#total : this.#all.length;
    return (this.#filters.length || this.#q) && !this.#server
      ? this.#fmt(plural(this.#labels.of, total), { n, total: this.#loc.number(total) })
      : this.#fmt(plural(this.#labels.rows, this.#rowCount()), { n });
  }

  /** El pie: conteo y totales, o las estadísticas del rango. Se recalcula solo si cambió el rango o
   *  los datos (`#footDirty`), no en cada cuadro del scroll: con Ctrl+A sobre 100 000 filas recorrer
   *  el rango en cada cuadro trababa el desplazamiento. */
  #paintFoot(): void {
    const L = this.#labels;
    const { r0, r1, c0, c1 } = this.#range();
    const key = `${r0},${r1},${c0},${c1}`;
    if (!this.#footDirty && key === this.#footKey) return;
    this.#footDirty = false;
    this.#footKey = key;
    const parts: Node[] = [];
    const part = (label: string, value: string) => h("span", null, h("span", { class: "nx-grid__foot-k" }, label), ` ${value}`);
    if ((r1 > r0 || c1 > c0) && this.#count()) {
      const nums: number[] = [];
      const numCols = new Set<GridColumn>();
      let cells = 0;
      for (let r = r0; r <= r1; r++) {
        const it = this.#itemAt(r);
        if (!it || "g" in it) continue;
        for (let c = c0; c <= c1; c++) {
          cells++;
          const col = this.#columns[c];
          const v = isNumeric(col) ? num(it.r[col.key]) : null;
          if (v !== null) {
            nums.push(v);
            numCols.add(col);
          }
        }
      }
      parts.push(h("span", null, this.#fmt(L.cells, { n: this.#loc.number(cells) })));
      const st = stats(nums);
      if (st) {
        const f: GridColumn = numCols.size === 1 ? [...numCols][0] : { key: "", label: "", type: "number" };
        parts.push(part(L.sum, formatCell(st.sum, f, this.#loc)), part(L.avg, formatCell(st.avg, f, this.#loc)), part(L.min, formatCell(st.min, f, this.#loc)), part(L.max, formatCell(st.max, f, this.#loc)));
      }
    } else {
      // El conteo de filas va arriba, con los filtros (`#countEl`); aquí quedan los totales.
      for (const c of this.#columns) if (colType(c) === "money" && this.#totals[c.key] !== undefined) parts.push(part(`${L.total} ${c.label}`, formatCell(this.#totals[c.key], c, this.#loc)));
    }
    this.#foot!.hidden = !parts.length;
    this.#foot!.replaceChildren(...parts);
  }

  // ---------------------------------------------------------------- cabeceras

  #onHeadClick(e: MouseEvent): void {
    const t = e.target as Element;
    const fb = t.closest<HTMLElement>("[data-filter]");
    if (fb) return void this.#toggleFilter(this.#columns[Number(fb.dataset.filter)]?.key ?? "");
    const s = t.closest<HTMLElement>("[data-sort]");
    if (!s) return;
    const c = this.#columns[Number(s.dataset.sort)];
    const cur = this.#sort?.key === c.key ? this.#sort.dir : 0;
    this.#sort = cur === 0 ? { key: c.key, dir: 1 } : cur === 1 ? { key: c.key, dir: -1 } : null;
    this.#refilter(true, "order");
  }

  /** Lleva el foco a la cabecera de la columna `c` (-1: la casilla de «seleccionar todo»). */
  #focusHead(c: number): void {
    const el = c < 0 ? this.#headCheck : this.#ths[c]?.querySelector<HTMLElement>("[data-sort]");
    (el ?? this.#headCheck)?.focus();
  }

  /** Teclado en la fila de cabeceras (patrón grid de la APG; la tabla es una sola parada de Tab y
   *  Tab sale de ella): ←/→, Inicio y Fin recorren las cabeceras; ↓ vuelve a las celdas; Enter o
   *  Espacio ordenan (es un botón); Alt+↓ abre el filtro; Ctrl+←/→ cambia el ancho (con Mayús, de a
   *  más) y Supr lo devuelve. En el borde de una cabecera (el asa del ancho), las flechas solas. */
  #onHeadKey(e: KeyboardEvent): void {
    const t = e.target as HTMLElement;
    const th = t.closest<HTMLElement>(".nx-grid__th");
    if (!th) return;
    const ci = this.#ths.indexOf(th);
    const col = this.#columns[ci];
    const rtl = getComputedStyle(this).direction === "rtl";
    const horiz = e.key === "ArrowLeft" || e.key === "ArrowRight";
    const done = () => {
      e.preventDefault();
      e.stopPropagation();
    };
    if (col && ((horiz && (e.ctrlKey || e.metaKey || t.matches("[data-resize]"))) || e.key === "Delete" || e.key === "Backspace")) {
      done();
      const step = (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 64 : 16) * (rtl ? -1 : 1);
      return this.#setWidth(col.key, horiz ? this.#widthOf(col) + step : null);
    }
    if (e.key === "ArrowDown" && e.altKey) {
      done();
      if (col) void this.#toggleFilter(col.key);
      return;
    }
    const first = this.#headCheck ? -1 : 0;
    const last = this.#ths.length - 1;
    let to: number;
    if (horiz) to = ci + ((e.key === "ArrowRight") !== rtl ? 1 : -1);
    else if (e.key === "Home") to = first;
    else if (e.key === "End") to = last;
    else if (e.key === "ArrowDown" && !e.ctrlKey && !e.metaKey) {
      done();
      if (!this.#count()) return;
      this.#scroll!.focus({ preventScroll: true });
      return this.#moveTo({ r: 0, c: Math.max(0, ci) }, false);
    } else return;
    done();
    this.#focusHead(Math.max(first, Math.min(last, to)));
  }

  // ---------------------------------------------------------------- filtro por columna

  /** Si la columna lleva embudo (las de `filter: false`, no). */
  #filterable(c: GridColumn): boolean {
    return c.filter !== false;
  }

  /** Qué filtro lleva una columna. Lo fuerza `filter`; si no, sale del tipo y, en el texto, de
   *  cuántos valores distintos tiene (se mira al abrirlo, no en cada pintado). */
  #kind(c: GridColumn): FilterKind {
    if (c.filter) return c.filter;
    if (isNumeric(c)) return "range";
    if (colType(c) === "date") return "date";
    if (c.options || colType(c) === "status") return "list";
    if (this.#server) return this.#facetList.some((f) => f.key === c.key) ? "list" : "text";
    return this.#facetCols.includes(c) || facetColumns([c], this.#all).length ? "list" : "text";
  }

  /** Como `#loadViews`: una carga que falla no se recuerda, el siguiente intento la repite. */
  #loadPanel(): Promise<FilterPanel> {
    return (this.#panelLoad ??= import("./grid-filter").then(
      (m) => (this.#panel = new m.FilterPanel(this.#filterHost())),
      (err) => {
        this.#panelLoad = undefined;
        throw err;
      },
    ));
  }

  /** El embudo es un interruptor: abre el filtro de la columna, o lo cierra si ya estaba abierto. */
  async #toggleFilter(key: string, anchor?: HTMLElement): Promise<void> {
    const col = this.#cols.find((c) => c.key === key);
    if (!col || !this.#filterable(col)) return;
    try {
      (await this.#loadPanel()).toggle(col, this.#thOf(key) ?? anchor ?? this.#chips ?? null);
    } catch (err) {
      console.warn("[nx-grid] no se pudo cargar el filtro", err);
    }
  }

  /** La cabecera de una columna, si se ve. */
  #thOf(key: string): HTMLElement | undefined {
    return this.#ths[this.#columns.findIndex((c) => c.key === key)];
  }

  /** Las filas que pasan todos los filtros menos los de una columna (una columna nunca se cuenta a
   *  sí misma). */
  #others(key: string): GridRow[] {
    return applyFilters(
      this.#base,
      this.#filters.filter((f) => f.key !== key),
      this.accents,
    );
  }

  /** Reemplaza los filtros de una columna. En el servidor se espera a que la persona termine de
   *  elegir (arrastrar un rango no pide una página por cada paso). */
  #setColumn(key: string, next: GridFilter[]): void {
    const filters = withColumn(this.#filters, key, next);
    if (!this.#server) return this.#setFilters(filters);
    this.#filters = filters;
    this.#paintChrome();
    clearTimeout(this.#wait);
    this.#wait = setTimeout(() => {
      this.#wait = undefined;
      this.#refilter(true);
    }, SERVER_WAIT);
  }

  #filterHost(): FilterHost {
    const self = this;
    return {
      el: this,
      get labels() {
        return self.#labels;
      },
      get loc() {
        return self.#loc;
      },
      get filters() {
        return self.#filters;
      },
      get server() {
        return self.#server;
      },
      get accents() {
        return self.accents;
      },
      // Lo que dejó la búsqueda: el panel cuenta y dibuja sus barras sobre eso.
      get all() {
        return self.#base;
      },
      get version() {
        return self.#dataV;
      },
      kind: (c) => this.#kind(c),
      set: (key, next) => this.#setColumn(key, next),
      facet: (key) => this.#facetList.find((f) => f.key === key),
      hist: (key) => this.#hist.get(key),
      left: () => (this.#server ? { n: this.#total, total: null } : { n: this.#filtered.length, total: this.#all.length }),
      funnel: (key) => this.#head?.querySelector<HTMLElement>(`[data-filter="${this.#columns.findIndex((c) => c.key === key)}"]`) ?? null,
      back: () => this.#scroll?.focus({ preventScroll: true }),
    };
  }

  /** La columna de una celda de datos, si se puede filtrar desde ella. */
  #filterCol(p: Pos): GridColumn | null {
    const it = this.#itemAt(p.r);
    const col = this.#columns[p.c];
    return it && "r" in it && col && this.#filterable(col) ? col : null;
  }

  /** Si una celda de datos tiene menú: filtros de su columna o acciones de su fila. */
  #menuFor(p: Pos): boolean {
    const it = this.#itemAt(p.r);
    return !!this.#filterCol(p) || (!!it && "r" in it && this.#rowActions(it.r).length > 0);
  }

  /** El menú de una celda: las acciones de la fila y «Solo Cali», «Desde $ 5.000.000»… */
  async #cellMenu(p: Pos, x: number, y: number): Promise<void> {
    const col = this.#filterCol(p);
    const it = this.#itemAt(p.r);
    if (!it || !("r" in it)) return;
    const acts = this.#rowActions(it.r).map(({ a, url }) => ({ label: a.label, danger: a.tone === "danger", run: () => this.#runAction(p.r, a, url) }));
    if (!col && !acts.length) return;
    try {
      (await this.#loadPanel()).menu(col, col ? it.r[col.key] : undefined, x, y, acts);
    } catch (err) {
      console.warn("[nx-grid] no se pudo cargar el filtro", err);
    }
  }

  // ---------------------------------------------------------------- hoja de cálculo

  #posOf(target: EventTarget | null): Pos | null {
    const cell = (target as Element | null)?.closest?.<HTMLElement>("[data-c]");
    const row = cell?.parentElement;
    if (!cell || !row?.dataset.r) return null;
    // En la lista, la fila entera es una celda: la columna activa es la del título.
    if (this.#list) return { r: Number(row.dataset.r), c: Math.max(0, this.#columns.indexOf(this.#listSlots()?.title as GridColumn)) };
    return { r: Number(row.dataset.r), c: Number(cell.dataset.c) };
  }

  #clampSel(): void {
    const n = Math.max(0, this.#count() - 1);
    const m = Math.max(0, this.#columns.length - 1);
    const clamp = (p: Pos) => ({ r: Math.min(p.r, n), c: Math.min(p.c, m) });
    this.#act = clamp(this.#act);
    this.#anchor = clamp(this.#anchor);
  }

  #onPointerDown(e: PointerEvent): void {
    this.#touch = e.pointerType !== "mouse";
    this.#tap = null;
    if (e.button !== 0 || (this.#editing && e.target === this.#editing.input)) return;
    // La columna de acciones no es una celda que se marque: el foco se queda en la tabla (el botón
    // o el enlace reciben igual su clic) y su fila pasa a ser la activa.
    const acts = (e.target as Element).closest?.<HTMLElement>(".nx-grid__actions");
    if (acts) {
      e.preventDefault();
      this.#scroll!.focus({ preventScroll: true });
      const r = Number(acts.closest<HTMLElement>("[data-r]")?.dataset.r);
      if (Number.isFinite(r) && this.#itemAt(r)) {
        this.#act = this.#anchor = { r, c: this.#act.c };
        this.#paintSel();
      }
      return;
    }
    const p = this.#posOf(e.target);
    if (!p) return;
    e.preventDefault();
    // La celda activa de una tabla que aún no tiene el foco (recién abierta) no la eligió nadie.
    const had = document.activeElement === this.#scroll;
    this.#scroll!.focus({ preventScroll: true });
    const it = this.#itemAt(p.r);
    // En la lista, el renglón del grupo se pliega tocándolo en cualquier parte.
    if (it && "g" in it && (this.#list || (e.target as Element).closest(".nx-grid__chev, .nx-grid__g-label"))) {
      this.#act = this.#anchor = p;
      return this.#toggleGroup(p.r);
    }
    // En la lista no hay rangos ni segundo toque: el clic abre la fila (ver el `click` de las filas).
    if (this.#list) {
      this.#act = this.#anchor = p;
      return this.#paintSel();
    }
    const { r0, r1, c0, c1 } = this.#range();
    if (this.#touch && had && r0 === p.r && r1 === p.r && c0 === p.c && c1 === p.c) this.#tap = p;
    this.#act = p;
    if (!e.shiftKey) this.#anchor = p;
    this.#paintSel();
    // Arrastrar para marcar un rango, solo con el mouse: con el dedo, arrastrar desplaza la tabla (y
    // el navegador cierra con `pointercancel`, no con `pointerup`).
    if (this.#touch) return;
    this.#dragging = true;
    const end = () => {
      this.#dragging = false;
      document.removeEventListener("pointerup", end);
      document.removeEventListener("pointercancel", end);
    };
    document.addEventListener("pointerup", end);
    document.addEventListener("pointercancel", end);
  }

  #toggleGroup(r: number): void {
    const it = this.#itemAt(r);
    if (!it || !("g" in it)) return;
    this.#settle();
    if (!this.#collapsed.delete(it.g.key)) this.#collapsed.add(it.g.key);
    this.#flatten();
    this.#scroll!.setAttribute("aria-rowcount", String(this.#count() + 1));
    this.#footDirty = true;
    this.#paintRows(true);
  }

  #onKey(e: KeyboardEvent): void {
    if (e.target !== this.#scroll) return;
    const n = this.#count();
    const m = this.#columns.length;
    const mod = e.ctrlKey || e.metaKey;
    let { r, c } = this.#act;
    // ↑ desde la primera fila (o cualquier flecha sin filas) sube a las cabeceras (la lista no tiene).
    if (m && !this.#list && !e.altKey && ((e.key === "ArrowUp" && !mod && !e.shiftKey && r === 0) || (!n && e.key.startsWith("Arrow")))) {
      e.preventDefault();
      return this.#focusHead(Math.min(c, m - 1));
    }
    if (!n || !m) return;
    if (this.#list) return this.#onListKey(e, n);
    const it = this.#itemAt(r);
    const page = Math.max(1, Math.floor((this.#scroll!.clientHeight - this.#head!.offsetHeight) / this.#rowH) - 1);
    // Ctrl+Z deshace; Ctrl+Y o Ctrl+Mayús+Z rehace. (La tabla lo atiende: los avisos de la página no.)
    if (mod && (e.key.toLowerCase() === "z" || e.key.toLowerCase() === "y")) {
      e.preventDefault();
      if (e.key.toLowerCase() === "y" || e.shiftKey) this.redo();
      else this.undo();
      return;
    }
    // Alt+↓ abre el filtro de la columna activa; Mayús+F10 (o la tecla de menú), el de la celda.
    if (e.altKey && e.key === "ArrowDown") {
      e.preventDefault();
      return void this.#toggleFilter(this.#columns[c]?.key ?? "");
    }
    if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
      e.preventDefault();
      const rect = this.#cell(this.#act)?.getBoundingClientRect();
      if (this.#menuFor(this.#act)) void this.#cellMenu(this.#act, rect?.left ?? 0, rect?.bottom ?? 0);
      return;
    }
    // Ctrl+Mayús+: (Ctrl+: o Ctrl+;, como en Excel) pone la hora de ahora en las celdas de hora
    // del rango (un solo paso para deshacer).
    if (mod && (e.key === ":" || e.key === ";")) {
      e.preventDefault();
      return this.#fillNow();
    }
    if (mod && e.key.toLowerCase() === "a") {
      e.preventDefault();
      this.#anchor = { r: 0, c: 0 };
      this.#act = { r: n - 1, c: m - 1 };
      return this.#paintSel();
    }
    switch (e.key) {
      case "ArrowDown":
        r = mod ? n - 1 : r + 1;
        break;
      case "ArrowUp":
        r = mod ? 0 : r - 1;
        break;
      case "ArrowRight":
      case "ArrowLeft": {
        const rtl = getComputedStyle(this).direction === "rtl";
        const d = (e.key === "ArrowRight") !== rtl ? 1 : -1;
        c = mod ? (d > 0 ? m - 1 : 0) : c + d;
        break;
      }
      case "Home":
        c = 0;
        if (mod) r = 0;
        break;
      case "End":
        c = m - 1;
        if (mod) r = n - 1;
        break;
      case "PageDown":
        r += page;
        break;
      case "PageUp":
        r -= page;
        break;
      case "Tab":
        return;
      case "Escape":
        this.#anchor = this.#act;
        return this.#paintSel();
      case "Delete":
      case "Backspace":
        e.preventDefault();
        return this.#clearRange();
      case "Enter":
      case "F2":
      case " ":
        if (it && "g" in it && e.key !== "F2") {
          e.preventDefault();
          return this.#toggleGroup(r);
        }
        if (e.key === " " && this.selectable) {
          e.preventDefault();
          return this.#pick(r, !this.#picked.has(it && "r" in it ? (this.#ids.get(it.r) ?? "") : ""), e.shiftKey);
        }
        if (e.key !== " ") {
          e.preventDefault();
          if (!this.#startEdit() && e.key === "Enter") this.#openRow();
          return;
        }
      // falls through
      default:
        if (e.key.length === 1 && !mod && !e.altKey) {
          e.preventDefault();
          this.#startEdit(e.key);
        }
        return;
    }
    e.preventDefault();
    this.#moveTo({ r: Math.max(0, Math.min(n - 1, r)), c: Math.max(0, Math.min(m - 1, c)) }, e.shiftKey);
  }

  /** El teclado en la lista (una sola parada de Tab, como la tabla): ↑/↓, Re Pág/Av Pág, Inicio y
   *  Fin recorren las filas; Enter abre la fila (o pliega su grupo); Espacio la marca (con
   *  `selectable`) o pliega el grupo; la tecla de menú abre el de la fila. Sin rangos, sin edición
   *  ni borrado: la lista no tiene celdas. */
  #onListKey(e: KeyboardEvent, n: number): void {
    const mod = e.ctrlKey || e.metaKey;
    let r = this.#act.r;
    const it = this.#itemAt(r);
    const page = Math.max(1, Math.floor(this.#scroll!.clientHeight / LIST_H) - 1);
    if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
      e.preventDefault();
      const rect = this.#cell(this.#act)?.getBoundingClientRect();
      if (this.#menuFor(this.#act)) void this.#cellMenu(this.#act, rect?.left ?? 0, rect?.bottom ?? 0);
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        r = mod ? n - 1 : r + 1;
        break;
      case "ArrowUp":
        r = mod ? 0 : r - 1;
        break;
      case "PageDown":
        r += page;
        break;
      case "PageUp":
        r -= page;
        break;
      case "Home":
        r = 0;
        break;
      case "End":
        r = n - 1;
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (it && "g" in it) return this.#toggleGroup(r);
        if (e.key === "Enter") return this.#openRow();
        if (this.selectable && it) this.#pick(r, !this.#picked.has(this.#ids.get(it.r) ?? ""), e.shiftKey);
        return;
      default:
        return;
    }
    e.preventDefault();
    this.#moveTo({ r: Math.max(0, Math.min(n - 1, r)), c: this.#act.c }, false);
  }

  /** Un clic (o un toque) en la lista abre la fila: emite `nx-grid-open` o, si el renglón es un
   *  enlace, lo sigue el navegador. Con algo seleccionado, la marca o desmarca, como en el correo
   *  del celular. El segundo clic de un doble clic no la abre otra vez. */
  #listClick(e: MouseEvent): void {
    const t = e.target as Element;
    const p = this.#posOf(t);
    const it = p ? this.#itemAt(p.r) : null;
    if (!p || !it || "g" in it) return;
    if (this.selectable && this.#picked.size) {
      e.preventDefault();
      return this.#pick(p.r, !this.#picked.has(this.#ids.get(it.r) ?? ""), e.shiftKey);
    }
    if (e.detail > 1) {
      if (t.closest("a")) e.preventDefault();
      return;
    }
    if (t.closest("a.nx-grid__link")) return;
    this.#act = this.#anchor = p;
    this.#openRow();
  }

  /** Marca o desmarca la fila `r`; con Mayús, todo el tramo desde la última marcada. */
  #pick(r: number, on: boolean, range: boolean): void {
    const from = range && this.#lastPick >= 0 ? Math.min(this.#lastPick, r) : r;
    const to = range && this.#lastPick >= 0 ? Math.max(this.#lastPick, r) : r;
    for (let i = from; i <= to; i++) {
      const it = this.#itemAt(i);
      const id = it && "r" in it ? this.#ids.get(it.r) : undefined;
      if (id) on ? this.#picked.add(id) : this.#picked.delete(id);
    }
    this.#lastPick = r;
    this.#paintPicked(true);
  }

  /** Todas las filas filtradas (en el servidor, las cargadas), o ninguna. */
  #pickAll(on: boolean): void {
    if (!on) this.#picked.clear();
    else for (const r of this.#server ? this.#byId.values() : this.#filtered) this.#picked.add(this.#ids.get(r)!);
    this.#paintPicked(true);
  }

  #paintPicked(emit: boolean): void {
    if (!this.#built) return;
    const n = this.#picked.size;
    const L = this.#labels;
    for (const row of this.#rowsEl!.children as HTMLCollectionOf<HTMLElement>) {
      const box = row.querySelector<HTMLInputElement>("input[data-pick]");
      const it = this.#itemAt(Number(row.dataset.r));
      const on = !!it && "r" in it && this.#picked.has(this.#ids.get(it.r) ?? "");
      if (box) box.checked = on;
      row.classList.toggle("is-picked", on);
      if (this.selectable) row.setAttribute("aria-selected", String(on));
    }
    const pool = this.#server ? this.#byId.size : this.#filtered.length;
    if (this.#headCheck) {
      this.#headCheck.checked = n > 0 && n >= pool;
      this.#headCheck.indeterminate = n > 0 && n < pool;
      this.#headCheck.setAttribute("aria-label", this.#fmt(L.selectAll, { n: this.#loc.number(pool) }));
    }
    if (n) this.setAttribute("data-selection", String(n));
    else this.removeAttribute("data-selection");
    this.#selbar!.hidden = !n;
    const [count, all, none] = this.#selbar!.children as HTMLCollectionOf<HTMLElement>;
    count.textContent = n === 1 ? L.selectedOne : this.#fmt(L.selected, { n: this.#loc.number(n) });
    all.hidden = n >= pool;
    all.textContent = this.#fmt(L.selectAll, { n: this.#loc.number(pool) });
    none.textContent = L.clearSelection;
    if (emit) this.#emit("nx-grid-selection", { ids: this.selected, count: n });
  }

  /** `nx-grid-open`: la persona quiere ver el detalle de la fila activa. */
  #openRow(): void {
    const it = this.#itemAt(this.#act.r);
    if (!it || "g" in it) return;
    // Una fila con enlace (`href`) se abre siguiéndolo: el mismo clic que haría la persona.
    const link = this.#rowLink(this.#act);
    if (link) return void link.click();
    this.#emit("nx-grid-open", { id: this.#ids.get(it.r), row: it.r, key: this.#columns[this.#act.c]?.key, origin: this.#cell(this.#act) });
  }

  /** El enlace de una fila: el de la columna activa si lo tiene, si no el de la primera columna `href`
   *  con dirección. */
  #rowLink(p: Pos): HTMLAnchorElement | null {
    const it = this.#itemAt(p.r);
    if (!it || !("r" in it)) return null;
    for (const ci of [p.c, ...this.#columns.keys()]) {
      const c = this.#columns[ci];
      if (!c?.href || !safeHref(it.r[c.href])) continue;
      // Una celda vacía no pinta el enlace: se prueba con la siguiente columna `href`.
      const a = this.#cell({ r: p.r, c: ci })?.querySelector<HTMLAnchorElement>("a.nx-grid__link");
      if (a) return a;
    }
    return null;
  }

  #moveTo(p: Pos, extend: boolean): void {
    this.#act = p;
    if (!extend) this.#anchor = p;
    this.#reveal();
    this.#paintSel();
  }

  /** Lleva la celda activa a la vista (bajo la cabecera fija). */
  #reveal(): void {
    this.#scrollTo(this.#act.r);
    this.#paintRows();
    this.#cell(this.#act)?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }

  /** Desplaza lo justo para que la fila `r` quede a la vista. */
  #scrollTo(r: number): void {
    const s = this.#scroll!;
    const k = this.#ratio();
    const rh = this.#rowH;
    const top = r * rh;
    const at = s.scrollTop * k;
    const vh = s.clientHeight - this.#head!.offsetHeight;
    if (top < at) s.scrollTop = top / k;
    else if (vh > 0 && top + rh > at + vh) s.scrollTop = (top + rh - vh) / k;
  }

  #cell(p: Pos): HTMLElement | null {
    const row = this.#rowsEl!.querySelector<HTMLElement>(`[data-r="${p.r}"]`);
    return [...((row?.children ?? []) as HTMLCollectionOf<HTMLElement>)].find((x) => Number(x.dataset.c) <= p.c && p.c <= Number(x.dataset.to ?? x.dataset.c)) ?? null;
  }

  /** Empieza a editar la celda activa; `false` si no es editable. */
  #startEdit(initial?: string): boolean {
    const { r, c } = this.#act;
    const it = this.#itemAt(r);
    const col = this.#columns[c];
    // La lista no edita: la fila se abre y se edita donde la app la muestre.
    if (this.#list || !it || "g" in it || !col?.editable) return false;
    this.#anchor = this.#act;
    this.#reveal();
    this.#paintSel();
    const cell = this.#cell(this.#act);
    if (!cell) return false;
    const time = colType(col) === "time";
    const input = h("input", { class: "nx-grid__input", "aria-label": col.label, autocomplete: "off", inputmode: isNumeric(col) ? "decimal" : time ? "numeric" : null, placeholder: time ? "hh:mm" : null });
    const text = this.#inputText(it.r[col.key], col);
    input.value = initial ?? text;
    const ed: Editing = { r, c, key: col.key, row: it.r, id: this.#ids.get(it.r) ?? "", text: initial === undefined ? text : null, input, quick: initial !== undefined };
    this.#editing = ed;
    cell.classList.add("is-editing");
    cell.replaceChildren(input);
    if (col.options) {
      ed.list = h("datalist", { id: `${this.#uid}-dl` }, ...col.options.map((o) => h("option", { value: o.label ?? o.value })));
      input.setAttribute("list", ed.list.id);
      cell.append(ed.list);
    }
    input.addEventListener("input", () => {
      input.removeAttribute("aria-invalid");
      if (time) this.#paintTimePop();
    });
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      const arrows: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      // En una celda de hora, Ctrl+: escribe la de ahora; una hora que no se entiende no deja salir
      // con Enter, Tab ni las flechas: el campo se queda y dice cómo escribirla.
      if (time && (e.ctrlKey || e.metaKey) && (e.key === ":" || e.key === ";")) {
        e.preventDefault();
        input.value = clockTime(this.#now());
        input.removeAttribute("aria-invalid");
        this.#paintTimePop();
        return;
      }
      const leaving = e.key === "Enter" || e.key === "Tab" || (ed.quick && !!arrows[e.key]);
      if (time && leaving && parseInput(input.value, col, this.#loc, () => this.#now(), this.#around(ed.row, col)) === undefined) {
        e.preventDefault();
        input.setAttribute("aria-invalid", "true");
        if (this.#live) this.#live.textContent = this.#labels.timeInvalid;
        return;
      }
      if (e.key === "Escape") this.#endEdit(false);
      else if (e.key === "Enter") this.#endEdit(true, e.shiftKey ? -1 : 1, 0);
      else if (e.key === "Tab") this.#endEdit(true, 0, e.shiftKey ? -1 : 1);
      else if (ed.quick && arrows[e.key]) this.#endEdit(true, ...arrows[e.key]);
      else return;
      e.preventDefault();
    });
    input.addEventListener("blur", () => {
      // Mientras el campo pasa a la fila repintada (ver `#mountEdit`), sacarlo del DOM no es salir.
      if (this.#editing === ed && !this.#moving) this.#endEdit(true);
    });
    input.focus();
    if (!ed.quick) input.select();
    if (time) this.#showTimePop();
    return true;
  }

  /** El paso con hora anterior y el siguiente de una celda en su proceso (para leer la hora). */
  #around(row: GridRow, col: GridColumn, values?: Record<string, unknown>) {
    return stepsAround(row, this.#stepsOf(col), col, values);
  }

  /** «2:00 p. m.»: la hora en 12 horas, como la dice el locale (para confirmar de un vistazo). */
  #h12(t: string): string {
    try {
      return new Intl.DateTimeFormat(this.#loc.locale, { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "UTC" }).format(Date.UTC(2000, 0, 1, Number(t.slice(0, 2)), Number(t.slice(3, 5))));
    } catch {
      return "";
    }
  }

  /** «20 min», «1 h 30 min», en el locale. */
  #duration(min: number): string {
    const unit = (u: "hour" | "minute", n: number) => {
      try {
        return new Intl.NumberFormat(this.#loc.locale, { style: "unit", unit: u, unitDisplay: "short" }).format(n);
      } catch {
        return `${n} ${u === "hour" ? "h" : "min"}`;
      }
    };
    const hrs = Math.floor(min / 60);
    const m = min % 60;
    return [hrs ? unit("hour", hrs) : "", m || !hrs ? unit("minute", m) : ""].filter(Boolean).join(" ");
  }

  /** Abre el recuadro de la hora bajo la celda que se escribe. Es un popover (capa de arriba) si el
   *  navegador lo tiene; si no, un elemento fijo. Sus botones no le quitan el foco al campo. */
  #showTimePop(): void {
    const ed = this.#editing;
    if (!ed) return;
    let pop = this.#timePop;
    if (!pop) {
      pop = this.#timePop = h(
        "div",
        { class: "nx-grid__time", id: `${this.#uid}-time`, "data-nx-ephemeral": "" },
        h("p", { class: "nx-grid__time-ctx" }),
        h("p", { class: "nx-grid__time-read", id: `${this.#uid}-time-read` }, h("strong"), h("span")),
        h("p", { class: "nx-grid__time-note", id: `${this.#uid}-time-note` }),
        h("span", { class: "nx-grid__time-rule", "aria-hidden": "true" }, h("span"), h("i", { class: "nx-grid__time-me" })),
        h("span", { class: "nx-grid__time-acts" }, h("button", { type: "button", class: "nx-grid__btn is-now", "data-time": "now", title: "Ctrl + :" }), h("button", { type: "button", class: "nx-grid__btn", "data-time": "clear" })),
      );
      if (typeof pop.showPopover === "function") pop.setAttribute("popover", "manual");
      else pop.hidden = true;
      const keep = (e: Event) => e.preventDefault();
      pop.addEventListener("pointerdown", keep);
      pop.addEventListener("mousedown", keep);
      pop.addEventListener("click", (e) => {
        const b = (e.target as Element).closest<HTMLElement>("[data-time]");
        const cur = this.#editing;
        if (!b || !cur) return;
        cur.input.value = b.dataset.time === "now" ? clockTime(this.#now()) : "";
        this.#endEdit(true, 0, 0);
      });
    }
    // En la capa de arriba (popover) puede ir dentro de la tabla; sin popover va en `body`: la tabla
    // es un contenedor (`container-type`) y un `fixed` dentro de ella se ubicaría respecto a ella.
    const home = pop.hasAttribute("popover") ? this : document.body;
    if (pop.parentNode !== home) home.append(pop);
    ed.input.setAttribute("aria-describedby", `${pop.id}-read ${pop.id}-note`);
    if (!pop.hasAttribute("data-open")) {
      pop.toggleAttribute("data-open", true);
      if (pop.hasAttribute("popover")) pop.showPopover();
      else pop.hidden = false;
      addEventListener("resize", this.#placeTimePop);
      addEventListener("scroll", this.#placeTimePop, { capture: true, passive: true });
    }
    this.#paintTimePop();
    this.#placeTimePop();
  }

  #hideTimePop(): void {
    const pop = this.#timePop;
    if (!pop?.hasAttribute("data-open")) return;
    pop.removeAttribute("data-open");
    if (pop.hasAttribute("popover")) {
      try {
        pop.hidePopover();
      } catch {
        /* ya estaba cerrado (salió del DOM) */
      }
    } else pop.hidden = true;
    removeEventListener("resize", this.#placeTimePop);
    removeEventListener("scroll", this.#placeTimePop, { capture: true });
  }

  /** Bajo la celda (o encima, si abajo no cabe), sin salirse de la ventana. Si la celda queda fuera
   *  de la tabla al desplazarse, el recuadro se esconde hasta que vuelva. */
  #placeTimePop = (): void => {
    const ed = this.#editing;
    const pop = this.#timePop;
    if (!ed || !pop?.hasAttribute("data-open")) return;
    const cell = this.#cell({ r: ed.r, c: ed.c });
    if (!cell) return;
    const c = cell.getBoundingClientRect();
    const box = this.#scroll!.getBoundingClientRect();
    pop.style.visibility = c.bottom > box.top && c.top < box.bottom && c.right > box.left && c.left < box.right ? "" : "hidden";
    const vw = document.documentElement.clientWidth || innerWidth;
    const x = Math.max(8, Math.min(c.left, vw - pop.offsetWidth - 8));
    let y = c.bottom + 4;
    if (y + pop.offsetHeight > innerHeight - 8 && c.top - pop.offsetHeight - 4 > 8) y = c.top - pop.offsetHeight - 4;
    pop.style.left = `${x}px`;
    pop.style.top = `${y}px`;
  };

  /** Lo que dice el recuadro mientras se escribe: la fila y el paso, la hora que se entendió (y en
   *  12 horas), por qué (de la tarde por el orden, «+20», «hace 10») o qué no cuadra, y la regla del
   *  día con los demás pasos, el tramo donde debería caer y la hora de ahora. */
  #paintTimePop(): void {
    const ed = this.#editing;
    const pop = this.#timePop;
    const col = ed && this.#cols.find((c) => c.key === ed.key);
    if (!ed || !pop?.hasAttribute("data-open") || !col) return;
    const L = this.#labels;
    const now = this.#now();
    const around = this.#around(ed.row, col);
    const res = readTime(ed.input.value, { ...around, now: () => now });
    const [where, read, note, rule, acts] = pop.children as HTMLCollectionOf<HTMLElement>;
    const steps = this.#stepsOf(col);
    const at = steps.indexOf(col);
    // La fila se nombra por su primera columna (la que la identifica, como en la tabla).
    const first = this.#columns.find((c) => c !== col && c.type !== "timeline");
    const name = first ? formatCell(ed.row[first.key], first, this.#loc) : "";
    where.replaceChildren(...(name ? [h("strong", null, name), " · "] : []), at >= 0 ? `${at + 1}. ${col.label}` : col.label);
    const warn = res.kind === "ok" && !!res.warn && res.warn !== "future";
    pop.dataset.state = res.kind === "ok" ? (warn ? "warn" : "ok") : res.kind === "bad" ? "bad" : "empty";
    read.firstElementChild!.textContent = res.kind === "ok" ? res.value : "--:--";
    read.lastElementChild!.textContent = res.kind === "ok" ? this.#h12(res.value) : "";
    const had = ed.row[ed.key] !== null && ed.row[ed.key] !== undefined && ed.row[ed.key] !== "";
    const said: string[] = [];
    let tone = "";
    if (res.kind === "empty" || res.kind === "partial") said.push(res.kind === "empty" && had ? L.timeEmpty : L.timeHint);
    else if (res.kind === "bad") {
      said.push(res.why === "noPrev" ? L.timeNoPrev : L.timeInvalid);
      tone = "bad";
    } else {
      const p = around.prev;
      const n = around.next;
      if (res.how === "now") said.push(L.timeIsNow);
      else if (res.how === "afternoon" && p) said.push(this.#fmt(L.timeAfternoon, { step: p.label, time: p.value }));
      else if (res.how === "after" && p) said.push(this.#fmt(L.timeAfter, { d: this.#duration(res.minutes ?? 0), step: p.label, time: p.value }));
      else if (res.how === "ago") said.push(this.#fmt(L.timeAgo, { d: this.#duration(res.minutes ?? 0) }));
      if (res.how === "afternoon") tone = "inferred";
      if (res.warn === "beforePrev" && p) said.push(this.#fmt(L.timeBeforePrev, { step: p.label, time: p.value }));
      else if (res.warn === "afterNext" && n) said.push(this.#fmt(L.timeAfterNext, { step: n.label, time: n.value }));
      else if (res.warn === "future") said.push(this.#fmt(L.timeFuture, { time: clockTime(now) }));
      if (res.warn) tone = "warn";
    }
    note.textContent = said.join(" ");
    if (tone) note.dataset.tone = tone;
    else delete note.dataset.tone;
    // La regla: lo fijo se rehace; el punto de la hora escrita es el mismo nodo (se desliza).
    const scale = this.#hoursOf(col);
    const nowMin = minOf(clockTime(now));
    const layer: HTMLElement[] = [h("i", { class: "nx-grid__tl-track" })];
    if (steps.length) {
      const a = around.prev ? minOf(around.prev.value) : scale[0];
      const b = around.next ? minOf(around.next.value) : Math.max(nowMin, a);
      layer.push(h("i", { class: "nx-grid__time-band", style: `--_x:${this.#at(a, scale)};--_to:${this.#at(b, scale)}` }));
      for (const s of steps) {
        const v = ed.row[s.key];
        if (s !== col && isTime(v)) layer.push(h("i", { class: "nx-grid__time-dot", style: `--_x:${this.#at(minOf(v), scale)}` }));
      }
    }
    for (let m = Math.ceil(scale[0] / 60 / TICK_H) * TICK_H * 60; m < scale[1]; m += TICK_H * 60) if (m > scale[0]) layer.push(h("span", { style: `--_x:${this.#at(m, scale)}` }, String(m / 60).padStart(2, "0")));
    layer.push(h("i", { class: "nx-grid__tl-now", style: `--_x:${this.#at(nowMin, scale)}` }));
    rule.firstElementChild!.replaceChildren(...layer);
    const me = rule.lastElementChild as HTMLElement;
    me.hidden = res.kind !== "ok";
    me.classList.toggle("is-warn", warn);
    if (res.kind === "ok") me.style.setProperty("--_x", this.#at(minOf(res.value), scale));
    const [nowBtn, clearBtn] = acts.children as HTMLCollectionOf<HTMLButtonElement>;
    nowBtn.textContent = this.#fmt(L.timeNowButton, { time: clockTime(now) });
    clearBtn.textContent = L.timeClear;
    clearBtn.hidden = !had;
  }

  /** El texto con que el campo abre un valor (y que, sin tocarlo, no cambia nada al salir). */
  #inputText(v: unknown, col: GridColumn): string {
    return v === null || v === undefined ? "" : colType(col) === "status" ? formatCell(v, col, this.#loc) : isNumeric(col) && num(v) !== null ? this.#editText(num(v)!) : String(v);
  }

  /** Un número como texto que el campo vuelve a leer igual con el locale de la tabla: sin separador
   *  de miles y con su signo decimal («0,125» en es-CO). `String(0.125)` en es-CO se leía como miles:
   *  abrir la celda y salir sin tocarla la dejaba en 125. */
  #editText(n: number): string {
    let t = String(n);
    if (/e/i.test(t)) t = n.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 20 });
    return this.#loc.number(1.5).includes(",") ? t.replace(".", ",") : t;
  }

  /** Una edición abierta se guarda ya: antes de lo que no puede seguirla (otra consulta al servidor,
   *  otro `source` o `row-key`) o de una acción que la persona hace desde fuera del campo. */
  #settle(): void {
    if (this.#editing) this.#endEdit(true, 0, 0, false);
  }

  /** Cambiaron los datos con una edición abierta (filas nuevas, filtros, orden, búsqueda, columnas):
   *  una tabla que se refresca sola no le puede guardar a la persona lo que lleva escrito a medias.
   *  Si su fila sigue en la tabla (el mismo id real, o el mismo objeto si el id es la posición) y su
   *  columna se ve y se edita, el campo se queda con lo escrito y pasa al lugar nuevo de la fila.
   *  Si no se ve (quedó filtrada, en un grupo cerrado o en una columna escondida), lo escrito se
   *  guarda en su registro; si el registro o la columna ya no están, se descarta y se anuncia
   *  (`labels.editLost`). `false` si la edición terminó. */
  #track(ed: Editing): boolean {
    const cur = this.#byId.get(ed.id);
    const row = cur && (cur === ed.row || !ed.id.startsWith("#")) ? cur : undefined;
    const col = this.#cols.find((c) => c.key === ed.key);
    const c = this.#columns.findIndex((x) => x.key === ed.key);
    let r = -1;
    if (row && col?.editable && c >= 0) {
      const at = this.#itemAt(ed.r);
      r = at && "r" in at && at.r === row ? ed.r : this.#indexOf(row);
    }
    if (r >= 0) {
      // Sin tocar el campo, el valor nuevo que trajo la app se ve en él: si no, lo que la persona
      // escribiera a partir del viejo pisaría el cambio sin que se enterara.
      const fresh = this.#inputText(row![col!.key], col!);
      if (ed.text !== null && ed.input.value === ed.text && fresh !== ed.text) {
        const { input } = ed;
        const all = input.selectionStart === 0 && input.selectionEnd === input.value.length;
        input.value = ed.text = fresh;
        if (all) input.select();
      }
      ed.row = row!;
      ed.r = r;
      ed.c = c;
      this.#act = this.#anchor = { r, c };
      return true;
    }
    const keep = !!row && !!col?.editable;
    const lost = !keep && ed.input.value !== ed.text;
    this.#endEdit(keep, 0, 0, false);
    // Después del conteo de filas que anuncia el mismo cambio (si no, lo taparía).
    if (lost) queueMicrotask(() => this.#live && (this.#live.textContent = this.#labels.editLost));
    return false;
  }

  /** Dónde está una fila en la lista que se pinta (-1 si no está, o si su bloque no se ha cargado). */
  #indexOf(row: GridRow): number {
    if (!this.#server) return this.#view.findIndex((it) => "r" in it && it.r === row);
    for (const [b, rows] of this.#blocks) {
      const i = Array.isArray(rows) ? rows.indexOf(row) : -1;
      if (i >= 0) return b * BLOCK + i;
    }
    return -1;
  }

  /** Pone el campo de la edición en su celda, recién repintada, sin perder lo escrito, el cursor ni
   *  el foco. `moved`: la fila cambió de lugar; si la persona está escribiendo, el campo queda a la
   *  vista también en la página (la tabla puede ser más alta que la ventana). */
  #mountEdit(ed: Editing, focused: boolean, moved = false): void {
    const cell = this.#cell({ r: ed.r, c: ed.c });
    if (!cell || cell.contains(ed.input)) return;
    const { input } = ed;
    const sel = [input.selectionStart, input.selectionEnd, input.selectionDirection] as const;
    cell.classList.add("is-editing");
    cell.replaceChildren(input, ...(ed.list ? [ed.list] : []));
    this.#paintTimePop();
    this.#placeTimePop();
    if (!focused) return;
    input.focus({ preventScroll: true });
    if (moved) input.scrollIntoView?.({ block: "nearest", inline: "nearest" });
    try {
      if (sel[0] !== null && sel[1] !== null) input.setSelectionRange(sel[0], sel[1], sel[2] ?? undefined);
    } catch {
      /* un campo sin selección */
    }
  }

  /** Termina la edición. Lo escrito va a la fila que se estaba editando (por su objeto y su id), no a
   *  la que hoy ocupa su lugar; si ya no está (filas nuevas sin esa fila), se descarta. Sin tocar el
   *  campo no se guarda nada. `move`: mover la celda activa (Enter, Tab), o no (se desplazó o
   *  cambiaron los datos). */
  #endEdit(commit: boolean, dr = 0, dc = 0, move = true): void {
    const ed = this.#editing;
    if (!ed) return;
    this.#editing = null;
    this.#hideTimePop();
    const focused = document.activeElement === ed.input;
    const col = this.#cols.find((c) => c.key === ed.key);
    const cur = this.#byId.get(ed.id);
    const row = cur === ed.row || (cur && !ed.id.startsWith("#")) ? cur : undefined;
    if (commit && row && col && ed.input.value !== ed.text) {
      const value = parseInput(ed.input.value, col, this.#loc, () => this.#now(), this.#around(row, col));
      const old = row[col.key];
      // Lo que no se entiende (una hora como «25:00») no se guarda: la celda queda como estaba.
      if (value === undefined) queueMicrotask(() => this.#live && (this.#live.textContent = this.#labels.timeInvalid));
      else if (value !== old && !(value === "" && (old === null || old === undefined))) this.#apply([{ id: ed.id, key: col.key, value, old }]);
    }
    this.#paintRows(true);
    if (!move) {
      if (focused) this.#scroll!.focus({ preventScroll: true });
      return;
    }
    this.#scroll!.focus({ preventScroll: true });
    const n = this.#count();
    const m = this.#columns.length;
    this.#moveTo({ r: Math.max(0, Math.min(n - 1, ed.r + dr)), c: Math.max(0, Math.min(m - 1, ed.c + dc)) }, false);
  }

  /** Aplica ediciones (una celda, un pegado, un borrado), si nadie cancela `nx-grid-change`. No
   *  reordena ni refiltra las filas, como una hoja de cálculo; sí recalcula totales y facetas. */
  #apply(changes: GridChange[], source: GridChangeSource = "edit"): boolean {
    if (!changes.length || !this.#emit("nx-grid-change", { changes, source }, true)) return false;
    const touched = new Set<GridRow>();
    for (const ch of changes) {
      const r = this.#byId.get(ch.id);
      if (!r) continue;
      touched.add(r);
      const k = `${ch.id}\u0000${ch.key}`;
      this.#saveFailed.delete(k);
      this.#saved.delete(k);
      if (!this.#orig.has(k)) this.#orig.set(k, ch.old);
      r[ch.key] = ch.value;
      this.#hay.delete(r);
      // El próximo filtro vuelve a buscar: la fila editada puede haber dejado de coincidir (o empezado).
      this.#baseQ = null;
      // La marca de «editada» se va si la celda vuelve a su valor original.
      const o = this.#orig.get(k);
      if (ch.value === o || ((ch.value === null || ch.value === undefined || ch.value === "") && (o === null || o === undefined || o === ""))) this.#edited.delete(k);
      else this.#edited.add(k);
    }
    this.#dataV++;
    if (source !== "undo" && source !== "redo") {
      this.#undo.push(changes);
      if (this.#undo.length > HISTORY) this.#undo.shift();
      this.#redo = [];
    }
    const lines = this.#restate(touched);
    // El punto de cada paso escrito entra en su línea con un destello (una vez).
    const steps = new Set(this.#sequenceSteps().flat().map((c) => c.key));
    for (const ch of changes) if (steps.has(ch.key)) this.#fresh.add(`${ch.id}\u0000${ch.key}`);
    clearTimeout(this.#freshTimer);
    if (this.#fresh.size) this.#freshTimer = setTimeout(() => this.#fresh.clear(), 700);
    if (!this.#server) this.#reaggregate(new Set([...changes.map((c) => c.key), ...lines]));
    // Una edición no reordena, pero el próximo filtro o búsqueda sí ve el valor nuevo.
    if (this.#sort && (changes.some((c) => c.key === this.#sort!.key) || lines.includes(this.#sort.key))) this.#sortedAll = null;
    this.#paintAll();
    return true;
  }

  /** Tras editar unas filas, la línea de cada proceso (`timeline`) dice cómo va de nuevo, y los
   *  atajos se vuelven a contar (filtran por ella). Devuelve las claves de esas columnas. */
  #restate(rows: Set<GridRow>): string[] {
    const lines = this.#cols.filter((c) => c.type === "timeline").map((c) => c.key);
    if (!lines.length) return lines;
    this.#deriveStates(rows);
    for (const r of rows) this.#hay.delete(r);
    if (!this.#server) this.#presetN.clear();
    return lines;
  }

  /** Como una hoja de cálculo: una edición no reordena ni refiltra, pero sí mueve los agregados.
   *  Solo se recalcula lo de las columnas tocadas (antes, cada Enter recorría todas las filas por
   *  cada columna). */
  #reaggregate(keys: Set<string>): void {
    const touched = this.#cols.filter((c) => keys.has(c.key));
    for (const c of touched) {
      if (colType(c) === "money") {
        let t = 0;
        for (const r of this.#filtered) t += num(r[c.key]) ?? 0;
        this.#totals[c.key] = t;
      }
    }
    const facets = this.#facetCols.filter((c) => keys.has(c.key));
    for (const c of facets) this.#order.set(c.key, facetOrder([c], this.#all).get(c.key) ?? []);
    // Las facetas cuentan con los filtros de las demás columnas: cambian si se editó una faceta o
    // una columna con filtro.
    if (facets.length || this.#filters.some((f) => keys.has(f.key))) this.#facetList = crossfilter(this.#base, this.#filters, this.#facetCols, this.#order, this.accents).facets;
    if (this.#groups && touched.some(isNumeric)) this.#groupStats();
  }

  /** Deshace el último cambio (una celda, un pegado, un borrado). `false` si no había, o si la app
   *  canceló `nx-grid-change`. */
  undo(): boolean {
    // Una edición abierta es un paso más: se guarda antes de tomar los historiales (guardarla vacía
    // el de rehacer, y el viaje dejaría lo deshecho en la lista vieja). Sin mover la celda activa
    // ni robar el foco del botón.
    this.#settle();
    return this.#travel(this.#undo, this.#redo, "undo");
  }
  redo(): boolean {
    this.#settle();
    return this.#travel(this.#redo, this.#undo, "redo");
  }
  get canUndo(): boolean {
    return this.#undo.length > 0;
  }
  get canRedo(): boolean {
    return this.#redo.length > 0;
  }

  #travel(from: GridChange[][], to: GridChange[][], source: "undo" | "redo"): boolean {
    const batch = from.pop();
    if (!batch) return false;
    const changes = source === "undo" ? batch.map((c) => ({ id: c.id, key: c.key, value: c.old, old: c.value })) : batch;
    if (!this.#apply(changes, source)) {
      from.push(batch);
      return false;
    }
    to.push(batch);
    // Queda seleccionado lo que cambió, para que se vea qué se deshizo.
    // Un mapa id → índice (no un `findIndex` por cambio: un pegado grande era cuadrático) y los
    // extremos con un bucle (`Math.min(...x)` lanza con ~120 000 elementos).
    const at = new Map<string, number>();
    if (!this.#server) this.#view.forEach((it, i) => "r" in it && at.set(this.#ids.get(it.r) ?? "", i));
    else for (const [b, rows] of this.#blocks) if (Array.isArray(rows)) rows.forEach((r, i) => at.set(this.#ids.get(r) ?? "", b * BLOCK + i));
    const colAt = new Map(this.#columns.map((c, i) => [c.key, i]));
    const rows = extent(changes.map((c) => at.get(c.id) ?? Number.NaN));
    const cols = extent(changes.map((c) => colAt.get(c.key) ?? Number.NaN));
    if (rows && cols) {
      this.#anchor = { r: rows[0], c: cols[0] };
      this.#act = { r: rows[1], c: cols[1] };
      this.#reveal();
      this.#paintSel();
    }
    if (this.#live) this.#live.textContent = `${source === "undo" ? this.#labels.undone : this.#labels.redone} · ${this.#fmt(this.#labels.cells, { n: changes.length })}`;
    this.#paintHistory();
    return true;
  }

  #editableCells(fn: (row: GridRow, col: GridColumn, i: number, j: number) => void): void {
    const { r0, r1, c0, c1 } = this.#range();
    for (let r = r0; r <= r1; r++) {
      const it = this.#itemAt(r);
      if (!it || "g" in it) continue;
      for (let c = c0; c <= c1; c++) {
        const col = this.#columns[c];
        if (col?.editable) fn(it.r, col, r - r0, c - c0);
      }
    }
  }

  /** La hora del reloj del equipo (la de «ahora»). */
  #now(): Date {
    return new Date();
  }

  /** Ctrl+: — la hora de ahora en la celda activa o, en un rango, en sus celdas de hora vacías (las
   *  que ya tienen hora no se pisan), en un solo paso. */
  #fillNow(): void {
    this.#settle();
    const now = clockTime(this.#now());
    const { r0, r1, c0, c1 } = this.#range();
    const one = r0 === r1 && c0 === c1;
    const changes: GridChange[] = [];
    this.#editableCells((row, col) => {
      const v = row[col.key];
      if (colType(col) === "time" && v !== now && (one || v === null || v === undefined || v === "")) changes.push({ id: this.#ids.get(row)!, key: col.key, value: now, old: v });
    });
    this.#apply(changes, "edit");
  }

  /**
   * **Guardar en el servidor lo que se editó, a la vista.** La tabla aplica cada cambio al instante
   * (`nx-grid-change`); la app lo manda y le pasa aquí la promesa de ese envío:
   *
   * ```js
   * grid.addEventListener("nx-grid-change", (e) => grid.save(e.detail.changes, api.guardar(e.detail.changes)));
   * ```
   *
   * Mientras va, las celdas se ven «guardando» (`labels.saving`). Si sale bien, destellan y se
   * anuncia `labels.saved`. Si la promesa falla, cada celda vuelve a su valor anterior (sin otro
   * `nx-grid-change`: no hay nada que mandar), sale del historial para deshacer, queda marcada en
   * rojo con el motivo (el `message` del error) y se anuncia; la marca se va al editarla otra vez.
   * Una celda que la persona volvió a editar mientras tanto no se toca: manda lo último que escribió.
   * Responde si se guardó.
   */
  async save(changes: readonly GridChange[], work: PromiseLike<unknown>): Promise<boolean> {
    const keys = changes.map((c) => `${c.id}\u0000${c.key}`);
    for (const k of keys) {
      this.#saving.set(k, (this.#saving.get(k) ?? 0) + 1);
      this.#saved.delete(k);
      this.#saveFailed.delete(k);
    }
    this.#saveSaid("saving");
    this.#paintSaves();
    let error: unknown = null;
    let ok = true;
    try {
      await work;
    } catch (err) {
      ok = false;
      error = err;
    }
    for (const k of keys) {
      const n = (this.#saving.get(k) ?? 1) - 1;
      if (n > 0) this.#saving.set(k, n);
      else this.#saving.delete(k);
    }
    if (ok) {
      for (const k of keys) if (!this.#saving.has(k)) this.#saved.add(k);
      clearTimeout(this.#savedTimer);
      this.#savedTimer = setTimeout(() => {
        this.#saved.clear();
        this.#paintRows(true);
      }, 1200);
      if (this.#live) this.#live.textContent = this.#labels.saved;
      this.#saveSaid(this.pendingSaves ? "saving" : "saved");
      this.#paintSaves();
      return true;
    }
    const why = (error instanceof Error ? error.message : typeof error === "string" ? error : "") || this.#labels.saveError;
    this.#saveSaid("failed", why);
    this.#revert(changes, why);
    if (this.#live) this.#live.textContent = `${this.#labels.saveError}: ${why}`;
    return false;
  }

  /** Lo que se guarda cambió de estado: las filas se repintan una vez al final de la tarea, no una
   *  vez por llamada. Pegar una columna manda un `save()` por fila, y eran dos repintados completos
   *  por fila (con 200 filas, unos 26.000 elementos al enviar y otros tantos al responder). Si algo
   *  repinta antes (la edición que disparó el guardado), ya no hace falta. */
  #paintSaves(): void {
    if (this.#savesDirty) return;
    this.#savesDirty = true;
    queueMicrotask(() => {
      if (!this.#savesDirty) return;
      this.#savesDirty = false;
      this.#paintRows(true);
    });
  }

  /** Junto a deshacer, cómo va lo que se guarda: «Guardando…», «Guardado» (se va solo) o «No se
   *  guardó: el motivo» (se queda hasta el próximo guardado). */
  #saveSaid(state: "saving" | "saved" | "failed", why = ""): void {
    const el = this.#saveNote;
    if (!el) return;
    const L = this.#labels;
    clearTimeout(this.#saveNoteTimer);
    if (state === "saved" && el.dataset.state === "failed") return;
    el.hidden = false;
    el.dataset.state = state;
    el.textContent = state === "saving" ? L.saving : state === "saved" ? L.saved : `${L.saveError}: ${why}`;
    el.title = el.textContent;
    if (state === "saved") this.#saveNoteTimer = setTimeout(() => (el.hidden = true), 4000);
  }

  /** Cuántos guardados (`save()`) siguen en camino: la app puede avisar antes de salir de la página. */
  get pendingSaves(): number {
    let n = 0;
    for (const v of this.#saving.values()) n += v;
    return n;
  }

  /** Lo que no se guardó vuelve a como estaba (si nadie lo cambió después) y sale del historial. */
  #revert(changes: readonly GridChange[], why: string): void {
    const same = (a: unknown, b: unknown) => a === b || ((a === null || a === undefined || a === "") && (b === null || b === undefined || b === ""));
    const back: GridChange[] = [];
    for (const ch of changes) {
      const row = this.#byId.get(ch.id);
      if (!row || !same(row[ch.key], ch.value)) continue;
      const k = `${ch.id}\u0000${ch.key}`;
      row[ch.key] = ch.old;
      this.#hay.delete(row);
      if (same(ch.old, this.#orig.get(k))) this.#edited.delete(k);
      this.#saveFailed.set(k, why);
      back.push(ch);
    }
    if (!back.length) return;
    this.#dataV++;
    const lines = this.#restate(new Set(back.map((c) => this.#byId.get(c.id)!)));
    const gone = (c: GridChange) => back.some((b) => b.id === c.id && b.key === c.key && same(b.value, c.value));
    const prune = (list: GridChange[][]) => list.map((batch) => batch.filter((c) => !gone(c))).filter((batch) => batch.length > 0);
    this.#undo = prune(this.#undo);
    this.#redo = prune(this.#redo);
    this.#baseQ = null;
    if (!this.#server) this.#reaggregate(new Set([...back.map((c) => c.key), ...lines]));
    this.#paintHistory();
    this.#paintAll();
  }

  #clearRange(): void {
    this.#settle();
    const changes: GridChange[] = [];
    this.#editableCells((row, col) => {
      if (row[col.key] !== null && row[col.key] !== undefined && row[col.key] !== "") changes.push({ id: this.#ids.get(row)!, key: col.key, value: null, old: row[col.key] });
    });
    this.#apply(changes, "delete");
  }

  /** Copia el rango como TSV: Excel y Sheets lo pegan en celdas. Los números van sin formato. Si son
   *  varias celdas, también como tabla HTML con los encabezados y el formato de la tabla, para pegarla
   *  en un correo o un documento (`toHTMLTable`). Una sola celda es un valor: va solo como texto. */
  #copy(e: ClipboardEvent): void {
    if (this.#editing || !e.clipboardData) return;
    const { r0, r1, c0, c1 } = this.#range();
    const out: string[][] = [];
    const html: HtmlCell[][] = [];
    for (let r = r0; r <= r1; r++) {
      const it = this.#itemAt(r);
      if (!it || "g" in it) continue;
      const line: string[] = [];
      const cells: HtmlCell[] = [];
      for (let c = c0; c <= c1; c++) {
        const col = this.#columns[c];
        const v = it.r[col.key];
        const n = isNumeric(col) ? num(v) : null;
        const date = colType(col) === "date";
        // Un texto que empieza con = + - @ se pegaría en Excel como fórmula (y una fórmula puede
        // sacar datos de las celdas vecinas): va con el apóstrofo que lo deja como texto.
        line.push(isNumeric(col) ? String(n ?? "") : formulaSafe(date ? String(v ?? "") : formatCell(v, col, this.#loc)));
        const href = col.href ? safeHref(it.r[col.href]) : undefined;
        cells.push({ text: formatCell(v, col, this.#loc), ...(n !== null ? { num: n } : {}), ...(date ? { date } : {}), ...(href ? { href } : {}) });
      }
      out.push(line);
      html.push(cells);
    }
    e.clipboardData.setData("text/plain", toTSV(out));
    if (out.length * (c1 - c0 + 1) > 1) {
      const cols = this.#columns.slice(c0, c1 + 1);
      e.clipboardData.setData("text/html", toHTMLTable(cols.map((c) => c.label), html, cols.map(isNumeric)));
    }
    e.preventDefault();
    // El destello dura lo que su animación (0,6 s); la clase se quita al terminar: si se quedara, cada
    // celda que pasa a ser activa (o cada fila recreada al desplazarse) volvería a destellar.
    const s = this.#scroll!;
    s.classList.remove("is-copied");
    void s.offsetWidth;
    s.classList.add("is-copied");
    clearTimeout(this.#copied);
    this.#copied = setTimeout(() => s.classList.remove("is-copied"), 600);
  }

  /** Pega TSV desde la celda activa; un solo valor sobre un rango lo llena entero (como Excel). */
  #paste(e: ClipboardEvent): void {
    // En la lista no se pega: escribiría en columnas que no se ven.
    if (this.#editing || this.#list) return;
    const text = e.clipboardData?.getData("text/plain");
    if (!text) return;
    e.preventDefault();
    const m = parseTSV(text);
    const { r0, r1, c0, c1 } = this.#range();
    const fill = m.length === 1 && m[0].length === 1;
    const rows = fill ? r1 - r0 + 1 : m.length;
    let cols = fill ? c1 - c0 + 1 : 0;
    if (!fill) for (const x of m) if (x.length > cols) cols = x.length;
    this.#anchor = { r: r0, c: c0 };
    this.#act = { r: Math.min(this.#count() - 1, r0 + rows - 1), c: Math.min(this.#columns.length - 1, c0 + cols - 1) };
    const changes: GridChange[] = [];
    // Lo pegado antes en la misma fila cuenta como paso anterior («1:20» después de «7:05» del
    // mismo pegado son las 13:20).
    const pasted = new Map<GridRow, Record<string, unknown>>();
    this.#editableCells((row, col, i, j) => {
      const t = fill ? m[0][0] : m[i]?.[j];
      if (t === undefined) return;
      const mine = pasted.get(row) ?? {};
      pasted.set(row, mine);
      // El apóstrofo con el que se copió un texto que parecía fórmula (ver `formulaSafe`) se quita.
      const value = parseInput(isNumeric(col) ? t : unformulaSafe(t), col, this.#loc, () => this.#now(), colType(col) === "time" ? this.#around(row, col, mine) : undefined);
      // Texto que no es número en una columna numérica, o que no es una hora: la celda se queda.
      if (value === undefined || (value === null && t.trim())) return;
      mine[col.key] = value;
      if (value !== row[col.key]) changes.push({ id: this.#ids.get(row)!, key: col.key, value, old: row[col.key] });
    });
    this.#apply(changes, "paste");
    this.#paintSel();
  }
}

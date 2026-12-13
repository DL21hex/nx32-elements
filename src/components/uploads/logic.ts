/**
 * Lo que decide la cola de `<nx-uploads>` sin tocar el DOM: si un archivo sirve, qué sale a
 * continuación, cómo se limpia lo que contesta la app y cómo se dice el resumen.
 */
import { safeHref } from "../../core/dom";
import { acceptsFile, formatBytes } from "../capture/logic";
import type { UploadItem, UploadResult, UploadsLabels, UploadsSummary, UploadTone } from "./types";

/** El tope de un archivo si no se da `max-size` (20 MB). */
export const UPLOADS_MAX_SIZE = 20 * 1024 * 1024;
/** Cuántos archivos caben en la lista si no se da `max-files`. */
export const UPLOADS_MAX_FILES = 200;
/** Cuántos pueden ir a la vez, como mucho: más ahogan la conexión y el servidor que los recibe. */
export const UPLOADS_MAX_CONCURRENCY = 6;

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

/** `concurrency` válido: un entero entre 1 y 6 (1 si no se entiende). */
export function concurrencyOf(v: unknown): number {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) && n >= 1 ? Math.min(n, UPLOADS_MAX_CONCURRENCY) : 1;
}

/** Un número positivo de un atributo, o el de respaldo. */
export function positiveOr(v: unknown, fallback: number): number {
  const n = Number(v);
  return v !== null && v !== "" && Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

/** `accept` para leerlo: «.txt, text/plain» → «TXT, text/plain». */
export function acceptText(accept: string): string {
  return accept
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => (t.startsWith(".") ? t.slice(1).toUpperCase() : t))
    .join(", ");
}

/** Por qué un archivo no sirve (vacío, tipo, tamaño), o `""` si sirve. */
export function fileProblem(file: Pick<File, "name" | "size" | "type">, accept: string, maxSize: number, labels: UploadsLabels, locale?: string): string {
  if (accept && !acceptsFile(accept, file.name, file.type)) return fill(labels.badType, { accept: acceptText(accept) });
  if (file.size <= 0) return labels.empty;
  if (file.size > maxSize) return fill(labels.tooBig, { max: formatBytes(maxSize, locale) });
  return "";
}

/** La huella de un archivo para no ponerlo dos veces: nombre, tamaño y fecha de modificación. */
export function fileKey(file: Pick<File, "name" | "size" | "lastModified">): string {
  return `${file.name}\u0000${file.size}\u0000${file.lastModified ?? 0}`;
}

/** Cuántos hay en cada estado. */
export function summarize(items: readonly Pick<UploadItem, "state">[]): UploadsSummary {
  const s: UploadsSummary = { total: items.length, queued: 0, running: 0, done: 0, failed: 0, rejected: 0 };
  for (const it of items) s[it.state]++;
  return s;
}

/** Los que salen ahora, en el orden de la lista, sin pasar de `concurrency` a la vez. */
export function nextToStart(items: readonly Pick<UploadItem, "id" | "state">[], concurrency: number): string[] {
  let free = concurrencyOf(concurrency) - items.filter((it) => it.state === "running").length;
  const out: string[] = [];
  for (const it of items) {
    if (free <= 0) break;
    if (it.state !== "queued") continue;
    out.push(it.id);
    free--;
  }
  return out;
}

const TONES: readonly UploadTone[] = ["success", "neutral", "warning"];

/** Lo que contestó la app, limpio: un error con texto, o un éxito con su mensaje, tono y enlace seguro. */
export function cleanResult(v: unknown, labels: UploadsLabels): { ok: false; message: string } | { ok: true; message: string; tone: UploadTone; href?: string; hrefLabel?: string } {
  const r = (v && typeof v === "object" ? v : {}) as UploadResult;
  if (typeof r.error === "string" || (r as { error?: unknown }).error === true) {
    const message = typeof r.error === "string" && r.error.trim() ? r.error.trim() : labels.failed;
    return { ok: false, message };
  }
  const tone = TONES.includes(r.tone as UploadTone) ? (r.tone as UploadTone) : "success";
  const href = safeHref(r.href);
  const message = typeof r.message === "string" && r.message.trim() ? r.message.trim() : labels.done;
  const hrefLabel = typeof r.hrefLabel === "string" && r.hrefLabel.trim() ? r.hrefLabel.trim() : undefined;
  return { ok: true, message, tone, ...(href ? { href } : {}), ...(href && hrefLabel ? { hrefLabel } : {}) };
}

/**
 * El resumen en palabras. Con la cola corriendo, el avance («Subiendo · 12 de 35»); quieta, lo que
 * hay («33 listos · 2 en cola»). Siempre al final lo que falló y lo que no sirvió.
 */
export function summaryText(s: UploadsSummary, active: boolean, labels: UploadsLabels): string {
  const parts: string[] = [];
  const processed = s.done + s.failed;
  if (s.running || (active && s.queued)) parts.push(fill(labels.progress, { done: processed, total: processed + s.queued + s.running }));
  else {
    if (s.done) parts.push(s.done === 1 ? labels.sumDoneOne : fill(labels.sumDone, { n: s.done }));
    if (s.queued) parts.push(fill(labels.sumQueued, { n: s.queued }));
  }
  if (s.failed) parts.push(fill(labels.sumFailed, { n: s.failed }));
  if (s.rejected) parts.push(s.rejected === 1 ? labels.sumRejectedOne : fill(labels.sumRejected, { n: s.rejected }));
  return parts.join(" · ");
}

export { fill as fillLabel };

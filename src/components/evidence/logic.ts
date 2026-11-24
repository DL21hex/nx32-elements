/**
 * `<nx-evidence>`: lo que no toca el DOM. Limpiar la evidencia que llega, agruparla por lo que
 * sostiene, armar el cuerpo de un `add` y leer la respuesta de `link-source`.
 */
import type { EvidenceEntry, EvidenceItem, EvidenceKind, EvidenceLinkOption } from "./types";

export const EVIDENCE_KINDS: readonly EvidenceKind[] = ["file", "link", "note"];
/** 20 MB: el tope de un archivo por defecto. */
export const EVIDENCE_MAX_SIZE = 20 * 1024 * 1024;

const str = (v: unknown): string => (typeof v === "string" ? v : typeof v === "number" && Number.isFinite(v) ? String(v) : "");
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** La evidencia que se puede pintar: con `id` único, `subject`, un `kind` conocido (si no, `note`) y texto. */
export function cleanEvidence(v: unknown): EvidenceItem[] {
  const out: EvidenceItem[] = [];
  const seen = new Set<string>();
  for (const it of Array.isArray(v) ? v : []) {
    if (!isObj(it)) continue;
    const id = str(it.id).trim();
    const subject = str(it.subject);
    if (!id || seen.has(id) || !subject) continue;
    seen.add(id);
    const kind = EVIDENCE_KINDS.includes(it.kind as EvidenceKind) ? (it.kind as EvidenceKind) : "note";
    const item: EvidenceItem = { id, subject, kind, text: str(it.text) };
    for (const k of ["name", "href", "thumb", "by", "at"] as const) if (str(it[k])) item[k] = str(it[k]);
    out.push(item);
  }
  return out;
}

/** La evidencia de un elemento, en el orden en que llegó. `null`: toda. */
export function evidenceFor(items: readonly EvidenceItem[], subject: string | null): EvidenceItem[] {
  return subject === null ? [...items] : items.filter((i) => i.subject === subject);
}

/** Cuántas evidencias tiene cada elemento (lo que `<nx-causes>` pinta en cada nodo). */
export function evidenceCounts(items: readonly EvidenceItem[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const i of items) out.set(i.subject, (out.get(i.subject) ?? 0) + 1);
  return out;
}

/** El cuerpo de `POST {endpoint}` para agregar: `{op: "add", subject, kind, text, file?, link?}`. */
export function evidenceAddBody(entry: EvidenceEntry, subject: string): Record<string, unknown> {
  const body: Record<string, unknown> = { op: "add", subject, kind: entry.kind, text: entry.text };
  if (entry.kind === "file" && entry.file) body.file = { key: str(entry.file.key), name: str(entry.file.name), type: str(entry.file.type), size: Number(entry.file.size) || 0 };
  if (entry.kind === "link" && entry.link) body.link = { id: str(entry.link.id), label: str(entry.link.label) };
  return body;
}

/** Lo que devuelve `link-source?q=`: `{options: [...]}` o el arreglo, con `value` y `label`. */
export function cleanLinkOptions(v: unknown): EvidenceLinkOption[] {
  const list = Array.isArray(v) ? v : isObj(v) && Array.isArray(v.options) ? v.options : isObj(v) && Array.isArray(v.items) ? v.items : [];
  const out: EvidenceLinkOption[] = [];
  for (const o of list) {
    if (!isObj(o)) continue;
    const value = str(o.value ?? o.id);
    const label = str(o.label ?? o.name);
    if (!value || !label) continue;
    out.push({ value, label, ...(str(o.detail) ? { detail: str(o.detail) } : null) });
    if (out.length >= 50) break;
  }
  return out;
}

/** La URL con `?q=` (o `&q=`) agregado. */
export function withQuery(url: string, key: string, value: string): string {
  return `${url}${url.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(value)}`;
}

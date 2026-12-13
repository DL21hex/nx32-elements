/**
 * `<nx-coach>`: lo que no toca el DOM. La llave de la caché (por nodo y respuesta), el foco que se
 * manda armado desde el mapa de `<nx-causes>` y la respuesta del servidor ya limpia.
 */
import { causeDepth, indexCauses } from "../causes/logic";
import type { CausesData } from "../causes/types";
import type { CoachFocus, CoachIntent, CoachKind, CoachResponse, CoachSuggestion } from "./types";

export const COACH_KINDS: readonly CoachKind[] = ["question", "warning", "tip"];
/** Lo que espera `<nx-coach for>` con un nodo enfocado antes de pedir (ms). */
export const COACH_DELAY = 600;

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/**
 * La llave de la caché: el nodo y su respuesta (si la respuesta cambia, se vuelve a preguntar).
 * `review` no se guarda (el análisis entero cambia con cada porqué): `null`.
 */
export function coachKey(intent: CoachIntent, focus: CoachFocus | null): string | null {
  return intent === "next" && focus ? `${focus.id}\u0000${focus.answer}` : null;
}

/**
 * El foco de un nodo del mapa: `{id, question, answer, category, categories, depth, root, evidence}`.
 * `category` es la primera de sus categorías (`""` en los 5 porqués) y `categories`, todas. `null`
 * si no está.
 */
export function coachFocus(causes: CausesData | null | undefined, id: string | null | undefined): CoachFocus | null {
  if (!causes || !id || !Array.isArray(causes.nodes)) return null;
  const n = causes.nodes.find((x) => x && x.id === id);
  if (!n) return null;
  const categories = (Array.isArray(n.category) ? n.category : [n.category]).filter((c): c is string => typeof c === "string" && !!c);
  return { id: n.id, question: str(n.question), answer: str(n.answer), category: categories[0] ?? "", categories, depth: causeDepth(indexCauses(causes), n.id), root: n.root === true, evidence: Math.max(0, Math.floor(Number(n.evidence) || 0)) };
}

/** La respuesta que se puede pintar: sugerencias con texto (y `id` único), un `kind` conocido (si no, `tip`). */
export function cleanCoachResponse(v: unknown): CoachResponse {
  const o = isObj(v) ? v : {};
  const out: CoachSuggestion[] = [];
  const seen = new Set<string>();
  (Array.isArray(o.suggestions) ? o.suggestions : []).forEach((s, i) => {
    if (!isObj(s) || !str(s.text).trim()) return;
    let id = str(s.id).trim() || `s${i}`;
    if (seen.has(id)) id = `${id}~${i}`;
    seen.add(id);
    const sug: CoachSuggestion = { id, kind: COACH_KINDS.includes(s.kind as CoachKind) ? (s.kind as CoachKind) : "tip", text: str(s.text).trim() };
    if (str(s.target)) sug.target = str(s.target);
    if (isObj(s.use) && str(s.use.value).trim()) sug.use = { value: str(s.use.value).trim() };
    out.push(sug);
  });
  const note = str(o.note).trim();
  return { suggestions: out.slice(0, 20), ...(note ? { note } : null) };
}

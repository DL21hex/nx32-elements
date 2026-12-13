/**
 * `<nx-coach>`: tipos. La IA que pregunta: lo que se le manda (`{intent, focus}`) y lo que responde.
 */

/** `next`: preguntas para el nodo enfocado. `review`: una revisión de todo el análisis. */
export type CoachIntent = "next" | "review";

/** El nodo sobre el que se pregunta (lo arma `<nx-coach for>` desde el `<nx-causes>`). */
export interface CoachFocus {
  id: string;
  question: string;
  answer: string;
  /** El `id` de su categoría (la primera, si está en varias; `""` en los 5 porqués). */
  category: string;
  /** Todas sus categorías (vacío en los 5 porqués). */
  categories: string[];
  /** 1 = el primer porqué de su categoría. */
  depth: number;
  root: boolean;
  evidence: number;
}

export type CoachKind = "question" | "warning" | "tip";

export interface CoachSuggestion {
  id: string;
  kind: CoachKind;
  text: string;
  /** El nodo al que va la pregunta (si no, el enfocado). */
  target?: string;
  /** Lo que se escribe al usarla (si no, `text`). */
  use?: { value: string };
}

/** Lo que responde `POST {endpoint}` (o `{error}`). */
export interface CoachResponse {
  suggestions: CoachSuggestion[];
  note?: string;
}

/** `nx-coach-request` (cancelable): lo que se va a pedir. */
export interface CoachRequestDetail {
  intent: CoachIntent;
  focus: CoachFocus | null;
}
/** `nx-coach-use` (cancelable): «Usar esta pregunta». Sin cancelar, `draftChild(target, texto)` en el `<nx-causes>`. */
export interface CoachUseDetail {
  suggestion: CoachSuggestion;
  target: string | null;
}
export interface CoachErrorDetail {
  intent: CoachIntent;
  message: string;
}

export interface CoachLabels {
  heading: string;
  review: string;
  /** «Sobre: {answer}». */
  about: string;
  /** Lo que se revisa con «Revisar todo el análisis». */
  reviewing: string;
  thinking: string;
  /** Antes de pedir nada. */
  idle: string;
  /** La IA no tuvo nada que decir (o se descartó todo). */
  empty: string;
  list: string;
  use: string;
  dismiss: string;
  retry: string;
  /** «La IA no respondió: {message}». */
  failed: string;
  /** Siempre a la vista. */
  disclaimer: string;
  /** El tipo de cada sugerencia, para el lector (el ícono lo dice a la vista). */
  question: string;
  warning: string;
  tip: string;
  /** «{n} sugerencias» al llegar. */
  arrivedOne: string;
  arrivedMany: string;
}

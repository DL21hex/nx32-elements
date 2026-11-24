/**
 * `<nx-evidence>`: tipos. Todo es JSON: la evidencia, lo que se agrega y lo que responde el servidor.
 * El archivo en sí nunca pasa por aquí: lo sube la app (`nx-evidence-file`) y entrega su referencia.
 */

/** `file` (un archivo que subió la app), `link` (un registro enlazado) o `note` (texto). */
export type EvidenceKind = "file" | "link" | "note";

/** Una evidencia, como la manda el servidor. */
export interface EvidenceItem {
  id: string;
  /** A qué elemento sostiene (p. ej. el `id` de un nodo de `<nx-causes>`). */
  subject: string;
  kind: EvidenceKind;
  /** Qué prueba. */
  text: string;
  /** El nombre del archivo o del registro enlazado. */
  name?: string;
  /** Para abrirla o descargarla (en otra pestaña). Pasa por `safeHref()`. */
  href?: string;
  /** La miniatura si es una imagen (del mismo origen o https). */
  thumb?: string;
  by?: string;
  /** ISO 8601. */
  at?: string;
}

/** Lo que la app entrega tras subir un archivo (`add({kind: "file", file})`). */
export interface EvidenceFileRef {
  key: string;
  name: string;
  type: string;
  size: number;
}

/** El registro elegido en la búsqueda de `link-source`. */
export interface EvidenceLinkRef {
  id: string;
  label: string;
}

/** Lo que recibe `add()`. Sin `endpoint`, `name`, `href` y `thumb` se usan tal cual en la lista. */
export interface EvidenceEntry {
  /** Sin él, el que se está mostrando. */
  subject?: string;
  kind: EvidenceKind;
  text: string;
  file?: EvidenceFileRef;
  link?: EvidenceLinkRef;
  name?: string;
  href?: string;
  thumb?: string;
}

/** Una opción de `link-source` (`GET ?q=` → `{options: [...]}`, como `<nx-select source>`). */
export interface EvidenceLinkOption {
  value: string;
  label: string;
  detail?: string;
}

/** `nx-evidence-file` (cancelable): un archivo listo para subir. Cancelado = la app lo atiende. */
export interface EvidenceFileDetail {
  subject: string;
  file: File;
  text: string;
}
export interface EvidenceChangeDetail {
  items: EvidenceItem[];
  subject: string | null;
  /** El `id` del `<nx-causes>` que se sigue, si hay. */
  for?: string;
}
export interface EvidenceErrorDetail {
  op: "add" | "remove" | "link";
  message: string;
}
/** `nx-evidence-open` (cancelable): se abre una evidencia. Cancelado, el enlace no navega. */
export interface EvidenceOpenDetail {
  item: EvidenceItem;
}

export interface EvidenceLabels {
  heading: string;
  /** El elemento al que sostiene: «Sostiene: {name}». */
  about: string;
  /** Con `for` y nada enfocado. */
  pick: string;
  empty: string;
  /** El nombre de la lista para el lector. */
  list: string;
  /** El conmutador de tipo. */
  kind: string;
  kindFile: string;
  kindLink: string;
  kindNote: string;
  what: string;
  whatPlaceholder: string;
  notePlaceholder: string;
  choose: string;
  drop: string;
  paste: string;
  /** «Hasta {max}». */
  limits: string;
  clearFile: string;
  link: string;
  linkPlaceholder: string;
  linkNone: string;
  linkSearching: string;
  clearLink: string;
  add: string;
  remove: string;
  removeTitle: string;
  /** «Se quita «{text}».» */
  removeMessage: string;
  cancel: string;
  open: string;
  badType: string;
  /** «El archivo pasa de {max}.» */
  tooBig: string;
  noUpload: string;
  /** «Adjuntando {name}…» */
  uploading: string;
  saving: string;
  /** «No se guardó: {message}» */
  failed: string;
  needText: string;
  needFile: string;
  needLink: string;
  /** El conteo de la cabecera: «1 evidencia», «{n} evidencias». */
  countOne: string;
  countMany: string;
}

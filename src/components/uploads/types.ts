/** Dónde va un archivo de la cola. */
export type UploadState = "queued" | "running" | "done" | "failed" | "rejected";

/** Cómo terminó uno que salió bien: `success` (por defecto), `neutral` («Sin cambios») o `warning`. */
export type UploadTone = "success" | "neutral" | "warning";

/** Un archivo de la lista, como lo ve la app (`items`). */
export interface UploadItem {
  id: string;
  name: string;
  size: number;
  state: UploadState;
  /** Lo que dice su fila: el resultado, el error o por qué no sirve. Vacío en cola y subiendo. */
  message: string;
  tone?: UploadTone;
  /** Lo que se creó, si la app lo dio: la fila lo enlaza. */
  href?: string;
  /** Cuántas veces salió (los reintentos suman). */
  attempts: number;
}

/** Lo que contesta la app con `settle(id, resultado)`. Con `error`, la fila falla y se puede reintentar. */
export interface UploadResult {
  error?: string;
  message?: string;
  tone?: UploadTone;
  href?: string;
  /** El texto del enlace («Ver lote»). */
  hrefLabel?: string;
}

/** Cuántos hay en cada estado. */
export interface UploadsSummary {
  total: number;
  queued: number;
  running: number;
  done: number;
  failed: number;
  rejected: number;
}

/** `nx-uploads-file`, cancelable: la app lo cancela para decir que se encarga y contesta `settle(id, …)`. */
export interface UploadsFileDetail {
  id: string;
  file: File;
  /** 1 la primera vez; cada reintento suma. Sirve de clave de idempotencia junto con `id`. */
  attempt: number;
}

export interface UploadsChangeDetail {
  items: UploadItem[];
  summary: UploadsSummary;
  /** Hay archivos subiendo o la cola sigue corriendo. */
  running: boolean;
}

/** `nx-uploads-done`: la cola se vació (o se pausó y terminó lo que iba). */
export interface UploadsDoneDetail {
  items: UploadItem[];
  summary: UploadsSummary;
}

/** `nx-uploads-open`, cancelable: el enlace de una fila. Sin cancelarlo, el navegador lo sigue. */
export interface UploadsOpenDetail {
  id: string;
  href: string;
}

export interface UploadsLabels {
  /** La zona: el botón, la invitación a soltar y los límites («{accept}» son los tipos; «{max}», el tope). */
  choose: string;
  drop: string;
  limits: string;
  limitsAny: string;
  /** El botón que empieza: «Subir {n} archivos». */
  start: string;
  startOne: string;
  pause: string;
  resume: string;
  retryFailed: string;
  clear: string;
  /** Las acciones de una fila («{name}» es el archivo, para el lector de pantalla). */
  remove: string;
  retry: string;
  open: string;
  /** El estado de una fila sin mensaje propio. */
  queued: string;
  running: string;
  done: string;
  failed: string;
  /** Por qué un archivo no entró a la cola. */
  badType: string;
  tooBig: string;
  empty: string;
  noHandler: string;
  /** Avisos al agregar: «{n}» archivos que ya estaban o que no cupieron (máximo «{max}»). */
  duplicates: string;
  duplicatesOne: string;
  tooMany: string;
  /** El resumen: «Subiendo · 12 de 35 · 1 con error». */
  progress: string;
  sumQueued: string;
  sumDone: string;
  sumDoneOne: string;
  sumFailed: string;
  sumRejected: string;
  sumRejectedOne: string;
  /** El total de la lista, para el lector de pantalla: «{n} archivos». */
  list: string;
}

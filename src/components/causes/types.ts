/**
 * `<nx-causes>`: tipos. Todo es JSON (BDUI): el problema, las categorías, los porqués y cada
 * operación que va al servidor.
 */

/** `tree` (árbol horizontal, por defecto) o `fishbone` (espina de pescado). */
export type CausesView = "tree" | "fishbone";

/**
 * El método de análisis. `categories` (por defecto): los porqués agrupados por categorías (6M,
 * espina de pescado), en árbol o espina. `whys`: los 5 porqués, una sola cadena del problema a la
 * causa raíz, sin categorías ni cambio de vista.
 */
export type CausesMethod = "categories" | "whys";

/** Lo que se está analizando: va a la izquierda del árbol o en la cabeza de la espina. */
export interface CauseProblem {
  title: string;
  detail?: string;
}

/** Una categoría (una espina): «Método», «Máquina», «Mano de obra»… en el orden en que llegan. */
export interface CauseCategory {
  id: string;
  label: string;
  /** La pregunta base de la categoría: la del primer porqué de una rama. */
  prompt?: string;
  /** Se descartó, con su motivo («El turno estaba completo»). Sin motivo (`""`, con
   *  `optional-reason`) dice «No aplica». */
  dismissed?: { reason: string; by?: string };
}

/** Un porqué: la pregunta y su respuesta. El árbol sale de `parent`. */
export interface CauseNode {
  id: string;
  /** `null` o ausente: el primer porqué de su categoría. */
  parent?: string | null;
  /**
   * El `id` de su categoría, o varios (`["met", "man"]`): el mismo porqué en cada una, con lo que
   * cuelga de él. Bajo su padre donde el padre también está; donde no, como primer porqué. Sin
   * categorías (`method="whys"`) no va.
   */
  category?: string | string[];
  question: string;
  answer: string;
  /** Marcada como causa raíz (la última respuesta de su rama). */
  root?: boolean;
  /** Cuántas evidencias la sostienen; 0 (o ausente) = hipótesis. */
  evidence?: number;
  author?: string;
}

/** El mapa entero: lo que manda el servidor después de cada operación. */
export interface CausesData {
  problem: CauseProblem;
  categories: CauseCategory[];
  nodes: CauseNode[];
}

/** Lo que va al servidor (`POST {endpoint}`), una operación por petición. */
export type CausesOp =
  /** `category`: una o varias; sin categorías (`whys`) no va. */
  | { op: "add"; parent?: string | null; category?: string | string[]; question?: string; answer: string }
  /** `category` solo si cambió: las categorías nuevas del nodo (lo que cuelga lo sigue). */
  | { op: "update"; id: string; question?: string; answer?: string; category?: string | string[] }
  | { op: "root"; id: string; root: boolean }
  /** `category`: las categorías del nodo después de moverlo (lo que cuelga lo sigue). */
  | { op: "move"; id: string; parent: string | null; category: string | string[] }
  | { op: "remove"; id: string }
  /** `reason` puede ir vacío con `optional-reason`. */
  | { op: "dismiss"; category: string; reason: string }
  | { op: "undismiss"; category: string };

/** `nx-causes-select`: cambió lo enfocado. Una categoría: `node` es `null` y viene `category`. */
export interface CausesSelectDetail {
  node: CauseNode | null;
  category?: string;
}
/** `nx-causes-op` (cancelable): la operación que se va a aplicar y enviar. */
export interface CausesOpDetail {
  op: CausesOp;
}
export interface CausesChangeDetail {
  causes: CausesData;
}
/** `nx-causes-evidence`: «Evidencia» en un nodo. */
export interface CausesEvidenceDetail {
  node: CauseNode;
}
/** `nx-causes-error`: el servidor no aceptó la operación (el mapa volvió a como estaba). */
export interface CausesErrorDetail {
  op: CausesOp;
  message: string;
}
export interface CausesViewDetail {
  view: CausesView;
}

export interface CausesLabels {
  /** El nombre del árbol para el lector de pantalla (si el problema no tiene título). */
  tree: string;
  /** El conmutador de vista. */
  view: string;
  viewTree: string;
  viewFishbone: string;
  /** La cabecera: «7 porqués · 4 con evidencia · 3 hipótesis · 1 causa raíz». */
  whyOne: string;
  whyMany: string;
  withEvidence: string;
  hypothesisOne: string;
  hypothesisMany: string;
  rootOne: string;
  rootMany: string;
  /** La pregunta que se propone para el siguiente porqué: `{answer}` es la respuesta anterior. */
  nextQuestion: string;
  /** El primer porqué de una categoría sin `prompt`: `{category}` es su nombre. */
  firstQuestion: string;
  /** Las acciones de un nodo enfocado. */
  next: string;
  evidence: string;
  root: string;
  remove: string;
  edit: string;
  save: string;
  cancel: string;
  /** Los campos del editor. */
  question: string;
  answer: string;
  answerPlaceholder: string;
  /** El estado de un nodo. */
  isRoot: string;
  evidenceOne: string;
  evidenceMany: string;
  hypothesis: string;
  /** Una categoría. */
  openBranch: string;
  addWhy: string;
  dismiss: string;
  dismissReason: string;
  /** El campo del motivo con `optional-reason`. */
  dismissReasonOptional: string;
  /** «Descartada: {reason}». */
  dismissed: string;
  /** Descartada sin motivo. */
  notApplicable: string;
  /** Un porqué que está en varias categorías: «También en {categories}». */
  alsoIn: string;
  /** El grupo de casillas del editor: en qué categorías va el porqué. */
  appliesTo: string;
  /** Lo que se agrega a la confirmación de «Quitar» de un porqué de varias categorías. */
  removeAlso: string;
  /** El primer porqué de la cadena (`whys`). */
  firstWhy: string;
  reconsider: string;
  /** La confirmación de «Quitar». */
  removeTitle: string;
  removeMessage: string;
  removeMessageMany: string;
  saving: string;
  /** Junto al nodo cuando el servidor no aceptó: «No se guardó: {message}». */
  failed: string;
  /** «Esta rama ya tiene {n} porqués.» */
  maxDepth: string;
  noDrop: string;
  moved: string;
  /** Sin categorías. */
  empty: string;
  /** Quién escribió el porqué: «Por {name}». */
  by: string;
}

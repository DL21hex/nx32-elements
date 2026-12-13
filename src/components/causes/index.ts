import { define } from "../../core/define";
import { NxCauses } from "./causes";

define("nx-causes", NxCauses);

export { CAUSES_LABELS, NxCauses } from "./causes";
export {
  CAUSES_MAX_DEPTH,
  applyCauseOp,
  canMove as canMoveCause,
  catValue as causeCatValue,
  causeCats,
  causeChildren,
  causeCounts,
  causeDepth,
  causeDescendants,
  causeParent,
  causePath,
  cleanCauses,
  findAddedNode,
  indexCauses,
  isCauseLeaf,
  movedCats as causeMovedCats,
  nextQuestion as causeNextQuestion,
  rootChain as causeRootChain,
  spotKey as causeSpotKey,
  spotOf as causeSpotOf,
  treeLayout as causesTreeLayout,
} from "./logic";
export type { CauseBox, CauseCounts, CauseDraftSpot, CauseIndex, CausesLayout, CauseWire } from "./logic";
export type {
  CauseCategory,
  CauseNode,
  CauseProblem,
  CausesChangeDetail,
  CausesData,
  CausesErrorDetail,
  CausesEvidenceDetail,
  CausesLabels,
  CausesMethod,
  CausesOp,
  CausesOpDetail,
  CausesSelectDetail,
  CausesView,
  CausesViewDetail,
} from "./types";

declare global {
  interface HTMLElementTagNameMap {
    "nx-causes": NxCauses;
  }
  interface HTMLElementEventMap {
    "nx-causes-select": CustomEvent<import("./types").CausesSelectDetail>;
    "nx-causes-op": CustomEvent<import("./types").CausesOpDetail>;
    "nx-causes-change": CustomEvent<import("./types").CausesChangeDetail>;
    "nx-causes-evidence": CustomEvent<import("./types").CausesEvidenceDetail>;
    "nx-causes-error": CustomEvent<import("./types").CausesErrorDetail>;
    "nx-causes-view": CustomEvent<import("./types").CausesViewDetail>;
  }
}

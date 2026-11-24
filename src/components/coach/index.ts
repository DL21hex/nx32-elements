import { define } from "../../core/define";
import { NxCoach } from "./coach";

define("nx-coach", NxCoach);

export { COACH_LABELS, NxCoach } from "./coach";
export { COACH_DELAY, COACH_KINDS, cleanCoachResponse, coachFocus, coachKey } from "./logic";
export type { CoachErrorDetail, CoachFocus, CoachIntent, CoachKind, CoachLabels, CoachRequestDetail, CoachResponse, CoachSuggestion, CoachUseDetail } from "./types";

declare global {
  interface HTMLElementTagNameMap {
    "nx-coach": NxCoach;
  }
  interface HTMLElementEventMap {
    "nx-coach-request": CustomEvent<import("./types").CoachRequestDetail>;
    "nx-coach-use": CustomEvent<import("./types").CoachUseDetail>;
    "nx-coach-error": CustomEvent<import("./types").CoachErrorDetail>;
  }
}

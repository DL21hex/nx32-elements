import { define } from "../../core/define";
import { NxEvidence } from "./evidence";

define("nx-evidence", NxEvidence);

export { EVIDENCE_LABELS, NxEvidence } from "./evidence";
export { EVIDENCE_KINDS, EVIDENCE_MAX_SIZE, cleanEvidence, cleanLinkOptions as cleanEvidenceLinkOptions, evidenceAddBody, evidenceCounts, evidenceFor } from "./logic";
export type { EvidenceChangeDetail, EvidenceEntry, EvidenceErrorDetail, EvidenceFileDetail, EvidenceFileRef, EvidenceItem, EvidenceKind, EvidenceLabels, EvidenceLinkOption, EvidenceLinkRef, EvidenceOpenDetail } from "./types";

declare global {
  interface HTMLElementTagNameMap {
    "nx-evidence": NxEvidence;
  }
  interface HTMLElementEventMap {
    "nx-evidence-file": CustomEvent<import("./types").EvidenceFileDetail>;
    "nx-evidence-change": CustomEvent<import("./types").EvidenceChangeDetail>;
    "nx-evidence-error": CustomEvent<import("./types").EvidenceErrorDetail>;
    "nx-evidence-open": CustomEvent<import("./types").EvidenceOpenDetail>;
  }
}

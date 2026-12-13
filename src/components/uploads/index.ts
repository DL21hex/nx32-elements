import { define } from "../../core/define";
import { NxUploads } from "./uploads";

define("nx-uploads", NxUploads);

export { NxUploads, UPLOADS_LABELS } from "./uploads";
export type { UploadItem, UploadResult, UploadsChangeDetail, UploadsDoneDetail, UploadsFileDetail, UploadsLabels, UploadsOpenDetail, UploadsSummary, UploadState, UploadTone } from "./types";

declare global {
  interface HTMLElementTagNameMap {
    "nx-uploads": NxUploads;
  }
  interface HTMLElementEventMap {
    "nx-uploads-file": CustomEvent<import("./types").UploadsFileDetail>;
    "nx-uploads-change": CustomEvent<import("./types").UploadsChangeDetail>;
    "nx-uploads-done": CustomEvent<import("./types").UploadsDoneDetail>;
    "nx-uploads-open": CustomEvent<import("./types").UploadsOpenDetail>;
  }
}

/** `<Evidence>` para SolidJS: envuelve `<nx-evidence>`. Por qué `prop:` y `bool:`, en `./index.tsx`. */
import { splitProps, type JSX } from "solid-js";
import "./jsx";
import "../components/evidence/index";
import type { NxEvidence } from "../components/evidence/evidence";
import type { EvidenceChangeDetail, EvidenceEntry, EvidenceErrorDetail, EvidenceFileDetail, EvidenceFileRef, EvidenceItem, EvidenceKind, EvidenceLabels, EvidenceLinkOption, EvidenceOpenDetail } from "../components/evidence/types";

export type { EvidenceChangeDetail, EvidenceEntry, EvidenceErrorDetail, EvidenceFileDetail, EvidenceFileRef, EvidenceItem, EvidenceKind, EvidenceLabels, EvidenceLinkOption, EvidenceOpenDetail, NxEvidence };

export interface EvidenceProps extends Omit<JSX.HTMLAttributes<NxEvidence>, "onChange" | "onError" | "children"> {
  /** La evidencia de todos los elementos: `{id, subject, kind, text, name?, href?, thumb?, by?, at?}`. */
  items?: EvidenceItem[];
  /** El elemento al que sostiene, fijo. */
  subject?: string;
  /** El `id` de un `<nx-causes>`: sigue lo enfocado en él. */
  for?: string;
  /** `POST {endpoint}` `{op: "add" | "remove", …}` → `{items}`. */
  endpoint?: string;
  /** `GET ?q=` → `{options: [{value, label, detail?}]}`. */
  linkSource?: string;
  /** El endpoint de `<nx-handoff kind="photo">` («Usar el celular»). */
  handoff?: string;
  accept?: string;
  /** Bytes (20 MB). */
  maxSize?: number;
  readonly?: boolean;
  locale?: string;
  labels?: Partial<EvidenceLabels>;
  /** Cancelable (y hay que cancelarlo): la app sube el archivo y llama `add({kind: "file", file})`. */
  onFile?: (e: CustomEvent<EvidenceFileDetail>) => void;
  onChange?: (e: CustomEvent<EvidenceChangeDetail>) => void;
  onError?: (e: CustomEvent<EvidenceErrorDetail>) => void;
  /** Cancelable: `preventDefault()` y el enlace no navega. */
  onOpen?: (e: CustomEvent<EvidenceOpenDetail>) => void;
  children?: never;
}

export function Evidence(props: EvidenceProps): JSX.Element {
  const [local, rest] = splitProps(props, ["items", "subject", "for", "endpoint", "linkSource", "handoff", "accept", "maxSize", "readonly", "locale", "labels", "onFile", "onChange", "onError", "onOpen", "children"]);
  return (
    <nx-evidence
      {...rest}
      prop:items={local.items}
      prop:labels={local.labels}
      attr:subject={local.subject}
      attr:for={local.for}
      attr:endpoint={local.endpoint}
      attr:link-source={local.linkSource}
      attr:handoff={local.handoff}
      attr:accept={local.accept}
      attr:max-size={local.maxSize === undefined ? undefined : String(local.maxSize)}
      attr:locale={local.locale}
      bool:readonly={!!local.readonly}
      on:nx-evidence-file={(e) => e.target === e.currentTarget && local.onFile?.(e)}
      on:nx-evidence-change={(e) => e.target === e.currentTarget && local.onChange?.(e)}
      on:nx-evidence-error={(e) => e.target === e.currentTarget && local.onError?.(e)}
      on:nx-evidence-open={(e) => e.target === e.currentTarget && local.onOpen?.(e)}
    />
  );
}

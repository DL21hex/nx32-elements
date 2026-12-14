/** `<Causes>` para SolidJS: envuelve `<nx-causes>`. Por qué `prop:` y `bool:`, en `./index.tsx`. */
import { splitProps, type JSX } from "solid-js";
import "./jsx";
import "../components/causes/index";
import type { NxCauses } from "../components/causes/causes";
import type { CauseCategory, CauseNode, CausesChangeDetail, CausesData, CausesErrorDetail, CausesEvidenceDetail, CausesLabels, CausesMethod, CausesOp, CausesOpDetail, CausesSelectDetail, CausesView, CausesViewDetail } from "../components/causes/types";

export type { CauseCategory, CauseNode, CausesChangeDetail, CausesData, CausesErrorDetail, CausesEvidenceDetail, CausesLabels, CausesMethod, CausesOp, CausesOpDetail, CausesSelectDetail, CausesView, CausesViewDetail, NxCauses };

export interface CausesProps extends Omit<JSX.HTMLAttributes<NxCauses>, "onChange" | "onError" | "onSelect" | "children"> {
  /** El mapa: `{problem, categories, nodes}`. */
  causes?: CausesData | null;
  /** `POST {endpoint}` `{op, …}` → `{causes}`. Sin él, todo es local (eventos). */
  endpoint?: string;
  /** `categories` (por defecto: 6M / espina de pescado) o `whys` (los 5 porqués: una sola cadena). */
  method?: CausesMethod;
  /** `tree` (por defecto) o `fishbone`. */
  view?: CausesView;
  /** Sin el conmutador árbol / espina: siempre en `view`. */
  fixedView?: boolean;
  /** «Descartar» una categoría sin escribir el motivo (dice «No aplica»). */
  optionalReason?: boolean;
  /** Sin evidencia: ni «Evidencia» / «Hipótesis» en las tarjetas, ni su borde, ni el botón, ni esas cifras. */
  noEvidence?: boolean;
  readonly?: boolean;
  disabled?: boolean;
  /** Cuántos porqués caben en una rama (9). */
  maxDepth?: number;
  locale?: string;
  labels?: Partial<CausesLabels>;
  onSelect?: (e: CustomEvent<CausesSelectDetail>) => void;
  /** Cancelable: `preventDefault()` y la operación no se aplica ni se envía. */
  onOp?: (e: CustomEvent<CausesOpDetail>) => void;
  onChange?: (e: CustomEvent<CausesChangeDetail>) => void;
  onEvidence?: (e: CustomEvent<CausesEvidenceDetail>) => void;
  onError?: (e: CustomEvent<CausesErrorDetail>) => void;
  onView?: (e: CustomEvent<CausesViewDetail>) => void;
  /** Sin hijos: el componente pinta todo su contenido. */
  children?: never;
}

export function Causes(props: CausesProps): JSX.Element {
  const [local, rest] = splitProps(props, ["causes", "endpoint", "method", "view", "fixedView", "optionalReason", "noEvidence", "readonly", "disabled", "maxDepth", "locale", "labels", "onSelect", "onOp", "onChange", "onEvidence", "onError", "onView", "children"]);
  return (
    <nx-causes
      {...rest}
      prop:causes={local.causes ?? undefined}
      prop:labels={local.labels}
      attr:endpoint={local.endpoint}
      attr:method={local.method === "whys" ? "whys" : undefined}
      attr:view={local.view}
      bool:fixed-view={!!local.fixedView}
      bool:optional-reason={!!local.optionalReason}
      bool:no-evidence={!!local.noEvidence}
      attr:max-depth={local.maxDepth === undefined ? undefined : String(local.maxDepth)}
      attr:locale={local.locale}
      bool:readonly={!!local.readonly}
      bool:disabled={!!local.disabled}
      on:nx-causes-select={(e) => e.target === e.currentTarget && local.onSelect?.(e)}
      on:nx-causes-op={(e) => e.target === e.currentTarget && local.onOp?.(e)}
      on:nx-causes-change={(e) => e.target === e.currentTarget && local.onChange?.(e)}
      on:nx-causes-evidence={(e) => e.target === e.currentTarget && local.onEvidence?.(e)}
      on:nx-causes-error={(e) => e.target === e.currentTarget && local.onError?.(e)}
      on:nx-causes-view={(e) => e.target === e.currentTarget && local.onView?.(e)}
    />
  );
}

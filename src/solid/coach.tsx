/** `<Coach>` para SolidJS: envuelve `<nx-coach>`. Por qué `prop:` y `bool:`, en `./index.tsx`. */
import { splitProps, type JSX } from "solid-js";
import "./jsx";
import "../components/coach/index";
import type { NxCoach } from "../components/coach/coach";
import type { CoachErrorDetail, CoachFocus, CoachIntent, CoachLabels, CoachRequestDetail, CoachSuggestion, CoachUseDetail } from "../components/coach/types";

export type { CoachErrorDetail, CoachFocus, CoachIntent, CoachLabels, CoachRequestDetail, CoachSuggestion, CoachUseDetail, NxCoach };

export interface CoachProps extends Omit<JSX.HTMLAttributes<NxCoach>, "onError" | "children"> {
  /** `POST {endpoint}` `{intent, focus}` → `{suggestions, note?}` o `{error}`. */
  endpoint?: string;
  /** El `id` de un `<nx-causes>`. */
  for?: string;
  /** Pedir al enfocar un nodo (por defecto sí). */
  auto?: boolean;
  /** Sin «Usar esta pregunta». */
  readonly?: boolean;
  locale?: string;
  labels?: Partial<CoachLabels>;
  /** Cancelable: `preventDefault()` y no se pide. */
  onRequest?: (e: CustomEvent<CoachRequestDetail>) => void;
  /** Cancelable: `preventDefault()` y el mapa no abre el borrador. */
  onUse?: (e: CustomEvent<CoachUseDetail>) => void;
  onError?: (e: CustomEvent<CoachErrorDetail>) => void;
  children?: never;
}

export function Coach(props: CoachProps): JSX.Element {
  const [local, rest] = splitProps(props, ["endpoint", "for", "auto", "readonly", "locale", "labels", "onRequest", "onUse", "onError", "children"]);
  return (
    <nx-coach
      {...rest}
      prop:labels={local.labels}
      attr:endpoint={local.endpoint}
      attr:for={local.for}
      attr:auto={local.auto === false ? "false" : undefined}
      attr:locale={local.locale}
      bool:readonly={!!local.readonly}
      on:nx-coach-request={(e) => e.target === e.currentTarget && local.onRequest?.(e)}
      on:nx-coach-use={(e) => e.target === e.currentTarget && local.onUse?.(e)}
      on:nx-coach-error={(e) => e.target === e.currentTarget && local.onError?.(e)}
    />
  );
}

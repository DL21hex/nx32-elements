/** `<Tabs>` para SolidJS: envuelve `<nx-tabs>`. Por qué `prop:` y `bool:`, en `./index.tsx`. */
import { splitProps, type JSX } from "solid-js";
import "./jsx";
import "../components/tabs/index";
import type { NxTabs } from "../components/tabs/tabs";
import type { TabChangeDetail, TabItem, TabsChangeDetail, TabsLabels, TabsOrientation, TabsToggleDetail, TabTone } from "../components/tabs/types";

export type { NxTabs, TabChangeDetail, TabItem, TabsChangeDetail, TabsLabels, TabsOrientation, TabsToggleDetail, TabTone };

export interface TabsProps extends Omit<JSX.HTMLAttributes<NxTabs>, "onChange" | "onToggle"> {
  /** La pestaña activa (controlada si se actualiza en `onChange`). */
  value?: string;
  /** Las pestañas, si no salen de los hijos con `data-tab`. */
  tabs?: TabItem[];
  /** La lista se queda arriba al desplazarse. */
  sticky?: boolean;
  /** `vertical`: el índice al lado de los paneles, con el estado de cada sección. */
  orientation?: TabsOrientation;
  /** Nombre de la lista para el lector de pantalla. */
  label?: string;
  labels?: Partial<TabsLabels>;
  /** Un título arriba de la lista («Ciclo 2»): pestañas como bloque de página. */
  heading?: string;
  /** Nivel del título (2–6; por omisión 3). */
  headingLevel?: number;
  /** En gris junto al título («Cerrado el 12 de marzo»). */
  subheading?: string;
  /** Una píldora junto al título («En curso») y su tono (`success`, `warning`, `danger`, `info`). */
  badge?: string;
  badgeTone?: string;
  /** El título pliega y despliega todo (con `heading`). */
  collapsible?: boolean;
  /** Plegadas: solo el título. */
  collapsed?: boolean;
  /** El estado de cada pestaña escrito también en la tira horizontal. */
  showStatus?: boolean;
  /** Al plegar o desplegar desde el título. */
  onToggle?: (e: CustomEvent<TabsToggleDetail>) => void;
  /** Cancelable: `e.preventDefault()` deja la pestaña donde estaba. */
  onChange?: (e: CustomEvent<TabsChangeDetail>) => void;
  children?: JSX.Element;
}

export function Tabs(props: TabsProps): JSX.Element {
  const [local, rest] = splitProps(props, [
    "value",
    "tabs",
    "sticky",
    "orientation",
    "label",
    "labels",
    "heading",
    "headingLevel",
    "subheading",
    "badge",
    "badgeTone",
    "collapsible",
    "collapsed",
    "showStatus",
    "onToggle",
    "onChange",
    "children",
  ]);
  // `onChange` solo con las suyas: el cambio de unas pestañas anidadas también burbujea.
  return (
    <nx-tabs
      {...rest}
      prop:value={local.value}
      prop:tabs={local.tabs}
      prop:labels={local.labels}
      attr:label={local.label}
      attr:orientation={local.orientation === "vertical" ? "vertical" : undefined}
      attr:heading={local.heading}
      attr:heading-level={local.headingLevel === undefined ? undefined : String(local.headingLevel)}
      attr:subheading={local.subheading}
      attr:badge={local.badge}
      attr:badge-tone={local.badgeTone}
      bool:sticky={!!local.sticky}
      bool:collapsible={!!local.collapsible}
      bool:collapsed={!!local.collapsed}
      bool:show-status={!!local.showStatus}
      on:nx-tabs-change={(e) => e.target === e.currentTarget && local.onChange?.(e)}
      on:nx-tabs-toggle={(e) => e.target === e.currentTarget && local.onToggle?.(e)}
    >
      {local.children}
      {/* Tope de los hijos: ver «Hijos» en ./index.tsx. */}
      <template />
    </nx-tabs>
  );
}

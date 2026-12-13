/** `<nx-tabs>`: tipos. */

/** Una pestaña. Si no se pasa `tabs`, salen de los hijos con `data-tab`. */
export interface TabItem {
  /** La clave (`value` del componente). */
  value: string;
  label: string;
  /** Un contador al lado («Documentos 12»). */
  count?: number;
  /** Errores de un formulario en esa pestaña: un contador en rojo (gana sobre `count`). */
  errors?: number;
  disabled?: boolean;
  /** Una línea de estado debajo de la etiqueta («Falta la talla de calzado»). Se ve en el índice
   *  vertical; en la tira horizontal queda solo su punto y el lector la dice. */
  status?: string;
  /** El color del punto del estado (el texto ya lo dice). Sin él, gris. */
  tone?: TabTone;
  /** Un ícono registrado (`registerIcons`) antes de la etiqueta, en el índice vertical. */
  icon?: string;
  /** La fase quedó completa: un chulito junto a la etiqueta, también en la tira horizontal. */
  done?: boolean;
  /**
   * Todavía no se puede abrir, con su motivo («Disponible cuando el plan esté ejecutado»; `true`
   * sin motivo). La pestaña lleva un candado y se puede elegir, pero en vez de su panel enseña el
   * motivo; su panel (si lo hay) queda `hidden`.
   */
  locked?: string | boolean;
}

export type TabTone = "neutral" | "info" | "success" | "warning" | "danger";

/** `horizontal` (por defecto): la tira arriba. `vertical`: el índice al lado de los paneles; en un
 *  contenedor angosto vuelve a ser la tira. */
export type TabsOrientation = "horizontal" | "vertical";

/** `nx-tabs-change`. */
export interface TabsChangeDetail {
  value: string;
  previous: string | null;
}
/** `nx-tabs-toggle`: el título plegable (`collapsible`) plegó o desplegó las pestañas. */
export interface TabsToggleDetail {
  collapsed: boolean;
}
/** @deprecated El nombre de antes (el evento era `nx-tab-change`): usa `TabsChangeDetail`. */
export type TabChangeDetail = TabsChangeDetail;

export interface TabsLabels {
  /** Para el lector de pantalla, en lugar del contador de errores: «{n} por corregir». */
  errors: string;
  /** Para el lector de pantalla, junto al chulito de una pestaña `done`. */
  done: string;
  /** Para el lector de pantalla, junto al candado; y el motivo de una `locked: true` sin texto. */
  locked: string;
}

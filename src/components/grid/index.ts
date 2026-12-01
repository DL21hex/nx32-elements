import { define } from "../../core/define";
import { NxGrid } from "./grid";

define("nx-grid", NxGrid);

export { NxGrid, GRID_LABELS } from "./grid";
export { applyFilters, crossfilter, filterLabel, formatCell, matrixCells, parseTSV, searchableText, sortRows, toHTMLTable, toTSV } from "./logic";
export type { HtmlCell } from "./logic";
export { nextStep, parseTime, readTime, sequenceMarks, sequenceState, stepsAround, type SequenceState, type StepMark, type TimeContext, type TimeReading, type TimeStep } from "./time";
export type {
  GridAccents,
  GridAction,
  GridActionDetail,
  GridChange,
  GridChangeSource,
  GridColumn,
  GridColumnsDetail,
  GridColumnType,
  GridDateRel,
  GridErrorDetail,
  GridExportDetail,
  GridFacetData,
  GridFilter,
  GridHistogram,
  GridLabels,
  GridLayout,
  GridLayoutDetail,
  GridListSlot,
  GridMatrix,
  GridMatrixCell,
  GridMatrixLabels,
  GridNarrow,
  GridOption,
  GridPage,
  GridPreset,
  GridRow,
  GridSavedView,
  GridSort,
  GridTone,
  GridTruncatedDetail,
  GridView,
  GridViewLabels,
} from "./types";

declare global {
  interface HTMLElementTagNameMap {
    "nx-grid": NxGrid;
  }
  interface HTMLElementEventMap {
    "nx-grid-filter": CustomEvent<{ filters: import("./types").GridFilter[]; sort: import("./types").GridSort | null; groupBy: string; search: string; count: number }>;
    "nx-grid-change": CustomEvent<{ changes: import("./types").GridChange[]; source: import("./types").GridChangeSource }>;
    "nx-grid-columns": CustomEvent<import("./types").GridColumnsDetail>;
    "nx-grid-selection": CustomEvent<{ ids: string[]; count: number }>;
    "nx-grid-views": CustomEvent<{ views: import("./types").GridSavedView[] }>;
    "nx-grid-open": CustomEvent<{ id: string; row: import("./types").GridRow; key: string; origin: HTMLElement | null }>;
    "nx-grid-action": CustomEvent<import("./types").GridActionDetail>;
    "nx-grid-error": CustomEvent<import("./types").GridErrorDetail>;
    "nx-grid-truncated": CustomEvent<import("./types").GridTruncatedDetail>;
    "nx-grid-export": CustomEvent<import("./types").GridExportDetail>;
    "nx-grid-layout": CustomEvent<import("./types").GridLayoutDetail>;
  }
}

/** `<Uploads>` para SolidJS: envuelve `<nx-uploads>`. Por qué `prop:`, `attr:` y `bool:`, en `./index.tsx`. */
import { splitProps, type JSX } from "solid-js";
import "./jsx";
import "../components/uploads/index";
import type { NxUploads } from "../components/uploads/uploads";
import type { UploadItem, UploadResult, UploadsChangeDetail, UploadsDoneDetail, UploadsFileDetail, UploadsLabels, UploadsOpenDetail, UploadsSummary, UploadState, UploadTone } from "../components/uploads/types";

export type { NxUploads, UploadItem, UploadResult, UploadsChangeDetail, UploadsDoneDetail, UploadsFileDetail, UploadsLabels, UploadsOpenDetail, UploadsSummary, UploadState, UploadTone };

/**
 * `settle(id, resultado)`, `start()`, `pause()`, `retry()`, `removeFile()` y `clear()` se llaman sobre el elemento:
 * con `ref` (`let cola!: NxUploads; <Uploads ref={cola} … />`), o con `e.currentTarget` leído antes
 * del primer `await` del manejador.
 */
export interface UploadsProps extends Omit<JSX.HTMLAttributes<NxUploads>, "onChange" | "children"> {
  /** Los tipos que sirven, como `<input accept>` (`.txt,text/plain`). */
  accept?: string;
  /** El tope de cada archivo, en bytes (20 MB). */
  maxSize?: number;
  /** Cuántos archivos caben en la lista (200). */
  maxFiles?: number;
  /** Cuántos suben a la vez (1 a 6; 1 por defecto). */
  concurrency?: number;
  /** Arranca sola al agregar, sin el botón «Subir». */
  auto?: boolean;
  disabled?: boolean;
  locale?: string;
  labels?: Partial<UploadsLabels>;
  /** Un archivo que sale: cancélelo (`preventDefault()`), súbalo y conteste `settle(e.detail.id, …)`. */
  onFile?: (e: CustomEvent<UploadsFileDetail>) => void;
  onChange?: (e: CustomEvent<UploadsChangeDetail>) => void;
  /** La cola se vació (o terminó lo que iba tras «Pausar»). */
  onDone?: (e: CustomEvent<UploadsDoneDetail>) => void;
  /** El enlace de una fila, cancelable (p. ej. para navegar con el router). */
  onOpen?: (e: CustomEvent<UploadsOpenDetail>) => void;
  /** Sin hijos: el componente pinta todo su contenido. */
  children?: never;
}

export function Uploads(props: UploadsProps): JSX.Element {
  const [local, rest] = splitProps(props, ["accept", "maxSize", "maxFiles", "concurrency", "auto", "disabled", "locale", "labels", "onFile", "onChange", "onDone", "onOpen", "children"]);
  return (
    <nx-uploads
      {...rest}
      prop:labels={local.labels}
      attr:accept={local.accept}
      attr:max-size={local.maxSize === undefined ? undefined : String(local.maxSize)}
      attr:max-files={local.maxFiles === undefined ? undefined : String(local.maxFiles)}
      attr:concurrency={local.concurrency === undefined ? undefined : String(local.concurrency)}
      attr:locale={local.locale}
      bool:auto={!!local.auto}
      bool:disabled={!!local.disabled}
      on:nx-uploads-file={(e) => e.target === e.currentTarget && local.onFile?.(e)}
      on:nx-uploads-change={(e) => e.target === e.currentTarget && local.onChange?.(e)}
      on:nx-uploads-done={(e) => e.target === e.currentTarget && local.onDone?.(e)}
      on:nx-uploads-open={(e) => e.target === e.currentTarget && local.onOpen?.(e)}
    />
  );
}

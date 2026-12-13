# `<nx-uploads>`: integración

Muchos archivos de una vez, cada uno subido por la app con su propio estado. El uso está en el
README; aquí, dónde vive y por qué es así.

## Dónde está cableado

- **Archivos**: `uploads.ts` (el elemento), `logic.ts` (si un archivo sirve, qué sale después, la
  respuesta limpia y el resumen; sin DOM), `types.ts`, `uploads.css`, `index.ts`. Pruebas:
  `test/uploads.logic.test.ts`, `test/uploads.dom.test.ts`.
- **BDUI**: `src/bdui.ts`, `Uploads: "uploads"`. **Entradas**: `vite.config.ts`,
  `scripts/build-css.mjs`, `src/styles/nx32-elements.css`, `src/index.ts`, `package.json`
  `exports["./uploads"]`.
- **Solid**: `src/solid/uploads.tsx` (`<Uploads>`), con los tipos JSX en `src/solid/jsx.ts`.
- **Galería**: `#/uploads` (`gallery/demo-uploads.ts`: TXT de nómina con un servidor de mentira que
  tarda, contesta «sin cambios» a una finca repetida y rechaza el archivo sin periodo).

## Decisiones

- **El elemento no sube nada** (principio 2 de la librería): cada archivo sale en un evento
  cancelable y vuelve con `settle`, como `<nx-tasks>`. La app decide a dónde va, con qué cabeceras
  y qué hace antes (subirlo a un almacén y después avisarle a su servidor, por ejemplo). Una función
  `upload` como prop sería más corta, pero no la podría mandar un payload BDUI.
- **Un archivo, una petición.** La cola existe para que cada archivo sea su propia petición: un
  servidor que procesa uno por petición no se queda sin tiempo ni sin presupuesto (en Cloudflare
  Workers, ~32 llamadas a otros servicios por petición) con 35 archivos.
- **La concurrencia la fija quien integra, no la persona**: cuántos a la vez aguanta el servidor
  depende de él (una base que escribe en serie no gana nada con seis).
- **Lo que no sirve se queda en la lista con su motivo** (y no se descarta callado): quien soltó 35
  archivos tiene que ver por qué entraron 33.
- **Un `settle` dentro del manejador del evento es válido**: la cola es reentrante y no saca dos
  veces el mismo archivo (prueba «un settle dentro del manejador…»).
- **`removeFile`, no `remove`**: `remove()` es de todo `Element` y sacaría el componente del DOM.
- **En un `<nx-dialog>`, lo pendiente es lo que no se cargó** (0.35.1). El diálogo ponía su marca
  de cambios con el `change` del `<input type="file">` escondido y no la quitaba nunca: cargar 35
  TXT y cerrar pedía «Descartar». Ahora `<nx-uploads>` lleva su cuenta como `<nx-form>` (`dirty`:
  en cola, subiendo o con error; `markClean()`: suelta lo que no salió) y el diálogo la consulta
  (`OWN_COUNT` en `dialog.ts`). Un archivo con error cuenta: cerrar perdería «Reintentar».

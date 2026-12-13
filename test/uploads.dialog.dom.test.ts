// @vitest-environment happy-dom
//
// <nx-uploads> dentro de un <nx-dialog>: el aviso de «cambios sin guardar» sale por lo que no se
// cargó, nunca por haber elegido archivos. Hasta la 0.35.0 el `change` del <input type="file">
// escondido marcaba el diálogo y la marca no se iba: cargar 35 TXT y cerrar pedía «Descartar».
// happy-dom no tiene Popover API: se simula con sus eventos, como en dialog.dom.test.ts.
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import "../src/components/dialog/index";
import "../src/components/uploads/index";
import type { NxDialog } from "../src/components/dialog/index";
import type { NxUploads, UploadsFileDetail } from "../src/components/uploads/index";

beforeAll(() => {
  const fire = (el: HTMLElement, newState: string) => {
    for (const type of ["beforetoggle", "toggle"]) el.dispatchEvent(Object.assign(new Event(type), { newState }));
  };
  HTMLElement.prototype.showPopover = function (this: HTMLElement) {
    fire(this, "open");
  };
  HTMLElement.prototype.hidePopover = function (this: HTMLElement) {
    fire(this, "closed");
  };
  Element.prototype.getClientRects = function () {
    return [{}] as unknown as DOMRectList;
  };
});
afterEach(() => {
  document.querySelectorAll("nx-dialog").forEach((d) => (d as NxDialog).open && (d as NxDialog).close());
  document.body.innerHTML = "";
});

const txt = (name: string) => new File(["x".repeat(100)], name, { type: "text/plain", lastModified: 1 });

function mount() {
  document.body.innerHTML = '<nx-dialog mode="panel" heading="Cargar desprendibles"><nx-uploads accept=".txt,text/plain"></nx-uploads></nx-dialog>';
  const d = document.querySelector("nx-dialog") as NxDialog;
  void d.show();
  const up = d.querySelector("nx-uploads") as NxUploads;
  const got: UploadsFileDetail[] = [];
  up.addEventListener("nx-uploads-file", (e) => {
    e.preventDefault();
    got.push(e.detail);
  });
  return { d, up, got };
}

/** Lo que hace la persona con «Elige archivos»: el navegador llena el input y emite input + change. */
function choose(up: NxUploads, files: File[]) {
  const input = up.querySelector<HTMLInputElement>('input[type="file"]')!;
  Object.defineProperty(input, "files", { value: files, configurable: true });
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

const closeX = (d: NxDialog) => d.querySelector<HTMLButtonElement>(".nx-dialog__x")!.click();
const guard = (d: NxDialog) => d.querySelector<HTMLElement>(".nx-dialog__guard")!;
const start = (up: NxUploads) => up.querySelector<HTMLButtonElement>('.nx-uploads__acts [data-act="start"]')!.click();

describe("<nx-uploads> dentro de <nx-dialog>", () => {
  it("con todo cargado, cerrar no pide confirmar (el caso que pedía «Descartar»)", () => {
    const { d, up, got } = mount();
    choose(up, [txt("a.txt"), txt("b.txt")]);
    expect(up.items.map((i) => i.state)).toEqual(["queued", "queued"]);
    // Elegidos y sin cargar: eso sí es pendiente.
    expect(d.dirty).toBe(true);
    start(up);
    up.settle(got[0].id, { message: "Listo" });
    expect(d.dirty).toBe(true);
    up.settle(got[1].id, { message: "Sin cambios", tone: "neutral" });
    expect(up.dirty).toBe(false);
    expect(d.dirty).toBe(false);
    closeX(d);
    expect(d.open).toBe(false);
    expect(guard(d).hidden).toBe(true);
  });

  it("con archivos sin cargar, cerrar avisa; «Descartar» cierra y suelta lo que no salió", () => {
    const { d, up } = mount();
    choose(up, [txt("a.txt")]);
    closeX(d);
    expect(d.open).toBe(true);
    expect(guard(d).hidden).toBe(false);
    d.querySelector<HTMLButtonElement>("[data-guard='discard']")!.click();
    expect(d.open).toBe(false);
    expect(up.items).toEqual([]);
    // Al abrir otra vez empieza limpio.
    void d.show();
    expect(d.dirty).toBe(false);
  });

  it("un archivo con error cuenta como pendiente (cerrar perdería «Reintentar»)", () => {
    const { d, up, got } = mount();
    choose(up, [txt("a.txt"), txt("b.txt")]);
    start(up);
    up.settle(got[0].id, { message: "Listo" });
    up.settle(got[1].id, { error: "El archivo no trae periodo" });
    expect(d.dirty).toBe(true);
    closeX(d);
    expect(guard(d).hidden).toBe(false);
    d.querySelector<HTMLButtonElement>("[data-guard='discard']")!.click();
    expect(d.open).toBe(false);
    // Lo cargado queda; lo que falló se suelta.
    expect(up.items.map((i) => [i.name, i.state])).toEqual([["a.txt", "done"]]);
  });

  it("lo que está subiendo no se suelta al descartar: termina, y entonces ya no hay pendiente", () => {
    const { d, up, got } = mount();
    choose(up, [txt("a.txt"), txt("b.txt")]);
    start(up);
    expect(up.items.map((i) => i.state)).toEqual(["running", "queued"]);
    closeX(d);
    d.querySelector<HTMLButtonElement>("[data-guard='discard']")!.click();
    expect(d.open).toBe(false);
    expect(up.items.map((i) => [i.name, i.state])).toEqual([["a.txt", "running"]]);
    up.settle(got[0].id, { message: "Listo" });
    expect(got).toHaveLength(1);
    expect(up.dirty).toBe(false);
  });

  it("escribir en un campo del autor fuera de <nx-uploads> sigue marcando el diálogo", () => {
    document.body.innerHTML = '<nx-dialog heading="x"><input name="nota"><nx-uploads></nx-uploads></nx-dialog>';
    const d = document.querySelector("nx-dialog") as NxDialog;
    void d.show();
    d.querySelector("input")!.dispatchEvent(new Event("input", { bubbles: true }));
    expect(d.dirty).toBe(true);
  });
});

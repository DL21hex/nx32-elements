// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/components/uploads/index";
import type { NxUploads, UploadsFileDetail } from "../src/components/uploads/index";

afterEach(() => {
  document.body.innerHTML = "";
});

const txt = (name: string, size = 100, lastModified = 1) => new File(["x".repeat(size)], name, { type: name.endsWith(".png") ? "image/png" : "text/plain", lastModified });

function mount(attrs = 'accept=".txt,text/plain"') {
  document.body.innerHTML = `<nx-uploads ${attrs}></nx-uploads>`;
  return document.querySelector("nx-uploads") as NxUploads;
}

/** Lo que la app recibe: cada `nx-uploads-file`, reclamado. */
function claim(el: NxUploads) {
  const got: UploadsFileDetail[] = [];
  el.addEventListener("nx-uploads-file", (e) => {
    e.preventDefault();
    got.push(e.detail);
  });
  return got;
}

const rows = (el: NxUploads) => [...el.querySelectorAll<HTMLLIElement>(".nx-uploads__item")];
const states = (el: NxUploads) => rows(el).map((r) => r.dataset.state);
const button = (el: NxUploads, act: string) => el.querySelector<HTMLButtonElement>(`.nx-uploads__acts [data-act="${act}"]`);

describe("<nx-uploads>", () => {
  it("lista lo agregado, con su motivo lo que no sirve, sin repetir", () => {
    const el = mount();
    const a = txt("a.txt");
    expect(el.add([a, txt("foto.png"), txt("vacio.txt", 0)])).toBe(1);
    expect(states(el)).toEqual(["queued", "rejected", "rejected"]);
    expect(rows(el)[1].querySelector(".nx-uploads__msg")!.textContent).toBe("Este tipo de archivo no sirve aquí: elige TXT, text/plain");
    expect(el.add([a])).toBe(0);
    expect(el.querySelector(".nx-uploads__note")!.textContent).toBe("1 ya estaba en la lista");
    expect(el.querySelector(".nx-uploads__lim")!.textContent).toBe("TXT, text/plain · hasta 20 MB cada uno");
    expect(button(el, "start")!.textContent).toBe("Subir 1 archivo");
    expect(el.querySelector(".nx-uploads__sum")!.textContent).toBe("1 en cola · 2 no sirven");
  });

  it("no pasa del tope de archivos", () => {
    const el = mount('max-files="2"');
    expect(el.add([txt("a.txt"), txt("b.txt"), txt("c.txt")])).toBe(2);
    expect(el.querySelector(".nx-uploads__note")!.textContent).toBe("Caben 2 archivos: 1 quedaron fuera");
  });

  it("sube de uno en uno: el siguiente sale cuando la app contesta el anterior", () => {
    const el = mount();
    const got = claim(el);
    const done = vi.fn();
    el.addEventListener("nx-uploads-done", done);
    el.add([txt("a.txt"), txt("b.txt"), txt("c.txt")]);
    expect(got).toEqual([]);
    button(el, "start")!.click();
    expect(got.map((d) => d.file.name)).toEqual(["a.txt"]);
    expect(states(el)).toEqual(["running", "queued", "queued"]);
    expect(el.running).toBe(true);
    expect(el.querySelector(".nx-uploads__sum")!.textContent).toBe("Subiendo · 0 de 3");
    expect(el.settle(got[0].id, { message: "PORLAMAR: 481 desprendibles nuevos", href: "/hcm/payslips/batch/1", hrefLabel: "Ver lote" })).toBe(true);
    expect(got.map((d) => d.file.name)).toEqual(["a.txt", "b.txt"]);
    const link = rows(el)[0].querySelector<HTMLAnchorElement>("a[data-act=open]")!;
    expect(link.textContent).toBe("Ver lote");
    expect(link.getAttribute("href")).toBe("/hcm/payslips/batch/1");
    el.settle(got[1].id, { error: "El archivo no trae periodo" });
    el.settle(got[2].id, { message: "Sin cambios", tone: "neutral" });
    expect(states(el)).toEqual(["done", "failed", "done"]);
    expect(rows(el)[2].dataset.tone).toBe("neutral");
    expect(done).toHaveBeenCalledTimes(1);
    expect(done.mock.calls[0][0].detail.summary).toMatchObject({ total: 3, done: 2, failed: 1 });
    expect(el.running).toBe(false);
    expect(el.querySelector(".nx-uploads__sum")!.textContent).toBe("2 listos · 1 con error");
    expect(el.settle(got[0].id, {})).toBe(false);
  });

  it("de N a la vez con concurrency", () => {
    const el = mount('concurrency="2" auto');
    const got = claim(el);
    el.add([txt("a.txt"), txt("b.txt"), txt("c.txt")]);
    expect(got.map((d) => d.file.name)).toEqual(["a.txt", "b.txt"]);
    el.settle(got[1].id, {});
    expect(got.map((d) => d.file.name)).toEqual(["a.txt", "b.txt", "c.txt"]);
    expect(states(el)).toEqual(["running", "done", "running"]);
  });

  it("un settle dentro del manejador no saca dos veces el mismo archivo", () => {
    const el = mount('concurrency="2"');
    const names: string[] = [];
    el.addEventListener("nx-uploads-file", (e) => {
      e.preventDefault();
      names.push(e.detail.file.name);
      el.settle(e.detail.id, {});
    });
    el.add([txt("a.txt"), txt("b.txt"), txt("c.txt")]);
    el.start();
    expect(names).toEqual(["a.txt", "b.txt", "c.txt"]);
    expect(states(el)).toEqual(["done", "done", "done"]);
  });

  it("reintentar vuelve a la cola lo que falló, con otro intento", () => {
    const el = mount();
    const got = claim(el);
    el.add([txt("a.txt")]);
    el.start();
    el.settle(got[0].id, { error: "Se cayó la conexión" });
    expect(button(el, "retry-all")!.textContent).toBe("Reintentar 1 con error");
    rows(el)[0].querySelector<HTMLButtonElement>("[data-act=retry]")!.click();
    expect(got.map((d) => d.attempt)).toEqual([1, 2]);
    expect(got[1].id).toBe(got[0].id);
  });

  it("pausar deja terminar lo que va y continuar sigue", () => {
    const el = mount();
    const got = claim(el);
    const done = vi.fn();
    el.addEventListener("nx-uploads-done", done);
    el.add([txt("a.txt"), txt("b.txt")]);
    el.start();
    button(el, "pause")!.click();
    el.settle(got[0].id, {});
    expect(got).toHaveLength(1);
    expect(done).toHaveBeenCalledTimes(1);
    expect(button(el, "start")!.textContent).toBe("Continuar");
    button(el, "start")!.click();
    expect(got).toHaveLength(2);
  });

  it("si nadie reclama el archivo, la fila lo dice y la cola para", () => {
    const el = mount();
    el.add([txt("a.txt"), txt("b.txt")]);
    el.start();
    expect(states(el)).toEqual(["failed", "queued"]);
    expect(rows(el)[0].querySelector(".nx-uploads__msg")!.textContent).toBe("Aquí no se pueden subir archivos");
    expect(el.running).toBe(false);
  });

  it("quitar y vaciar no tocan lo que está subiendo", () => {
    const el = mount();
    const got = claim(el);
    el.add([txt("a.txt"), txt("b.txt")]);
    el.start();
    expect(el.removeFile(got[0].id)).toBe(false);
    rows(el)[1].querySelector<HTMLButtonElement>("[data-act=remove]")!.click();
    expect(states(el)).toEqual(["running"]);
    el.clear();
    expect(states(el)).toEqual(["running"]);
    el.settle(got[0].id, {});
    el.clear();
    expect(rows(el)).toHaveLength(0);
    expect(el.querySelector<HTMLElement>(".nx-uploads__bar")!.hidden).toBe(true);
  });

  it("soltar varios archivos los agrega; con disabled no", () => {
    const el = mount();
    const drop = (files: File[]) => {
      const e = new Event("drop", { bubbles: true, cancelable: true });
      Object.defineProperty(e, "dataTransfer", { value: { files, types: ["Files"] } });
      el.querySelector(".nx-uploads__zone")!.dispatchEvent(e);
    };
    drop([txt("a.txt"), txt("b.txt")]);
    expect(states(el)).toEqual(["queued", "queued"]);
    el.disabled = true;
    drop([txt("c.txt")]);
    expect(rows(el)).toHaveLength(2);
    expect(el.querySelector<HTMLButtonElement>(".nx-uploads__zone")!.disabled).toBe(true);
  });

  it("el enlace de una fila avisa y se puede cancelar", () => {
    const el = mount('auto');
    const got = claim(el);
    el.add([txt("a.txt")]);
    el.settle(got[0].id, { href: "/x" });
    const open = vi.fn((e: Event) => e.preventDefault());
    el.addEventListener("nx-uploads-open", open);
    const a = rows(el)[0].querySelector<HTMLAnchorElement>("a")!;
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    a.dispatchEvent(click);
    expect(open).toHaveBeenCalledTimes(1);
    expect(click.defaultPrevented).toBe(true);
  });

  it("los textos se cambian con labels y el cambio se avisa", () => {
    const el = mount();
    const changes = vi.fn();
    el.addEventListener("nx-uploads-change", changes);
    el.labels = { start: "Importar {n} TXT" };
    el.add([txt("a.txt"), txt("b.txt")]);
    expect(button(el, "start")!.textContent).toBe("Importar 2 TXT");
    expect(changes).toHaveBeenCalled();
    expect(changes.mock.lastCall![0].detail.summary.queued).toBe(2);
    expect(el.items.map((i) => i.name)).toEqual(["a.txt", "b.txt"]);
    expect("file" in el.items[0]).toBe(false);
  });
});

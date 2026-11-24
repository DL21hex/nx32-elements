// @vitest-environment happy-dom
//
// El servidor es un `fetch` de mentira: `{op: "add" | "remove"}` → `{items}` y el `link-source`.
// La confirmación de «Quitar» (`nxConfirm`) y `<nx-handoff>` son de mentira.
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ confirm: vi.fn(async () => true) }));
vi.mock("../src/components/confirm/index", () => ({ nxConfirm: mocks.confirm }));
vi.mock("../src/components/handoff/index", () => {
  class FakeHandoff extends HTMLElement {}
  if (!customElements.get("nx-handoff")) customElements.define("nx-handoff", FakeHandoff);
  return { NxHandoff: FakeHandoff };
});

import "../src/components/evidence/index";
import "../src/components/evidence/evidence-link";
import "../src/components/causes/index";
import type { EvidenceChangeDetail, EvidenceFileDetail, EvidenceItem, NxEvidence } from "../src/components/evidence/index";
import type { NxCauses } from "../src/components/causes/index";

beforeAll(() => {
  Element.prototype.scrollIntoView = function () {};
});
afterEach(() => {
  vi.unstubAllGlobals();
  mocks.confirm.mockClear();
  document.body.innerHTML = "";
});

const tick = () => new Promise((r) => setTimeout(r, 0));
async function until(check: () => unknown, ms = 1500): Promise<void> {
  const t0 = Date.now();
  while (!check()) {
    if (Date.now() - t0 > ms) throw new Error(`no se cumplió: ${check}`);
    await new Promise((r) => setTimeout(r, 5));
  }
}
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

const ITEMS: EvidenceItem[] = [
  { id: "1", subject: "a", kind: "file", text: "Foto del filtro tapado", name: "filtro.jpg", href: "/f/1", thumb: "/t/1.jpg", by: "Laura", at: "2026-11-20T15:00:00Z" },
  { id: "2", subject: "a", kind: "link", text: "La OT de mantenimiento no se cerró", name: "OT-881", href: "/ot/881" },
  { id: "3", subject: "b", kind: "note", text: "Lo confirmó el operador del turno" },
];

function mount(attrs = 'subject="a"', items: EvidenceItem[] = ITEMS): NxEvidence {
  document.body.insertAdjacentHTML("beforeend", `<nx-evidence ${attrs}></nx-evidence>`);
  const el = document.querySelector("nx-evidence")!;
  el.items = structuredClone(items);
  return el;
}
const text = (el: Element) => el.querySelector<HTMLTextAreaElement>('[data-f="text"]')!;
const type = (t: HTMLTextAreaElement | HTMLInputElement, v: string) => {
  t.value = v;
  t.dispatchEvent(new Event("input", { bubbles: true }));
};
const submit = (el: Element) => el.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
const pickFile = (el: Element, file: File) => {
  const input = el.querySelector<HTMLInputElement>('input[type="file"]')!;
  Object.defineProperty(input, "files", { value: [file], configurable: true });
  input.dispatchEvent(new Event("change", { bubbles: true }));
};

describe("<nx-evidence>", () => {
  it("muestra la evidencia del elemento: miniatura, ícono, qué prueba y el enlace en otra pestaña", async () => {
    const el = mount();
    await tick();
    const items = [...el.querySelectorAll(".nx-evidence__item")];
    expect(items.map((i) => i.querySelector(".nx-evidence__text")!.textContent)).toEqual(["Foto del filtro tapado", "La OT de mantenimiento no se cerró"]);
    expect(items[0].querySelector("img")!.getAttribute("referrerpolicy")).toBe("no-referrer");
    expect(items[1].querySelector("img")).toBeNull();
    const a = items[0].querySelector("a")!;
    expect(a.getAttribute("target")).toBe("_blank");
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(items[0].querySelector(".nx-evidence__meta")!.textContent).toMatch(/^Laura · \d/);
    expect(el.querySelector(".nx-evidence__count")!.textContent).toBe("2 evidencias");
    // Archivo y Nota (sin link-source no hay Enlace).
    expect([...el.querySelectorAll("[data-kind]")].map((b) => (b as HTMLElement).dataset.kind)).toEqual(["file", "note"]);
    // Cancelado, el enlace no navega (la app abre lo suyo).
    let opened: unknown;
    el.addEventListener("nx-evidence-open", (e) => ((opened = e.detail), e.preventDefault()), { once: true });
    const click = new MouseEvent("click", { bubbles: true, cancelable: true });
    a.dispatchEvent(click);
    expect(opened).toEqual({ item: expect.objectContaining({ id: "1" }) });
    expect(click.defaultPrevented).toBe(true);
  });

  it("un href peligroso no se pinta; readonly no deja agregar ni quitar", async () => {
    const el = mount('subject="a" readonly', [{ id: "x", subject: "a", kind: "link", text: "Mala", name: "x", href: "javascript:alert(1)" }]);
    await tick();
    expect(el.querySelector(".nx-evidence__item a")).toBeNull();
    expect(el.querySelector("form")!.hidden).toBe(true);
    expect(el.querySelector("[data-remove]")).toBeNull();
  });

  it("una nota: pide «¿Qué prueba?» y la agrega (local, nx-evidence-change)", async () => {
    const el = mount();
    const changes: EvidenceChangeDetail[] = [];
    el.addEventListener("nx-evidence-change", (e) => changes.push(e.detail));
    await tick();
    el.querySelector<HTMLButtonElement>('[data-kind="note"]')!.click();
    submit(el);
    expect(el.querySelector('[role="alert"]')!.textContent).toBe("Escribe qué prueba.");
    expect(text(el).getAttribute("aria-invalid")).toBe("true");
    type(text(el), "El operador vio el filtro tapado");
    submit(el);
    expect(changes).toHaveLength(1);
    expect(changes[0].subject).toBe("a");
    expect(changes[0].items.at(-1)).toMatchObject({ subject: "a", kind: "note", text: "El operador vio el filtro tapado" });
    expect(text(el).value).toBe("");
  });

  it("un archivo: sale en nx-evidence-file; la app lo sube y llama add() con su referencia", async () => {
    const { calls } = (() => {
      const calls: Record<string, unknown>[] = [];
      vi.stubGlobal(
        "fetch",
        vi.fn(async (_u: RequestInfo | URL, init: RequestInit = {}) => {
          const body = JSON.parse(String(init.body));
          calls.push(body);
          return json({ items: [...ITEMS, { id: "9", subject: body.subject, kind: "file", text: body.text, name: body.file.name, href: "/f/9" }] });
        }),
      );
      return { calls };
    })();
    const el = mount('subject="a" endpoint="/api/evidencia"');
    const files: EvidenceFileDetail[] = [];
    el.addEventListener("nx-evidence-file", (e) => {
      e.preventDefault();
      files.push(e.detail);
    });
    await tick();
    const file = new File(["x".repeat(100)], "bomba.jpg", { type: "image/jpeg" });
    pickFile(el, file);
    expect(el.querySelector(".nx-evidence__chosen")!.textContent).toContain("bomba.jpg");
    expect(document.activeElement).toBe(text(el));
    type(text(el), "La bomba sin refrigerante");
    submit(el);
    expect(files).toEqual([{ subject: "a", file, text: "La bomba sin refrigerante" }]);
    expect(el.querySelector(".nx-evidence__status")!.textContent).toBe("Adjuntando bomba.jpg…");
    const got = await el.add({ kind: "file", text: "La bomba sin refrigerante", file: { key: "r2/abc", name: "bomba.jpg", type: "image/jpeg", size: 100 } });
    expect(calls).toEqual([{ op: "add", subject: "a", kind: "file", text: "La bomba sin refrigerante", file: { key: "r2/abc", name: "bomba.jpg", type: "image/jpeg", size: 100 } }]);
    expect(got!.map((i) => i.id)).toEqual(["1", "2", "3", "9"]);
    expect(el.querySelector(".nx-evidence__status")).toBeNull();
    expect(el.querySelectorAll(".nx-evidence__item")).toHaveLength(3);
  });

  it("sin quien suba el archivo, avisa; un tipo o un tamaño que no sirven no pasan", async () => {
    const el = mount('subject="a" accept="image/*" max-size="50"');
    await tick();
    pickFile(el, new File(["x"], "informe.pdf", { type: "application/pdf" }));
    expect(el.querySelector('[role="alert"]')!.textContent).toBe("Ese tipo de archivo no sirve aquí.");
    pickFile(el, new File(["x".repeat(80)], "grande.png", { type: "image/png" }));
    expect(el.querySelector('[role="alert"]')!.textContent).toBe("El archivo pasa de 50 B.");
    pickFile(el, new File(["x"], "ok.png", { type: "image/png" }));
    type(text(el), "Se ve el sello roto");
    submit(el);
    expect(el.querySelector('[role="alert"]')!.textContent).toBe("Aquí no se pueden adjuntar archivos.");
    expect(el.querySelector(".nx-evidence__chosen")!.textContent).toContain("ok.png");
  });

  it("pegar o soltar un archivo lo deja listo", async () => {
    const el = mount();
    await tick();
    const file = new File(["x"], "captura.png", { type: "image/png" });
    const paste = new Event("paste", { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(paste, "clipboardData", { value: { files: [file] } });
    text(el).dispatchEvent(paste);
    expect(paste.defaultPrevented).toBe(true);
    expect(el.querySelector(".nx-evidence__chosen")!.textContent).toContain("captura.png");
    el.querySelector<HTMLButtonElement>('[data-clear="file"]')!.click();
    expect(el.querySelector(".nx-evidence__chosen")).toBeNull();
    const drop = new Event("drop", { bubbles: true, cancelable: true }) as DragEvent;
    Object.defineProperty(drop, "dataTransfer", { value: { files: [new File(["y"], "otra.jpg", { type: "image/jpeg" })], types: ["Files"] } });
    el.dispatchEvent(drop);
    expect(el.querySelector(".nx-evidence__chosen")!.textContent).toContain("otra.jpg");
  });

  it("un enlace: busca en link-source y agrega {link}", async () => {
    const urls: string[] = [];
    const bodies: unknown[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (u: RequestInfo | URL, init: RequestInit = {}) => {
        if (init.method === "POST") {
          bodies.push(JSON.parse(String(init.body)));
          return json({ items: ITEMS });
        }
        urls.push(String(u));
        return json({ options: [{ value: "ot-881", label: "OT-881", detail: "Mantenimiento · cerrada" }] });
      }),
    );
    const el = mount('subject="a" endpoint="/api/evidencia" link-source="/api/registros"');
    await tick();
    el.querySelector<HTMLButtonElement>('[data-kind="link"]')!.click();
    await until(() => el.querySelector('[role="combobox"]'));
    const box = el.querySelector<HTMLInputElement>('[role="combobox"]')!;
    box.value = "OT 881";
    box.dispatchEvent(new Event("input", { bubbles: true }));
    await until(() => el.querySelector('[role="option"]'), 2000);
    expect(urls).toEqual(["/api/registros?q=OT%20881"]);
    expect(box.getAttribute("aria-expanded")).toBe("true");
    box.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    expect(el.querySelector(".nx-evidence__chosen")!.textContent).toContain("OT-881");
    type(text(el), "La OT se cerró sin cambiar el filtro");
    submit(el);
    await until(() => bodies.length === 1);
    expect(bodies[0]).toEqual({ op: "add", subject: "a", kind: "link", text: "La OT se cerró sin cambiar el filtro", link: { id: "ot-881", label: "OT-881" } });
  });

  it("quitar pide confirmación y manda {op: remove}; un {error} lo devuelve", async () => {
    let fail = false;
    const bodies: unknown[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_u: RequestInfo | URL, init: RequestInit = {}) => {
        bodies.push(JSON.parse(String(init.body)));
        return fail ? json({ error: "No se puede" }, 409) : json({ items: ITEMS.filter((i) => i.id !== "2") });
      }),
    );
    const el = mount('subject="a" endpoint="/api/evidencia"');
    const errors: unknown[] = [];
    el.addEventListener("nx-evidence-error", (e) => errors.push(e.detail));
    await tick();
    el.querySelector<HTMLButtonElement>('[data-remove="2"]')!.click();
    await until(() => bodies.length === 1);
    expect(mocks.confirm).toHaveBeenCalledWith(expect.objectContaining({ heading: "¿Quitar esta evidencia?" }));
    expect(bodies[0]).toEqual({ op: "remove", id: "2" });
    await until(() => el.querySelectorAll(".nx-evidence__item").length === 1);
    fail = true;
    expect(await el.remove("1")).toBe(false);
    expect(el.querySelectorAll(".nx-evidence__item")).toHaveLength(1);
    expect(errors).toEqual([{ op: "remove", message: "No se puede" }]);
    expect(el.querySelector('[role="alert"]')!.textContent).toBe("No se guardó: No se puede");
  });

  it("remove() sin id saca el elemento del DOM, como siempre", () => {
    const el = mount();
    el.remove();
    expect(el.isConnected).toBe(false);
  });

  it("con for sigue lo enfocado en <nx-causes>, lo nombra por su respuesta, y «Evidencia» abre la captura", async () => {
    document.body.innerHTML = '<nx-causes id="mapa"></nx-causes>';
    const causes = document.querySelector("nx-causes") as NxCauses;
    causes.causes = { problem: { title: "P" }, categories: [{ id: "m", label: "Máquina" }], nodes: [{ id: "a", category: "m", question: "q", answer: "La bomba se recalentó" }, { id: "b", parent: "a", category: "m", question: "q", answer: "El filtro estaba tapado" }] };
    await tick();
    const el = mount('for="mapa"');
    await tick();
    expect(el.querySelector(".nx-evidence__empty")!.textContent).toBe("Elige un porqué del mapa para ver y agregar su evidencia.");
    expect(el.querySelector("form")!.hidden).toBe(true);
    causes.select("a");
    await tick();
    expect(el.querySelector(".nx-evidence__about")!.textContent).toBe("Sostiene: La bomba se recalentó");
    expect(el.querySelectorAll(".nx-evidence__item")).toHaveLength(2);
    const changes: EvidenceChangeDetail[] = [];
    el.addEventListener("nx-evidence-change", (e) => changes.push(e.detail));
    causes.select("b");
    causes.querySelector<HTMLButtonElement>('[data-key="n:b"] [data-a="evidence"]')!.click();
    await tick();
    expect(el.querySelector(".nx-evidence__about")!.textContent).toBe("Sostiene: El filtro estaba tapado");
    expect(document.activeElement).toBe(text(el));
    el.querySelector<HTMLButtonElement>('[data-kind="note"]')!.click();
    type(text(el), "Lo vio el operador");
    submit(el);
    expect(changes[0]).toMatchObject({ subject: "b", for: "mapa" });
    // El mapa cuenta la evidencia de ese nodo (la que ya tenía y la nueva).
    await tick();
    expect(causes.causes.nodes.find((n) => n.id === "b")!.evidence).toBe(2);
    expect(causes.querySelector('[data-key="n:b"] .nx-causes__card')!.textContent).toContain("2 evidencias");
  });

  it("handoff: el celular entrega la foto en el mismo input", async () => {
    const el = mount('subject="a" handoff="/api/handoff"');
    await tick();
    const ho = el.querySelector("nx-handoff")!;
    expect(ho.getAttribute("kind")).toBe("photo");
    expect(ho.getAttribute("for")).toBe(el.querySelector('input[type="file"]')!.id);
  });
});

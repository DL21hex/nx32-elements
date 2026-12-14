// @vitest-environment happy-dom
//
// <nx-causes> 0.34.0 en el DOM: «No aplica» sin motivo, el método de 5 porqués, la vista fija, un
// porqué en varias categorías y dos mapas (cada uno con su evidencia y su IA) en la misma página.
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ confirm: vi.fn(async (_o: { message: string }) => true) }));
vi.mock("../src/components/confirm/index", () => ({ nxConfirm: mocks.confirm }));

import "../src/components/causes/index";
import "../src/components/evidence/index";
import "../src/components/coach/index";
import { SPOT } from "../src/components/causes/logic";
import type { CausesData, CausesOp, NxCauses } from "../src/components/causes/index";
import type { NxCoach } from "../src/components/coach/index";
import type { EvidenceChangeDetail, NxEvidence } from "../src/components/evidence/index";

beforeAll(() => {
  Element.prototype.scrollIntoView = function () {};
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  mocks.confirm.mockClear();
  document.body.innerHTML = "";
});

const tick = () => new Promise((r) => setTimeout(r, 0));
async function until(check: () => unknown, ms = 2000): Promise<void> {
  const t0 = Date.now();
  while (!check()) {
    if (Date.now() - t0 > ms) throw new Error(`no se cumplió: ${check}`);
    await new Promise((r) => setTimeout(r, 5));
  }
}
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

function mount(attrs: string, data: CausesData): NxCauses {
  document.body.innerHTML = `<nx-causes id="mapa" ${attrs}></nx-causes>`;
  const el = document.querySelector("nx-causes")!;
  el.causes = structuredClone(data);
  return el;
}
const item = (el: Element, k: string) => el.querySelector<HTMLElement>(`[role="treeitem"][data-key="${k}"]`)!;
const card = (el: Element, k: string) => item(el, k).querySelector<HTMLElement>(":scope > .nx-causes__card")!;
const btn = (scope: Element, a: string) => scope.querySelector<HTMLButtonElement>(`[data-a="${a}"]`);
const key = (t: Element, k: string) => t.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const typeIn = (el: HTMLInputElement | HTMLTextAreaElement, v: string) => {
  el.value = v;
  el.dispatchEvent(new Event("input", { bubbles: true }));
};
const ops = (el: NxCauses) => {
  const out: CausesOp[] = [];
  el.addEventListener("nx-causes-op", (e) => out.push(e.detail.op));
  return out;
};

const SIX: CausesData = {
  problem: { title: "Se aprobó un pago sin firma" },
  categories: [
    { id: "met", label: "Método" },
    { id: "man", label: "Mano de obra" },
    { id: "maq", label: "Máquina" },
  ],
  nodes: [
    { id: "a", category: "met", question: "¿Qué del método falló?", answer: "No se verificó la firma." },
    { id: "b", parent: "a", category: ["met", "man"], question: "¿Por qué no se verificó la firma?", answer: "Nadie sabía que había que verificarla." },
  ],
};

describe("«No aplica» sin motivo (optional-reason)", () => {
  it("sin la opción, «Descartar» sigue pidiendo el motivo", async () => {
    const el = mount("", SIX);
    await tick();
    btn(card(el, "c:maq"), "dismiss")!.click();
    expect(btn(card(el, "c:maq"), "dismiss-ok")!.disabled).toBe(true);
  });

  it("con la opción se descarta sin escribir nada: reason vacío y la categoría dice «No aplica»", async () => {
    const el = mount("optional-reason", SIX);
    const sent = ops(el);
    await tick();
    btn(card(el, "c:maq"), "dismiss")!.click();
    const reason = card(el, "c:maq").querySelector<HTMLInputElement>('[data-f="reason"]')!;
    expect(reason.placeholder).toBe("Motivo (opcional)");
    expect(btn(card(el, "c:maq"), "dismiss-ok")!.disabled).toBe(false);
    btn(card(el, "c:maq"), "dismiss-ok")!.click();
    expect(sent).toEqual([{ op: "dismiss", category: "maq", reason: "" }]);
    await tick();
    expect(card(el, "c:maq").querySelector(".nx-causes__why")!.textContent).toBe("No aplica");
    // Con motivo, como siempre.
    btn(card(el, "c:maq"), "reconsider")!.click();
    await tick();
    btn(card(el, "c:maq"), "dismiss")!.click();
    typeIn(card(el, "c:maq").querySelector<HTMLInputElement>('[data-f="reason"]')!, "No hay máquinas en el proceso");
    key(card(el, "c:maq").querySelector('[data-f="reason"]')!, "Enter");
    await tick();
    expect(card(el, "c:maq").querySelector(".nx-causes__why")!.textContent).toBe("Descartada: No hay máquinas en el proceso");
  });

  it("un descarte sin motivo que llega del servidor dice «No aplica» aunque no esté la opción", async () => {
    const el = mount("", { ...SIX, categories: SIX.categories.map((c) => (c.id === "maq" ? { ...c, dismissed: { reason: "" } } : c)) });
    await tick();
    expect(card(el, "c:maq").querySelector(".nx-causes__why")!.textContent).toBe("No aplica");
  });
});

describe("los 5 porqués (method=\"whys\")", () => {
  const CHAIN: CausesData = {
    problem: { title: "La firma del cliente no se verificó" },
    categories: [],
    nodes: [
      { id: "1", question: "¿Por qué la firma del cliente no se verificó?", answer: "El analista no tenía la muestra." },
      { id: "2", parent: "1", question: "¿Por qué el analista no tenía la muestra?", answer: "No está en el sistema.", evidence: 1 },
    ],
  };

  it("vacío: el problema ofrece el primer porqué con la pregunta propuesta; se guarda sin categoría", async () => {
    const el = mount('method="whys"', { ...CHAIN, nodes: [] });
    const sent = ops(el);
    await tick();
    expect(el.hasAttribute("data-whys")).toBe(true);
    expect(el.querySelector<HTMLElement>(".nx-causes__views")!.hidden).toBe(true);
    expect(el.querySelector('[role="tree"]')).toBeNull();
    btn(el.querySelector(".nx-causes__problem")!, "first")!.click();
    const q = el.querySelector<HTMLInputElement>('[data-key="d"] [data-f="q"]')!;
    expect(q.value).toBe("¿Por qué la firma del cliente no se verificó?");
    expect(el.querySelector('[data-key="d"] [data-f="cat"]')).toBeNull();
    typeIn(el.querySelector<HTMLTextAreaElement>('[data-key="d"] [data-f="a"]')!, "El analista no tenía la muestra.");
    btn(el.querySelector('[data-key="d"]')!, "save")!.click();
    expect(sent).toEqual([{ op: "add", answer: "El analista no tenía la muestra.", question: "¿Por qué la firma del cliente no se verificó?" }]);
    await tick();
    expect(btn(el.querySelector(".nx-causes__problem")!, "first")).toBeNull();
    expect(el.causes.nodes).toHaveLength(1);
    expect("category" in el.causes.nodes[0]).toBe(false);
  });

  it("draftChild con un id que no es de un nodo abre el primer porqué (el coach propone la primera pregunta)", async () => {
    const el = mount('method="whys"', { ...CHAIN, nodes: [] });
    await tick();
    expect(el.draftChild("problem", "¿Por qué nadie revisó la firma?")).toBe(true);
    expect(el.querySelector<HTMLInputElement>('[data-key="d"] [data-f="q"]')!.value).toBe("¿Por qué nadie revisó la firma?");
    const full = mount('method="whys"', CHAIN);
    await tick();
    expect(full.draftChild("problem")).toBe(false);
  });

  it("una sola cadena: numerada, «Siguiente porqué» solo en el último, las flechas bajan y suben, sin arrastre", async () => {
    const el = mount('method="whys"', CHAIN);
    await tick();
    expect([...el.querySelectorAll(".nx-causes__n")].map((n) => n.textContent)).toEqual(["1", "2"]);
    expect(item(el, "n:1").getAttribute("aria-level")).toBe("1");
    expect(item(el, "n:2").getAttribute("aria-level")).toBe("2");
    el.select("1");
    expect(btn(card(el, "n:1"), "next")).toBeNull();
    expect(btn(card(el, "n:1"), "root")).toBeNull();
    expect(el.draftChild("1")).toBe(false);
    item(el, "n:1").focus();
    key(item(el, "n:1"), "ArrowDown");
    expect(document.activeElement).toBe(item(el, "n:2"));
    expect(btn(card(el, "n:2"), "next")).toBeTruthy();
    expect(btn(card(el, "n:2"), "root")).toBeTruthy();
    key(item(el, "n:2"), "ArrowUp");
    expect(document.activeElement).toBe(item(el, "n:1"));
    // «Siguiente porqué» desde el último: la pregunta sale de su respuesta.
    el.select("2");
    btn(card(el, "n:2"), "next")!.click();
    expect(el.querySelector<HTMLInputElement>('[data-key="d"] [data-f="q"]')!.value).toBe("¿Por qué no está en el sistema?");
    // No se arrastra.
    card(el, "n:2").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 1 }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 200, clientY: 200, pointerId: 1 }));
    expect(el.hasAttribute("data-dragging")).toBe(false);
  });

  it("max-depth también corta la cadena", async () => {
    const el = mount('method="whys" max-depth="2"', CHAIN);
    await tick();
    el.select("2");
    expect(btn(card(el, "n:2"), "next")!.disabled).toBe(true);
  });

  it("cambiar method limpia el mismo mapa otra vez", async () => {
    const el = mount("", { ...CHAIN, categories: [{ id: "met", label: "Método" }], nodes: [{ ...CHAIN.nodes[0], category: "met" }] });
    await tick();
    expect(item(el, "n:1").getAttribute("aria-level")).toBe("2");
    el.method = "whys";
    await tick();
    expect(item(el, "n:1").getAttribute("aria-level")).toBe("1");
    el.method = "categories";
    await tick();
    expect(el.causes.nodes[0].category).toBe("met");
  });
});

describe("fixed-view", () => {
  it("sin el conmutador: siempre en la vista de `view`", async () => {
    const el = mount('view="fishbone" fixed-view', SIX);
    await tick();
    expect(el.querySelector<HTMLElement>(".nx-causes__views")!.hidden).toBe(true);
    expect(el.querySelectorAll("[data-view]")).toHaveLength(0);
    expect(el.hasAttribute("data-fishbone")).toBe(true);
  });
});

describe("un porqué en varias categorías", () => {
  const MAN = `n:b${SPOT}man`;

  it("se ve en cada una, con «También en…», y cuenta una vez", async () => {
    const el = mount("", SIX);
    await tick();
    expect(item(el, "n:b").getAttribute("aria-level")).toBe("3");
    expect(item(el, MAN).getAttribute("aria-level")).toBe("2");
    expect(card(el, "n:b").querySelector(".is-also")!.textContent).toBe("También en Mano de obra");
    expect(card(el, MAN).querySelector(".is-also")!.textContent).toBe("También en Método");
    expect(el.querySelector(".nx-causes__counts")!.textContent).toMatch(/^2 porqués/);
    // Las dos tarjetas tienen ids distintos.
    const ids = [...el.querySelectorAll("[id]")].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("editar en una categoría cambia las dos; la causa raíz se marca una vez", async () => {
    const el = mount("", SIX);
    const sent = ops(el);
    await tick();
    el.select("b");
    item(el, MAN).focus();
    expect(el.selected).toBe("b");
    btn(card(el, MAN), "edit")!.click();
    const a = card(el, MAN).querySelector<HTMLTextAreaElement>('[data-f="a"]')!;
    // La otra tarjeta no se abre en edición.
    expect(card(el, "n:b").classList.contains("is-editing")).toBe(false);
    typeIn(a, "El instructivo no lo dice.");
    btn(card(el, MAN), "save")!.click();
    expect(sent).toEqual([{ op: "update", id: "b", answer: "El instructivo no lo dice." }]);
    await tick();
    expect(card(el, "n:b").querySelector(".nx-causes__a")!.textContent).toBe("El instructivo no lo dice.");
    expect(card(el, MAN).querySelector(".nx-causes__a")!.textContent).toBe("El instructivo no lo dice.");
    expect(document.activeElement).toBe(item(el, MAN));
    btn(card(el, MAN), "root")!.click();
    await tick();
    expect(sent.at(-1)).toEqual({ op: "root", id: "b", root: true });
    expect(card(el, "n:b").classList.contains("is-root")).toBe(true);
    expect(card(el, MAN).classList.contains("is-root")).toBe(true);
    expect(el.querySelector(".nx-causes__counts")!.textContent).toContain("1 causa raíz");
  });

  it("el editor deja marcar varias categorías: el porqué nuevo va con todas (add con lista)", async () => {
    const el = mount("", SIX);
    const sent = ops(el);
    await tick();
    btn(card(el, "c:maq"), "open")!.click();
    const draft = el.querySelector<HTMLElement>('[data-key="d"]')!;
    const boxes = [...draft.querySelectorAll<HTMLInputElement>('[data-f="cat"]')];
    expect(boxes.map((b) => [b.value, b.checked])).toEqual([
      ["met", false],
      ["man", false],
      ["maq", true],
    ]);
    expect(draft.querySelector('[role="group"]')!.getAttribute("aria-label")).toBe("Va en");
    boxes[0].checked = true;
    boxes[0].dispatchEvent(new Event("input", { bubbles: true }));
    typeIn(draft.querySelector<HTMLTextAreaElement>('[data-f="a"]')!, "El sistema no pide la firma.");
    btn(draft, "save")!.click();
    expect(sent).toEqual([{ op: "add", answer: "El sistema no pide la firma.", category: ["met", "maq"], question: "¿Qué de «Máquina» causó el problema?" }]);
    await tick();
    const added = el.causes.nodes.at(-1)!;
    expect(added.category).toEqual(["met", "maq"]);
    // Queda enfocado en la categoría donde se escribió.
    expect(document.activeElement).toBe(item(el, `n:${added.id}${SPOT}maq`));
  });

  it("sin ninguna marcada no se guarda; el hijo de un porqué de varias nace con todas las de él", async () => {
    const el = mount("", SIX);
    const sent = ops(el);
    await tick();
    el.select("b");
    btn(card(el, "n:b"), "next")!.click();
    const draft = el.querySelector<HTMLElement>('[data-key="d"]')!;
    const boxes = [...draft.querySelectorAll<HTMLInputElement>('[data-f="cat"]')];
    expect(boxes.filter((b) => b.checked).map((b) => b.value)).toEqual(["met", "man"]);
    typeIn(draft.querySelector<HTMLTextAreaElement>('[data-f="a"]')!, "Nadie lo enseña.");
    for (const b of boxes.filter((x) => x.checked)) {
      b.checked = false;
      b.dispatchEvent(new Event("input", { bubbles: true }));
    }
    expect(btn(draft, "save")!.disabled).toBe(true);
    boxes[1].checked = true;
    boxes[1].dispatchEvent(new Event("input", { bubbles: true }));
    expect(btn(draft, "save")!.disabled).toBe(false);
    btn(draft, "save")!.click();
    expect(sent).toEqual([{ op: "add", answer: "Nadie lo enseña.", category: "man", parent: "b", question: "¿Por qué nadie sabía que había que verificarla?" }]);
  });

  it("quitar avisa que también sale de las otras categorías", async () => {
    const el = mount("", SIX);
    await tick();
    el.select("b");
    btn(card(el, "n:b"), "remove")!.click();
    await until(() => mocks.confirm.mock.calls.length === 1);
    expect(mocks.confirm.mock.calls[0][0].message).toBe("Se quita «Nadie sabía que había que verificarla.». También sale de Mano de obra.");
    await until(() => !el.causes.nodes.some((n) => n.id === "b"));
    expect(el.querySelector(`[data-key="${MAN}"]`)).toBeNull();
  });

  it("con servidor: el id provisional se cambia por el definitivo en todas sus tarjetas", async () => {
    let n = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_u: RequestInfo | URL, init: RequestInit = {}) => {
        const op = JSON.parse(String(init.body)) as Extract<CausesOp, { op: "add" }>;
        return json({ causes: { ...SIX, nodes: [...SIX.nodes, { id: `s${++n}`, category: op.category, question: op.question, answer: op.answer }] } });
      }),
    );
    const el = mount('endpoint="/api/causas"', SIX);
    await tick();
    btn(card(el, "c:man"), "open")!.click();
    const draft = el.querySelector<HTMLElement>('[data-key="d"]')!;
    const met = draft.querySelector<HTMLInputElement>('[data-f="cat"][value="met"]')!;
    met.checked = true;
    met.dispatchEvent(new Event("input", { bubbles: true }));
    typeIn(draft.querySelector<HTMLTextAreaElement>('[data-f="a"]')!, "Falta capacitación.");
    btn(draft, "save")!.click();
    await until(() => el.querySelector(`[data-key="n:s1${SPOT}man"]`));
    expect(el.selected).toBe("s1");
    expect(item(el, `n:s1${SPOT}man`).getAttribute("aria-selected")).toBe("true");
    expect(el.querySelector('[data-key="n:s1"]')).toBeTruthy();
  });
});

describe("dos mapas en la misma página", () => {
  it("cada uno con su <nx-evidence for> y su <nx-coach for>: no se cruzan", async () => {
    const coachBodies: { url: string; body: { focus: { id: string } | null; method: string } }[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (u: RequestInfo | URL, init: RequestInit = {}) => {
        coachBodies.push({ url: String(u), body: JSON.parse(String(init.body)) });
        return json({ suggestions: [{ id: "q", kind: "question", text: "¿Y por qué?" }] });
      }),
    );
    document.body.innerHTML = `
      <nx-causes id="porques" method="whys"></nx-causes>
      <nx-evidence for="porques"></nx-evidence>
      <nx-coach for="porques" endpoint="/api/coach-5p"></nx-coach>
      <nx-causes id="espina" view="fishbone" fixed-view></nx-causes>
      <nx-evidence for="espina"></nx-evidence>
      <nx-coach for="espina" endpoint="/api/coach-6m"></nx-coach>`;
    const [whys, fish] = [...document.querySelectorAll("nx-causes")] as NxCauses[];
    const [evW, evF] = [...document.querySelectorAll("nx-evidence")] as NxEvidence[];
    const [coW, coF] = [...document.querySelectorAll("nx-coach")] as NxCoach[];
    // Los dos con un nodo «1»: el mismo id en mapas distintos.
    whys.causes = { problem: { title: "P" }, categories: [], nodes: [{ id: "1", question: "q", answer: "Respuesta de los 5 porqués" }] };
    fish.causes = { problem: { title: "P" }, categories: [{ id: "met", label: "Método" }], nodes: [{ id: "1", category: "met", question: "q", answer: "Respuesta de la espina" }] };
    await tick();
    const changes: EvidenceChangeDetail[] = [];
    document.addEventListener("nx-evidence-change", (e) => changes.push((e as CustomEvent<EvidenceChangeDetail>).detail));
    whys.select("1");
    await tick();
    expect(evW.querySelector(".nx-evidence__about")!.textContent).toBe("Sostiene: Respuesta de los 5 porqués");
    expect(evF.querySelector(".nx-evidence__about")).toBeNull();
    await evW.add({ kind: "note", text: "Lo dijo el analista" });
    await tick();
    expect(changes).toEqual([expect.objectContaining({ for: "porques", subject: "1" })]);
    expect(whys.causes.nodes[0].evidence).toBe(1);
    expect(fish.causes.nodes[0].evidence).toBeUndefined();
    // La IA de cada uno pregunta a su endpoint, con su método.
    await coW.ask();
    expect(coachBodies).toEqual([{ url: "/api/coach-5p", body: expect.objectContaining({ method: "whys", focus: expect.objectContaining({ id: "1", answer: "Respuesta de los 5 porqués" }) }) }]);
    fish.select("1");
    await tick();
    expect(evF.querySelector(".nx-evidence__about")!.textContent).toBe("Sostiene: Respuesta de la espina");
    expect(evW.querySelector(".nx-evidence__about")!.textContent).toBe("Sostiene: Respuesta de los 5 porqués");
    await coF.ask();
    expect(coachBodies[1]).toEqual({ url: "/api/coach-6m", body: expect.objectContaining({ method: "categories", focus: expect.objectContaining({ answer: "Respuesta de la espina" }) }) });
  });
});

describe("no-evidence (0.36.0)", () => {
  const DATA: CausesData = {
    problem: { title: "Se aprobó un pago sin firma" },
    categories: [{ id: "met", label: "Método" }],
    nodes: [
      { id: "1", category: "met", question: "¿Por qué?", answer: "No se revisó la firma", evidence: 2 },
      { id: "2", parent: "1", category: "met", question: "¿Por qué?", answer: "El formato no la pide" },
      { id: "3", parent: "2", category: "met", question: "¿Por qué?", answer: "Nadie actualizó el formato", root: true },
    ],
  };
  const counts = (el: Element) => el.querySelector(".nx-causes__counts")!.textContent;

  it("sin el atributo, todo sigue como antes: cifras, «Hipótesis», borde punteado y el botón", async () => {
    const el = mount("", DATA);
    await tick();
    expect(counts(el)).toBe("3 porqués · 1 con evidencia · 2 hipótesis · 1 causa raíz");
    expect(card(el, "n:2").classList.contains("is-hypothesis")).toBe(true);
    expect(card(el, "n:2").querySelector(".nx-causes__state")!.textContent).toBe("Hipótesis");
    el.select("2");
    await tick();
    expect(btn(card(el, "n:2"), "evidence")).not.toBeNull();
  });

  it("con él: ni cifras de evidencia, ni «Hipótesis» / «N evidencias», ni borde punteado, ni el botón", async () => {
    const el = mount("no-evidence", DATA);
    await tick();
    expect(el.noEvidence).toBe(true);
    expect(counts(el)).toBe("3 porqués · 1 causa raíz");
    expect(el.querySelectorAll(".is-hypothesis")).toHaveLength(0);
    expect(card(el, "n:1").querySelector(".nx-causes__state")!.textContent).toBe("");
    expect(card(el, "n:2").querySelector(".nx-causes__state")!.textContent).toBe("");
    // La causa raíz sí se sigue diciendo.
    expect(card(el, "n:3").querySelector(".nx-causes__state")!.textContent).toBe("Causa raíz");
    el.select("2");
    await tick();
    expect(btn(card(el, "n:2"), "evidence")).toBeNull();
    expect(btn(card(el, "n:2"), "next")).not.toBeNull();
    expect(btn(card(el, "n:2"), "edit")).not.toBeNull();
  });

  it("también en los 5 porqués, y se puede encender y apagar en vivo", async () => {
    const el = mount("method=\"whys\" no-evidence", { problem: { title: "P" }, categories: [], nodes: [{ id: "1", question: "¿Por qué?", answer: "a" }] });
    await tick();
    expect(counts(el)).toBe("1 porqué · 0 causas raíz");
    expect(el.querySelectorAll(".is-hypothesis")).toHaveLength(0);
    el.noEvidence = false;
    await tick();
    expect(counts(el)).toBe("1 porqué · 0 con evidencia · 1 hipótesis · 0 causas raíz");
    expect(card(el, "n:1").classList.contains("is-hypothesis")).toBe(true);
    el.noEvidence = true;
    await tick();
    expect(el.querySelectorAll(".is-hypothesis")).toHaveLength(0);
  });
});

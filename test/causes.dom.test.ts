// @vitest-environment happy-dom
//
// El servidor es un `fetch` de mentira que contesta el mapa entero (`{causes}`) o `{error}`.
// happy-dom no calcula cajas: la disposición se prueba en causes.logic.test.ts y el arrastre con
// `elementFromPoint` simulado; la confirmación de «Quitar» (`nxConfirm`) es de mentira.
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ confirm: vi.fn(async () => true) }));
vi.mock("../src/components/confirm/index", () => ({ nxConfirm: mocks.confirm }));

import "../src/components/causes/index";
import "../src/components/causes/causes-fishbone";
import { CAUSES_LABELS, type CausesData, type CausesOp, type NxCauses } from "../src/components/causes/index";

beforeAll(() => {
  Element.prototype.scrollIntoView = function () {};
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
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

const MAP: CausesData = {
  problem: { title: "La línea 2 paró 3 horas" },
  categories: [
    { id: "maq", label: "Máquina" },
    { id: "met", label: "Método", prompt: "¿Qué del procedimiento falló?" },
    { id: "mat", label: "Material", dismissed: { reason: "El lote estaba aprobado" } },
  ],
  nodes: [
    { id: "a", category: "maq", question: "¿Qué de la máquina falló?", answer: "La bomba se recalentó.", evidence: 2 },
    { id: "b", parent: "a", category: "maq", question: "¿Por qué la bomba se recalentó?", answer: "El filtro estaba tapado." },
    { id: "d", parent: "a", category: "maq", question: "¿Por qué?", answer: "El sensor no avisó.", root: true, evidence: 1 },
  ],
};

function mount(attrs = "", data: CausesData = MAP): NxCauses {
  document.body.innerHTML = `<nx-causes id="mapa" ${attrs}></nx-causes>`;
  const el = document.querySelector("nx-causes")!;
  el.causes = structuredClone(data);
  return el;
}
const item = (el: Element, key: string) => el.querySelector<HTMLElement>(`[role="treeitem"][data-key="${key}"]`)!;
const card = (el: Element, key: string) => item(el, key).querySelector<HTMLElement>(":scope > .nx-causes__card")!;
const btn = (scope: Element, a: string) => scope.querySelector<HTMLButtonElement>(`[data-a="${a}"]`);
const key = (t: Element, k: string, o: KeyboardEventInit = {}) => t.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...o }));
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });

/** El servidor: aplica cada operación con `reply` (o devuelve lo que diga) y guarda lo recibido. */
function server(reply: (op: CausesOp, calls: CausesOp[]) => Response | Promise<Response>) {
  const calls: CausesOp[] = [];
  const fetchMock = vi.fn(async (_input: RequestInfo | URL, init: RequestInit = {}) => {
    const op = JSON.parse(String(init.body)) as CausesOp;
    calls.push(op);
    return reply(op, calls);
  });
  vi.stubGlobal("fetch", fetchMock);
  return { calls, fetchMock };
}

describe("<nx-causes>: el árbol", () => {
  it("pinta el problema, las categorías y los porqués como un tree con niveles", async () => {
    const el = mount();
    await tick();
    const tree = el.querySelector('[role="tree"]')!;
    expect(el.querySelector(".nx-causes__ptitle")!.textContent).toBe("La línea 2 paró 3 horas");
    expect(tree.getAttribute("aria-labelledby")).toBe(el.querySelector(".nx-causes__ptitle")!.id);
    expect([...tree.querySelectorAll(':scope > [role="treeitem"]')].map((li) => li.getAttribute("aria-level"))).toEqual(["1", "1", "1"]);
    expect(item(el, "n:a").getAttribute("aria-level")).toBe("2");
    expect(item(el, "n:b").getAttribute("aria-level")).toBe("3");
    expect(item(el, "n:b").getAttribute("aria-posinset")).toBe("1");
    expect(item(el, "n:b").getAttribute("aria-setsize")).toBe("2");
    expect(item(el, "n:a").getAttribute("aria-expanded")).toBe("true");
    expect(item(el, "n:b").hasAttribute("aria-expanded")).toBe(false);
    // El nombre del nodo es su respuesta (no todo lo que cuelga de él).
    expect(document.getElementById(item(el, "n:a").getAttribute("aria-labelledby")!)!.textContent).toBe("La bomba se recalentó.");
    expect(el.querySelector(".nx-causes__counts")!.textContent).toBe("3 porqués · 2 con evidencia · 1 hipótesis · 1 causa raíz");
    // Estados: causa raíz, N evidencias, hipótesis con borde punteado.
    expect(card(el, "n:d").classList.contains("is-root")).toBe(true);
    expect(card(el, "n:a").textContent).toContain("2 evidencias");
    expect(card(el, "n:b").classList.contains("is-hypothesis")).toBe(true);
    expect(card(el, "n:b").textContent).toContain("Hipótesis");
    // Las posiciones van en variables (el CSS las usa, o no, según el ancho).
    expect(card(el, "n:a").style.getPropertyValue("--x")).toMatch(/px$/);
    expect(el.querySelectorAll(".nx-causes__wires path").length).toBe(3 + 3);
    expect(el.querySelectorAll(".nx-causes__wires path.is-root").length).toBe(2);
  });

  it("una categoría sin ramas ofrece «Abrir rama» y «Descartar»; una descartada, su motivo y «Volver a considerar»", async () => {
    const el = mount();
    await tick();
    expect(btn(card(el, "c:met"), "open")!.textContent).toBe("Abrir rama");
    expect(btn(card(el, "c:met"), "dismiss")).toBeTruthy();
    expect(btn(card(el, "c:maq"), "open")!.textContent).toBe("Otro porqué");
    expect(btn(card(el, "c:maq"), "dismiss")).toBeNull();
    expect(card(el, "c:mat").textContent).toContain("Descartada: El lote estaba aprobado");
    expect(btn(card(el, "c:mat"), "reconsider")).toBeTruthy();
  });

  it("foco itinerante: un solo tabindex=0 y las flechas recorren padre, hijo y hermanos", async () => {
    const el = mount();
    await tick();
    const sel: unknown[] = [];
    el.addEventListener("nx-causes-select", (e) => sel.push(e.detail));
    expect([...el.querySelectorAll('[role="treeitem"][tabindex="0"]')].map((x) => (x as HTMLElement).dataset.key)).toEqual(["c:maq"]);
    item(el, "c:maq").focus();
    key(item(el, "c:maq"), "ArrowRight");
    expect(document.activeElement).toBe(item(el, "n:a"));
    key(item(el, "n:a"), "ArrowRight");
    expect(document.activeElement).toBe(item(el, "n:b"));
    key(item(el, "n:b"), "ArrowDown");
    expect(document.activeElement).toBe(item(el, "n:d"));
    key(item(el, "n:d"), "ArrowDown");
    expect(document.activeElement).toBe(item(el, "n:d"));
    key(item(el, "n:d"), "ArrowLeft");
    expect(document.activeElement).toBe(item(el, "n:a"));
    key(item(el, "n:a"), "ArrowLeft");
    expect(document.activeElement).toBe(item(el, "c:maq"));
    key(item(el, "c:maq"), "ArrowDown");
    expect(document.activeElement).toBe(item(el, "c:met"));
    expect([...el.querySelectorAll('[role="treeitem"][tabindex="0"]')]).toEqual([item(el, "c:met")]);
    expect(sel).toContainEqual({ node: expect.objectContaining({ id: "b", answer: "El filtro estaba tapado." }) });
    expect(sel[sel.length - 1]).toEqual({ node: null, category: "met" });
    expect(el.selected).toBeNull();
  });

  it("el nodo enfocado enseña sus acciones; «Causa raíz» solo en una hoja", async () => {
    const el = mount();
    await tick();
    el.select("a");
    expect(el.selected).toBe("a");
    const acts = [...card(el, "n:a").querySelectorAll("[data-a]")].map((b) => (b as HTMLElement).dataset.a);
    expect(acts).toEqual(["next", "evidence", "edit", "remove"]);
    el.select("d");
    expect(card(el, "n:a").querySelector("[data-a]")).toBeNull();
    expect(btn(card(el, "n:d"), "root")!.getAttribute("aria-pressed")).toBe("true");
    let ev: unknown;
    el.addEventListener("nx-causes-evidence", (e) => (ev = e.detail));
    btn(card(el, "n:d"), "evidence")!.click();
    expect(ev).toEqual({ node: expect.objectContaining({ id: "d" }) });
  });

  it("readonly: solo «Evidencia», sin borrador ni arrastre", async () => {
    const el = mount("readonly");
    await tick();
    el.select("b");
    expect([...card(el, "n:b").querySelectorAll("[data-a]")].map((b) => (b as HTMLElement).dataset.a)).toEqual(["evidence"]);
    expect(el.draftChild("b")).toBe(false);
    expect(card(el, "c:met").querySelector("[data-a]")).toBeNull();
  });
});

describe("<nx-causes>: editar en su lugar", () => {
  it("«Siguiente porqué» abre el borrador con la pregunta propuesta y Ctrl+Enter lo guarda (op add)", async () => {
    const { calls } = server((op) => {
      const next = structuredClone(MAP);
      if (op.op === "add") next.nodes.push({ id: "srv-9", parent: op.parent ?? null, category: op.category, question: op.question ?? "", answer: op.answer });
      return json({ causes: next });
    });
    const el = mount('endpoint="/api/causas"');
    const ops: CausesOp[] = [];
    const changes: CausesData[] = [];
    el.addEventListener("nx-causes-op", (e) => ops.push(e.detail.op));
    el.addEventListener("nx-causes-change", (e) => changes.push(e.detail.causes));
    await tick();
    el.select("b");
    btn(card(el, "n:b"), "next")!.click();
    const draft = el.querySelector<HTMLElement>('.nx-causes__card[data-key="d"]')!;
    const q = draft.querySelector<HTMLInputElement>('[data-f="q"]')!;
    const a = draft.querySelector<HTMLTextAreaElement>('[data-f="a"]')!;
    expect(q.value).toBe("¿Por qué el filtro estaba tapado?");
    expect(document.activeElement).toBe(a);
    expect(btn(draft, "save")!.disabled).toBe(true);
    a.value = "No hay plan de limpieza.";
    a.dispatchEvent(new Event("input", { bubbles: true }));
    expect(btn(draft, "save")!.disabled).toBe(false);
    key(a, "Enter", { ctrlKey: true });
    expect(ops).toEqual([{ op: "add", parent: "b", category: "maq", question: "¿Por qué el filtro estaba tapado?", answer: "No hay plan de limpieza." }]);
    // Optimista: ya se ve, ocupado, y enfocado.
    const temp = el.querySelector<HTMLElement>('[role="treeitem"][aria-busy="true"]')!;
    expect(temp.textContent).toContain("No hay plan de limpieza.");
    await until(() => changes.length === 1);
    expect(calls).toEqual(ops);
    expect(item(el, "n:srv-9")).toBeTruthy();
    expect(el.selected).toBe("srv-9");
    expect(document.activeElement).toBe(item(el, "n:srv-9"));
    expect(el.querySelector('[data-key="d"]')).toBeNull();
    expect(changes[0].nodes.some((n) => n.id === "srv-9")).toBe(true);
  });

  it("el porqué guardado queda enfocado y se AVISA (nx-causes-select) con el id del servidor, nunca el provisional", async () => {
    // Sin el aviso, <nx-evidence for> y <nx-coach for> no se enteraban del porqué nuevo: seguía
    // enfocado (`selected`), pero la IA no preguntaba hasta que se cambiaba de nodo.
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    server(async (op) => {
      await gate;
      const next = structuredClone(MAP);
      if (op.op === "add") next.nodes.push({ id: "srv-9", parent: op.parent ?? null, category: op.category, question: op.question ?? "", answer: op.answer });
      return json({ causes: next });
    });
    const el = mount('endpoint="/api/causas"');
    await tick();
    el.select("b");
    const sel: (string | null)[] = [];
    el.addEventListener("nx-causes-select", (e) => sel.push(e.detail.node?.id ?? null));
    el.draftChild("b");
    const a = el.querySelector<HTMLTextAreaElement>('[data-key="d"] [data-f="a"]')!;
    a.value = "No hay plan de limpieza.";
    a.dispatchEvent(new Event("input", { bubbles: true }));
    key(a, "Enter", { ctrlKey: true });
    await tick();
    expect(el.selected).not.toBe("b");
    expect(sel).toEqual([]);
    release();
    await until(() => el.selected === "srv-9");
    expect(sel).toEqual(["srv-9"]);
    // Volver a enfocarlo no repite el aviso; enfocar otro, sí.
    el.select("srv-9");
    el.select("a");
    expect(sel).toEqual(["srv-9", "a"]);
  });
  it("sin endpoint el porqué nuevo se avisa en el acto; Esc en el borrador avisa la vuelta al padre", async () => {
    const el = mount();
    await tick();
    el.select("b");
    const sel: (string | null)[] = [];
    el.addEventListener("nx-causes-select", (e) => sel.push(e.detail.node?.id ?? null));
    el.draftChild("a");
    let a = el.querySelector<HTMLTextAreaElement>('[data-key="d"] [data-f="a"]')!;
    key(a, "Escape");
    expect(el.selected).toBe("a");
    expect(sel).toEqual(["a"]);
    el.draftChild("a");
    a = el.querySelector<HTMLTextAreaElement>('[data-key="d"] [data-f="a"]')!;
    a.value = "El turno no tiene la casilla";
    a.dispatchEvent(new Event("input", { bubbles: true }));
    key(a, "Enter", { ctrlKey: true });
    expect(sel).toHaveLength(2);
    expect(sel[1]).toBe(el.selected);
    expect(el.causes.nodes.find((n) => n.id === el.selected)?.answer).toBe("El turno no tiene la casilla");
  });
  it("un nodo y una categoría con el mismo id: «Abrir rama», Enter y N abren el borrador en la CATEGORÍA", async () => {
    // El servidor numera categorías y porqués aparte: la categoría «2» y el porqué «2» conviven, y
    // «Abrir rama» en la categoría 2 colgaba el porqué del NODO 2, en otra categoría.
    const SAME: CausesData = {
      problem: { title: "El lote salió sin registro" },
      categories: [
        { id: "1", label: "Método" },
        { id: "2", label: "Máquina", prompt: "¿Qué del equipo falló?" },
      ],
      nodes: [
        { id: "1", category: "1", question: "¿Por qué?", answer: "No hay casilla." },
        { id: "2", parent: "1", category: "1", question: "¿Por qué no hay casilla?", answer: "Nadie revisó el formato." },
      ],
    };
    const ops: CausesOp[] = [];
    const el = mount("", SAME);
    el.addEventListener("nx-causes-op", (e) => ops.push(e.detail.op));
    await tick();
    const draftOf = () => el.querySelector<HTMLElement>('.nx-causes__card[data-key="d"]');
    const save = (text: string) => {
      const a = draftOf()!.querySelector<HTMLTextAreaElement>('[data-f="a"]')!;
      a.value = text;
      a.dispatchEvent(new Event("input", { bubbles: true }));
      key(a, "Enter", { ctrlKey: true });
    };
    btn(card(el, "c:2"), "open")!.click();
    expect(draftOf()!.querySelector<HTMLInputElement>('[data-f="q"]')!.value).toBe("¿Qué del equipo falló?");
    save("El termómetro no se ve");
    expect(ops.at(-1)).toEqual({ op: "add", category: "2", answer: "El termómetro no se ve", question: "¿Qué del equipo falló?" });
    // Por teclado, sobre la tarjeta de la categoría.
    el.select(null);
    key(item(el, "c:2"), "Enter");
    expect(draftOf()).toBeTruthy();
    save("Sin calibrar");
    expect(ops.at(-1)).toMatchObject({ op: "add", category: "2" });
    expect(ops.at(-1)).not.toHaveProperty("parent");
    key(item(el, "c:2"), "n");
    save("Sin repuesto");
    expect(ops.at(-1)).toMatchObject({ op: "add", category: "2" });
    expect(ops.at(-1)).not.toHaveProperty("parent");
    // La API pública sigue resolviendo primero el nodo: draftChild("2") es el hijo del porqué 2.
    el.draftChild("2");
    save("Nadie es dueño");
    expect(ops.at(-1)).toMatchObject({ op: "add", parent: "2", category: "1" });
  });
  it("el primer porqué de una categoría usa su prompt; Esc cancela el borrador", async () => {
    const el = mount();
    await tick();
    btn(card(el, "c:met"), "open")!.click();
    const q = el.querySelector<HTMLInputElement>('[data-key="d"] [data-f="q"]')!;
    expect(q.value).toBe("¿Qué del procedimiento falló?");
    key(el.querySelector('[data-key="d"] [data-f="a"]')!, "Escape");
    expect(el.querySelector('[data-key="d"]')).toBeNull();
    expect(document.activeElement).toBe(item(el, "c:met"));
    // Sin prompt, la plantilla con el nombre de la categoría.
    el.causes = { ...structuredClone(MAP), categories: [{ id: "x", label: "Medición" }] };
    await tick();
    el.draftChild("x");
    expect(el.querySelector<HTMLInputElement>('[data-key="d"] [data-f="q"]')!.value).toBe("¿Qué de «Medición» causó el problema?");
  });

  it("draftChild: la pregunta propia, y no pasa de max-depth", async () => {
    const el = mount('max-depth="2"');
    await tick();
    expect(el.draftChild("a", "¿Quién revisa la bomba?")).toBe(true);
    expect(el.querySelector<HTMLInputElement>('[data-key="d"] [data-f="q"]')!.value).toBe("¿Quién revisa la bomba?");
    expect(el.draftChild("b")).toBe(false);
    expect(el.querySelector(".nx-causes__sr")!.textContent).toBe("Esta rama ya tiene 2 porqués.");
    expect(el.draftChild("no-existe")).toBe(false);
    expect(el.draftChild("mat")).toBe(false);
  });

  it("Enter edita la respuesta; guardar manda solo lo que cambió (op update)", async () => {
    const el = mount();
    const ops: CausesOp[] = [];
    el.addEventListener("nx-causes-op", (e) => ops.push(e.detail.op));
    await tick();
    el.select("b");
    item(el, "n:b").focus();
    key(item(el, "n:b"), "Enter");
    const a = card(el, "n:b").querySelector<HTMLTextAreaElement>('[data-f="a"]')!;
    expect(document.activeElement).toBe(a);
    a.value = "El filtro se tapó con lodo.";
    a.dispatchEvent(new Event("input", { bubbles: true }));
    btn(card(el, "n:b"), "save")!.click();
    expect(ops).toEqual([{ op: "update", id: "b", answer: "El filtro se tapó con lodo." }]);
    expect(card(el, "n:b").querySelector(".nx-causes__a")!.textContent).toBe("El filtro se tapó con lodo.");
    expect(document.activeElement).toBe(item(el, "n:b"));
  });

  it("un {error} del servidor deja el mapa como estaba y el motivo junto al nodo", async () => {
    server(() => json({ error: "No tienes permiso para editar este análisis." }, 403));
    const el = mount('endpoint="/api/causas"');
    const errors: unknown[] = [];
    const changes: unknown[] = [];
    el.addEventListener("nx-causes-error", (e) => errors.push(e.detail));
    el.addEventListener("nx-causes-change", (e) => changes.push(e.detail));
    await tick();
    el.select("d");
    item(el, "n:d").focus();
    key(item(el, "n:d"), "r");
    expect(card(el, "n:d").classList.contains("is-root")).toBe(false);
    await until(() => errors.length === 1);
    expect(card(el, "n:d").classList.contains("is-root")).toBe(true);
    expect(card(el, "n:d").querySelector('[role="alert"]')!.textContent).toBe("No se guardó: No tienes permiso para editar este análisis.");
    expect(errors).toEqual([{ op: { op: "root", id: "d", root: false }, message: "No tienes permiso para editar este análisis." }]);
    expect(changes).toEqual([]);
  });

  it("un add que falla vuelve a su borrador con lo escrito", async () => {
    server(() => json({ error: "Caído" }, 500));
    const el = mount('endpoint="/api/causas"');
    await tick();
    el.draftChild("met");
    const a = el.querySelector<HTMLTextAreaElement>('[data-key="d"] [data-f="a"]')!;
    a.value = "Falta el instructivo";
    a.dispatchEvent(new Event("input", { bubbles: true }));
    btn(el.querySelector('[data-key="d"]')!, "save")!.click();
    await until(() => el.querySelector('[data-key="d"]'));
    expect(el.querySelector<HTMLTextAreaElement>('[data-key="d"] [data-f="a"]')!.value).toBe("Falta el instructivo");
    expect(el.querySelector('[data-key="d"] [role="alert"]')!.textContent).toBe("No se guardó: Caído");
    expect(el.causes.nodes).toHaveLength(3);
  });

  it("las operaciones salen en orden, una a la vez; el id provisional pasa al de la siguiente", async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const db = structuredClone(MAP);
    const { calls } = server(async (op) => {
      if (op.op === "add") {
        await gate;
        db.nodes.push({ id: `s${db.nodes.length}`, parent: op.parent ?? null, category: op.category, question: op.question ?? "", answer: op.answer });
      }
      if (op.op === "update") db.nodes.find((n) => n.id === op.id)!.answer = op.answer!;
      return json({ causes: db });
    });
    const el = mount('endpoint="/api/causas"');
    await tick();
    el.draftChild("met");
    const a = el.querySelector<HTMLTextAreaElement>('[data-key="d"] [data-f="a"]')!;
    a.value = "Uno";
    a.dispatchEvent(new Event("input", { bubbles: true }));
    btn(el.querySelector('[data-key="d"]')!, "save")!.click();
    // Mientras tanto, otro cambio en otro nodo: espera su turno.
    el.select("b");
    item(el, "n:b").focus();
    key(item(el, "n:b"), "Enter");
    const ta = card(el, "n:b").querySelector<HTMLTextAreaElement>('[data-f="a"]')!;
    ta.value = "Dos";
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    key(ta, "Enter", { metaKey: true });
    await tick();
    expect(calls.map((c) => c.op)).toEqual(["add"]);
    expect(el.causes.nodes.map((n) => n.answer)).toContain("Uno");
    expect(el.causes.nodes.find((n) => n.id === "b")!.answer).toBe("Dos");
    release();
    await until(() => calls.length === 2);
    await until(() => !el.querySelector('[aria-busy="true"]'));
    expect(el.causes.nodes.find((n) => n.answer === "Uno")!.id).toBe("s3");
    expect(el.causes.nodes.find((n) => n.id === "b")!.answer).toBe("Dos");
  });

  it("nx-causes-op cancelado: no se aplica ni se envía", async () => {
    const { fetchMock } = server(() => json({ causes: MAP }));
    const el = mount('endpoint="/api/causas"');
    el.addEventListener("nx-causes-op", (e) => e.preventDefault());
    await tick();
    el.select("d");
    key(item(el, "n:d"), "r");
    expect(card(el, "n:d").classList.contains("is-root")).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sin endpoint todo es local y sale en nx-causes-change", async () => {
    const el = mount();
    const changes: CausesData[] = [];
    el.addEventListener("nx-causes-change", (e) => changes.push(e.detail.causes));
    await tick();
    el.draftChild("met");
    const a = el.querySelector<HTMLTextAreaElement>('[data-key="d"] [data-f="a"]')!;
    a.value = "Nadie es dueño del procedimiento";
    a.dispatchEvent(new Event("input", { bubbles: true }));
    key(a, "Enter", { ctrlKey: true });
    expect(changes).toHaveLength(1);
    const added = changes[0].nodes.find((n) => n.answer === "Nadie es dueño del procedimiento")!;
    expect(added).toMatchObject({ parent: null, category: "met", question: "¿Qué del procedimiento falló?" });
    expect(el.selected).toBe(added.id);
    expect(el.querySelector(".nx-causes__counts")!.textContent).toMatch(/^4 porqués/);
  });

  it("Supr pide confirmación y quita la rama (op remove); el foco pasa al padre", async () => {
    const el = mount();
    const ops: CausesOp[] = [];
    el.addEventListener("nx-causes-op", (e) => ops.push(e.detail.op));
    await tick();
    el.select("a");
    item(el, "n:a").focus();
    key(item(el, "n:a"), "Delete");
    await until(() => ops.length === 1);
    expect(mocks.confirm).toHaveBeenCalledWith(expect.objectContaining({ heading: "¿Quitar este porqué?", message: "Se quita «La bomba se recalentó.» y los 2 porqués que siguen." }));
    expect(ops).toEqual([{ op: "remove", id: "a" }]);
    expect(el.causes.nodes).toEqual([]);
    expect(document.activeElement).toBe(item(el, "c:maq"));
    mocks.confirm.mockResolvedValueOnce(false);
  });

  it("descartar una categoría pide el motivo; «Volver a considerar» la recupera", async () => {
    const el = mount();
    const ops: CausesOp[] = [];
    el.addEventListener("nx-causes-op", (e) => ops.push(e.detail.op));
    await tick();
    btn(card(el, "c:met"), "dismiss")!.click();
    const input = card(el, "c:met").querySelector<HTMLInputElement>('[data-f="reason"]')!;
    expect(document.activeElement).toBe(input);
    expect(btn(card(el, "c:met"), "dismiss-ok")!.disabled).toBe(true);
    input.value = "El procedimiento se siguió";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    key(input, "Enter");
    expect(ops).toEqual([{ op: "dismiss", category: "met", reason: "El procedimiento se siguió" }]);
    expect(card(el, "c:met").classList.contains("is-dismissed")).toBe(true);
    btn(card(el, "c:mat"), "reconsider")!.click();
    expect(ops[1]).toEqual({ op: "undismiss", category: "mat" });
  });
});

describe("<nx-causes>: evidencia, vistas y arrastre", () => {
  it("escucha nx-evidence-change de su id y actualiza los contadores por nodo", async () => {
    const el = mount();
    await tick();
    const fire = (detail: unknown) => document.body.dispatchEvent(new CustomEvent("nx-evidence-change", { detail, bubbles: true }));
    fire({ for: "otro", subject: "b", items: [{ subject: "b" }] });
    await tick();
    expect(card(el, "n:b").textContent).toContain("Hipótesis");
    fire({ for: "mapa", subject: "b", items: [{ id: "1", subject: "b" }, { id: "2", subject: "b" }, { id: "3", subject: "a" }] });
    await tick();
    expect(card(el, "n:b").textContent).toContain("2 evidencias");
    expect(card(el, "n:a").textContent).toContain("1 evidencia");
    // Sin evidencia ya para ese elemento: vuelve a hipótesis.
    fire({ for: "mapa", subject: "d", items: [] });
    await tick();
    expect(card(el, "n:d").textContent).toContain("Hipótesis");
    el.setEvidenceCount("d", 4);
    await tick();
    expect(card(el, "n:d").textContent).toContain("4 evidencias");
  });

  it("el conmutador pasa a la espina de pescado y emite nx-causes-view", async () => {
    const el = mount();
    await tick();
    let view: unknown;
    el.addEventListener("nx-causes-view", (e) => (view = e.detail));
    el.querySelector<HTMLButtonElement>('[data-view="fishbone"]')!.click();
    expect(view).toEqual({ view: "fishbone" });
    expect(el.getAttribute("view")).toBe("fishbone");
    await until(() => el.querySelector(".nx-causes__wires path.is-spine"));
    expect(el.hasAttribute("data-fishbone")).toBe(true);
    expect(el.querySelector('[data-view="fishbone"]')!.getAttribute("aria-pressed")).toBe("true");
    expect(item(el, "n:a")).toBeTruthy();
    expect(el.querySelectorAll(".nx-causes__wires path.is-bone").length).toBe(3);
  });

  it("arrastrar un nodo sobre otro lo vuelve su hijo (op move); nunca sobre algo que cuelga de él", async () => {
    const el = mount();
    const ops: CausesOp[] = [];
    el.addEventListener("nx-causes-op", (e) => ops.push(e.detail.op));
    await tick();
    const ptr = (type: string, target: EventTarget, x: number, y: number) => target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y }));
    let under: Element | null = null;
    document.elementFromPoint = () => under;
    // «a» sobre «b» (su hijo): no se puede.
    ptr("pointerdown", card(el, "n:a").querySelector(".nx-causes__a")!, 10, 10);
    under = card(el, "n:b");
    ptr("pointermove", window, 40, 40);
    expect(el.hasAttribute("data-dragging")).toBe(true);
    expect(card(el, "n:b").getAttribute("data-drop")).toBe("no");
    ptr("pointerup", window, 40, 40);
    expect(ops).toEqual([]);
    expect(el.querySelector(".nx-causes__sr")!.textContent).toBe("No se puede soltar aquí.");
    expect(el.querySelector(".nx-causes__ghost")).toBeNull();
    // «d» sobre la categoría «met»: primer porqué de ella.
    ptr("pointerdown", card(el, "n:d").querySelector(".nx-causes__a")!, 10, 10);
    under = card(el, "c:met");
    ptr("pointermove", window, 60, 60);
    expect(card(el, "c:met").getAttribute("data-drop")).toBe("ok");
    ptr("pointerup", window, 60, 60);
    expect(ops).toEqual([{ op: "move", id: "d", parent: null, category: "met" }]);
    expect(item(el, "c:met").querySelector('[data-key="n:d"]')).toBeTruthy();
  });

  it("labels: los textos se cambian, y JSON inválido en un atributo no rompe", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const el = mount();
    el.setAttribute("labels", "{nope");
    el.labels = { whyMany: "{n} whys", viewTree: "Tree" };
    await tick();
    expect(el.querySelector(".nx-causes__counts")!.textContent).toMatch(/^3 whys/);
    expect(el.querySelector('[data-view="tree"]')!.textContent).toBe("Tree");
    expect(CAUSES_LABELS.whyMany).toBe("{n} porqués");
    expect(warn).toHaveBeenCalled();
  });

  it("sin categorías dice que no hay; datos inválidos no lanzan", async () => {
    const el = mount("", { problem: { title: "" }, categories: [], nodes: [] });
    await tick();
    expect(el.querySelector(".nx-causes__empty")!.textContent).toBe("Todavía no hay categorías.");
    el.causes = "x" as unknown as CausesData;
    await tick();
    expect(el.causes.nodes).toEqual([]);
  });
});

// @vitest-environment happy-dom
//
// El servidor de la IA es un `fetch` de mentira: `{intent, focus}` → `{suggestions, note?}` o `{error}`.
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "../src/components/coach/index";
import "../src/components/causes/index";
import type { CoachFocus, CoachUseDetail, NxCoach } from "../src/components/coach/index";
import type { NxCauses } from "../src/components/causes/index";

beforeAll(() => {
  Element.prototype.scrollIntoView = function () {};
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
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

type Body = { intent: string; focus: CoachFocus | null; method?: string };
function ai(reply: (b: Body) => unknown = () => SUGGESTIONS, status = 200) {
  const bodies: Body[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_u: RequestInfo | URL, init: RequestInit = {}) => {
      const b = JSON.parse(String(init.body)) as Body;
      bodies.push(b);
      return json(reply(b), status);
    }),
  );
  return bodies;
}
const SUGGESTIONS = {
  suggestions: [
    { id: "q1", kind: "question", text: "¿Por qué nadie limpia el filtro?" },
    { id: "w1", kind: "warning", text: "«El filtro estaba tapado» describe un síntoma." },
    { id: "t1", kind: "tip", text: "Busca la orden de mantenimiento del filtro." },
  ],
  note: "Tres preguntas para el filtro.",
};

async function setup(attrs = 'endpoint="/api/coach"') {
  document.body.innerHTML = `<nx-causes id="mapa"></nx-causes><nx-coach for="mapa" ${attrs}></nx-coach>`;
  const causes = document.querySelector("nx-causes") as NxCauses;
  causes.causes = {
    problem: { title: "P" },
    categories: [{ id: "maq", label: "Máquina" }],
    nodes: [
      { id: "a", category: "maq", question: "¿Qué falló?", answer: "La bomba se recalentó", evidence: 1 },
      { id: "b", parent: "a", category: "maq", question: "¿Por qué la bomba se recalentó?", answer: "El filtro estaba tapado" },
    ],
  };
  await tick();
  return { causes, coach: document.querySelector("nx-coach") as NxCoach };
}

describe("<nx-coach>", () => {
  it("al quedarse en un nodo ~600 ms pide intent next con su foco, y lo guarda en caché", async () => {
    const bodies = ai();
    const { causes, coach } = await setup();
    expect(coach.querySelector(".nx-coach__idle")!.textContent).toBe("Enfoca un porqué del mapa y te propongo la siguiente pregunta.");
    expect(coach.querySelector(".nx-coach__disclaimer")!.textContent).toBe("La IA pregunta; las respuestas y la causa las escribes tú.");
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    causes.select("a");
    causes.select("b");
    vi.advanceTimersByTime(599);
    expect(bodies).toEqual([]);
    vi.advanceTimersByTime(2);
    vi.useRealTimers();
    await until(() => coach.querySelectorAll(".nx-coach__item").length === 3);
    expect(bodies).toEqual([{ intent: "next", focus: { id: "b", question: "¿Por qué la bomba se recalentó?", answer: "El filtro estaba tapado", category: "maq", categories: ["maq"], depth: 2, root: false, evidence: 0 }, method: "categories" }]);
    expect(coach.querySelector(".nx-coach__about")!.textContent).toBe("Sobre: «El filtro estaba tapado»");
    expect(coach.querySelector(".nx-coach__note")!.textContent).toBe("Tres preguntas para el filtro.");
    expect([...coach.querySelectorAll(".nx-coach__item")].map((i) => i.className)).toEqual(["nx-coach__item is-question", "nx-coach__item is-warning", "nx-coach__item is-tip"]);
    expect(coach.querySelector(".nx-coach__item .nx-coach__sr")!.textContent).toBe("Pregunta: ");
    // Solo la pregunta trae «Usar esta pregunta».
    expect(coach.querySelectorAll('[data-a="use"]')).toHaveLength(1);
    // Volver al nodo: de la caché, sin otra consulta.
    causes.select("a");
    await until(() => bodies.length === 2);
    causes.select("b");
    await tick();
    expect(bodies).toHaveLength(2);
    expect(coach.querySelector(".nx-coach__about")!.textContent).toBe("Sobre: «El filtro estaba tapado»");
  });

  it("«Usar esta pregunta» abre el borrador hijo en el mapa (salvo que la app cancele nx-coach-use)", async () => {
    ai();
    const { causes, coach } = await setup();
    await coach.ask({ id: "b", question: "", answer: "El filtro estaba tapado", category: "maq", categories: ["maq"], depth: 2, root: false, evidence: 0 });
    const uses: CoachUseDetail[] = [];
    coach.addEventListener("nx-coach-use", (e) => uses.push(e.detail), { once: true });
    coach.querySelector<HTMLButtonElement>('[data-a="use"]')!.click();
    expect(uses).toEqual([{ suggestion: expect.objectContaining({ id: "q1" }), target: "b" }]);
    const q = causes.querySelector<HTMLInputElement>('[data-key="d"] [data-f="q"]')!;
    expect(q.value).toBe("¿Por qué nadie limpia el filtro?");
    expect(document.activeElement).toBe(causes.querySelector('[data-key="d"] [data-f="a"]'));
    // Cancelado: no se abre nada.
    causes.querySelector<HTMLElement>('[data-key="d"] [data-a="cancel"]')!.click();
    coach.addEventListener("nx-coach-use", (e) => e.preventDefault(), { once: true });
    coach.querySelector<HTMLButtonElement>('[data-a="use"]')!.click();
    expect(causes.querySelector('[data-key="d"]')).toBeNull();
  });

  it("«Descartar» la esconde aquí y el foco pasa a la siguiente", async () => {
    ai();
    const { coach } = await setup();
    await coach.ask({ id: "b", question: "", answer: "x", category: "maq", categories: ["maq"], depth: 2, root: false, evidence: 0 });
    coach.querySelector<HTMLButtonElement>('[data-id="q1"] [data-a="dismiss"]')!.click();
    expect([...coach.querySelectorAll(".nx-coach__item")].map((i) => (i as HTMLElement).dataset.id)).toEqual(["w1", "t1"]);
    expect(document.activeElement?.closest("[data-id]")?.getAttribute("data-id")).toBe("w1");
    // Lo descartado no vuelve al repetir desde la caché.
    await coach.ask({ id: "b", question: "", answer: "x", category: "maq", categories: ["maq"], depth: 2, root: false, evidence: 0 });
    expect(coach.querySelectorAll(".nx-coach__item")).toHaveLength(2);
    coach.clear();
    expect(coach.querySelector(".nx-coach__idle")).toBeTruthy();
  });

  it("«Revisar todo el análisis» pide intent review con foco null; un {error} se ve con «Reintentar»", async () => {
    let fail = true;
    const bodies = ai(() => (fail ? { error: "El modelo no respondió a tiempo" } : SUGGESTIONS), 200);
    const { coach } = await setup('endpoint="/api/coach" auto="false"');
    const errors: unknown[] = [];
    coach.addEventListener("nx-coach-error", (e) => errors.push(e.detail));
    coach.querySelector<HTMLButtonElement>('[data-a="review"]')!.click();
    await until(() => coach.querySelector('[role="alert"]'));
    expect(bodies).toEqual([{ intent: "review", focus: null, method: "categories" }]);
    expect(coach.querySelector('[role="alert"] p')!.textContent).toBe("La IA no respondió: El modelo no respondió a tiempo");
    expect(errors).toEqual([{ intent: "review", message: "El modelo no respondió a tiempo" }]);
    expect(coach.querySelector(".nx-coach__about")!.textContent).toBe("Todo el análisis");
    fail = false;
    coach.querySelector<HTMLButtonElement>('[data-a="retry"]')!.click();
    await until(() => coach.querySelectorAll(".nx-coach__item").length === 3);
    expect(bodies).toHaveLength(2);
    // La revisión no se guarda: se vuelve a pedir.
    coach.querySelector<HTMLButtonElement>('[data-a="review"]')!.click();
    await until(() => bodies.length === 3);
  });

  it("auto=false no pide al enfocar; nx-coach-request cancelado no pide; readonly sin «Usar»", async () => {
    const bodies = ai();
    const { causes, coach } = await setup('endpoint="/api/coach" auto="false" readonly');
    expect(coach.auto).toBe(false);
    causes.select("b");
    await new Promise((r) => setTimeout(r, 650));
    expect(bodies).toEqual([]);
    coach.addEventListener("nx-coach-request", (e) => e.preventDefault(), { once: true });
    await coach.ask();
    expect(bodies).toEqual([]);
    await coach.ask();
    expect(bodies).toHaveLength(1);
    expect(bodies[0].focus!.id).toBe("b");
    expect(coach.querySelector('[data-a="use"]')).toBeNull();
    coach.auto = true;
    expect(coach.hasAttribute("auto")).toBe(false);
  });
});

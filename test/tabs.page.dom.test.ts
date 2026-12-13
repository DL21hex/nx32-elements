// @vitest-environment happy-dom
// <nx-tabs> como bloque de página: fases completadas, bloqueadas con su motivo, título plegable y
// varios ciclos apilados.
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/components/tabs/index";
import type { NxTabs, TabsToggleDetail } from "../src/components/tabs/index";

afterEach(() => {
  document.body.innerHTML = "";
});

const tick = () => new Promise((r) => setTimeout(r, 0));

const PHASES = `<section data-tab="Causa raíz" data-value="cause" data-done>C</section>
  <section data-tab="Plan de acción" data-value="plan">P</section>
  <section data-tab="Eficacia" data-value="check" data-locked="Disponible cuando el plan esté ejecutado">E</section>`;

async function mount(attrs = "", html = PHASES): Promise<NxTabs> {
  document.body.innerHTML = `<nx-tabs ${attrs}>${html}</nx-tabs>`;
  await tick();
  return document.querySelector("nx-tabs")!;
}
const tabs = (t: NxTabs) => [...t.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
const panels = (t: NxTabs) => [...t.querySelectorAll<HTMLElement>(":scope > section")];
const shown = (t: NxTabs) => panels(t).filter((p) => !p.hidden).map((p) => p.dataset.value);

describe("<nx-tabs> completada y bloqueada", () => {
  it("una completada lleva su chulito en la tira y el lector dice «Completado»", async () => {
    const t = await mount();
    const [cause, plan] = tabs(t);
    expect(cause.hasAttribute("data-done")).toBe(true);
    expect(cause.querySelector(".nx-tabs__done")).not.toBeNull();
    expect(cause.textContent).toBe("Causa raíz, Completado");
    expect(plan.querySelector(".nx-tabs__done")).toBeNull();
  });

  it("una bloqueada dice su motivo: en el title, al lector y en lugar del panel", async () => {
    const t = await mount();
    const check = tabs(t)[2];
    expect(check.hasAttribute("data-locked")).toBe(true);
    expect(check.title).toBe("Disponible cuando el plan esté ejecutado");
    expect(check.textContent).toBe("Eficacia, Bloqueada");
    expect(check.disabled).toBe(false);
    expect(t.querySelector(".nx-tabs__locked")).toBeNull();

    check.click();
    expect(t.value).toBe("check");
    const lock = t.querySelector<HTMLElement>(":scope > .nx-tabs__locked")!;
    expect(lock.textContent).toBe("Disponible cuando el plan esté ejecutado");
    expect(lock.getAttribute("role")).toBe("tabpanel");
    expect(check.getAttribute("aria-controls")).toBe(lock.id);
    expect(lock.getAttribute("aria-labelledby")).toBe(check.id);
    // Su panel no se ve (ni se pinta lo que espera a que se abra).
    expect(shown(t)).toEqual([]);

    tabs(t)[1].click();
    expect(t.querySelector(".nx-tabs__locked")).toBeNull();
    expect(shown(t)).toEqual(["plan"]);
  });

  it("sin una elegida abre la primera que no está bloqueada", async () => {
    const t = await mount(
      "",
      `<section data-tab="Eficacia" data-value="check" data-locked="Aún no">E</section>
       <section data-tab="Plan" data-value="plan">P</section>`,
    );
    expect(t.value).toBe("plan");
    expect(shown(t)).toEqual(["plan"]);
  });

  it("desde `tabs`: `locked: true` sin motivo dice «Bloqueada»; `done` y `locked` se actualizan", async () => {
    const t = await mount("", `<section data-value="a">A</section><section data-value="b">B</section>`);
    t.tabs = [
      { value: "a", label: "Plan de acción", done: true },
      { value: "b", label: "Cierre", locked: true },
    ];
    await tick();
    tabs(t)[1].click();
    expect(t.querySelector(".nx-tabs__locked")!.textContent).toBe("Bloqueada");

    t.tabs = [
      { value: "a", label: "Plan de acción", done: true },
      { value: "b", label: "Cierre" },
    ];
    await tick();
    expect(t.querySelector(".nx-tabs__locked")).toBeNull();
    expect(tabs(t)[1].hasAttribute("data-locked")).toBe(false);
    expect(shown(t)).toEqual(["b"]);
  });

  it("cambiar `data-done` o `data-locked` de un panel repinta la tira", async () => {
    const t = await mount();
    const [, plan, check] = panels(t);
    plan.setAttribute("data-done", "");
    check.removeAttribute("data-locked");
    await tick();
    expect(tabs(t)[1].hasAttribute("data-done")).toBe(true);
    expect(tabs(t)[2].hasAttribute("data-locked")).toBe(false);
    expect(tabs(t)[2].title).toBe("");
  });
});

describe("<nx-tabs> con título: ciclos en una página", () => {
  it("heading, píldora y subtítulo arriba de la lista, primeros en el árbol de accesibilidad", async () => {
    const t = await mount('heading="Ciclo 2" badge="En curso" badge-tone="info" subheading="Abierto el 3 de diciembre" heading-level="2"');
    const head = t.querySelector<HTMLElement>(":scope > .nx-tabs__head")!;
    expect(t.hasAttribute("data-head")).toBe(true);
    expect(head.querySelector("h2")!.textContent).toBe("Ciclo 2");
    expect(head.querySelector("nx-badge")!.getAttribute("tone")).toBe("info");
    expect(head.querySelector("nx-badge")!.textContent).toBe("En curso");
    expect(head.querySelector(".nx-tabs__sub")!.textContent).toBe("Abierto el 3 de diciembre");
    expect(head.querySelector("button")).toBeNull();
    const list = t.querySelector(':scope > [role="tablist"]')!;
    expect(t.getAttribute("aria-owns")!.split(" ").slice(0, 2)).toEqual([head.id, list.id]);

    t.heading = "";
    await tick();
    expect(t.querySelector(".nx-tabs__head")).toBeNull();
    expect(t.hasAttribute("data-head")).toBe(false);
  });

  it("collapsible + collapsed: solo el título; el botón despliega y avisa con nx-tabs-toggle", async () => {
    const t = await mount('heading="Ciclo 1" badge="Cerrado" collapsible collapsed');
    const toggle = t.querySelector<HTMLButtonElement>(".nx-tabs__toggle")!;
    expect(t.querySelector(".nx-tabs__heading")!.localName).toBe("h3");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(toggle.getAttribute("aria-controls")).toBe(t.querySelector('[role="tablist"]')!.id);
    expect(t.hasAttribute("data-folded")).toBe(true);
    expect(shown(t)).toEqual([]);

    const spy = vi.fn();
    t.addEventListener("nx-tabs-toggle", (e) => spy((e as CustomEvent<TabsToggleDetail>).detail));
    toggle.click();
    await tick();
    expect(spy).toHaveBeenCalledWith({ collapsed: false });
    expect(t.collapsed).toBe(false);
    expect(t.hasAttribute("data-folded")).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(shown(t)).toEqual(["cause"]);

    toggle.click();
    await tick();
    expect(spy).toHaveBeenLastCalledWith({ collapsed: true });
    expect(shown(t)).toEqual([]);
  });

  it("plegada con una bloqueada elegida: el motivo también se esconde", async () => {
    const t = await mount('heading="Ciclo 1" collapsible value="check"');
    expect(t.querySelector<HTMLElement>(".nx-tabs__locked")!.hidden).toBe(false);
    t.collapsed = true;
    await tick();
    expect(t.querySelector<HTMLElement>(".nx-tabs__locked")!.hidden).toBe(true);
  });

  it("`collapsed` sin `collapsible` (o sin título) no pliega", async () => {
    const t = await mount('heading="Ciclo 1" collapsed');
    expect(t.hasAttribute("data-folded")).toBe(false);
    expect(shown(t)).toEqual(["cause"]);
    const u = await mount("collapsible collapsed");
    expect(u.hasAttribute("data-folded")).toBe(false);
  });

  it("dos ciclos apilados no se cruzan: cada uno su pestaña, su plegado y sus eventos", async () => {
    document.body.innerHTML = `
      <nx-tabs id="c2" heading="Ciclo 2" collapsible>${PHASES}</nx-tabs>
      <nx-tabs id="c1" heading="Ciclo 1" collapsible collapsed>${PHASES.replace(/data-locked="[^"]*"/, "data-done")}</nx-tabs>`;
    await tick();
    const c2 = document.querySelector<NxTabs>("#c2")!;
    const c1 = document.querySelector<NxTabs>("#c1")!;
    const changes: string[] = [];
    document.addEventListener("nx-tabs-change", (e) => changes.push((e.target as Element).id));
    tabs(c2)[1].click();
    expect(c2.value).toBe("plan");
    expect(c1.value).toBe("cause");
    expect(changes).toEqual(["c2"]);
    expect(shown(c1)).toEqual([]);
    c1.querySelector<HTMLButtonElement>(".nx-tabs__toggle")!.click();
    await tick();
    expect(shown(c1)).toEqual(["cause"]);
    expect(shown(c2)).toEqual(["plan"]);
    expect(tabs(c1)[2].hasAttribute("data-done")).toBe(true);
    expect(c2.querySelectorAll(".nx-tabs__tab").length).toBe(3);
  });

  it("show-status: el atributo se refleja en la propiedad", async () => {
    const t = await mount("show-status");
    expect(t.showStatus).toBe(true);
    t.showStatus = false;
    expect(t.hasAttribute("show-status")).toBe(false);
  });
});

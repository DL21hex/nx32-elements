// @vitest-environment happy-dom
// `slots` de BDUI: pestañas armadas desde el backend, cada una con sus bloques, pintadas la primera
// vez que se ven.
import { afterEach, describe, expect, it } from "vitest";
import { render, type BduiNode } from "../src/bdui";
import "../src/components/tabs/index";
import "../src/components/notice/index";
import "../src/components/badge/index";
import type { NxTabs } from "../src/components/tabs/index";

afterEach(() => {
  document.body.innerHTML = "";
});

const tick = () => new Promise((r) => setTimeout(r, 0));
const notice = (text: string): BduiNode => ({ component: "Notice", props: { text } });

const cycle = (props: Record<string, unknown> = {}): BduiNode => ({
  component: "Tabs",
  props: {
    heading: "Ciclo 1",
    tabs: [
      { value: "cause", label: "Causa raíz", done: true },
      { value: "plan", label: "Plan de acción" },
      { value: "check", label: "Eficacia", locked: "Disponible cuando el plan esté ejecutado" },
    ],
    ...props,
  },
  slots: {
    cause: [notice("Causa"), { component: "Badge", props: { label: "Hecho" } }],
    plan: notice("Plan"),
    check: notice("Eficacia"),
  },
});

const slot = (t: Element, v: string) => t.querySelector<HTMLElement>(`:scope > [data-value="${v}"]`)!;
const painted = (t: Element) => [...t.querySelectorAll<HTMLElement>(":scope > [data-value]")].filter((d) => d.childElementCount).map((d) => d.dataset.value);

describe("BDUI slots", () => {
  it("un div con data-value por slot; solo se pinta la pestaña que se ve", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const [t] = render(cycle(), host) as NxTabs[];
    await tick();
    expect(t.localName).toBe("nx-tabs");
    expect(painted(t)).toEqual(["cause"]);
    expect(slot(t, "cause").querySelector("nx-notice")!.getAttribute("text")).toBe("Causa");
    expect(slot(t, "cause").querySelector("nx-badge")).not.toBeNull();
    expect(slot(t, "plan").hidden).toBe(true);
    expect(slot(t, "plan").childElementCount).toBe(0);
    expect(t.querySelector('[role="tab"]')!.hasAttribute("data-done")).toBe(true);
  });

  it("abrir una pestaña pinta sus bloques una sola vez", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const [t] = render(cycle(), host) as NxTabs[];
    await tick();
    const tabs = [...t.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    tabs[1].click();
    await tick();
    expect(painted(t)).toEqual(["cause", "plan"]);
    const first = slot(t, "plan").firstElementChild;
    tabs[0].click();
    await tick();
    tabs[1].click();
    await tick();
    expect(slot(t, "plan").firstElementChild).toBe(first);
  });

  it("una bloqueada no pinta lo suyo aunque se elija; al desbloquearse, sí", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const [t] = render(cycle({ value: "check" }), host) as NxTabs[];
    await tick();
    expect(t.querySelector(".nx-tabs__locked")!.textContent).toBe("Disponible cuando el plan esté ejecutado");
    expect(painted(t)).toEqual([]);
    t.tabs = t.tabs!.map((x) => ({ ...x, locked: undefined }));
    await tick();
    expect(painted(t)).toEqual(["check"]);
  });

  it("varios ciclos: el anterior plegado no pinta nada hasta desplegarse", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const [c2, c1] = render([cycle({ heading: "Ciclo 2", collapsible: true }), cycle({ collapsible: true, collapsed: true })], host) as NxTabs[];
    await tick();
    expect(painted(c2)).toEqual(["cause"]);
    expect(painted(c1)).toEqual([]);
    c1.querySelector<HTMLButtonElement>(".nx-tabs__toggle")!.click();
    await tick();
    expect(painted(c1)).toEqual(["cause"]);
  });

  it("slots anidados: unas pestañas dentro de una pestaña", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const inner: BduiNode = { ...cycle({ heading: undefined }), slots: { cause: notice("Adentro"), plan: notice("Otra") } };
    const [t] = render({ component: "Tabs", props: { tabs: [{ value: "a", label: "A" }] }, slots: { a: inner } }, host);
    await tick();
    await tick();
    const nested = slot(t, "a").querySelector("nx-tabs")!;
    expect(nested).not.toBeNull();
    expect(painted(nested)).toEqual(["cause"]);
    expect(slot(nested, "cause").querySelector("nx-notice")!.getAttribute("text")).toBe("Adentro");
  });

  it("fuera de la página no hay quien oculte: se pinta todo", async () => {
    const host = document.createElement("div");
    const [t] = render(cycle(), host);
    await tick();
    expect(painted(t)).toEqual(["cause", "plan", "check"]);
  });

  it("sin slots, igual que siempre", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const [t] = render(notice("Hola"), host);
    await tick();
    expect(t.querySelector("[data-value]")).toBeNull();
  });
});

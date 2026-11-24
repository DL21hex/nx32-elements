import { describe, expect, it } from "vitest";
import { fishboneLayout } from "../src/components/causes/causes-fishbone";
import {
  TREE,
  applyCauseOp,
  canMove,
  causeChildren,
  causeCounts,
  causeDepth,
  causeDescendants,
  causeHeight,
  causePath,
  cleanCauses,
  findAddedNode,
  indexCauses,
  isCauseLeaf,
  nextQuestion,
  remapCauseOp,
  rootChain,
  treeLayout,
} from "../src/components/causes/logic";
import type { CausesData } from "../src/components/causes/types";

const MAP: CausesData = {
  problem: { title: "La línea 2 paró 3 horas", detail: "Turno de la noche, 14 de octubre" },
  categories: [
    { id: "met", label: "Método", prompt: "¿Qué del procedimiento falló?" },
    { id: "maq", label: "Máquina" },
    { id: "mat", label: "Material", dismissed: { reason: "El lote estaba aprobado", by: "Laura" } },
    { id: "man", label: "Mano de obra" },
  ],
  nodes: [
    { id: "a", parent: null, category: "maq", question: "¿Qué de la máquina falló?", answer: "La bomba se recalentó.", evidence: 2 },
    { id: "b", parent: "a", category: "maq", question: "¿Por qué la bomba se recalentó?", answer: "El filtro estaba tapado." },
    { id: "c", parent: "b", category: "maq", question: "¿Por qué el filtro estaba tapado?", answer: "No hay plan de limpieza.", root: true, evidence: 1 },
    { id: "d", parent: "a", category: "maq", question: "¿Por qué?", answer: "El sensor no avisó." },
    { id: "e", category: "met", question: "¿Qué del procedimiento falló?", answer: "PLC sin respaldo" },
  ],
};

describe("cleanCauses", () => {
  it("descarta lo que no se puede pintar y nunca lanza", () => {
    expect(cleanCauses(null)).toEqual({ problem: { title: "" }, categories: [], nodes: [] });
    expect(cleanCauses("x")).toEqual({ problem: { title: "" }, categories: [], nodes: [] });
    const d = cleanCauses({
      problem: { title: "P" },
      categories: [{ id: "a", label: "A" }, { id: "a", label: "repetida" }, { label: "sin id" }, { id: "b" }],
      nodes: [
        { id: "1", category: "a", question: "q", answer: "x" },
        { id: "1", category: "a", question: "q", answer: "repetido" },
        { id: "2", category: "zz", answer: "categoría que no existe" },
        { id: 3, parent: 1, category: "a", answer: "id numérico" },
        { id: "4", parent: "nadie", category: "a", answer: "padre que no existe" },
        { id: "5", parent: "1", category: "b", answer: "padre de otra categoría" },
        { id: "6", category: "a", answer: "e", evidence: "3", root: "sí" },
      ],
    });
    expect(d.categories.map((c) => [c.id, c.label])).toEqual([["a", "A"], ["b", "b"]]);
    expect(d.nodes.map((n) => [n.id, n.parent])).toEqual([["1", null], ["3", "1"], ["4", null], ["5", null], ["6", null]]);
    expect(d.nodes.find((n) => n.id === "6")).toMatchObject({ evidence: 3 });
    expect(d.nodes.find((n) => n.id === "6")!.root).toBeUndefined();
  });

  it("rompe los ciclos: el nodo que cierra el ciclo pasa a primer porqué", () => {
    const d = cleanCauses({ problem: { title: "" }, categories: [{ id: "c", label: "C" }], nodes: [{ id: "x", parent: "y", category: "c", answer: "" }, { id: "y", parent: "x", category: "c", answer: "" }] });
    expect(d.nodes.filter((n) => n.parent === null)).toHaveLength(1);
    const idx = indexCauses(d);
    expect(causeChildren(idx, null, "c")).toHaveLength(1);
  });
});

describe("el árbol", () => {
  const idx = indexCauses(MAP);
  it("hijos, nivel, descendientes, alto y camino", () => {
    expect(causeChildren(idx, null, "maq").map((n) => n.id)).toEqual(["a"]);
    expect(causeChildren(idx, "a").map((n) => n.id)).toEqual(["b", "d"]);
    expect(causeDepth(idx, "a")).toBe(1);
    expect(causeDepth(MAP, "c")).toBe(3);
    expect(causeDepth(idx, "no")).toBe(0);
    expect([...causeDescendants(idx, "a")].sort()).toEqual(["b", "c", "d"]);
    expect(causeHeight(idx, "a")).toBe(2);
    expect(causeHeight(idx, "c")).toBe(0);
    expect(isCauseLeaf(idx, "c")).toBe(true);
    expect(isCauseLeaf(idx, "a")).toBe(false);
    expect(causePath(idx, "c").map((n) => n.id)).toEqual(["a", "b", "c"]);
    expect([...rootChain(idx)].sort()).toEqual(["a", "b", "c"]);
  });

  it("cuenta porqués, con evidencia, hipótesis y causas raíz", () => {
    expect(causeCounts(MAP)).toEqual({ whys: 5, withEvidence: 2, hypotheses: 3, roots: 1 });
    expect(causeCounts(cleanCauses(null))).toEqual({ whys: 0, withEvidence: 0, hypotheses: 0, roots: 0 });
  });
});

describe("nextQuestion", () => {
  it("la respuesta anterior en minúscula y sin el punto final", () => {
    expect(nextQuestion("La bomba se recalentó.")).toBe("¿Por qué la bomba se recalentó?");
    expect(nextQuestion("  El filtro estaba tapado...  ")).toBe("¿Por qué el filtro estaba tapado?");
    expect(nextQuestion("¿Nadie revisó?")).toBe("¿Por qué nadie revisó?");
  });
  it("no toca una sigla ni un código", () => {
    expect(nextQuestion("PLC sin respaldo")).toBe("¿Por qué PLC sin respaldo?");
    expect(nextQuestion("OC-2291 llegó tarde")).toBe("¿Por qué OC-2291 llegó tarde?");
    expect(nextQuestion("iPhone sin carga")).toBe("¿Por qué iPhone sin carga?");
  });
  it("usa la plantilla y el locale", () => {
    expect(nextQuestion("The pump failed.", "Why {answer}?", "en")).toBe("Why the pump failed?");
    expect(nextQuestion("Işık yok", "{answer}?", "tr")).toBe("ışık yok?");
    expect(nextQuestion("")).toBe("¿Por qué ?");
  });
});

describe("canMove", () => {
  const idx = indexCauses(MAP);
  it("no sobre sí mismo ni sobre algo que cuelga de él", () => {
    expect(canMove(MAP, "a", "a", "maq")).toBe(false);
    expect(canMove(MAP, "a", "c", "maq")).toBe(false);
    expect(canMove(MAP, "a", "b", "maq")).toBe(false);
  });
  it("no donde ya está, ni a una categoría descartada, ni a un padre de otra categoría", () => {
    expect(canMove(MAP, "b", "a", "maq")).toBe(false);
    expect(canMove(MAP, "d", null, "mat")).toBe(false);
    expect(canMove(MAP, "d", "e", "maq")).toBe(false);
    expect(canMove(MAP, "d", null, "nada")).toBe(false);
    expect(canMove(MAP, "zz", null, "met")).toBe(false);
  });
  it("sí a otra rama, a una categoría o al primer nivel", () => {
    expect(canMove(MAP, "d", "b", "maq")).toBe(true);
    expect(canMove(MAP, "d", "e", "met")).toBe(true);
    expect(canMove(MAP, "b", null, "man")).toBe(true);
    expect(canMove(idx, "d", null, "maq", 9, MAP.categories)).toBe(true);
  });
  it("respeta el máximo de porqués con todo lo que arrastra", () => {
    // «a» lleva dos niveles debajo: bajo «e» (nivel 1) quedaría en 2, 3 y 4.
    expect(canMove(MAP, "a", "e", "met", 4)).toBe(true);
    expect(canMove(MAP, "a", "e", "met", 3)).toBe(false);
  });
});

describe("applyCauseOp", () => {
  it("add: hijo o primer porqué; quita la marca de causa raíz al padre", () => {
    const d = applyCauseOp(MAP, { op: "add", parent: "c", category: "maq", question: "¿Por qué no hay plan?", answer: "Nadie es dueño." }, "n1");
    expect(d.nodes.find((n) => n.id === "n1")).toMatchObject({ parent: "c", category: "maq", answer: "Nadie es dueño." });
    expect(d.nodes.find((n) => n.id === "c")!.root).toBeUndefined();
    expect(MAP.nodes.find((n) => n.id === "c")!.root).toBe(true);
    const e = applyCauseOp(MAP, { op: "add", category: "man", answer: "Faltó capacitación" }, "n2");
    expect(e.nodes.find((n) => n.id === "n2")).toMatchObject({ parent: null, category: "man", question: "" });
  });
  it("update, root, dismiss y undismiss", () => {
    let d = applyCauseOp(MAP, { op: "update", id: "b", answer: "Filtro tapado" });
    expect(d.nodes.find((n) => n.id === "b")).toMatchObject({ answer: "Filtro tapado", question: "¿Por qué la bomba se recalentó?" });
    d = applyCauseOp(d, { op: "root", id: "d", root: true });
    expect(d.nodes.find((n) => n.id === "d")!.root).toBe(true);
    d = applyCauseOp(d, { op: "root", id: "c", root: false });
    expect(d.nodes.find((n) => n.id === "c")!.root).toBeUndefined();
    d = applyCauseOp(d, { op: "dismiss", category: "man", reason: "Turno completo" });
    expect(d.categories.find((c) => c.id === "man")!.dismissed).toEqual({ reason: "Turno completo" });
    d = applyCauseOp(d, { op: "undismiss", category: "mat" });
    expect(d.categories.find((c) => c.id === "mat")!.dismissed).toBeUndefined();
  });
  it("move arrastra a los hijos a la otra categoría; remove quita la rama", () => {
    const m = applyCauseOp(MAP, { op: "move", id: "b", parent: "e", category: "met" });
    expect(m.nodes.find((n) => n.id === "b")).toMatchObject({ parent: "e", category: "met" });
    expect(m.nodes.find((n) => n.id === "c")).toMatchObject({ parent: "b", category: "met" });
    const r = applyCauseOp(MAP, { op: "remove", id: "a" });
    expect(r.nodes.map((n) => n.id)).toEqual(["e"]);
  });
  it("remapCauseOp y findAddedNode", () => {
    expect(remapCauseOp({ op: "add", parent: "tmp", category: "c", answer: "x" }, "tmp", "99")).toEqual({ op: "add", parent: "99", category: "c", answer: "x" });
    expect(remapCauseOp({ op: "remove", id: "tmp" }, "tmp", "99")).toEqual({ op: "remove", id: "99" });
    const op = { op: "add" as const, parent: "a", category: "maq", answer: "Otra" };
    const next = { ...MAP, nodes: [...MAP.nodes, { id: "77", parent: "a", category: "maq", question: "", answer: "Otra" }, { id: "78", parent: null, category: "man", question: "", answer: "De otro" }] };
    expect(findAddedNode(MAP, next, op)).toBe("77");
    expect(findAddedNode(MAP, MAP, op)).toBeNull();
    expect(findAddedNode(MAP, next, { op: "remove", id: "a" })).toBeNull();
  });
});

describe("disposición", () => {
  const overlaps = (a: { x: number; y: number; w: number; h: number }, b: typeof a) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  it("árbol: problema a la izquierda, categorías en una columna y los porqués por nivel, sin choques", () => {
    const lay = treeLayout(MAP);
    const p = lay.boxes.get("p")!;
    const cats = MAP.categories.map((c) => lay.boxes.get(`c:${c.id}`)!);
    expect(new Set(cats.map((c) => c.x)).size).toBe(1);
    expect(cats.every((c) => c.x > p.x + p.w)).toBe(true);
    const a = lay.boxes.get("n:a")!;
    const b = lay.boxes.get("n:b")!;
    const c = lay.boxes.get("n:c")!;
    expect(a.x).toBeGreaterThan(cats[0].x + cats[0].w);
    expect(b.x).toBeGreaterThan(a.x + a.w);
    expect(c.x).toBeGreaterThan(b.x + b.w);
    // El padre queda a la mitad de sus hijos (b y d).
    const d = lay.boxes.get("n:d")!;
    expect(a.y + a.h / 2).toBeCloseTo((b.y + d.y + b.h) / 2, 5);
    const all = [...lay.boxes.values()];
    for (const x of all) for (const y of all) if (x !== y) expect(overlaps(x, y), `${x.key} × ${y.key}`).toBe(false);
    for (const x of all) {
      expect(x.x).toBeGreaterThanOrEqual(0);
      expect(x.y).toBeGreaterThanOrEqual(0);
      expect(x.x + x.w).toBeLessThanOrEqual(lay.width);
      expect(x.y + x.h).toBeLessThanOrEqual(lay.height);
    }
    // Una línea por categoría desde el problema y una por porqué.
    expect(lay.wires).toHaveLength(MAP.categories.length + MAP.nodes.length);
    expect(lay.wires.every((w) => /^M[\d.]+ [\d.]+C/.test(w.d))).toBe(true);
    // Cuatro categorías; «maq» con dos hojas: 5 renglones.
    expect(lay.height).toBe(TREE.pad * 2 + 5 * (TREE.nodeH + TREE.gapY) - TREE.gapY);
  });

  it("árbol: el borrador ocupa su lugar como hijo (o primer porqué)", () => {
    const lay = treeLayout(MAP, { parent: "c", category: "maq" });
    const c = lay.boxes.get("n:c")!;
    const dr = lay.boxes.get("d")!;
    expect(dr.x).toBeGreaterThan(c.x + c.w);
    expect(lay.wires.some((w) => w.from === "n:c" && w.to === "d")).toBe(true);
    const first = treeLayout(MAP, { parent: null, category: "man" });
    expect(first.boxes.get("d")!.x).toBe(treeLayout(MAP).boxes.get("n:a")!.x);
  });

  it("árbol vacío: solo el problema", () => {
    const lay = treeLayout(cleanCauses({ problem: { title: "x" } }));
    expect([...lay.boxes.keys()]).toEqual(["p"]);
    expect(lay.wires).toEqual([]);
  });

  it("espina de pescado: la cabeza a la derecha, categorías arriba y abajo, sin choques", () => {
    const lay = fishboneLayout(MAP, { parent: "c", category: "maq" });
    const head = lay.boxes.get("p")!;
    const spine = lay.wires.find((w) => w.kind === "spine")!;
    const spineY = Number(/^M[\d.]+ ([\d.]+)/.exec(spine.d)![1]);
    const met = lay.boxes.get("c:met")!;
    const maq = lay.boxes.get("c:maq")!;
    expect(met.y + met.h).toBeLessThan(spineY);
    expect(maq.y).toBeGreaterThan(spineY);
    for (const k of ["c:met", "c:maq", "c:mat", "c:man", "n:a", "n:c", "d"]) expect(lay.boxes.get(k)!.x).toBeLessThan(head.x);
    // Los porqués de «maq» (abajo) entre la espina y su etiqueta; los niveles con sangría.
    const a = lay.boxes.get("n:a")!;
    const b = lay.boxes.get("n:b")!;
    expect(a.y).toBeGreaterThan(spineY);
    expect(a.y + a.h).toBeLessThanOrEqual(maq.y);
    expect(b.x).toBeGreaterThan(a.x);
    expect(lay.wires.filter((w) => w.kind === "bone")).toHaveLength(4);
    const all = [...lay.boxes.values()];
    for (const x of all) for (const y of all) if (x !== y) expect(overlaps(x, y), `${x.key} × ${y.key}`).toBe(false);
    for (const x of all) {
      expect(x.y).toBeGreaterThanOrEqual(0);
      expect(x.y + x.h).toBeLessThanOrEqual(lay.height);
      expect(x.x + x.w).toBeLessThanOrEqual(lay.width);
    }
  });
});

// Los métodos de <nx-causes> (0.34.0): un porqué en varias categorías y los 5 porqués (lógica pura).
import { describe, expect, it } from "vitest";
import { fishboneLayout } from "../src/components/causes/causes-fishbone";
import {
  SPOT,
  applyCauseOp,
  canMove,
  causeChildren,
  causeCounts,
  causeDepth,
  causeParent,
  cleanCauses,
  indexCauses,
  movedCats,
  rootChain,
  spotKey,
  spotOf,
  treeLayout,
} from "../src/components/causes/logic";
import type { CausesData } from "../src/components/causes/types";

/** «b» es de Método y de Mano de obra; «c» cuelga de «b» en las dos; «e» cuelga de «b» solo en Método. */
const MULTI: CausesData = {
  problem: { title: "Se aprobó un pago sin firma" },
  categories: [
    { id: "met", label: "Método" },
    { id: "maq", label: "Máquina" },
    { id: "man", label: "Mano de obra" },
  ],
  nodes: [
    { id: "a", category: "met", question: "¿Qué del método falló?", answer: "No se verificó la firma." },
    { id: "b", parent: "a", category: ["man", "met"], question: "¿Por qué no se verificó la firma?", answer: "Nadie sabía que había que verificarla." },
    { id: "c", parent: "b", category: ["met", "man"], question: "¿Por qué nadie sabía?", answer: "El instructivo no lo dice.", root: true },
    { id: "e", parent: "b", category: "met", question: "¿Por qué?", answer: "El formato no tiene la casilla." },
    { id: "m", category: "maq", question: "¿Qué de la máquina?", answer: "El sistema no lo exige." },
  ],
};

describe("un porqué en varias categorías", () => {
  it("cleanCauses: la lista queda en el orden de las categorías, sin repetidas ni las que no existen", () => {
    const d = cleanCauses({
      categories: [{ id: "x", label: "X" }, { id: "y", label: "Y" }],
      nodes: [
        { id: "1", category: ["y", "nada", "x", "y"], answer: "dos" },
        { id: "2", category: ["nada"], answer: "ninguna que exista" },
        { id: "3", category: ["y"], answer: "una sola en lista" },
        { id: "4", parent: "1", category: ["x"], answer: "hijo que comparte x" },
        { id: "5", parent: "3", category: "x", answer: "padre que no comparte ninguna" },
        { id: `6${SPOT}`, category: "x", answer: "id con el separador" },
      ],
    });
    expect(d.nodes.map((n) => [n.id, n.category, n.parent])).toEqual([
      ["1", ["x", "y"], null],
      ["3", "y", null],
      ["4", "x", "1"],
      ["5", "x", null],
    ]);
  });

  it("el índice: el porqué está en cada categoría, bajo su padre donde el padre también está", () => {
    const idx = indexCauses(cleanCauses(MULTI));
    // En Mano de obra, «a» no está: «b» es el primer porqué ahí, y «c» cuelga de él (pero «e» no).
    expect(causeChildren(idx, null, "man").map((n) => n.id)).toEqual(["b"]);
    expect(causeChildren(idx, "b", "man").map((n) => n.id)).toEqual(["c"]);
    expect(causeChildren(idx, "b", "met").map((n) => n.id)).toEqual(["c", "e"]);
    expect(causeChildren(idx, "b").map((n) => n.id)).toEqual(["c", "e"]);
    expect(causeChildren(idx, null, "met").map((n) => n.id)).toEqual(["a"]);
    // El nivel depende de la tarjeta.
    expect(causeDepth(idx, "c", "met")).toBe(3);
    expect(causeDepth(idx, "c", "man")).toBe(2);
    expect(causeDepth(idx, "c")).toBe(3);
    expect(causeParent(idx, "b", "met")).toBe("a");
    expect(causeParent(idx, "b", "man")).toBeNull();
  });

  it("la clave de cada tarjeta: n:<id> en su primera categoría y n:<id>␟<cat> en las demás", () => {
    const idx = indexCauses(cleanCauses(MULTI));
    expect(spotKey(idx, "b", "met")).toBe("n:b");
    expect(spotKey(idx, "b", "man")).toBe(`n:b${SPOT}man`);
    expect(spotOf(idx, "n:b")).toEqual({ id: "b", category: "met" });
    expect(spotOf(idx, `n:b${SPOT}man`)).toEqual({ id: "b", category: "man" });
    expect(spotOf(idx, "c:met")).toBeNull();
  });

  it("se cuenta una vez y la causa raíz se marca una vez, aunque se vea en dos categorías", () => {
    const data = cleanCauses(MULTI);
    expect(causeCounts(data)).toMatchObject({ whys: 5, roots: 1 });
    expect([...rootChain(indexCauses(data))].sort()).toEqual(["a", "b", `b${SPOT}man`, "c", `c${SPOT}man`].sort());
  });

  it("la disposición pinta una tarjeta por categoría, sin choques, y el borrador solo donde se abrió", () => {
    const data = cleanCauses(MULTI);
    const lay = treeLayout(data, { parent: "b", category: "man" });
    for (const k of ["n:b", `n:b${SPOT}man`, "n:c", `n:c${SPOT}man`, "n:e", "d"]) expect(lay.boxes.has(k), k).toBe(true);
    expect(lay.boxes.has(`n:e${SPOT}man`)).toBe(false);
    expect(lay.wires.filter((w) => w.to === "d").map((w) => w.from)).toEqual([`n:b${SPOT}man`]);
    const all = [...lay.boxes.values()];
    const hit = (a: (typeof all)[0], b: (typeof all)[0]) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    for (const x of all) for (const y of all) if (x !== y) expect(hit(x, y), `${x.key} × ${y.key}`).toBe(false);
    const fish = fishboneLayout(data, { parent: "b", category: "met" });
    expect(fish.boxes.has(`n:c${SPOT}man`)).toBe(true);
    expect(fish.wires.find((w) => w.to === "d")!.from).toBe("n:b");
  });

  it("add con varias, o sin category hereda las del padre", () => {
    const data = cleanCauses(MULTI);
    const d = applyCauseOp(data, { op: "add", parent: "b", answer: "Hereda" }, "n1");
    expect(d.nodes.find((n) => n.id === "n1")!.category).toEqual(["met", "man"]);
    const e = applyCauseOp(data, { op: "add", category: ["man", "maq"], answer: "Dos" }, "n2");
    expect(e.nodes.find((n) => n.id === "n2")!.category).toEqual(["maq", "man"]);
  });

  it("update con category: lo que cuelga sigue al nodo (pierde lo que deja y gana lo que suma)", () => {
    const data = cleanCauses(MULTI);
    // «b» deja Mano de obra y suma Máquina.
    const d = applyCauseOp(data, { op: "update", id: "b", category: ["met", "maq"] });
    expect(d.nodes.find((n) => n.id === "b")!.category).toEqual(["met", "maq"]);
    expect(d.nodes.find((n) => n.id === "c")!.category).toEqual(["met", "maq"]);
    expect(d.nodes.find((n) => n.id === "e")!.category).toEqual(["met", "maq"]);
    // Una lista vacía no cambia nada.
    expect(applyCauseOp(data, { op: "update", id: "b", category: [] }).nodes.find((n) => n.id === "b")!.category).toEqual(["met", "man"]);
  });

  it("move de una tarjeta: solo cambia su categoría, las demás del porqué se quedan", () => {
    const data = cleanCauses(MULTI);
    const idx = indexCauses(data);
    expect(movedCats(idx.cats.get("b")!, "man", "maq", data.categories)).toEqual(["met", "maq"]);
    // La tarjeta de «b» en Mano de obra va a Máquina, bajo «m».
    expect(canMove(data, "b", "m", "maq", 9, undefined, "man")).toBe(true);
    // Bajo un padre que no está en esa categoría, no.
    expect(canMove(data, "b", "a", "man", 9, undefined, "man")).toBe(false);
    // Donde ya está, no; la tarjeta de Método a la raíz de Mano de obra sí (deja Método).
    expect(canMove(data, "b", null, "man", 9, undefined, "man")).toBe(false);
    expect(canMove(data, "b", null, "man", 9, undefined, "met")).toBe(true);
    const m = applyCauseOp(data, { op: "move", id: "b", parent: "m", category: ["met", "maq"] });
    expect(m.nodes.find((n) => n.id === "b")).toMatchObject({ parent: "m", category: ["met", "maq"] });
    expect(m.nodes.find((n) => n.id === "c")!.category).toEqual(["met", "maq"]);
  });

  it("dismiss sin motivo deja reason vacío", () => {
    const d = applyCauseOp(cleanCauses(MULTI), { op: "dismiss", category: "maq", reason: "" });
    expect(d.categories.find((c) => c.id === "maq")!.dismissed).toEqual({ reason: "" });
    expect(cleanCauses({ categories: [{ id: "x", dismissed: {} }] }).categories[0].dismissed).toEqual({ reason: "" });
  });
});

describe("los 5 porqués (method whys)", () => {
  const CHAIN = {
    problem: { title: "La firma del cliente no se verificó" },
    categories: [{ id: "met", label: "Método" }],
    nodes: [
      { id: "1", question: "¿Por qué la firma del cliente no se verificó?", answer: "El analista no tenía la muestra." },
      { id: "2", parent: "1", category: "met", question: "¿Por qué el analista no tenía la muestra?", answer: "No está en el sistema." },
      { id: "3", parent: "2", question: "¿Por qué no está en el sistema?", answer: "Nadie la carga al abrir la cuenta.", root: true },
    ],
  };

  it("cleanCauses no pide categoría y la quita; el padre solo tiene que existir", () => {
    const d = cleanCauses(CHAIN, "whys");
    expect(d.nodes.map((n) => [n.id, n.parent, "category" in n])).toEqual([
      ["1", null, false],
      ["2", "1", false],
      ["3", "2", false],
    ]);
    // Con categorías, los nodos sin una que exista se descartan.
    expect(cleanCauses(CHAIN).nodes.map((n) => n.id)).toEqual(["2"]);
  });

  it("una sola cadena: primeros porqués e hijos sin categoría, niveles y camino a la causa raíz", () => {
    const data = cleanCauses(CHAIN, "whys");
    const idx = indexCauses(data);
    expect(causeChildren(idx, null, "").map((n) => n.id)).toEqual(["1"]);
    expect(causeChildren(idx, "1", "").map((n) => n.id)).toEqual(["2"]);
    expect(causeDepth(idx, "3", "")).toBe(3);
    expect(spotKey(idx, "3", "")).toBe("n:3");
    expect([...rootChain(idx)].sort()).toEqual(["1", "2", "3"]);
  });

  it("add sin category ni padre, o hijo sin category: el nodo no lleva categoría", () => {
    const data = cleanCauses(CHAIN, "whys");
    const d = applyCauseOp(data, { op: "add", parent: "3", answer: "Nadie es dueño del alta." }, "4");
    expect(d.nodes.find((n) => n.id === "4")).toEqual({ id: "4", parent: "3", question: "", answer: "Nadie es dueño del alta." });
    expect(d.nodes.find((n) => n.id === "3")!.root).toBeUndefined();
    const e = applyCauseOp(cleanCauses({ problem: { title: "P" } }, "whys"), { op: "add", answer: "Primero" }, "x");
    expect(e.nodes).toEqual([{ id: "x", parent: null, question: "", answer: "Primero" }]);
  });
});

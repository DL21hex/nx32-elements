import { describe, expect, it } from "vitest";
import { cleanCoachResponse, coachFocus, coachKey } from "../src/components/coach/logic";
import { cleanCauses } from "../src/components/causes/logic";

describe("coach", () => {
  const causes = cleanCauses({
    problem: { title: "P" },
    categories: [{ id: "maq", label: "Máquina" }],
    nodes: [
      { id: "a", category: "maq", question: "¿Qué falló?", answer: "La bomba", evidence: 2 },
      { id: "b", parent: "a", category: "maq", question: "¿Por qué la bomba?", answer: "Filtro tapado", root: true },
    ],
  });

  it("coachKey: por nodo y respuesta; la revisión no se guarda", () => {
    const f = coachFocus(causes, "b")!;
    expect(coachKey("next", f)).toBe("b\u0000Filtro tapado");
    expect(coachKey("next", { ...f, answer: "Otro" })).not.toBe(coachKey("next", f));
    expect(coachKey("review", f)).toBeNull();
    expect(coachKey("next", null)).toBeNull();
  });

  it("coachFocus arma el foco con el nivel, la marca y la evidencia", () => {
    expect(coachFocus(causes, "b")).toEqual({ id: "b", question: "¿Por qué la bomba?", answer: "Filtro tapado", category: "maq", categories: ["maq"], depth: 2, root: true, evidence: 0 });
    expect(coachFocus(causes, "a")).toMatchObject({ depth: 1, root: false, evidence: 2 });
    expect(coachFocus(causes, "zz")).toBeNull();
    expect(coachFocus(null, "a")).toBeNull();
  });

  it("cleanCoachResponse: tipos conocidos, texto obligatorio, ids únicos", () => {
    const r = cleanCoachResponse({
      suggestions: [
        { id: "1", kind: "question", text: "¿Quién limpia el filtro?", target: "b", use: { value: "¿Por qué nadie limpia el filtro?" } },
        { id: "1", kind: "warning", text: "«Filtro tapado» es un síntoma" },
        { kind: "otro", text: "Pista" },
        { id: "x", kind: "tip", text: "  " },
        "nada",
      ],
      note: "  Revisa también Método. ",
    });
    expect(r.suggestions.map((s) => [s.id, s.kind])).toEqual([["1", "question"], ["1~1", "warning"], ["s2", "tip"]]);
    expect(r.suggestions[0]).toMatchObject({ target: "b", use: { value: "¿Por qué nadie limpia el filtro?" } });
    expect(r.note).toBe("Revisa también Método.");
    expect(cleanCoachResponse(null)).toEqual({ suggestions: [] });
  });
});

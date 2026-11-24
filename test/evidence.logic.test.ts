import { describe, expect, it } from "vitest";
import { cleanEvidence, cleanLinkOptions, evidenceAddBody, evidenceCounts, evidenceFor, withQuery } from "../src/components/evidence/logic";

const ITEMS = [
  { id: "1", subject: "a", kind: "file", text: "Foto del filtro", name: "filtro.jpg", href: "/f/1", thumb: "/t/1" },
  { id: "2", subject: "a", kind: "link", text: "La OT de mantenimiento", name: "OT-881" },
  { id: "3", subject: "b", kind: "note", text: "Lo vio el turno de la noche", by: "Laura", at: "2026-11-20T10:00:00Z" },
];

describe("evidencia", () => {
  it("cleanEvidence descarta lo que no se puede pintar", () => {
    const out = cleanEvidence([...ITEMS, { id: "1", subject: "a", kind: "note", text: "repetida" }, { id: "4", kind: "note", text: "sin subject" }, { id: "5", subject: "c", kind: "video", text: "tipo raro" }, null, "x"]);
    expect(out.map((i) => i.id)).toEqual(["1", "2", "3", "5"]);
    expect(out[3].kind).toBe("note");
    expect(out[0]).toEqual(ITEMS[0]);
    expect(cleanEvidence(null)).toEqual([]);
  });

  it("evidenceFor y evidenceCounts agrupan por lo que sostienen", () => {
    const items = cleanEvidence(ITEMS);
    expect(evidenceFor(items, "a").map((i) => i.id)).toEqual(["1", "2"]);
    expect(evidenceFor(items, "zz")).toEqual([]);
    expect(evidenceFor(items, null)).toHaveLength(3);
    expect([...evidenceCounts(items)]).toEqual([["a", 2], ["b", 1]]);
  });

  it("evidenceAddBody arma el protocolo: el archivo solo con kind file, el enlace solo con link", () => {
    expect(evidenceAddBody({ kind: "note", text: "x" }, "a")).toEqual({ op: "add", subject: "a", kind: "note", text: "x" });
    expect(evidenceAddBody({ kind: "file", text: "x", file: { key: "k1", name: "f.pdf", type: "application/pdf", size: 10 } }, "a")).toEqual({ op: "add", subject: "a", kind: "file", text: "x", file: { key: "k1", name: "f.pdf", type: "application/pdf", size: 10 } });
    expect(evidenceAddBody({ kind: "link", text: "x", link: { id: "ot-1", label: "OT-1" } }, "a")).toEqual({ op: "add", subject: "a", kind: "link", text: "x", link: { id: "ot-1", label: "OT-1" } });
    expect(evidenceAddBody({ kind: "note", text: "x", link: { id: "1", label: "y" } }, "a")).not.toHaveProperty("link");
  });

  it("cleanLinkOptions entiende {options}, {items} y el arreglo", () => {
    expect(cleanLinkOptions({ options: [{ value: "1", label: "OT-1", detail: "Mantenimiento" }, { value: "", label: "x" }, { label: "sin valor" }] })).toEqual([{ value: "1", label: "OT-1", detail: "Mantenimiento" }]);
    expect(cleanLinkOptions([{ id: 7, name: "Siete" }])).toEqual([{ value: "7", label: "Siete" }]);
    expect(cleanLinkOptions({ items: [{ value: "a", label: "A" }] })).toHaveLength(1);
    expect(cleanLinkOptions("x")).toEqual([]);
    expect(withQuery("/api/ot", "q", "filtro 2")).toBe("/api/ot?q=filtro%202");
    expect(withQuery("/api/ot?tipo=1", "q", "x")).toBe("/api/ot?tipo=1&q=x");
  });
});

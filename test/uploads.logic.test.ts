import { describe, expect, it } from "vitest";
import { cleanResult, concurrencyOf, fileKey, fileProblem, nextToStart, positiveOr, summarize, summaryText } from "../src/components/uploads/logic";
import { UPLOADS_LABELS as L } from "../src/components/uploads/uploads";
import type { UploadState } from "../src/components/uploads/types";

const items = (...states: UploadState[]) => states.map((state, i) => ({ id: `f${i}`, state }));

describe("<nx-uploads>: lógica", () => {
  it("concurrency va de 1 a 6", () => {
    expect(concurrencyOf(null)).toBe(1);
    expect(concurrencyOf("0")).toBe(1);
    expect(concurrencyOf("abc")).toBe(1);
    expect(concurrencyOf("3")).toBe(3);
    expect(concurrencyOf("2.9")).toBe(2);
    expect(concurrencyOf(40)).toBe(6);
    expect(positiveOr(null, 9)).toBe(9);
    expect(positiveOr("", 9)).toBe(9);
    expect(positiveOr("12", 9)).toBe(12);
    expect(positiveOr("-1", 9)).toBe(9);
  });

  it("un archivo no sirve por tipo (sin importar mayúsculas), vacío o grande", () => {
    expect(fileProblem({ name: "PRIMAS JUN 2026 EBRO.TXT", size: 10, type: "" }, ".txt,text/plain", 100, L)).toBe("");
    expect(fileProblem({ name: "foto.png", size: 10, type: "image/png" }, ".txt,text/plain", 100, L)).toBe("Este tipo de archivo no sirve aquí: elige TXT, text/plain");
    expect(fileProblem({ name: "a.txt", size: 0, type: "text/plain" }, ".txt", 100, L)).toBe("El archivo está vacío");
    expect(fileProblem({ name: "a.txt", size: 2048, type: "text/plain" }, ".txt", 1024, L)).toBe("Pasa de 1 KB");
    expect(fileProblem({ name: "cualquiera.bin", size: 5, type: "" }, "", 100, L)).toBe("");
  });

  it("la huella distingue nombre, tamaño y fecha", () => {
    expect(fileKey({ name: "a.txt", size: 1, lastModified: 5 })).toBe(fileKey({ name: "a.txt", size: 1, lastModified: 5 }));
    expect(fileKey({ name: "a.txt", size: 1, lastModified: 5 })).not.toBe(fileKey({ name: "a.txt", size: 2, lastModified: 5 }));
  });

  it("sale lo que cabe, en orden, sin pasar de la concurrencia", () => {
    expect(nextToStart(items("queued", "queued", "queued"), 1)).toEqual(["f0"]);
    expect(nextToStart(items("running", "queued", "queued", "queued"), 3)).toEqual(["f1", "f2"]);
    expect(nextToStart(items("running", "running", "queued"), 2)).toEqual([]);
    expect(nextToStart(items("done", "failed", "rejected", "queued"), 2)).toEqual(["f3"]);
  });

  it("la respuesta de la app se limpia", () => {
    expect(cleanResult({ error: "El archivo no trae periodo" }, L)).toEqual({ ok: false, message: "El archivo no trae periodo" });
    expect(cleanResult({ error: "  " }, L)).toEqual({ ok: false, message: L.failed });
    expect(cleanResult(undefined, L)).toEqual({ ok: true, message: L.done, tone: "success" });
    expect(cleanResult({ message: "Sin cambios", tone: "neutral", href: "/lote/3", hrefLabel: "Ver lote" }, L)).toEqual({ ok: true, message: "Sin cambios", tone: "neutral", href: "/lote/3", hrefLabel: "Ver lote" });
    expect(cleanResult({ message: "x", tone: "rojo", href: "javascript:alert(1)", hrefLabel: "Ver" }, L)).toEqual({ ok: true, message: "x", tone: "success" });
  });

  it("el resumen dice el avance mientras corre y lo que hay cuando para", () => {
    expect(summaryText(summarize(items("queued", "queued")), false, L)).toBe("2 en cola");
    expect(summaryText(summarize(items("done", "running", "queued", "failed")), true, L)).toBe("Subiendo · 2 de 4 · 1 con error");
    expect(summaryText(summarize(items("done", "done", "failed", "rejected")), false, L)).toBe("2 listos · 1 con error · 1 no sirve");
    expect(summaryText(summarize(items("done", "queued")), false, L)).toBe("1 listo · 1 en cola");
    expect(summaryText(summarize([]), false, L)).toBe("");
  });
});

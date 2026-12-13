/**
 * Demo de `<nx-uploads>`: «Cargar desprendibles», muchos TXT de nómina de una vez. Cada archivo lo
 * «sube» un servidor de mentira en el navegador, que tarda lo suyo, dice cuántos desprendibles
 * cargó, contesta «Sin cambios» a uno repetido y rechaza el que no trae periodo. No es parte de la
 * librería.
 */
import type { NxUploads } from "../src/components/uploads/index";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const FARMS = ["PORLAMAR", "LA CIÉNAGA", "SAN PEDRO", "EL EBRO", "LA MARÍA", "LAS MARGARITAS", "VENGOECHEA", "PAPARE"];

/** Archivos de ejemplo, como los que manda el programa de nómina. */
function samples(): File[] {
  const files = FARMS.map((farm, i) => new File([`PRIMAS JUNIO 2026 ${farm}\n`.repeat(40 + i * 7)], `PRIMAS JUN 2026 ${farm}.TXT`, { type: "text/plain", lastModified: 1_780_000_000_000 + i }));
  files.push(new File(["sin periodo"], "PRIMAS SIN PERIODO.TXT", { type: "text/plain", lastModified: 1_780_000_000_100 }));
  files.push(new File(["%PDF-1.7"], "comprobante.pdf", { type: "application/pdf", lastModified: 1_780_000_000_200 }));
  return files;
}

export function mountUploadsDemo(root: HTMLElement): void {
  const el = root.querySelector<NxUploads>("#uploads-demo")!;
  const log = root.querySelector<HTMLOListElement>("#uploads-log")!;
  const seen = new Set<string>();
  const say = (text: string) => {
    log.prepend(Object.assign(document.createElement("li"), { textContent: text }));
    while (log.children.length > 8) log.lastElementChild!.remove();
  };

  el.addEventListener("nx-uploads-file", async (e) => {
    e.preventDefault();
    const { id, file, attempt } = e.detail;
    say(`nx-uploads-file · ${file.name} · intento ${attempt}`);
    await sleep(500 + Math.random() * 900);
    if (file.name.includes("SIN PERIODO")) return void el.settle(id, { error: "El archivo no trae el periodo de la liquidación." });
    const farm = file.name.replace(/^PRIMAS JUN 2026 /, "").replace(/\.TXT$/i, "");
    if (seen.has(farm)) return void el.settle(id, { message: `${farm}: sin cambios`, tone: "neutral", href: "#/uploads", hrefLabel: "Ver lote" });
    seen.add(farm);
    el.settle(id, { message: `${farm}: ${Math.round(file.size / 30)} desprendibles nuevos`, href: "#/uploads", hrefLabel: "Ver lote" });
  });
  el.addEventListener("nx-uploads-done", (e) => say(`nx-uploads-done · ${e.detail.summary.done} listos, ${e.detail.summary.failed} con error`));
  el.addEventListener("nx-uploads-open", (e) => {
    e.preventDefault();
    say(`nx-uploads-open · ${e.detail.href}`);
  });

  root.querySelector<HTMLButtonElement>("#uploads-samples")!.addEventListener("click", () => el.add(samples()));
  root.querySelector<HTMLSelectElement>("#uploads-concurrency")!.addEventListener("change", (e) => (el.concurrency = Number((e.target as HTMLSelectElement).value)));
}

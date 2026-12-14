/**
 * Galería: `<nx-causes>`, `<nx-evidence>` y `<nx-coach>` juntos. El análisis de una parada de la
 * línea 2: seis categorías, una rama con tres porqués y su causa raíz, una categoría descartada y
 * evidencia en dos nodos.
 *
 * La API es de mentira y vive en esta pestaña (`addDemoRoute("/demo/causes", …)`): el mapa aplica
 * cada operación con `applyCauseOp` (los `id` los pone el «servidor»), la evidencia guarda lo que
 * llega y la IA contesta con reglas fijas. La subida del archivo la hace la página, como la haría
 * una app: cancela `nx-evidence-file`, «sube» (una URL local) y llama `add()`.
 */
import "../src/components/causes/index";
import "../src/components/evidence/index";
import "../src/components/coach/index";
import { applyCauseOp, cleanCauses, causeDepth, indexCauses, type CausesData, type CausesOp, type NxCauses } from "../src/components/causes/index";
import type { EvidenceItem, NxEvidence } from "../src/components/evidence/index";
import type { CoachFocus, NxCoach } from "../src/components/coach/index";
import { addDemoRoute } from "./demo-api";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function seed(): CausesData {
  return {
    problem: { title: "La línea 2 paró 3 horas en el turno de la noche", detail: "14 de octubre · 480 unidades sin empacar" },
    categories: [
      { id: "maq", label: "Máquina", prompt: "¿Qué de la máquina falló?" },
      { id: "met", label: "Método", prompt: "¿Qué del procedimiento no se siguió o no existe?" },
      { id: "man", label: "Mano de obra", prompt: "¿Qué de las personas influyó?" },
      { id: "mat", label: "Material", dismissed: { reason: "El lote de cartón estaba aprobado por calidad", by: "Laura Gómez" } },
      { id: "med", label: "Medición" },
      { id: "amb", label: "Medio ambiente" },
    ],
    nodes: [
      { id: "n1", category: "maq", question: "¿Qué de la máquina falló?", answer: "La bomba hidráulica se recalentó.", evidence: 2, author: "Diego Llinás" },
      { id: "n2", parent: "n1", category: "maq", question: "¿Por qué la bomba hidráulica se recalentó?", answer: "El filtro de aceite estaba tapado.", evidence: 1 },
      { id: "n3", parent: "n2", category: "maq", question: "¿Por qué el filtro de aceite estaba tapado?", answer: "No hay un plan de cambio de filtros.", root: true },
      { id: "n4", parent: "n1", category: "maq", question: "¿Por qué no se detectó antes?", answer: "El sensor de temperatura no dio alarma." },
      // Un porqué en dos categorías: se ve en las dos ramas con «También en …».
      { id: "n5", category: ["met", "man"], question: "¿Qué de las personas influyó?", answer: "El operador nuevo no conocía la alarma manual." },
    ],
  };
}
/** Los 5 porqués de un hallazgo: una sola cadena, sin categorías (en local, sin `endpoint`). */
function seedWhys(): CausesData {
  return {
    problem: { title: "La firma del cliente no se verificó antes del desembolso", detail: "Hallazgo de auditoría interna · 3 de diciembre" },
    categories: [],
    nodes: [
      { id: "w1", question: "¿Por qué la firma del cliente no se verificó antes del desembolso?", answer: "El analista no tenía la firma registrada para comparar.", evidence: 1 },
      { id: "w2", parent: "w1", question: "¿Por qué el analista no tenía la firma registrada para comparar?", answer: "La firma no se digitaliza al abrir la cuenta." },
    ],
  };
}
function seedEvidence(): EvidenceItem[] {
  return [
    { id: "e1", subject: "n1", kind: "note", text: "La bomba marcaba 92 °C al llegar mantenimiento", by: "Andrés Ruiz", at: "2026-10-14T23:40:00-05:00" },
    { id: "e2", subject: "n1", kind: "link", text: "La orden de trabajo de la parada", name: "OT-4471 · Mantenimiento correctivo", href: "#/causes", by: "Diego Llinás", at: "2026-10-15T07:10:00-05:00" },
    { id: "e3", subject: "n2", kind: "note", text: "El filtro retirado estaba saturado de lodo", by: "Andrés Ruiz", at: "2026-10-15T08:30:00-05:00" },
  ];
}
const RECORDS = [
  { value: "ot-4471", label: "OT-4471", detail: "Mantenimiento correctivo · línea 2" },
  { value: "ot-3980", label: "OT-3980", detail: "Mantenimiento preventivo · línea 2 · julio" },
  { value: "ins-12", label: "INS-12", detail: "Instructivo de arranque de la empacadora" },
  { value: "cap-88", label: "CAP-88", detail: "Capacitación de operadores nuevos · septiembre" },
];

let map = seed();
let evidence = seedEvidence();
let seq = 100;
let failNext = false;

/** El «servidor» numera lo nuevo y devuelve el mapa entero, como lo haría uno de verdad. */
function applyServer(op: CausesOp): CausesData {
  const next = applyCauseOp(map, op, `n${++seq}`);
  return cleanCauses(next);
}

/** Las reglas de la IA de mentira: preguntar por la siguiente causa, avisar de una hipótesis sin evidencia. */
function coachReply(intent: string, f: CoachFocus | null, method = "categories"): unknown {
  if (method === "whys" && (intent === "review" || !f))
    return { suggestions: [{ id: "r1", kind: "tip", text: "Cinco porqués: sigue preguntando hasta llegar a algo que la organización controla, no a una persona." }], note: "Revisión de la cadena." };
  if (intent === "review" || !f) {
    const open = map.nodes.filter((n) => !(n.evidence ?? 0)).length;
    return {
      suggestions: [
        { id: "r1", kind: "warning", text: `Hay ${open} porqués sin evidencia: son hipótesis hasta que algo los sostenga.` },
        { id: "r2", kind: "question", text: "¿Por qué el operador nuevo no conocía la alarma manual?", target: "n5" },
        { id: "r3", kind: "tip", text: "«Medición» y «Medio ambiente» no tienen ramas ni están descartadas: decide si aplican." },
      ],
      note: "Revisión de todo el análisis.",
    };
  }
  const a = f.answer.replace(/[.\s]+$/, "");
  const lower = a.charAt(0).toLowerCase() + a.slice(1);
  const out: unknown[] = [{ id: "q1", kind: "question", text: `¿Qué hizo posible que ${lower}?` }];
  if (f.depth < 5 && !f.root) out.push({ id: "q2", kind: "question", text: `¿Por qué ${lower}?` });
  // El ejemplo de 5 porqués va con `no-evidence`: ahí no se pide.
  if (!f.evidence && method !== "whys") out.push({ id: "w1", kind: "warning", text: "Esta respuesta todavía es una hipótesis: ¿qué registro, foto o medición la comprueba?" });
  if (f.root) out.push({ id: "t1", kind: "tip", text: "Si esta es la causa raíz, la acción tiene que poder evitar que vuelva a pasar, no solo arreglar esta vez." });
  else if (f.depth >= 3) out.push({ id: "t2", kind: "tip", text: "Tres o más porqués: mira si ya llegaste a algo que la organización controla." });
  return { suggestions: out };
}

addDemoRoute("/demo/causes", async (req, out) => {
  const path = req.url.pathname.slice(req.url.pathname.indexOf("/demo/causes") + "/demo/causes".length);
  const body = (() => {
    try {
      return JSON.parse(req.body || "{}");
    } catch {
      return {};
    }
  })();
  const reply = (o: unknown, status = 200) => {
    out.status(status);
    out.type("application/json");
    out.end(JSON.stringify(o));
  };
  if (path === "/registros") {
    await sleep(200);
    const q = fold(req.url.searchParams.get("q") ?? "");
    return reply({ options: RECORDS.filter((r) => fold(`${r.label} ${r.detail}`).includes(q)) });
  }
  await sleep(path === "/coach" ? 900 : 350);
  if (path === "/mapa") {
    if (failNext) {
      failNext = false;
      return reply({ error: "El análisis está cerrado: no se puede cambiar." }, 409);
    }
    map = applyServer(body as CausesOp);
    return reply({ causes: map });
  }
  if (path === "/evidencia") {
    if (body.op === "remove") {
      evidence = evidence.filter((e) => e.id !== body.id);
      return reply({ items: evidence });
    }
    const item: EvidenceItem = { id: `e${++seq}`, subject: String(body.subject), kind: body.kind, text: String(body.text ?? ""), by: "Diego Llinás", at: new Date().toISOString() };
    if (body.file) {
      item.name = body.file.name;
      item.href = body.file.key;
      if (String(body.file.type).startsWith("image/")) item.thumb = body.file.key;
    }
    if (body.link) {
      item.name = `${body.link.label}`;
      item.href = "#/causes";
    }
    evidence = [...evidence, item];
    return reply({ items: evidence });
  }
  if (path === "/coach") return reply(coachReply(String(body.intent), body.focus ?? null, String(body.method ?? "categories")));
  reply({ error: "No existe" }, 404);
});

export function mountCausesDemo(root: HTMLElement): void {
  const causes = root.querySelector<NxCauses>("#rca-map")!;
  const ev = root.querySelector<NxEvidence>("#rca-evidence")!;
  const coach = root.querySelector<NxCoach>("#rca-coach")!;
  const log = root.querySelector<HTMLOListElement>("#rca-log")!;
  const failBtn = root.querySelector<HTMLButtonElement>("#rca-fail")!;
  const resetBtn = root.querySelector<HTMLButtonElement>("#rca-reset")!;
  causes.causes = map;
  ev.items = evidence;
  // El segundo mapa de la página (5 porqués) con su propio coach: no se cruzan.
  const whys = root.querySelector<NxCauses>("#rca-whys");
  if (whys) whys.causes = seedWhys();

  const add = (text: string) => {
    const li = document.createElement("li");
    li.textContent = text;
    log.prepend(li);
    while (log.children.length > 8) log.lastElementChild!.remove();
  };
  causes.addEventListener("nx-causes-op", (e) => add(`nx-causes-op ${JSON.stringify(e.detail.op)}`));
  causes.addEventListener("nx-causes-error", (e) => add(`nx-causes-error «${e.detail.message}»`));
  causes.addEventListener("nx-causes-select", (e) => {
    const n = e.detail.node;
    if (n) add(`nx-causes-select ${n.id} · nivel ${causeDepth(indexCauses(causes.causes), n.id)}`);
  });
  ev.addEventListener("nx-evidence-change", (e) => add(`nx-evidence-change ${e.detail.subject} · ${e.detail.items.length} en total`));
  coach.addEventListener("nx-coach-use", (e) => add(`nx-coach-use → ${e.detail.target}`));
  // La app sube el archivo y devuelve su referencia (aquí, una URL local del navegador).
  ev.addEventListener("nx-evidence-file", (e) => {
    e.preventDefault();
    const { subject, file, text } = e.detail;
    add(`nx-evidence-file ${file.name} (${file.size} B)`);
    void sleep(700).then(() => ev.add({ subject, kind: "file", text, file: { key: URL.createObjectURL(file), name: file.name, type: file.type, size: file.size } }));
  });

  const sync = () => {
    failBtn.setAttribute("aria-pressed", String(failNext));
  };
  failBtn.addEventListener("click", () => {
    failNext = !failNext;
    sync();
  });
  resetBtn.addEventListener("click", () => {
    map = seed();
    evidence = seedEvidence();
    failNext = false;
    causes.causes = map;
    ev.items = evidence;
    if (whys) whys.causes = seedWhys();
    coach.clear();
    sync();
  });
  sync();
}

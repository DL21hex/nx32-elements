/**
 * `<nx-causes view="fishbone">`: la disposición de la espina de pescado (se carga con `import()`
 * al pasar a esa vista). La cabeza (el problema) va a la derecha, la espina horizontal y las
 * categorías se alternan arriba y abajo, cada una con su hueso inclinado hacia la espina. Los
 * porqués de una categoría se apilan a lo largo de su hueso, en el orden del árbol y con sangría por
 * nivel: los de arriba de la etiqueta hacia la espina, los de abajo de la espina hacia la etiqueta.
 * Pura: no toca el DOM.
 */
import { causeChildren, indexCauses, spotKey, type CauseBox, type CauseDraftSpot, type CauseIndex, type CausesLayout, type CauseWire } from "./logic";
import type { CausesData } from "./types";

export const FISHBONE = { pad: 8, w: 208, h: 100, catW: 184, catH: 76, gap: 12, indent: 22, slant: 48, spineGap: 28, headW: 200, headH: 132, colGap: 28 } as const;

const r1 = (n: number) => Math.round(n * 10) / 10;

type Item = { key: string; depth: number; parent?: string };

export function fishboneLayout(data: CausesData, draft?: CauseDraftSpot | null, idx: CauseIndex = indexCauses(data)): CausesLayout {
  const F = FISHBONE;
  const boxes = new Map<string, CauseBox>();
  const wires: CauseWire[] = [];
  const stride = F.h + F.gap;
  // Los porqués de cada categoría, en el orden del árbol (con el borrador donde va).
  const lists = data.categories.map((c) => {
    const out: Item[] = [];
    const guard = new Set<string>();
    const walk = (parent: string | null, depth: number) => {
      for (const n of causeChildren(idx, parent, c.id)) {
        if (guard.has(n.id)) continue;
        guard.add(n.id);
        const key = spotKey(idx, n.id, c.id);
        out.push({ key, depth, parent: parent ? spotKey(idx, parent, c.id) : undefined });
        walk(n.id, depth + 1);
        if (draft && draft.parent === n.id && draft.category === c.id) out.push({ key: "d", depth: depth + 1, parent: key });
      }
      if (parent === null && draft && draft.parent === null && draft.category === c.id) out.push({ key: "d", depth: 1 });
    };
    walk(null, 1);
    return out;
  });
  const cols = Math.ceil(data.categories.length / 2);
  const colW: number[] = [];
  for (let col = 0; col < cols; col++) {
    let w = F.catW + F.slant;
    for (const i of [col * 2, col * 2 + 1]) {
      const deepest = Math.max(1, ...(lists[i] ?? []).map((it) => it.depth));
      if (lists[i]) w = Math.max(w, F.slant + 16 + 14 + (deepest - 1) * F.indent + F.w);
    }
    colW.push(w + F.colGap);
  }
  const side = (up: boolean) => Math.max(0, ...lists.filter((_, i) => (i % 2 === 0) === up).map((l) => F.catH + l.length * stride));
  const above = side(true);
  const below = side(false);
  const spineY = F.pad + Math.max(above, F.headH / 2 - F.spineGap) + F.spineGap;
  let x: number = F.pad;
  data.categories.forEach((c, i) => {
    const col = Math.floor(i / 2);
    const colX = F.pad + colW.slice(0, col).reduce((a, b) => a + b, 0);
    const up = i % 2 === 0;
    const list = lists[i];
    const stack = list.length * stride;
    const labelY = up ? spineY - F.spineGap - stack - F.catH : spineY + F.spineGap + stack;
    const cat = { key: `c:${c.id}`, x: colX, y: labelY, w: F.catW, h: F.catH };
    boxes.set(cat.key, cat);
    // El hueso: del borde de la etiqueta que mira a la espina hasta la espina, inclinado hacia la cabeza.
    const bx0 = colX + 16;
    const by0 = up ? labelY + F.catH : labelY;
    const bx1 = bx0 + F.slant;
    const boneX = (y: number) => (by0 === spineY ? bx1 : bx0 + ((bx1 - bx0) * (y - by0)) / (spineY - by0));
    wires.push({ from: cat.key, to: "p", d: `M${r1(bx0)} ${r1(by0)}L${r1(bx1)} ${spineY}`, kind: "bone" });
    list.forEach((it, k) => {
      const top = up ? by0 + F.gap + k * stride : spineY + F.spineGap + k * stride;
      const cy = top + F.h / 2;
      const bx = boneX(cy);
      const b = { key: it.key, x: r1(bx + 14 + (it.depth - 1) * F.indent), y: top, w: F.w, h: F.h };
      boxes.set(it.key, b);
      const par = it.parent ? boxes.get(it.parent) : undefined;
      // Primer nivel: un tramo corto del hueso a la tarjeta; los demás, un codo desde su padre.
      wires.push(
        par
          ? { from: it.parent!, to: it.key, d: `M${r1(par.x + 10)} ${r1(par.y + par.h)}V${r1(cy)}H${b.x}` }
          : { from: cat.key, to: it.key, d: `M${r1(bx)} ${r1(cy)}H${b.x}` },
      );
    });
    x = Math.max(x, colX + colW[col]);
  });
  const headX = Math.max(x, F.pad + 40);
  const head = { key: "p", x: headX + 12, y: spineY - F.headH / 2, w: F.headW, h: F.headH };
  boxes.set("p", head);
  wires.unshift({ from: "p", to: "p", d: `M${F.pad} ${spineY}H${r1(head.x)}`, kind: "spine" });
  const bottom = Math.max(spineY + (below ? F.spineGap + below : 0), head.y + head.h);
  return { width: head.x + head.w + F.pad, height: bottom + F.pad, boxes, wires };
}

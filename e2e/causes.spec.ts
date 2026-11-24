import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { open } from "./helpers";

/** axe sobre los tres componentes (WCAG 2.1 A y AA): sin problemas graves. */
async function audit(page: Page, include: string[]) {
  const result = await new AxeBuilder({ page }).include(include).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const serious = result.violations.filter((v) => v.impact === "critical" || v.impact === "serious");
  const report = serious.map((v) => `${v.id} (${v.impact}, ${v.nodes.length}): ${v.help}\n${v.nodes.slice(0, 4).map((n) => `    ${n.target.join(" ")}`).join("\n")}`).join("\n");
  expect(serious.length, `\n${report}`).toBe(0);
}

const box = async (page: Page, sel: string) => (await page.locator(sel).boundingBox())!;

test("mapa de causas: teclado, borrador, evidencia e IA siguen al nodo, y axe", async ({ page }) => {
  await open(page, "#/causes");
  const map = page.locator("#rca-map");
  await expect(map.getByRole("tree")).toBeVisible();
  await audit(page, ["#rca-map", "#rca-evidence", "#rca-coach"]);
  // Las tarjetas no se pisan: cada nivel a la derecha del anterior.
  const a = await box(page, '#rca-map [data-key="n:n1"] > .nx-causes__card');
  const b = await box(page, '#rca-map [data-key="n:n2"] > .nx-causes__card');
  expect(b.x).toBeGreaterThan(a.x + a.width);

  await map.locator('[role="treeitem"][data-key="c:maq"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(map.locator('[role="treeitem"][data-key="n:n1"]')).toBeFocused();
  await expect(page.locator("#rca-evidence .nx-evidence__about")).toHaveText("Sostiene: La bomba hidráulica se recalentó.");
  await expect(page.locator("#rca-evidence .nx-evidence__item")).toHaveCount(2);
  await expect(page.locator("#rca-coach .nx-coach__item").first()).toBeVisible({ timeout: 5000 });
  await audit(page, ["#rca-map", "#rca-evidence", "#rca-coach"]);

  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("n");
  const draft = map.locator('.nx-causes__card[data-key="d"]');
  await expect(draft.locator('[data-f="q"]')).toHaveValue("¿Por qué el filtro de aceite estaba tapado?");
  await expect(draft.locator('[data-f="a"]')).toBeFocused();
  await audit(page, ["#rca-map"]);
  await page.keyboard.type("Nadie es dueño del cambio de filtros.");
  await page.keyboard.press("Control+Enter");
  const added = map.locator('[role="treeitem"]', { has: page.locator(":scope > .nx-causes__card", { hasText: "Nadie es dueño" }) });
  await expect(added).toBeFocused();
  await expect(added).not.toHaveAttribute("aria-busy", "true");
  await expect(map.locator(".nx-causes__counts")).toHaveText(/^6 porqués/);

  // «Usar esta pregunta» abre el borrador en el mapa.
  const use = page.locator('#rca-coach [data-a="use"]').first();
  await expect(use).toBeVisible({ timeout: 5000 });
  await use.click();
  await expect(map.locator('.nx-causes__card[data-key="d"] [data-f="a"]')).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(map.locator('.nx-causes__card[data-key="d"]')).toHaveCount(0);
});

test("una nota de evidencia sube el contador del nodo", async ({ page }) => {
  await open(page, "#/causes");
  const map = page.locator("#rca-map");
  await map.locator('[data-key="n:n4"] > .nx-causes__card .nx-causes__a').click();
  await expect(page.locator("#rca-evidence .nx-evidence__about")).toHaveText("Sostiene: El sensor de temperatura no dio alarma.");
  await page.locator('#rca-evidence [data-kind="note"]').click();
  await page.locator('#rca-evidence [data-f="text"]').fill("El registro del sensor no tiene datos desde el 2 de octubre");
  await page.locator("#rca-evidence .nx-evidence__submit").click();
  await expect(map.locator('[data-key="n:n4"] > .nx-causes__card')).toContainText("1 evidencia");
  await audit(page, ["#rca-evidence"]);
});

test("arrastrar un porqué a otra categoría lo vuelve su primer porqué; cerca del borde, el lienzo se desplaza", async ({ page }) => {
  await open(page, "#/causes");
  const map = page.locator("#rca-map");
  const from = await box(page, '#rca-map [data-key="n:n4"] > .nx-causes__card');
  const to = await box(page, '#rca-map [data-key="c:met"] > .nx-causes__card');
  await page.mouse.move(from.x + 20, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + 40, from.y + from.height / 2, { steps: 4 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 });
  await expect(map.locator('[data-key="c:met"] > .nx-causes__card')).toHaveAttribute("data-drop", "ok");
  await page.mouse.up();
  await expect(map.locator('[role="treeitem"][data-key="c:met"] [role="treeitem"][data-key="n:n4"]')).toHaveCount(1);
  // Sostener el arrastre junto al borde de abajo desplaza el lienzo.
  const stage = await box(page, "#rca-map .nx-causes__stage");
  const n5 = await box(page, '#rca-map [data-key="n:n5"] > .nx-causes__card');
  await page.mouse.move(n5.x + 20, n5.y + n5.height / 2);
  await page.mouse.down();
  await page.mouse.move(n5.x + 40, stage.y + stage.height - 8, { steps: 6 });
  await expect.poll(() => page.locator("#rca-map .nx-causes__stage").evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(map.locator('[role="treeitem"][data-key="c:man"] [role="treeitem"][data-key="n:n5"]')).toHaveCount(1);
});

test("espina de pescado y, angosto, el esquema vertical", async ({ page }) => {
  await open(page, "#/causes");
  const map = page.locator("#rca-map");
  await map.getByRole("button", { name: "Espina de pescado" }).click();
  await expect(map.locator(".nx-causes__wires path.is-spine")).toHaveCount(1);
  const head = await box(page, "#rca-map .nx-causes__problem");
  const cat = await box(page, '#rca-map [data-key="c:maq"] > .nx-causes__card');
  expect(head.x).toBeGreaterThan(cat.x + cat.width);
  await audit(page, ["#rca-map"]);
  await page.setViewportSize({ width: 560, height: 900 });
  await expect(map.locator(".nx-causes__wires")).toBeHidden();
  const n1 = await box(page, '#rca-map [data-key="n:n1"] > .nx-causes__card');
  const n2 = await box(page, '#rca-map [data-key="n:n2"] > .nx-causes__card');
  // Uno debajo del otro, con sangría.
  expect(n2.y).toBeGreaterThan(n1.y + n1.height - 1);
  expect(n2.x).toBeGreaterThan(n1.x);
  const overflow = await page.evaluate(() => document.querySelector("#rca-map")!.scrollWidth - document.querySelector("#rca-map")!.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

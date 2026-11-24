/**
 * `<nx-evidence>`: la búsqueda de un registro para enlazar (se carga con `import()` al elegir
 * «Enlace»). Un combobox con su lista: `GET {link-source}?q=` → `{options: [{value, label,
 * detail?}]}`, con espera corta entre teclas, la petición anterior cancelada y teclado (↑ ↓, Enter,
 * Esc). Lo elegido sale por `pick`.
 */
import { h, safeEndpoint } from "../../core/dom";
import { cleanLinkOptions, withQuery } from "./logic";
import type { EvidenceLabels, EvidenceLinkOption } from "./types";

const DEBOUNCE_MS = 250;

export interface EvidenceLinkHost {
  uid: string;
  source(): string | null;
  labels(): EvidenceLabels;
  pick(o: EvidenceLinkOption): void;
  error(message: string): void;
}

export class EvidenceLinkPicker {
  readonly el: HTMLDivElement;
  readonly input: HTMLInputElement;
  #list: HTMLUListElement;
  #status: HTMLParagraphElement;
  #options: EvidenceLinkOption[] = [];
  #index = -1;
  #timer = 0;
  #ac?: AbortController;
  #host: EvidenceLinkHost;

  constructor(host: EvidenceLinkHost) {
    this.#host = host;
    const L = host.labels();
    const listId = `${host.uid}-links`;
    this.input = h("input", {
      type: "text",
      class: "nx-evidence__search",
      role: "combobox",
      "aria-autocomplete": "list",
      "aria-expanded": "false",
      "aria-controls": listId,
      "aria-label": L.link,
      placeholder: L.linkPlaceholder,
      autocomplete: "off",
      "data-f": "link",
    });
    this.#list = h("ul", { class: "nx-evidence__options", role: "listbox", id: listId, "aria-label": L.link, hidden: true });
    this.#status = h("p", { class: "nx-evidence__hint", role: "status" });
    this.el = h("div", { class: "nx-evidence__picker" }, this.input, this.#list, this.#status);
    this.input.addEventListener("input", () => this.#query());
    this.input.addEventListener("keydown", (e) => this.#key(e));
    this.input.addEventListener("blur", () => setTimeout(() => this.#close(), 120));
    // Elegir con el ratón sin que el campo pierda el foco antes del clic.
    this.#list.addEventListener("pointerdown", (e) => e.preventDefault());
    this.#list.addEventListener("click", (e) => {
      const li = (e.target as Element).closest<HTMLElement>("[data-i]");
      if (li) this.#choose(Number(li.dataset.i));
    });
  }

  stop(): void {
    clearTimeout(this.#timer);
    this.#ac?.abort();
  }

  #query(): void {
    clearTimeout(this.#timer);
    const q = this.input.value.trim();
    if (!q) {
      this.#ac?.abort();
      this.#options = [];
      this.#paint("");
      return;
    }
    this.#timer = window.setTimeout(() => void this.#fetch(q), DEBOUNCE_MS);
  }

  async #fetch(q: string): Promise<void> {
    const url = safeEndpoint(this.#host.source());
    if (!url) return;
    this.#ac?.abort();
    const ac = (this.#ac = new AbortController());
    const L = this.#host.labels();
    this.#status.textContent = L.linkSearching;
    try {
      const res = await fetch(withQuery(url, "q", q), { headers: { Accept: "application/json" }, credentials: "same-origin", signal: ac.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const options = cleanLinkOptions(await res.json());
      if (ac.signal.aborted) return;
      this.#options = options;
      this.#index = options.length ? 0 : -1;
      this.#paint(options.length ? "" : L.linkNone);
    } catch (e) {
      if (ac.signal.aborted) return;
      this.#options = [];
      this.#paint("");
      this.#host.error(e instanceof Error ? e.message : String(e));
    }
  }

  #paint(status: string): void {
    const id = this.#list.id;
    this.#status.textContent = status;
    this.#list.replaceChildren(
      ...this.#options.map((o, i) =>
        h(
          "li",
          { role: "option", id: `${id}-${i}`, class: "nx-evidence__option", "data-i": i, "aria-selected": String(i === this.#index) },
          h("span", { class: "nx-evidence__olabel" }, o.label),
          o.detail ? h("span", { class: "nx-evidence__odetail" }, o.detail) : null,
        ),
      ),
    );
    const open = this.#options.length > 0;
    this.#list.hidden = !open;
    this.input.setAttribute("aria-expanded", String(open));
    if (open && this.#index >= 0) this.input.setAttribute("aria-activedescendant", `${id}-${this.#index}`);
    else this.input.removeAttribute("aria-activedescendant");
  }

  #close(): void {
    this.#options = [];
    this.#index = -1;
    this.#paint("");
  }

  #key(e: KeyboardEvent): void {
    const n = this.#options.length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!n) return;
      e.preventDefault();
      this.#index = (this.#index + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
      this.#paint("");
    } else if (e.key === "Enter") {
      if (this.#index < 0 || !n) return;
      e.preventDefault();
      this.#choose(this.#index);
    } else if (e.key === "Escape" && n) {
      e.preventDefault();
      e.stopPropagation();
      this.#close();
    }
  }

  #choose(i: number): void {
    const o = this.#options[i];
    if (!o) return;
    this.#close();
    this.input.value = "";
    this.#host.pick(o);
  }
}

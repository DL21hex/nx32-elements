import { defineConfig } from "vite";

// `vite`                     → galería (gallery/). Sus ejemplos le hablan a una API de mentira que
//                               corre en el navegador (gallery/demo-api.ts): no hace falta servidor.
// `vite build --mode gallery` → dist-gallery/: la galería como archivos estáticos (GitHub Pages)
// `vite build`               → librería ESM, una entrada por subruta del package
// `vite build --mode iife`   → dist/nx32-elements.iife.js, todo-en-uno para <script>
export default defineConfig(({ command, mode }) => {
  // `warmup`: la galería se compila al arrancar, no cuando la piden a la vez los primeros navegadores
  // de las pruebas (en `npm run check` eso hacía vencer esperas).
  if (command === "serve") return { root: "gallery", server: { port: 5173, warmup: { clientFiles: ["./main.ts"] } } };

  if (mode === "gallery") {
    // Rutas relativas: sirve en la raíz de un dominio o en una subcarpeta (usuario.github.io/nx32-elements/).
    return { root: "gallery", base: "./", build: { outDir: "../dist-gallery", emptyOutDir: true, target: "es2022" } };
  }

  if (mode === "iife") {
    return {
      build: {
        target: "es2022",
        emptyOutDir: false,
        lib: { entry: "src/iife.ts", name: "Nx32Elements", formats: ["iife"], fileName: () => "nx32-elements.iife.js" },
      },
    };
  }

  return {
    build: {
      target: "es2022",
      emptyOutDir: false,
      lib: {
        entry: {
          index: "src/index.ts",
          sidemenu: "src/components/sidemenu/index.ts",
          button: "src/components/button/index.ts",
          select: "src/components/select/index.ts",
          ai: "src/components/ai/index.ts",
          capture: "src/components/capture/index.ts",
          grid: "src/components/grid/index.ts",
          dialog: "src/components/dialog/index.ts",
          confirm: "src/components/confirm/index.ts",
          toast: "src/components/toast/index.ts",
          agent: "src/components/agent/index.ts",
          command: "src/components/command/index.ts",
          explain: "src/components/explain/index.ts",
          inbox: "src/components/inbox/index.ts",
          survey: "src/components/survey/index.ts",
          tour: "src/components/tour/index.ts",
          "sync": "src/components/sync/index.ts",
          "scan": "src/components/scan/index.ts",
          "trend": "src/components/trend/index.ts",
          "what-if": "src/components/what-if/index.ts",
          "presence": "src/components/presence/index.ts",
          "paste-fill": "src/components/paste-fill/index.ts",
          "date-range": "src/components/date-range/index.ts",
          date: "src/components/date/index.ts",
          history: "src/components/history/index.ts",
          kanban: "src/components/kanban/index.ts",
          number: "src/components/number/index.ts",
          "jobs": "src/components/jobs/index.ts",
          "recurrence": "src/components/recurrence/index.ts",
          "checklist": "src/components/checklist/index.ts",
          "tasks": "src/components/tasks/index.ts",
          "causes": "src/components/causes/index.ts",
          "evidence": "src/components/evidence/index.ts",
          "coach": "src/components/coach/index.ts",
          "thread": "src/components/thread/index.ts",
          "voice": "src/components/voice/index.ts",
          "review": "src/components/review/index.ts",
          "planner": "src/components/planner/index.ts",
          "signature": "src/components/signature/index.ts",
          "print": "src/components/print/index.ts",
          "account": "src/components/account/index.ts",
          "launcher": "src/components/launcher/index.ts",
          "timeline": "src/components/timeline/index.ts",
          "intent": "src/components/intent/index.ts",
          "tracker": "src/components/tracker/index.ts",
          "stats": "src/components/stats/index.ts",
          "board": "src/components/board/index.ts",
          "bars": "src/components/bars/index.ts",
          "heatmap": "src/components/heatmap/index.ts",
          "parts": "src/components/parts/index.ts",
          "phases": "src/components/phases/index.ts",
          "flow": "src/components/flow/index.ts",
          "lanes": "src/components/lanes/index.ts",
          "alerts": "src/components/alerts/index.ts",
          "insights": "src/components/insights/index.ts",
          "actions": "src/components/actions/index.ts",
          "cards": "src/components/cards/index.ts",
          "handoff": "src/components/handoff/index.ts",
          "award": "src/components/award/index.ts",
          "guard": "src/components/guard/index.ts",
          "import": "src/components/import/index.ts",
          "keytips": "src/components/keytips/index.ts",
          "badge": "src/components/badge/index.ts",
          "notice": "src/components/notice/index.ts",
          "page-header": "src/components/page-header/index.ts",
          "fields": "src/components/fields/index.ts",
          "field": "src/components/field/index.ts",
          "form": "src/components/form/index.ts",
          "otp": "src/components/otp/index.ts",
          "password": "src/components/password/index.ts",
          "entries": "src/components/entries/index.ts",
          "documents": "src/components/documents/index.ts",
          "uploads": "src/components/uploads/index.ts",
          "tabs": "src/components/tabs/index.ts",
          "breadcrumb": "src/components/breadcrumb/index.ts",
          "org": "src/components/org/index.ts",
          icons: "src/icons/index.ts",
          // El catálogo completo de Lucide: en su carpeta, fuera de `sideEffects`, así una app que no lo
          // importa no lo arrastra y una que importa tres íconos se queda con esos tres.
          "icons/lucide": "src/icons/lucide-catalog.ts",
          // En su carpeta: fuera del patrón "./dist/*.js" de `sideEffects`, así se puede descartar.
          "core/index": "src/core/index.ts",
          bdui: "src/bdui.ts",
        },
        formats: ["es"],
      },
    },
  };
});

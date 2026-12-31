import path from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

/** Every browser that runs this page reads woff2, so the older copies of the mathematics fonts stay out. */
const onlyWoff2: Plugin = { name: "only-woff2", enforce: "pre", transform: (code, id) => (/katex.*\.css/.test(id) ? code.replace(/,url\([^)]+\.(?:woff|ttf)\) format\("(?:woff|truetype)"\)/g, "") : null) }

/** The React plugin has every JSX runtime bundled ahead for the development server. Ours would then exist twice, and one copy would not know what the other is showing. */
const oneRuntime: Plugin = {
  name: "one-runtime",
  enforce: "post",
  config(config) {
    const { optimizeDeps } = config
    if (optimizeDeps?.include) optimizeDeps.include = optimizeDeps.include.filter((n) => !n.startsWith("@play"))
    return { optimizeDeps: { exclude: ["@play/jsx-runtime", "@play/jsx-dev-runtime"], include: ["react/jsx-runtime"] } }
  },
}

export default defineConfig({
  // Every address in the page is relative, so it works under any path, such as /Troupe/ on GitHub Pages.
  base: "./",
  plugins: [oneRuntime, onlyWoff2, react({ jsxImportSource: "@play" }), tailwindcss()],
  resolve: { alias: { "@play": path.resolve(import.meta.dirname, "play"), "@": path.resolve(import.meta.dirname, "../src") } },
  build: { outDir: "dist", emptyOutDir: true, chunkSizeWarningLimit: 8000, rolldownOptions: { output: { keepNames: true } } },
})

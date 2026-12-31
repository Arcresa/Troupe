import type { StorybookConfig } from "@storybook/react-vite"
import tailwindcss from "@tailwindcss/vite"
import path from "node:path"

const config: StorybookConfig = {
  stories: ["../stories/**/*.mdx", "../stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  viteFinal: (c) => ({ ...c, plugins: [...(c.plugins ?? []), tailwindcss()], resolve: { ...c.resolve, alias: { ...c.resolve?.alias, "@": path.resolve(import.meta.dirname, "../src") } } }),
}
export default config

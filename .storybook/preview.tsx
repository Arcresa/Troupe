import type { Preview } from "@storybook/react-vite"
import { Direction } from "radix-ui"
import * as React from "react"
import "../src/styles.css"
import "./stock-theme.css"

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    a11y: { test: "error" },
    controls: { matchers: { color: /tone|hex$/i } },
    options: { storySort: { order: ["Start here", ["The story", "States", "Install"], "Identity", "Conversation", "Decisions", "Work", "Evidence", "Control", "Voice", "Blocks", "Primitives"] } },
  },
  globalTypes: {
    theme: { toolbar: { title: "Theme", icon: "mirror", dynamicTitle: true, items: [{ value: "light", title: "Light" }, { value: "dark", title: "Dark" }, { value: "stock", title: "Stock shadcn, light" }, { value: "stock-dark", title: "Stock shadcn, dark" }] } },
    dir: { toolbar: { title: "Direction", icon: "transfer", dynamicTitle: true, items: [{ value: "ltr", title: "Left to right" }, { value: "rtl", title: "Right to left" }] } },
    motion: { toolbar: { title: "Motion", icon: "play", dynamicTitle: true, items: [{ value: "on", title: "Motion on" }, { value: "off", title: "Motion off" }] } },
  },
  initialGlobals: { theme: "light", dir: "ltr", motion: "on" },
  decorators: [
    (Story, { globals }) => {
      React.useLayoutEffect(() => {
        const root = document.documentElement
        root.classList.toggle("dark", globals.theme.endsWith("dark"))
        root.classList.toggle("stock", globals.theme.startsWith("stock"))
        root.dir = globals.dir
        if (globals.motion === "off") root.setAttribute("data-motion", "off")
        else root.removeAttribute("data-motion")
      }, [globals.theme, globals.dir, globals.motion])
      return <Direction.Provider dir={globals.dir}><Story /></Direction.Provider>
    },
  ],
}
export default preview

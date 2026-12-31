# Contributing

You need Node 22 or newer.

```bash
npm install
npm run dev        # the website, at http://localhost:5173
npm run storybook  # every component by itself, at http://localhost:6006
```

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/components/troupe` | One file for each component |
| `src/hooks/troupe`, `src/lib/troupe` | Shared hooks, and the avatar, dot and theme engines |
| `src/styles` | The motion and colour tokens |
| `stories` | A demo of every component, shown by Storybook and by the website |
| `site` | The website |
| `scripts` | The registry builder and the browser checks |
| `registry.json` | What the shadcn CLI reads. It is generated, so don't edit it |

## Adding a component

1. Create `src/components/troupe/your-component.tsx`. Give every prop a short comment, because the website shows it.
2. Add its title, description and group to `scripts/registry-items.mjs`. Dependencies are read from the imports.
3. Add a demo in `stories`, an entry in `site/content*.ts` and its previews in `site/previews`.
4. Run `npm run registry:build` and commit the new `registry.json`.

Build from the parts that are already here. [The design pattern](docs/PATTERN.md) says which part to use for which job.

## Before a pull request

```bash
npm run typecheck
npm test
npm run registry:build
```

`npm run check` runs everything, including the accessibility scan, keyboard tests and an install into a new project. It needs a browser: run `npx playwright install chromium` once.

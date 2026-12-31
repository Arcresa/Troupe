import { homepage, repository } from "../package.json"

/** Where the kit lives: "owner/name" on GitHub, and the address of this website. */
export const REPO = new URL(repository.url).pathname.slice(1).replace(/\.git$/, "")
export const GITHUB = `https://github.com/${REPO}`
export const HOME = homepage

/** The command that adds one item to a project. */
export const adding = (name: string) => ({
  npm: `npx shadcn@latest add ${REPO}/${name}`,
  pnpm: `pnpm dlx shadcn@latest add ${REPO}/${name}`,
  yarn: `yarn dlx shadcn@latest add ${REPO}/${name}`,
  bun: `bunx --bun shadcn@latest add ${REPO}/${name}`,
})

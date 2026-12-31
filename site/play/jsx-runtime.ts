/** The preview's own JSX runtime. While a component's page is open, that component is drawn through Tuned, so that its props can be changed. */
import { Fragment, jsx as make, jsxs as makeMany } from "react/jsx-runtime"
import type * as React from "react"
import { Tuned, watched } from "./tuned"

export { Fragment }
type Make = (type: React.ElementType, props: object, key?: string) => React.ReactElement
const through = (f: Make): Make => (type, props, key) => (watched.has(type) ? f(Tuned as React.ElementType, { ...props, __part: type }, key) : f(type, props, key))
export const jsx = through(make as Make)
export const jsxs = through(makeMany as Make)
/** While the site is being worked on, one function is asked for both, and told which one is meant. */
export const jsxDEV = (type: React.ElementType, props: object, key?: string, many?: boolean) => (many ? jsxs : jsx)(type, props, key)
export type { JSX } from "react/jsx-runtime"

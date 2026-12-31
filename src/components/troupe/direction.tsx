"use client"

import * as React from "react"
import { Direction as D } from "radix-ui"

/** Tells every part inside which way the writing goes, so that menus, sliders and arrow keys mirror. Set dir on the element as well. */
export function DirectionProvider({ dir, children }: { dir: "ltr" | "rtl"; children: React.ReactNode }) {
  return <D.Provider dir={dir}>{children}</D.Provider>
}

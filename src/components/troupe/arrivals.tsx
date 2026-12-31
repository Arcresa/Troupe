"use client"

import * as React from "react"

const Settled = React.createContext<React.RefObject<boolean> | null>(null)

/** Wrap a list so that what is already there stays still, and only newcomers arrive. */
export function Arrivals({ children }: { children: React.ReactNode }) {
  const settled = React.useRef(false)
  React.useEffect(() => {
    settled.current = true
  }, [])
  return <Settled.Provider value={settled}>{children}</Settled.Provider>
}

/** The class for something that may be new. Empty when it was there from the start. */
export function useArrival(name = "tp-arrive") {
  const settled = React.useContext(Settled)
  const [arrived] = React.useState(() => settled?.current ?? false)
  return arrived ? name : ""
}

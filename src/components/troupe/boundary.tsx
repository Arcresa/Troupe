"use client"

import * as React from "react"
import { Notice } from "@/components/troupe/notice"
import { Button } from "@/components/troupe/button"

export interface BoundaryProps {
  /** Names what may break: "the options table". Used in the message. */
  what?: string
  /** Try again when any of these change, such as the data it draws. */
  resetKeys?: readonly unknown[]
  /** Called with the error, for your own logging. */
  onError?: (error: Error) => void
  /** Shown in place of the usual notice. */
  fallback?: (retry: () => void) => React.ReactNode
  children: React.ReactNode
}
interface State { error: Error | null; keys?: readonly unknown[] }

/** Keeps one broken part from taking the whole conversation down with it. Put it round anything an agent's data draws. */
export class Boundary extends React.Component<BoundaryProps, State> {
  state: State = { error: null, keys: this.props.resetKeys }
  static getDerivedStateFromError(error: Error) {
    return { error }
  }
  static getDerivedStateFromProps({ resetKeys = [] }: BoundaryProps, { keys = [] }: State): Partial<State> | null {
    return resetKeys.length !== keys.length || resetKeys.some((k, i) => !Object.is(k, keys[i])) ? { error: null, keys: resetKeys } : null
  }
  componentDidCatch(error: Error) {
    this.props.onError?.(error)
  }
  retry = () => this.setState({ error: null })
  render() {
    const { what = "this part", fallback, children } = this.props
    if (!this.state.error) return children
    if (fallback) return fallback(this.retry)
    return <Notice kind="error" title={`Couldn't show ${what}`} actions={<Button size="sm" variant="outline" onClick={this.retry}>Try again</Button>}>The rest of the page still works, and nothing was lost.</Notice>
  }
}

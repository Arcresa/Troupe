import * as React from "react"
import { AppWindow, Boxes, Download, Gauge, Grid2x2, Home, Image, LayoutPanelLeft, Map, Ruler, Sparkle, Waves } from "lucide-react"

/** The preview's own pages, for the menu and for search. */
export const NAV: [page: string, name: string, icon: React.ReactNode][] = [["home", "Start", <Home key="i" />], ["ways", "Agent experiences", <Sparkle key="i" />], ["apps", "Applications", <Gauge key="i" />], ["pages", "Pages", <AppWindow key="i" />], ["table", "Drafting table", <Map key="i" />], ["components", "All components", <Grid2x2 key="i" />], ["blocks", "Blocks", <LayoutPanelLeft key="i" />], ["avatars", "Avatar studio", <Boxes key="i" />], ["artworks", "Artworks", <Image key="i" />], ["motion", "Motion", <Waves key="i" />], ["pattern", "Design pattern", <Ruler key="i" />], ["install", "Install", <Download key="i" />]]

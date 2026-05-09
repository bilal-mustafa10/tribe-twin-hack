"use client"

import { useEffect, useState } from "react"

const VAR_NAMES = [
  "--background",
  "--foreground",
  "--card",
  "--muted",
  "--muted-foreground",
  "--border",
  "--primary",
] as const

export type ThemeVar = (typeof VAR_NAMES)[number]
export type ThemeColors = Record<ThemeVar, string>

const FALLBACKS: ThemeColors = {
  "--background": "#ffffff",
  "--foreground": "#0a0a0a",
  "--card": "#ffffff",
  "--muted": "#f5f5f5",
  "--muted-foreground": "#737373",
  "--border": "#e5e5e5",
  "--primary": "#171717",
}

function rgbStringToHex(rgb: string): string {
  const m = rgb.match(/rgba?\(([^)]+)\)/)
  if (!m) return "#000000"
  const [r, g, b] = m[1].split(",").map((s) => parseFloat(s.trim()))
  const h = (n: number) =>
    Math.round(Math.max(0, Math.min(255, n)))
      .toString(16)
      .padStart(2, "0")
  return `#${h(r)}${h(g)}${h(b)}`
}

function readAll(probe: HTMLElement): ThemeColors {
  const out = { ...FALLBACKS }
  for (const name of VAR_NAMES) {
    probe.style.color = `var(${name})`
    const computed = getComputedStyle(probe).color
    out[name] = rgbStringToHex(computed)
  }
  return out
}

/**
 * Reads the active theme's CSS variables (defined in `globals.css`) as hex
 * colors, and re-reads them whenever the `<html>` class changes (e.g. when
 * `next-themes` toggles dark mode).
 */
function readInitial(): ThemeColors {
  if (typeof document === "undefined" || !document.body) return FALLBACKS
  const probe = document.createElement("span")
  probe.style.position = "absolute"
  probe.style.visibility = "hidden"
  probe.style.pointerEvents = "none"
  document.body.appendChild(probe)
  const out = readAll(probe)
  probe.remove()
  return out
}

export function useThemeColors(): ThemeColors {
  const [colors, setColors] = useState<ThemeColors>(readInitial)

  useEffect(() => {
    const probe = document.createElement("span")
    probe.style.position = "absolute"
    probe.style.visibility = "hidden"
    probe.style.pointerEvents = "none"
    document.body.appendChild(probe)

    setColors(readAll(probe))

    const obs = new MutationObserver(() => setColors(readAll(probe)))
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    })

    return () => {
      obs.disconnect()
      probe.remove()
    }
  }, [])

  return colors
}

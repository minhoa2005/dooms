---
name: Doomsday Countdown
description: Pure black theatrical countdown for Avengers: Doomsday with bare typography and a slow Three.js WebGL emerald diffraction-slit light occluded by the title text.
colors:
  doom-emerald: "#3fa66b"
  doom-bright: "#7ce8a8"
  doom-bronze: "#b8945a"
  obsidian-bg: "#000000"
  title-silhouette: "#060807"
  ink: "#e2e6e3"
  muted: "#8b948e"
typography:
  display:
    fontFamily: "Big Shoulders Display, sans-serif"
    fontSize: "clamp(76px, 16vw, 176px)"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "0.02em"
  ui:
    fontFamily: "Chakra Petch, system-ui, -apple-system, sans-serif"
    fontSize: "clamp(46px, 7.6vw, 86px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Chakra Petch, system-ui, -apple-system, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.1em"
---

# Design System: Doomsday Countdown — Black Void & Emerald Diffraction

## Overview

A pure `#000000` black theatrical countdown for *Avengers: Doomsday* (`18 · 12 · 2026`). Countdown digits have no card background (`transparent`), leaving full focus on the localized slow-moving Latverian emerald diffraction-slit light (`VolumetricTitleLight`) behind `AVENGERS / DOOMSDAY`, where the letter silhouettes occlude the vertical light filaments.

## Architecture & Visual Rules

- **Pure Black Void (`#000000`):** The page ground and outer margins remain pitch black; light lives exclusively inside a localized Gaussian envelope behind the title.
- **Emerald Diffraction Light (`VolumetricTitleLight`):** Built with `three` (`WebGLRenderer`, `ShaderMaterial`, `CanvasTexture`), combining vertical fluted/diffraction light bars, subtle horizontal wave interference ripples, and 44-step jittered text-occlusion raymarching.
- **Background-less Countdown (`CountdownPlate`):** Transparent blocks (`background-color: transparent`) displaying bare `tabular-nums` numerals (`#e2e6e3`) and labels (`#8b948e`) with zero glow or border chrome.
- **Reduced Motion:** `prefers-reduced-motion: reduce` freezes the light field cleanly in a single frame.

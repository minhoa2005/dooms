# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript with CSS Modules and custom CSS design tokens (confirmed by user).

## Users

Marvel / Avengers fans in Vietnam checking the remaining time until *Avengers: Doomsday* premieres in theaters (`18 · 12 · 2026`, GMT+7).

## Product Purpose

Deliver an atmospheric, faithful React implementation of the *Doomsday Countdown* landing screen (`doomsday-countdown.html`): a live countdown to the `2026-12-18T00:00:00+07:00` theatrical release, a real-time Doom threat progression bar measured from the SDCC announcement (`2024-07-27T00:00:00-07:00`), a full-screen final 10-second takeover, and a Doctor Doom arrival state when the timer reaches zero.

## Positioning

A focused, single-screen theatrical countdown experience faithful 1:1 to the provided HTML reference without extra chrome, secondary controls, or distracting widgets.

## Capabilities and Constraints

- Target release timestamp: `2026-12-18T00:00:00+07:00` (Vietnam time).
- Announcement baseline timestamp: `2024-07-27T00:00:00-07:00` (SDCC announcement).
- Four countdown plates (`NGÀY`, `GIỜ`, `PHÚT`, `GIÂY`) with two-digit zero-padded tabular numerals and flip-tick animation when a unit changes.
- Threat meter (`Mức đe dọa của Doom`) displaying percentage to one decimal place (`0.0%`–`100.0%`).
- Final 10-second full-screen overlay (`10`..`1`, `"Doom is coming"`) and zero-state arrival overlay (Doctor Doom SVG mask, `"Doom has arrived"`, `"Avengers: Doomsday đã ra rạp"`).
- No extra auxiliary UI controls (user confirmed exact 1:1 fidelity to the HTML file).

## Brand Commitments

- Pinned visual reference: `doomsday-countdown.html` (dark brushed-metal ground `#0B0D0C`, Doom emerald `#3FA66B`, cast-iron riveted plates, `Bebas Neue`, `Orbitron`, and `Inter` typography, Vietnamese copy).

## Accessibility & Inclusion

- Preserve `lang="vi"` document semantics, `role="timer"` and `role="progressbar"` attributes, `prefers-reduced-motion` support, and clear visual contrast across metallic and emerald surfaces.

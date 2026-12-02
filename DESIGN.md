---
name: "Krishi Mandi — Harvest & Earth Design System"
description: "An earthy, high-trust agri-tech design system pairing deep forest green hero surfaces and harvest gold highlights with warm cream content canvases."
---

## Overview

**Krishi Mandi** is built for Indian farmers who need instant clarity on daily mandi prices, regional price trends, nearby market distances, and AI-guided selling advice. The visual language rejects sterile tech blues and generic gradients in favor of rich agricultural warmth: deep forest green (`#0F2E1D`) for high-contrast hero stages, warm cream (`#FBF6E9`) for daylight-readable content sections, fresh leaf green (`#3FA34D`) for positive market momentum, harvest gold (`#F2B33D`) for key calls to action and glowing highlights, and soft clay (`#D98A6C`) for earthy warmth.

The aesthetic combines **Editorial Bento Grids** with **Tactile Glassmorphism**—generous `rounded-2xl` (24px) cards, subtle grain texture on hero canvases, soft ambient shadows, and crisp tabular numbers so every quintal price and percentage change is readable at a glance on both desktop and mobile screens.

## Colors

Brand anchor colors sit at the top level so they can be used across hero stages and cream sections alike, while semantic roles adapt cleanly across light cream surfaces and dark forest-green hero panels.

- **Forest Green (`#0F2E1D`):** Primary dark hero stage, navigation bar, and footer ground.
- **Warm Cream (`#FBF6E9`):** Primary daylight content background for bento grids, market cards, and forms.
- **Harvest Gold (`#F2B33D`):** Primary CTA fill, active highlights, and glowing hero accents (paired with deep espresso `#281900` text for crisp contrast).
- **Fresh Leaf Green (`#3FA34D`):** Positive price trends, live mandi indicators, and growth badges.
- **Soft Clay (`#D98A6C`):** Warm earthy accent for secondary highlights, soil/season tags, and regional callouts.

```yaml
colors:
  forest-green: "#0F2E1D"
  on-forest-green: "#FFFFFF"
  forest-surface-glass: "#183625"
  leaf-green: "#3FA34D"
  on-leaf-green: "#002106"
  harvest-gold: "#F2B33D"
  on-harvest-gold: "#281900"
  warm-cream: "#FBF6E9"
  on-warm-cream: "#1D1C14"
  soft-clay: "#D98A6C"
  on-soft-clay: "#2B140C"
  soft-clay-tint: "#F5E3DC"
  success: "#3FA34D"
  on-success: "#002106"
  warning: "#F2B33D"
  on-warning: "#281900"
  light:
    primary: "#0F2E1D"
    on-primary: "#FFFFFF"
    primary-container: "#C8EBD1"
    on-primary-container: "#022111"
    secondary: "#006E24"
    on-secondary: "#FFFFFF"
    secondary-container: "#90F695"
    on-secondary-container: "#00390F"
    tertiary: "#7E5700"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFEED9"
    on-tertiary-container: "#281900"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#410002"
    background: "#FBF6E9"
    on-background: "#1D1C14"
    surface: "#FBF6E9"
    surface-dim: "#DEDACD"
    surface-bright: "#FFFCF6"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F0E4"
    surface-container: "#EFEAE0"
    surface-container-high: "#E7E2D6"
    surface-container-highest: "#DFDAD0"
    on-surface: "#1D1C14"
    surface-variant: "#DEE4DD"
    on-surface-variant: "#424843"
    outline: "#727972"
    outline-variant: "#C2C8C1"
  dark:
    primary: "#ACCFB6"
    on-primary: "#183625"
    primary-container: "#0F2E1D"
    on-primary-container: "#C8EBD1"
    secondary: "#78DC7E"
    on-secondary: "#00390F"
    secondary-container: "#183625"
    on-secondary-container: "#99FF9D"
    tertiary: "#F2B33D"
    on-tertiary: "#281900"
    tertiary-container: "#382500"
    on-tertiary-container: "#FFEED9"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#0F2E1D"
    on-background: "#FBF6E9"
    surface: "#0F2E1D"
    surface-dim: "#0A2014"
    surface-bright: "#183625"
    surface-container-lowest: "#081A10"
    surface-container-low: "#143824"
    surface-container: "#183625"
    surface-container-high: "#234632"
    surface-container-highest: "#2F4D3A"
    on-surface: "#FBF6E9"
    surface-variant: "#2F4D3A"
    on-surface-variant: "#C8EBD1"
    outline: "#779881"
    outline-variant: "#2F4D3A"
```

## Typography

**Fraunces** (soft, expressive optical-size serif) brings warmth, editorial authority, and harvest character to display headlines and section titles. **DM Sans** provides clean, open-counter legibility for body copy, crop labels, and navigation. **JetBrains Mono** anchors tabular mandi prices (`₹2,480/qtl`), distance tags (`14 km`), and percentage deltas.

```yaml
typography:
  display-lg:
    fontFamily: "Fraunces"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Fraunces"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Fraunces"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Fraunces"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Fraunces"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Fraunces"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "DM Sans"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "DM Sans"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "DM Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "DM Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "DM Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "DM Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-lg:
    fontFamily: "JetBrains Mono"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.5px
  mono-md:
    fontFamily: "JetBrains Mono"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

The layout uses a **12-column responsive Bento Grid** inside a `1280px` max-width container on desktop, collapsing cleanly to a single-column mobile-first stack (`16px`–`20px` page margins) below `768px`. All spacing follows a strict `4px` / `8px` grid so bento cards, stats, and navigation items align cleanly.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established through **tonal contrast** (deep forest green hero vs. warm cream content) paired with **soft ambient shadows** (`0 12px 32px -8px rgba(15, 46, 29, 0.08)`) on cream cards and **frosted glassmorphism** (`backdrop-blur-md` with translucent forest surfaces and subtle `1px` gold/cream hairline borders) on dark hero overlays. Avoid harsh black drop shadows or heavy 2px borders.

## Shapes

Cards and bento containers use generous `2xl` (`24px`) corners for a friendly, tactile, approachable feel. Buttons and status chips use full pill (`9999px`) or `lg` (`16px`) radii, while inputs use `md` (`12px`) corners.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion feels organic and grounded—never jittery. Interactive cards lift gently (`translateY(-2px)`) on hover over `200ms`, while primary buttons respond in `120ms`. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and `color`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  card-hover:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, practical, trustworthy, and plain-spoken. Speak directly to Indian farmers in simple English with familiar agricultural terms (`quintal`, `mandi`, `MSP`, `Kharif`, `Rabi`) and clear crop icons/emojis (`🌾`, `🧅`, `🍅`, `🥔`, `🌱`).
- **Capitalisation:** Sentence case for body copy and descriptions; Title Case for navigation items (`Dashboard`, `Trends`, `Insights`) and crop/mandi names (`Azadpur Mandi`, `Wheat (Sharbati)`).
- **Button and action labels:** Action-oriented verb phrases (`Check Today's Rates`, `Ask AI Advisor`, `Sign In with Mobile`).
- **Numbers, dates, and units:** Use Indian numbering and currency (`₹2,480/qtl`), clear percentage deltas (`+4.2%`), and kilometer distances (`12 km away`) in `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`

---
name: "AILES — Association pour l'éducation"
description: "Editorial light-mode design system for AILES, pairing deep forest green, warm off-white surfaces, and lime accents with classic serif headings and clean humanist sans-serif UI."
---

## Overview

AILES is a non-profit educational association (loi 1901) dedicated to helping children and families learn together with confidence. The interface balances editorial warmth with civic clarity: generous off-white breathing room, deep forest green authority, and bright lime highlights that signal encouragement and collective momentum.

The visual style blends **Editorial Minimalism** with **Tonal Layering**—avoiding heavy drop shadows in favor of subtle surface shifts, crisp hairline borders, and pill-shaped calls to action.

## Colors

The palette is anchored in a deep forest green primary (`#022C1E` / `#1C4233`) for high-trust actions and dark editorial sections, paired with a vibrant lime-chartreuse secondary container (`#DBEA95`) for key banners and highlights, all resting on warm off-white paper surfaces (`#F9F9F7`).

- **Primary:** Deep forest green for primary buttons, active states, and dark editorial bands.
- **Secondary:** Olive and lime-chartreuse for encouragement banners, secondary pills, and active indicators.
- **Tints:** Soft sage, warm sand, and pale lavender surface tints for categorical cards and gentle visual grouping.

```yaml
colors:
  tint-sage: "#E8EDE4"
  tint-sand: "#EFE2D1"
  tint-lavender: "#E6E8F4"
  success: "#1C4233"
  light:
    primary: "#022C1E"
    on-primary: "#FFFFFF"
    primary-container: "#1C4233"
    on-primary-container: "#86AE9B"
    secondary: "#58641E"
    on-secondary: "#FFFFFF"
    secondary-container: "#DBEA95"
    on-secondary-container: "#5E6A24"
    tertiary: "#3E1B1A"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#58302E"
    on-tertiary-container: "#CF9894"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F9F9F7"
    on-background: "#1A1C1B"
    surface: "#F9F9F7"
    surface-dim: "#DADAD7"
    surface-bright: "#F9F9F7"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F4F4F1"
    surface-container: "#EEEEEB"
    surface-container-high: "#E8E8E5"
    surface-container-highest: "#E2E3E0"
    on-surface: "#1A1C1B"
    surface-variant: "#DDE4DE"
    on-surface-variant: "#414844"
    outline: "#717974"
    outline-variant: "#C1C8C2"
    inverse-surface: "#2F312F"
    inverse-on-surface: "#F1F1EE"
    inverse-primary: "#A7D0BB"
  dark:
    primary: "#A7D0BB"
    on-primary: "#103729"
    primary-container: "#1C4233"
    on-primary-container: "#86AE9B"
    secondary: "#BFCE7C"
    on-secondary: "#2B3400"
    secondary-container: "#404C06"
    on-secondary-container: "#AEBC6D"
    tertiary: "#F3B8B4"
    on-tertiary: "#4B2624"
    tertiary-container: "#58302E"
    on-tertiary-container: "#CF9894"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#121412"
    on-background: "#E2E3E0"
    surface: "#121412"
    surface-dim: "#121412"
    surface-bright: "#383A38"
    surface-container-lowest: "#0C0F0D"
    surface-container-low: "#1A1C1B"
    surface-container: "#1E201F"
    surface-container-high: "#282A29"
    surface-container-highest: "#333533"
    on-surface: "#E2E3E0"
    surface-variant: "#414844"
    on-surface-variant: "#C1C8C2"
    outline: "#8B938D"
    outline-variant: "#414844"
    inverse-surface: "#E2E3E0"
    inverse-on-surface: "#2F312F"
    inverse-primary: "#406655"
```

## Typography

A classic contrast pairing: **Cormorant Garamond** brings editorial warmth and human dignity to display and section headings, while **PT Sans** delivers crisp legibility for form labels, body copy, and navigation controls. **Source Code Pro** is reserved for reference codes, IBAN/receipt numbers, and amounts when monospace alignment is helpful.

```yaml
typography:
  display-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 52px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Cormorant Garamond"
    fontSize: 38px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Cormorant Garamond"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Cormorant Garamond"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Cormorant Garamond"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "PT Sans"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "PT Sans"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  title-sm:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "PT Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "PT Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "PT Sans"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "PT Sans"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "PT Sans"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop uses a centered **Fixed-Max-Width Grid** (`max-w-6xl` / 1152px for full site, `max-w-4xl` / 896px for focused task flows like the membership form), collapsing cleanly to a single-column fluid layout on mobile (`< 768px`) with 16px horizontal page margins. All spacing follows a strict 4px/8px rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

AILES uses **Tonal Layering and Low-Contrast Outlines** rather than drop shadows. Primary form cards rest on `surface-container-lowest` (`#FFFFFF`) over the warm `surface` (`#F9F9F7`) canvas, bounded by `1px` `outline-variant` (`#C1C8C2`) borders. Interactive selections (such as membership tiers) signal state through a `2px` `primary` border and a subtle `surface-container-low` fill. Do not use `backdrop-blur` or heavy ambient shadows.

## Shapes

Buttons and status chips are fully pill-shaped (`full`), echoing the approachable, human tone of the association. Form cards, banners, and tier selectors use generous `lg` (`16px`) or `xl` (`24px`) corners, while text inputs and checkboxes use `md` (`12px`) and `sm` (`6px`) so nested elements step down cleanly.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is calm, crisp, and purposeful. State changes on buttons, radio cards, and form inputs respond within 120ms using `ease-out`, while step transitions or expandable sections decelerate smoothly over 220ms. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and color.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, sincere, and encouraging—never bureaucratic or salesy. Address visitors with respectful French *vous* ("Votre engagement", "Rejoindre l'association").
- **Capitalisation:** Sentence case across all headings, form labels, and buttons ("Devenir adhérent", "Valider mon adhésion").
- **Terminology:** Use *adhérent* (not *client* or *membre premium*), *cotisation* (not *abonnement*), and *association loi 1901*.
- **Action labels:** Use clear, outcome-oriented verbs ("Valider mon adhésion", "Continuer vers le règlement").
- **Numbers & dates:** French formatting (`25 €`, `01/09/2026`), with `tabular-nums` on all prices and amounts.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Checkbox** → `@components/checkbox.html` — `checkbox-standard`, `checkbox-group`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Radio** → `@components/radio.html` — `radio-standard`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

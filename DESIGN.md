---
name: BrewMap v2（零號實驗室 Lab #0）
description: 電影感深焙黑棚手沖旗艦系統——棚拍手沖微距攝影 × 深焙濃縮黑 × 萃取琥珀金 × 燕麥陶瓷白
colors:
  espresso-obsidian: "#120B08"
  espresso-roast: "#160E0A"
  espresso-ink: "#1A110C"
  roast-muted: "#5C4C40"
  crema-amber: "#C4661F"
  crema-amber-hover: "#A85416"
  crema-glow: "#E89A52"
  golden-jade: "#157359"
  golden-jade-glow: "#34D399"
  oat-canvas: "#F7F3EE"
  ceramic-white: "#FFFFFF"
  roast-border: "#E2D7CC"
  amber-under: "#B45309"
  rose-over: "#BE123C"
typography:
  display:
    fontFamily: "Inter, Helvetica Neue, PingFang HK, PingFang TC, Noto Sans TC, -apple-system, sans-serif"
    fontSize: "3.625rem"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Inter, Helvetica Neue, PingFang HK, PingFang TC, Noto Sans TC, -apple-system, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter, Helvetica Neue, PingFang HK, PingFang TC, Noto Sans TC, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "0em"
  body:
    fontFamily: "Inter, Helvetica Neue, PingFang HK, PingFang TC, Noto Sans TC, -apple-system, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "0em"
  label:
    fontFamily: "SF Mono, ui-monospace, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "0.02em"
  metric:
    fontFamily: "SF Mono, ui-monospace, Menlo, Monaco, Consolas, monospace"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
    fontFeature: "\"tnum\" 1"
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-accent:
    backgroundColor: "{colors.crema-amber}"
    textColor: "{colors.ceramic-white}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "10px 20px"
    height: "44px"
  button-accent-hover:
    backgroundColor: "{colors.crema-amber-hover}"
    textColor: "{colors.ceramic-white}"
  button-primary:
    backgroundColor: "{colors.espresso-ink}"
    textColor: "{colors.oat-canvas}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "10px 20px"
    height: "44px"
  input-default:
    backgroundColor: "{colors.ceramic-white}"
    textColor: "{colors.espresso-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "8px 14px"
    height: "44px"
  oled-panel:
    backgroundColor: "{colors.espresso-roast}"
    textColor: "{colors.ceramic-white}"
    rounded: "{rounded.xl}"
    padding: "24px"
---

# Design System: BrewMap v2（零號實驗室 Lab #0）

## Overview

**Creative North Star: "Dark-Roast Pour-Over Flagship（黑棚手沖萃取旗艦）"**

BrewMap v2 leads with unmistakable specialty coffee photography and a coffee-authentic dark-to-light tonal rhythm. The first viewport fills edge-to-edge with deep roasted espresso obsidian (`#120B08` / `#0A0604`) and studio macro pour-over imagery—a matte-black gooseneck kettle pouring hot water into a ribbed glass V60 with glowing ruby-amber liquid and rising steam—establishing immediate, high-impact coffee identity in under half a second.

Below the dramatic dark flagship hero and photographic entry cards, working benches transition cleanly into warm Oat-Milk Stone (`#F7F3EE`) and Ceramic White (`#FFFFFF`) panels paired with Espresso Obsidian (`#160E0A`) live telemetry screens, matching the real physical rhythm of a specialty brew bar: dark roasted beans and anodized gear, glowing amber coffee extraction, and clean ceramic tasting cups.

**Key Characteristics:**
- Full-bleed studio specialty coffee photography (`hero-pourover.jpg`, `coffee-beans-macro.jpg`, `champion-brew-bar.jpg`) anchoring the hero, beginner origin engine, and champion brew bar.
- Coffee-authentic palette uniting Deep Espresso Obsidian (`#120B08`), luminous Extraction Crema Amber (`#C4661F` / `#E89A52`), and crisp Oat-Milk & Ceramic working surfaces (`#F7F3EE` / `#FFFFFF`).
- Matte espresso OLED telemetry panels across `/calculator`, `/beginner`, `RecipeDetailModal`, and `/lab/scale` displaying monospace tabular measurements (`tabular-nums`).
- Mobile-first ergonomics (`44px` minimum tap targets, `16px` non-zooming inputs, top OLED readout bars on mobile) calibrated for Instagram Reels visitors.

## Colors

### Primary
- **深焙濃縮黑（Espresso Obsidian）** (`#120B08` / `#160E0A`): Top navigation bar, full-bleed hero canvas, live OLED telemetry displays, Pro flagship card, and footer.
- **萃取琥珀金（Crema Amber）** (`#C4661F` on light / `#E89A52` luminous accent on dark): Signature coffee-liquid highlight for primary action buttons, active states, chart strokes, radar fills, and headline accents.

### Secondary
- **金杯翡翠綠（Golden Cup Jade）** (`#157359` on light / `#34D399` on dark): Reserved strictly for the SCA 18–22% Golden Cup extraction zone, live Macau Brew Pulse LED, unlocked achievements, and cloud-sync confirmation.

### Tertiary
- **淺萃琥珀（Under-Extraction Amber）** (`#B45309`): Under-extraction warnings (`< 18%`), plan limits, and iOS Web Bluetooth fallback notices.
- **過萃緋紅（Over-Extraction Rose）** (`#BE123C`): Over-extraction warnings (`> 22%`), destructive delete confirmations, and form validation errors.

### Neutral
- **燕麥奶白（Oat-Milk Canvas）** (`#F7F3EE`): Main light workbench background below the dark hero.
- **陶瓷純白（Ceramic White）** (`#FFFFFF`): Elevated cards, recipe grids, course chapters, and form inputs.
- **烘焙細框線（Roast Border）** (`#E2D7CC`): Crisp 1px structural dividers across cards and matrices.
- **中焙深灰（Roast Muted）** (`#5C4C40`): High-contrast secondary text on light surfaces (≥ 6.7:1 WCAG AA).

### Named Rules

**The Coffee-First Visual Rule.** Every primary arrival surface (`/`, `/beginner`, `/champion`) anchors itself in authentic studio coffee imagery and roasted espresso tones so visitors instantly recognize specialty pour-over coffee before reading a word.

**The Dark-to-Ceramic Rhythm Rule.** Pair Deep Espresso Obsidian (`#120B08` / `#160E0A`) for brand arrival, navigation, and live telemetry displays with Ceramic White (`#FFFFFF`) and Oat-Milk (`#F7F3EE`) for extended forms and six-chapter reading.

**The Golden Cup Signal Rule.** Reserve Golden Cup Jade (`#157359` / `#34D399`) strictly for verified 18–22% extraction, live Brew Pulse LEDs, unlocked states, and cloud sync.

## Typography

High-impact Neo-Grotesk display headlines (`Inter`, `Helvetica Neue`, `PingFang HK`, `Noto Sans TC`, ExtraBold 800, `-0.025em` tracking) paired with crisp system monospace (`SF Mono`, `ui-monospace`, `Menlo`) enforcing `tabular-nums` on every gram, milliliter, Celsius temperature, ratio, and extraction percentage.

### Hierarchy
- **Display** (ExtraBold 800, 36px mobile / 58px desktop, line-height 1.08): Full-bleed Hero thesis headline.
- **Headline** (ExtraBold 800, 24px–36px, line-height 1.25): Page titles and primary module headings.
- **Title** (Bold 700, 16px, line-height 1.4): Card titles and list entries.
- **Body** (Regular 400, 15px, line-height 1.65): Instructions, diagnostics, and six-chapter course reading.
- **Label & Metric** (Bold 700, monospace `tabular-nums`, 11px–36px): Telemetry readouts, specs, and live extraction gauges.

## Layout

Edge-to-edge full-bleed dark hero (`100vw`, `min-h-[76vh]`) seamlessly joined to the dark `#120B08` sticky top navigation and bottom Macau Brew Pulse rail, transitioning into bounded editorial containers (`max-w-6xl` 1152px, `max-w-5xl` 1024px, `max-w-4xl` 896px) below. Mobile viewports (`< 1024px`) place compact `#160E0A` live telemetry strips directly above `/calculator` and `/beginner` inputs.

## Elevation & Depth

Depth is driven by photographic studio lighting, dark-espresso-to-ceramic tonal contrast, directional photo vignettes (`from-[#0A0604] via-[#0A0604]/82 to-transparent`), and crisp 1px `#E2D7CC` borders, reserving heavy elevation shadows (`shadow-2xl`) strictly for modals and floating achievement toasts.

## Shapes

Balanced modern hardware geometry: `16px` (`rounded-2xl`) for photographic feature cards and dark masthead banners; `12px` (`rounded-xl`) for OLED panels and progress containers; `8px` (`rounded-lg`) for 44px buttons, inputs, and nav items; `9999px` (`rounded-full`) for LED dots and status badges.

## Components

- **Crema Amber CTA (`button-accent`)**: `#C4661F` fill (hover `#A85416`), white text, 44px–48px height, primary conversion trigger on both dark espresso and light oat-milk surfaces.
- **Espresso Obsidian Button (`button-primary`)**: `#1A110C` fill with `#F7F3EE` text for secondary dark controls.
- **Photographic Feature Cards**: Full-bleed studio coffee photography (`object-cover` with subtle hover zoom) under a directional `#0D0805` bottom gradient ensuring crisp white text legibility.
- **OLED Espresso Telemetry Panel**: `#160E0A` roasted-black instrument display with monospace white readouts, `#E89A52` crema highlights, and `#34D399` Golden Cup 18–22% zone.
- **Locked `CourseParamNotes` Field Clipboard**: Mounted untouched inside a crisp framed container below the unlocked six-chapter course.

## Do's and Don'ts

### Do:
- **Do** lead primary arrival views with authentic studio coffee photography and Deep Espresso Obsidian (`#120B08`) paired with glowing Crema Amber (`#E89A52` / `#C4661F`).
- **Do** preserve `44px` minimum touch targets, `16px` non-zooming inputs, and `tabular-nums` monospace telemetry across all mobile tools.
- **Do** keep all 5 `/champion` anchor IDs (`#brewmap-*`) and all 14 locked Starter Kit files completely untouched.

### Don't:
- **Don't** strip away coffee imagery or drift into generic cold monochrome SaaS dashboards that feel disconnected from specialty coffee.
- **Don't** place low-contrast text over photography without a directional `#0A0604` / `#120B08` espresso vignette guaranteeing ≥ 7:1 contrast.
- **Don't** use Golden Cup Jade (`#157359` / `#34D399`) decoratively outside ideal extraction, live pulse, unlocked badges, and cloud sync.

# CareIntelligence Design System — Style Guide

> Reusable design tokens, patterns, and conventions extracted from the CareIntelligence Health Plan platform. Use this guide to maintain visual consistency across all demo applications.

---

## 1. Color Palette

### Brand Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `ci-brand` | `#151744` | Deep navy. Sidebar backgrounds, header backgrounds, primary gradients |
| `ci-brand-light` | `#1E293B` | Slightly lighter navy. Button backgrounds, secondary headers, gradient endpoints |

### Primary Accent (Clinical Blue)

| Token | Hex | Usage |
|-------|-----|-------|
| `ci-accent` | `#2563EB` | Primary interactive color. Links, active states, focus rings, accent text |
| `ci-accent-hover` | `#1D4ED8` | Darker blue for hover states |
| `ci-accent-mid` | `#3B82F6` | Medium blue for gradients and secondary accents |
| `ci-accent-soft` | `#EFF6FF` | Soft blue background for active nav items, badges, highlights |

### Neutral Grays (Slate Scale)

| Token | Hex | Usage |
|-------|-----|-------|
| `slate-900` | `#0F172A` | Active nav text, darkest ink |
| `slate` | `#2c3e50` | Primary body text |
| `slate-700` | `#334155` | Default nav text |
| `slate-500` | `#64748b` | Muted text, section headers |
| `slateLight` | `#7b8fa0` | Secondary text, labels, icons, disabled states |
| `slate-400` | `#94a3b8` | Chevrons, search placeholder icons |
| `border` | `#b8c4ce` | Default borders, dividers, scrollbar |
| `borderLight` | `#d0d8e0` | Light borders, inner dividers |
| `bg` | `#eef2f5` | Page background, input backgrounds |
| `white` | `#ffffff` | Card backgrounds, content areas |
| `slate-50` | `#f8fafc` | Hover background |

### Clinical Status Colors

Use **only** for meaningful data indicators — never decoratively.

| Token | Hex | Light | Usage |
|-------|-----|-------|-------|
| `emerald` | `#0a8a7a` | `#d0f0ed` | Positive trends, success, "met" status |
| `amber` | `#f0a530` | `#fdf0cc` | Warnings, caution, "in progress" |
| `rose` | `#e85d4a` | `#fde0dc` | Negative trends, errors, "not met" |
| `cyan` | `#0891b2` | `#cffafe` | Informational, supplementary data |

### Chart Palette

For data visualization — ordered by visual weight:

```
chart1: #151744  (navy — primary series)
chart2: #2563EB  (blue — second series)
chart3: #3B82F6  (medium blue — third)
chart4: #60A5FA  (light blue — fourth)
chart5: #DBEAFE  (lightest blue — fifth)
chart6: #7b8fa0  (slate — sixth, muted)
muted:  #7b8fa0  (for "other", "unknown")
target: #b8c4ce  (for baselines, targets)
```

### CSS Custom Properties

```css
:root {
  --ci-brand: #151744;
  --ci-brand-light: #1E293B;
  --ci-accent: #2563EB;
  --ci-accent-hover: #1D4ED8;
  --ci-accent-mid: #3B82F6;
  --ci-accent-soft: #EFF6FF;
  --ci-text: #1E293B;
  --ci-chart-1: #3B82F6;
  --ci-chart-2: #60A5FA;
  --ci-chart-3: #93C5FD;
  --ci-chart-4: #BFDBFE;
  --ci-chart-5: #DBEAFE;
}
```

---

## 2. Typography

### Font Stack

```css
font-family: 'Inter', system-ui, sans-serif;
```

Inter is used for **both** headings and body text. Import via Google Fonts or bundle locally.

```css
body {
  font-family: 'Inter', system-ui, sans-serif;
  font-feature-settings: 'liga' 1, 'calt' 1;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

### Type Scale

| Element | Size | Weight | Letter Spacing | Line Height | Color |
|---------|------|--------|---------------|-------------|-------|
| Page heading (h1) | 26px | 800 | -0.3px | 1.3 | `#151744` |
| Section heading (h2) | 34px | 800 | -0.5px | 1.25 | `#fff` (on dark) |
| Card heading (h3) | 24px | 800 | — | — | `#151744` |
| Subheading | 16px | 700 | — | — | `#151744` |
| Body text | 14-15px | 400-500 | — | 1.5-1.7 | `#2c3e50` / `#7b8fa0` |
| Nav items | 13px | 500 (600 active) | — | 18px | `#334155` / `#0F172A` |
| Labels | 13px | 600 | — | — | `#2c3e50` |
| KPI label | 12px | 600 | 0.5px | — | `#7b8fa0` (uppercase) |
| KPI value | 32px | 700 | — | 1 | `#151744` |
| Small text | 11-12px | 500-600 | 0.3-0.5px | — | `#7b8fa0` / `#b8c4ce` |
| Section header | 11px | 600 | 0.06em | — | `#64748b` (uppercase) |
| Micro text | 10px | 500 | — | — | `#7b8fa0` (hints, captions) |

### Text Hierarchy Rules

- Headings always use `fontWeight: 800`
- Body uses `fontWeight: 400-500`
- Labels and active nav use `fontWeight: 600`
- KPI values use `fontWeight: 700`
- Accent text uses `color: #2563EB` on dark backgrounds

---

## 3. Spacing

8px base grid:

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | 2px | Micro gaps |
| `sm` | 4px | Icon padding, tight gaps |
| `md` | 8px | Standard gap |
| `lg` | 12px | Card gaps, nav padding |
| `xl` | 16px | Section padding, nav left pad |
| `2xl` | 24px | Card internal padding, content gaps |
| `3xl` | 32px | Section spacing |
| `4xl` | 40px | Page padding (horizontal) |
| `5xl` | 48px | Large panel padding |

### Common Padding Patterns

| Component | Padding |
|-----------|---------|
| Login card | `44px 40px 36px` |
| Dashboard header | `32px 40px 24px` |
| Dashboard content | `28px 40px 60px` |
| KPI card | `22px 24px` |
| Chart card | `20px 24px` |
| Form inputs | `12px 14px 12px 42px` (with left icon) |
| Buttons | `13px 0` (full-width) or `8px 16px` (inline) |
| Admin panel padding | `60px 48px` |

---

## 4. Border Radius

| Value | Usage |
|-------|-------|
| `20px` | Full-page modal cards (login, market selection) |
| `16px` | Choice cards, persona cards, icon badges |
| `14px` | Large icon containers |
| `12px` | KPI cards, chart cards, data cards, summary cards |
| `10px` | Form inputs, submit buttons, error banners |
| `8px` | Small buttons, icon boxes, tooltips, back buttons |
| `6px` | Nav items, tags, small badges |
| `4px` | Inline pills, nav collapse button |
| `3px` | Scrollbar thumb |
| `50%` | Avatars, status dots, decorative orbs |

---

## 5. Shadows

| Name | Value | Usage |
|------|-------|-------|
| Card float | `0 24px 64px rgba(0,0,0,0.35)` | Login cards, full-page modals |
| Card hover (tinted) | `0 4px 16px ${accentColor}18` | KPI card hover (color-tinted) |
| Card hover (neutral) | `0 4px 16px rgba(51,65,85,0.08)` | Chart card hover |
| Choice card hover | `0 20px 40px rgba(0,0,0,0.15)` | Admin/persona choice cards |
| Tooltip | `0 4px 12px rgba(0,0,0,0.08)` | Recharts tooltips |
| Focus ring | `0 0 0 2px #2563EB` | Focus-visible outline (outset) |
| Focus ring (inset) | `inset 0 0 0 2px #2563EB` | Nav button focus |

---

## 6. Animations & Transitions

### Mount/Entrance Animations

```css
/* Card entrance — primary spring easing */
transition: all 0.7s cubic-bezier(0.16, 1, 0.3, 1);
/* Start state: opacity: 0; transform: translateY(20px); */

/* Staggered pill entrance */
transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${delay}s;
/* Start state: opacity: 0; transform: translateX(-12px); */

/* Dashboard widget entrance */
animation: fadeSlideUp 0.5s ease ${delay}ms both;
```

### Hover Transitions

```css
/* Standard interactive element */
transition: all 0.2s ease;

/* Quick hover (buttons) */
transition: all 0.15s;

/* Input focus */
transition: border-color 0.2s;

/* Nav items */
transition: background-color 0.12s ease, color 0.12s ease;
```

### Keyframe Library

```css
@keyframes fadeSlideUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.95); }
  to   { opacity: 1; transform: scale(1); }
}

@keyframes slideInLeft {
  from { opacity: 0; transform: translateX(-20px); }
  to   { opacity: 1; transform: translateX(0); }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  20%      { transform: translateX(-8px); }
  40%      { transform: translateX(8px); }
  60%      { transform: translateX(-4px); }
  80%      { transform: translateX(4px); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.6; }
}
```

---

## 7. Component Patterns

### Login Card (Full-Page Auth)

```
┌──────────────────────────────────────────┐
│ Background: navy gradient, full viewport │
│ ┌──────────────────────┐                 │
│ │ White card           │  radius: 20     │
│ │ shadow: 0 24px 64px  │  max-w: 440     │
│ │ padding: 44 40 36    │                 │
│ │                      │                 │
│ │  [Logo] Brand Name   │  800 / 20px     │
│ │  Subtitle text       │  11px #7b8fa0   │
│ │                      │                 │
│ │  Main Heading        │  800 / 26px     │
│ │  Sign-in text        │  13px           │
│ │                      │                 │
│ │  [icon] Email input  │  radius: 10     │
│ │  [icon] Pass input   │  bg: #eef2f5    │
│ │                      │                 │
│ │  [  Sign In Button ] │  bg: #1E293B    │
│ │                      │                 │
│ │  © 2026 Footer       │  11px #b8c4ce   │
│ └──────────────────────┘                 │
└──────────────────────────────────────────┘
```

### Split-Panel Admin Layout

```
┌─────────────────────┬───────────────────────┐
│  Left 45%           │  Right 55%            │
│  Navy gradient      │  White #fff           │
│                     │                       │
│  [Logo] Brand       │  [← Back button]      │
│  Big heading        │  [icon] Admin Login    │
│  Description        │  Subtext              │
│                     │                       │
│  [icon] Feature 1   │  Email input          │
│  [icon] Feature 2   │  Password input       │
│  [icon] Feature 3   │  [Submit button]      │
│                     │  [Quick fill]         │
│  [Security badge]   │  © Footer             │
└─────────────────────┴───────────────────────┘
```

### Sidebar Navigation

```
┌────────────────────────────┐
│ [Logo] CareIntelligence [◀]│  h: 48px
├────────────────────────────┤
│ [icon] Persona Title    [▼]│  Accent-tinted bg
├────────────────────────────┤
│ [🔍] Search patients  ⌘K  │  bg: #f1f5f9
├────────────────────────────┤
│ Overview          ← active │  3px blue left bar
│                            │  bg: #EFF6FF
│ POPULATION HEALTH          │  11px uppercase
│   Quality Programs      [▸]│
│     └ Medicare             │  14px icon, indent
│     └ Medicaid             │
│   Risk Adjustment          │
│                            │
│ CARE MANAGEMENT            │
│   Work Queue               │
│   Team Queue               │
├────────────────────────────┤
│ [◀] Switch Persona         │
│ [↪] Sign Out               │  hover: #fef2f2
└────────────────────────────┘
  w: 232px expanded / 56px collapsed
```

### KPI Card

```
┌────────────────────────────────────┐
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  (3px accent)│
│                          [icon]   │  44x44 tinted bg
│ LABEL TEXT               badge    │  12px 600 uppercase
│ 92.4%                             │  32px 700
│ ↑ +2.3 vs prior                   │  12px emerald/rose
│                    Click to drill ▸│  10px hint
└────────────────────────────────────┘
  radius: 12  border: 1px #b8c4ce
  padding: 22px 24px
  hover: lift -2px + tinted shadow
```

### Chart Card

```
┌────────────────────────────────────┐
│ Chart Title              drill ▸  │  14px 700
│                                    │
│  ┌──────────────────────────────┐  │
│  │                              │  │
│  │     [Recharts content]       │  │  h: 260px
│  │                              │  │
│  └──────────────────────────────┘  │
└────────────────────────────────────┘
  radius: 12  border: 1px #b8c4ce
  padding: 20px 24px
  hover: border darkens, subtle shadow
```

### Dashboard Header

```
┌──────────────────────────────────────────┐
│ • Live  Market Label · Last refreshed    │  11px uppercase
│ Welcome, Quality Director                │  26px 800
│ Subtitle description text                │  14px #7b8fa0
└──────────────────────────────────────────┘
  bg: white  border-bottom: 1px #b8c4ce
  padding: 32px 40px 24px
```

---

## 8. Form Elements

### Text Input

```css
input {
  width: 100%;
  padding: 12px 14px 12px 42px;  /* left-padded for icon */
  border-radius: 10px;
  border: 1.5px solid #b8c4ce;
  font-size: 14px;
  font-family: 'Inter', system-ui, sans-serif;
  background: #eef2f5;
  outline: none;
  transition: border-color 0.2s;
  box-sizing: border-box;
}

input:focus {
  border-color: #1E293B;  /* or #2563EB for admin forms */
}

/* Error state */
input.error {
  border-color: #fca5a5;
}
```

### Icon-in-Input Pattern

- Icon positioned absolutely: `left: 14px`, vertically centered
- Icon size: `16x16`
- Icon color: `#7b8fa0`
- Input left padding: `42px` (14px icon offset + 16px icon + 12px gap)

### Primary Button

```css
button.primary {
  width: 100%;
  padding: 13px 0;
  border-radius: 10px;
  border: none;
  background: #1E293B;
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  font-family: 'Inter', system-ui, sans-serif;
  letter-spacing: 0.3px;
  cursor: pointer;
  transition: all 0.2s;
}

button.primary:disabled {
  background: #7b8fa0;
  cursor: not-allowed;
}
```

### Secondary/Ghost Button

```css
button.secondary {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid #b8c4ce;
  background: #F0F1F5;
  font-size: 12px;
  font-weight: 600;
  color: #7b8fa0;
  cursor: pointer;
}
```

### Back Button

```css
button.back {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid #b8c4ce;
  background: #ffffff;
  font-size: 13px;
  font-weight: 500;
  color: #7b8fa0;
  transition: all 0.15s;
}

button.back:hover {
  background: #eef2f5;
  border-color: #2c3e50;
}
```

### Error Banner

```css
.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 10px;
  background: #fde0dc;
  border: 1px solid #fcd0cc;
  font-size: 13px;
  font-weight: 500;
  color: #e85d4a;
}
```

---

## 9. Background Patterns

### Dark Gradient (Login, Market Selection, Admin Choice)

```css
background: linear-gradient(160deg, #151744 0%, #1E293B 35%, #1E293B 65%, #1E293B 100%);
```

### Decorative Grid Dots

```css
.grid-dots {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle, rgba(4,92,140,0.06) 1px, transparent 1px);
  background-size: 32px 32px;
  pointer-events: none;
}
```

### Decorative Glow Orbs

```css
.glow-orb {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  /* Large, top-right */
  width: 400-500px;
  height: 400-500px;
  background: radial-gradient(circle, rgba(4,92,140,0.10) 0%, transparent 70%);
}
```

---

## 10. Scrollbar

```css
::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #b8c4ce;
  border-radius: 3px;
}
::-webkit-scrollbar-thumb:hover {
  background: #7b8fa0;
}
```

---

## 11. Data Visualization (Recharts)

### Tooltip

```css
.recharts-default-tooltip {
  border-radius: 8px;
  border: 1px solid #b8c4ce;
  font-size: 12px;
  font-family: 'Inter', system-ui, sans-serif;
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
}
```

### Axis Ticks

```
fontSize: 11px
fill: #7b8fa0
```

### Grid Lines

```
strokeDasharray: "3 3"
stroke: #eef2f5
```

### Chart Dimensions

- Line / Area / Bar: `height: 260px`
- Radar: `height: 280px`

### Series Styling

- Line: `strokeWidth: 2.5`, dot `r: 3`, activeDot `r: 5`
- Area: `strokeWidth: 2`, `fillOpacity: 0.15`
- Bar: `radius: [4, 4, 0, 0]` (rounded top corners)

---

## 12. Status Badges

### Role Badges

```css
/* Admin badge */
.badge-admin {
  background: #151744;
  color: #ffffff;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 6px;
}

/* Demo user badge */
.badge-demo {
  background: #EFF6FF;
  color: #2563EB;
  font-size: 11px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 6px;
}
```

### Status Indicators

| Status | Background | Text Color | Label |
|--------|-----------|------------|-------|
| Active | `#dcfce7` | `#15803d` | Active |
| MVP | `#fdf0cc` | `#b45309` | MVP |
| In Development | `#EFF6FF` | `#151744` | In Development |
| Planned | `#eef2f5` | `#7b8fa0` | Planned |
| Met | `#d0f0ed` | `#0a8a7a` | Met |
| Not Met | `#fde0dc` | `#e85d4a` | Not Met |

---

## 13. Quick Reference — Token JS Object

Copy this into any new project for consistent styling:

```typescript
export const COLORS = {
  navy: '#151744',
  navyLight: '#1E293B',
  slate: '#2c3e50',
  slateLight: '#7b8fa0',
  border: '#b8c4ce',
  borderLight: '#d0d8e0',
  bg: '#eef2f5',
  white: '#ffffff',
  primary: '#2563EB',
  primaryDark: '#1D4ED8',
  primaryLight: '#3B82F6',
  primaryLightest: '#EFF6FF',
  emerald: '#0a8a7a',
  emeraldLight: '#d0f0ed',
  amber: '#f0a530',
  amberLight: '#fdf0cc',
  rose: '#e85d4a',
  roseLight: '#fde0dc',
  cyan: '#0891b2',
  cyanLight: '#cffafe',
} as const;

export const CHART_COLORS = {
  chart1: '#151744',
  chart2: '#2563EB',
  chart3: '#3B82F6',
  chart4: '#60A5FA',
  chart5: '#DBEAFE',
  chart6: '#7b8fa0',
  muted:  '#7b8fa0',
  target: '#b8c4ce',
} as const;

export const FONTS = {
  head: "'Inter', system-ui, sans-serif",
  body: "'Inter', system-ui, sans-serif",
} as const;

export const SPACING = {
  xs: 2, sm: 4, md: 8, lg: 12, xl: 16,
  '2xl': 24, '3xl': 32, '4xl': 40, '5xl': 48,
} as const;
```

---

*CareIntelligence Platform v3.2 — Style Guide v1.0*

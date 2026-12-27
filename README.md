<p align="center">
  <img src="./public/existera-ui-dark.svg" alt="Existera UI logo" width="320" />
</p>

<p align="center">
  A React component library and design system for consistent, accessible interfaces.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-blue?logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6.x-blue?logo=typescript" alt="TypeScript 6.x" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?logo=tailwindcss" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/License-MIT-green" alt="MIT License" />
  <img src="https://img.shields.io/badge/Status-Active-success" alt="Active development" />
</p>

---

## Overview

EXISTERA UI is an **open-source React component library and design system** for building modern web applications.

It provides a consistent foundation through reusable components, design tokens, themes, utilities, and developer-friendly APIs.

EXISTERA UI is designed with a strong focus on:

- Accessibility
- Consistent user experience
- Developer productivity
- Scalability
- Performance
- Maintainability

## Technology Stack

- React
- TypeScript
- Tailwind CSS
- Vite
- Framer Motion
- Lucide React

---

## Installation

Install EXISTERA UI from npm:

```bash
npm install @existera/ui
```

Import the precompiled stylesheet once in your application entry point:

```tsx
import "@existera/ui/style.css";
```

The stylesheet includes the component utilities, light/dark theme tokens, and
the Tailwind base reset used by the documentation. You do not need to install
or configure Tailwind to use the components. JavaScript imports do not inject CSS.

If your application uses Tailwind CSS v4, use the dedicated integration instead:

```css
@import "tailwindcss";
@import "@existera/ui";

/* Application theme overrides and styles go here. */
```

The CSS import resolves to the Tailwind integration, while JavaScript imports
such as `import { ExButton } from "@existera/ui"` still resolve to React components.
The explicit `@existera/ui/tailwind.css` path also remains supported.

Use **one** library entry: `style.css` for applications without Tailwind, or
the root CSS import for Tailwind v4 applications. Do not import both. The integration
registers the library's design tokens, scans its distributed components, and
uses the application's Tailwind compiler to generate one set of utilities.
It also makes `dark:` variants follow `data-theme="dark"`.

The existing base styles apply to the document, including the page background
and form controls. Load application overrides after the selected entry.

Typography uses the application's `--font-sans` token, with a system-font default.
The documentation loads Geist separately; the package does not download fonts.

To activate the included dark palette, set `data-theme="dark"` on the root
`<html>` element, or use the exported `useExTheme` hook.

### Neutral (black and white) palette

Set `data-palette="neutral"` to replace the blue brand colors with a monochrome
palette: black accents in light mode and white accents in dark mode. It combines
with `data-theme` and `data-contrast="more"`, and can also be scoped to a subtree.

```html
<html data-theme="dark" data-palette="neutral">
```

Setting the attribute in the server-rendered HTML avoids a flash of the brand
palette. To switch at runtime, use the exported `useExPalette` hook alongside
`useExTheme`:

```tsx
import { useExPalette, useExTheme } from "@existera/ui";

const { palette, setPalette } = useExPalette("neutral"); // default when unset
const { theme, setTheme } = useExTheme();
```

Success, warning, and danger keep their colors so states remain recognizable.
Text and icons on filled colors use the `--color-{primary,secondary,success,warning,danger}-foreground`
tokens, so a custom palette stays readable when it overrides a brand color with a light value.

### Glass panels

Set `data-material="glass"` to make every component translucent, with the content
behind it blurred. It combines with `data-theme` and `data-palette`. Without the
attribute all panels stay solid.

```html
<html data-theme="dark" data-material="glass">
```

```tsx
import { useExMaterial } from "@existera/ui";

const { material, setMaterial } = useExMaterial("glass"); // "solid" when omitted
```

Glass needs something behind it, such as a photo or a colored page background; on a
plain page it looks almost solid. Tune it with these variables:

| Variable | Default | Used for |
| --- | --- | --- |
| `--ex-glass-tint` | `70%` | Menus, popups, toasts, calendar |
| `--ex-glass-tint-thick` | `84%` | Modals, flyouts, viewers, sticky bars |
| `--ex-glass-tint-thin` | `55%` | Cards, Kanban cards, small controls |
| `--ex-glass-blur` | `30px` | Blur radius |

Use `bg-panel`, `bg-panel-thick` or `bg-panel-thin` with `ex-glass` (floating) or
`ex-glass-panel` (in the page flow) to give your own panels the same material. A
floating glass panel also contains `position: fixed` descendants, so render overlays
opened inside it through a portal.

Panels stay solid with `data-contrast="more"`, and when the system asks for reduced
transparency.

---

## Requirements

- React 19+
- TypeScript 6+
- Tailwind CSS v4 is only required when developing this library, not when consuming it.

---

## Usage

```tsx
import { ExButton } from "@existera/ui";

export default function App() {
  return (
    <ExButton color="primary">
      Button
    </ExButton>
  );
}
```

---

## License

EXISTERA UI is open-source software licensed under the [MIT License](./LICENSE.md).

You may use, copy, modify, merge, publish, distribute, sublicense, and sell copies
of the software, including in personal and commercial projects. Include the
copyright notice and MIT permission notice in all copies or substantial portions
of the software. The software is provided without warranty.

Third-party dependencies retain their own licenses and copyright notices.
See [Third-Party Notices](./NOTICE.md).

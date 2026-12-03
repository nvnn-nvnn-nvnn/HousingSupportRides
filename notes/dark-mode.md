# How Dark Mode Works

*Built 2026-12-02 → 12-03 by Devan, following
[../how-to/dark-mode-exercises.md](../how-to/dark-mode-exercises.md).*
The site follows the visitor's OS setting, and a Sun/Moon button in the navbar
lets them override it. The choice is remembered across pages.

---

## The short version

```
OS setting ──▶ browser ──▶ @media (prefers-color-scheme: dark)   ← default
button click ──▶ data-theme="dark|light" on <html>               ← override
             └─▶ localStorage "theme"  ──▶ head script restores it on every page
```

**The server never knows the visitor's theme.** It sends the same page to
everyone (both palettes, both meta tags). The browser asks the OS and picks.

---

## The pieces

| Piece | File | Job |
| --- | --- | --- |
| Color tokens | [src/styles/global.css](../src/styles/global.css) | Light values in `:root`; dark values in two blocks (below) |
| Head script | [src/layouts/BaseLayout.astro](../src/layouts/BaseLayout.astro) (`<script is:inline>` in `<head>`) | Reads `localStorage.theme`, puts `data-theme` on `<html>` **before the page draws**, so there's no flash |
| Toggle button | [src/components/layout/Navbar.tsx](../src/components/layout/Navbar.tsx) | `useEffect` reads the real theme once; click flips `data-theme`, saves to `localStorage`, updates its icon |
| Phone address bar | BaseLayout.astro `<meta name="theme-color">` ×2 | Light + dark (`media="(prefers-color-scheme: dark)"`). Must match `--nav-bg` |

## The three CSS places

```
:root { … }                                     A: light, always loaded (the default)
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { … }         B: OS dark, unless the visitor forced light
}
:root[data-theme="dark"] { … }                  C: visitor forced dark
```

| `<html>` has | OS | Applies | Result |
| --- | --- | --- | --- |
| nothing | light | A | light |
| nothing | dark | A + B | dark |
| `data-theme="dark"` | either | A + C | dark |
| `data-theme="light"` | dark | A only (B's `:not` fails) | light |

**Rules for tokens:**
- Same in both themes → **A only** (e.g. `--on-accent`, `--accent-warm`).
- Different in dark → **A** (light) **+ B and C** (the same dark value in both).
- Light needs no override block: it *is* the default. "Forced light" just means
  B is skipped.

## The toggle, in order

| When | Who | What |
| --- | --- | --- |
| Page loads | head script | `localStorage` → `data-theme` on `<html>` (colors) |
| Button first appears | `useEffect(…, [])` (once) | reads `<html>`'s `data-theme`; if empty, `matchMedia('(prefers-color-scheme: dark)')` → sets button state |
| Click | `toggleTheme` | works out `next`, sets `data-theme`, saves `localStorage` (try/catch), `setTheme(next)` |

- State starts as `null` ("don't know yet") so the server and the browser's
  first render match (no hydration error), and no icon shows until it's known.
- Icon: `{theme && (theme === 'dark' ? <Sun/> : <Moon/>)}`. The brackets
  matter: without them `null` falls through to the Moon.
- Button is 44×44px (`h-11 w-11`), icons `aria-hidden`.

## Polish that's in

| Thing | Where | Note |
| --- | --- | --- |
| Smooth switch | global.css, `*` in `@layer base` | Only `background-color, color, border-color`, 300ms, inside `prefers-reduced-motion: no-preference`. Never `transition: all`. The navbar snaps (its `transition-shadow` class wins) |
| Dim photos | `--photo-filter` token (A: `none`, B + C: `brightness(0.92)`) + one `main img` rule | `main` = page content only, so the logo isn't dimmed |
| Contrast | `--on-accent` (A only) on every orange button | White on orange was 2.81:1 (fail); near-black brown is 6.55:1 |
| Maroon bands in dark | `--primary-band` brighter in B + C | So Donate/Newsletter bands don't sink into the dark page |
| Givebutter popup | — | Stays light; it's Givebutter's window. Accepted |

## Known gaps

- **Hero is dimmed too.** `main img` also catches the homepage slideshow, which
  already has a scrim. Fix: `main img:not(#top img)`.
- **Admin pages follow the OS only.** AdminLayout has no head script and no
  toggle, so a forced choice from the public site doesn't carry into `/admin`.
  Copy the head script into AdminLayout's `<head>` to fix.
- **Address bar follows the OS, not the button.** `media` can't see
  `data-theme`. Fix would be updating the meta `content` in `toggleTheme`.
- **Two copies of the dark tokens** (B and C). Change one, change the other.
- **`theme-color` values are literal** (meta tags can't use `var()`). Keep them
  in sync with `--nav-bg`.

## Adding or changing a color

1. Add the token in **A**.
2. If it differs in dark, add the dark value to **both B and C**.
3. Use it in components as `var(--token)`, never a hard-coded `#hex`.
4. Check contrast in both themes (DevTools color picker: 4.5:1 for text).

# Component & Section Responsibilities

> These React components render the **landing page**, now mounted as a single
> Astro island (`src/pages/index.astro` → `<App client:load/>`). The blog is
> separate — static Astro pages under `src/pages/journal/`. Section `id`s are the
> nav anchor targets; cross-page nav links use `/#id` (see `NAV_LINKS`).

## Layout

| File | Responsibility |
| --- | --- |
| `layout/Navbar.tsx` | Sticky bar, `h-[88px] md:h-[100px]` (was a flat 76px until 2026-09-22, when the logo grew to `h-16 md:h-20`). ⚠️ **That height is duplicated in three places** — the header, the mobile-menu header row, and `scroll-padding-top` in `global.css`. Change one, change all three, or anchor links land behind the bar. Gains a border + blur after 8px scroll. Desktop center links; mobile shows mark + Donate pill + hamburger → full-screen ivory overlay (locks body scroll). **Theme toggle** (2026-12-03): Sun/Moon button, 44px, always visible. `theme` state starts `null`; a `useEffect([])` reads `<html>`'s `data-theme` (else `matchMedia`); click sets `data-theme` + `localStorage`. See [dark-mode.md](./dark-mode.md). |
| `layout/Footer.tsx` | Deep slate-teal, 4 columns (brand/programs/get-involved/contact), legal strip with EIN + © + an orange **Report a pollution incident** link. |

## Common

| File | Responsibility |
| --- | --- |
| `common/BrandMark.tsx` | Two-curve river-bend SVG mark; takes color via `currentColor`. |
| `common/Eyebrow.tsx` | Small uppercase, letter-spaced teal label above headings. |
| `common/FadeUp.tsx` | **Effect 4.** Wraps children so they rise 24px + fade in once on scroll. Props: `index` (stagger), `delay`, `as`. |
| `common/FormResult.astro` | **Astro, not React** — used by `/contact` and `/volunteer/apply`, not the landing island. Success panel (check mark, heading, body, optional "send another" button) that replaces a form after a successful send. Ships hidden; `initWeb3Form` in `lib/web3forms.ts` owns showing it, so the component has no logic of its own. Props: `id` (must match the lookup in the page's script), `title`, `body`, `resetLabel`. |
| `common/MediaPlaceholder.tsx` | Layered teal "water & light" gradient standing in for a real photo. Carries `alt` + `hint` (art direction). **Swap for `<img>` later.** |
| `ui/Button.tsx` | Renders `<a>` if `href` given, else `<button>`. Variants: `primary` (orange), `outline` (teal), `outline-light` (on teal), `ghost`. Sizes `sm/md/lg`. |

## Sections (top → bottom)

| Section | id | What it does | Notable behavior |
| --- | --- | --- | --- |
| `Hero` | `#top` | **Full-width carousel** of the photos in `HERO_IMAGES` (crossfade every 6s; dots + Pause top-right; pauses on hover; starts paused for reduced motion — see [hero-carousel.md](../how-to/hero-carousel.md)) — `4:5` on phones, `4:3` from `sm:` up, capped by `max-h-[min(86vh,900px)]`. Headline, tagline, and a single **Learn More** button (→ `/what-we-do`) overlaid on the lower portion. **Text is deliberately minimal** — the org paragraph moved to `OurWork` (2026-09-22). | Photo fades/scales in; text staggers over it. Scrim is two layers — a light flat `bg-black/20` across the whole frame plus a bottom-weighted gradient (~20% top, ~82% bottom). ⚠️ To adjust darkness, tune the **gradient**; raising the flat tint dulls the entire photo. ⚠️ Mobile uses `object-[50%_32%]`; the default centre crop beheads people in the taller 4:5 frame. |
| `ImpactCounters` | `#impact` | 4 headline numbers on the card tone. | **Effect 2** — each counts 0→value (2s ease-out) on view; a maroon rule scales in from the left beneath it. |
| `OurWork` | `#our-work` | `PROGRAM_DESCRIPTION.intro` as the lead paragraph (relocated from the hero), then `MISSION.purpose`, then one stacked row per program. | Cards stagger in; hover lifts −4px and deepens shadow. "Learn more" deep-links to `/what-we-do#<slug>`. |
| `DonateBlock` | `#donate` | Maroon band, **two columns from `lg:`** (stacks below 1024px, photos first): left, `SupportSlideshow`, a 4:3 crossfading slideshow of `SUPPORT_IMAGES`; right, the "Give" label, heading, message, three `GIFT_USES` points (one per program, no dollar figures), and the Donate button. Redesigned 2026-11-12; see [support-section.md](../how-to/support-section.md). The amount picker was removed 2026-10-12 (the comment in the file explains why). | Slow 110%→100% zoom on the photo that's showing, with a 1s crossfade, every 5s. Dots + Pause, hover pauses it, starts paused and still for reduced motion (`useSlideshow`). CTA is a plain `<button data-gb-account data-gb-campaign>` that Givebutter hooks; full width on phones. ⚠️ The "Give" label's color is set inline, because `.eyebrow` overrides Tailwind color classes. |
| `FieldStories` | `#field-stories` | 3 story cards; first spans 2 cols / 2 rows on desktop. | **Effect 3** — dark duotone wash lifts + image scales on hover; caption gradient with category + serif title. |
| `Moments` | `#moments` | Sand band between OurWork and DonateBlock: "Out in the Community" mosaic of `MOMENTS` (1 big tile + 4 small, captions on a gradient) + "See the full gallery" button. Added 2026-11-16; see [moments-section.md](../how-to/moments-section.md). | Tiles stagger in; hover zooms the photo (captions always visible, so nothing is hover-only). |
| `GetInvolved` | `#get-involved` | Pale-maroon band, 3 involvement routes as **photo cards** (`INVOLVEMENT.image`), icon badge on the photo's edge, outline CTAs. Photos added 2026-11-16. | Cards stagger in; hover zooms the photo. |
| `Transparency` | `#transparency` | 2-col: animated 89/7/4 budget bar (⚠️ placeholder figures) + legend + paragraph; `CHARITABLE_PURPOSE` statement + document download list. | Bar segments animate width 0→% sequentially (stagger 0.15s). |
| `Partners` | — | Row of six text-only supporter badges. | Fades in. |
| `Newsletter` | — | Maroon band, inline email capture. | Submits to a local "thanks" state (no backend yet). |

## Standalone page components

| Component | Used by | Job | Worth knowing |
| --- | --- | --- | --- |
| `PageHeader.astro` | every non-landing page | Shared eyebrow + title + lead band. | Keeps the standalone pages visually consistent with the landing sections. |
| `GalleryGrid.astro` | `/gallery` (once per album) | Renders a list of resolved photos as clickable tiles that feed the lightbox. | `dense` prop (albums with 7+ photos) gives tighter 4-across tiles. `<Image>` sets `width`/`height` explicitly — with only `widths`, the plain `src` fallback renders at the **source** size (~4000px). A photo whose file is missing renders a visible "Missing: …" tile instead of failing the build. |

`/gallery` itself does the data work in frontmatter (glob resolution, date
sort, the second larger render for the lightbox) and owns the `<dialog>` +
zoom/pan script. See [CHANGELOG.md](./CHANGELOG.md) → "Gallery: Highlights/
Archive grid" for the decisions behind it.

## Where the data comes from

All of it is in **`src/lib/content.ts`**: `MISSION`, `CHARITABLE_PURPOSE`,
`NAV_LINKS`, `IMPACT_STATS`, `PROGRAMS`, `DONATION_TIERS`, `FIELD_STORIES`,
`INVOLVEMENT`, `BUDGET_SEGMENTS`, `DOCUMENTS`, `PARTNERS`, `GALLERY_IMAGES`.
Sections are thin — they map over these arrays, so most content edits happen in
that one file.

`MISSION` and `CHARITABLE_PURPOSE` are the mission copy, shared across the
landing sections *and* the standalone pages (`/what-we-do`, `/history`) and the
JSON-LD in `BaseLayout.astro`. They derive from
[mission-and-programs.md](./mission-and-programs.md) — the official program
description, verbatim.

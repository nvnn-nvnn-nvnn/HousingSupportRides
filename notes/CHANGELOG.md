# Changelog

A running log of notable work. Most recent first. For *why* behind big
decisions, see [blog-cms-plan.md](./blog-cms-plan.md); for how-tos, see
[../how-to/](../how-to/).

## 2026-12-03

### Dark mode finished: toggle + polish (Devan built it)

All 7 exercises in `how-to/dark-mode-exercises.md` done. Reference:
[dark-mode.md](./dark-mode.md).

- **Override:** `:root[data-theme="dark"]` block, and the OS block became
  `:root:not([data-theme="light"])` so a "light" choice can switch off OS dark.
- **Head script** (`<script is:inline>` in BaseLayout `<head>`): restores
  `localStorage.theme` onto `<html>` before paint (no flash).
- **Navbar toggle:** Sun/Moon, 44px. State starts `null`; `useEffect([])` reads
  `data-theme`, else `matchMedia`. Click → `data-theme` + `localStorage` +
  `setTheme`.
- **theme-color** meta ×2 (light/dark), matching `--nav-bg`.
- **`--photo-filter`** token + one `main img` rule: photos at 92% in dark.
- **Traps hit and fixed along the way:** unclosed quotes in the head script;
  `currentTheme ? 'dark' : 'light'` (any non-empty word is truthy, so always
  dark) → compare with `===`; `theme && x ? a : b` showed the Moon while
  `null` (precedence) → brackets; reduced-motion check was inverted
  (`no-preference` → `transition: none`); `--accent-warm` briefly set to the
  near-black text color.
- **Known gaps** (in dark-mode.md): hero gets dimmed (`main img:not(#top img)`
  would fix), admin pages follow the OS only (no head script there), the
  address bar follows the OS, not the button.

### Givebutter donations confirmed working

Both values set in `src/lib/content.ts`; the Donate popup opens and works.
In dark mode the popup stays light (it's Givebutter's own window and can't be
themed). Accepted: payment popups normally look like the payment provider.

### Contrast fix: Donate/orange buttons

- White text on the orange `--accent-warm` was **2.81:1** (fails WCAG 4.5:1,
  even the 3:1 large-text rule). New token `--on-accent: hsl(20, 30%, 8%)`
  (near-black brown, **6.55:1**) in the light `:root` only, so it stays dark
  in both themes. Applied to every orange button: `Button.tsx` primary variant,
  DonateBlock, Newsletter, contact, transparency, volunteer, volunteer/apply.
- Dark mode: `--primary-band` brightened to `hsl(359, 70%, 35%)` (both dark
  blocks) so maroon bands stand out from the dark page (1.71 → 2.11:1). White
  text on it is still 8.39:1.
- Also added: smooth theme switch (`transition` on background-color, color,
  border-color for `*`, inside `prefers-reduced-motion: no-preference`).

## 2026-12-02

### Dark mode (follows the visitor's system setting)

Exercises 1 and 2 of [dark-mode-exercises.md](../how-to/dark-mode-exercises.md).
Devan started the dark block; Claude finished it on request. No toggle yet
(Exercises 3–5 are still open as a learning project).

- **Reverses "Light-only palette (committed)".** `global.css` now has a
  `@media (prefers-color-scheme: dark)` block after `:root` that overrides only
  the tokens that change: `--background`, `--foreground`, `--card`,
  `--muted-foreground`, `--border`, `--accent-soft`, `--primary`, `--nav-bg`,
  `--footer-bg`. Values are the guide's starter palette.
- **`color-scheme` left as Devan drafted it (trap E, Devan is reworking it):**
  `color-scheme: light` on `html` (in `@layer base`) plus
  `color-scheme: light dark` inside the dark block.
- **Trap C, maroon used two ways:** chose the guide's recommended option. In dark,
  `--primary` becomes `var(--primary-on-dark)` (lightened, ~7:1) so maroon
  *text* stays readable. New **`--primary-band`** (literal maroon, never
  overridden) for solid maroon *surfaces* with white text: Donate and Newsletter
  bands, LeadershipCard avatar, GalleryGrid empty tile, FormResult check icon,
  MediaPlaceholder, recovery-meetings button, apply-form step badge, and the
  admin buttons/tabs (AdminLayout, index, help, login, submissions, users).
  Decorative dots and lines (ImpactCounters, what-we-do) stay on `--primary`.
- **Trap A, footer:** new `--footer-bg` / `--footer-foreground`. The footer
  no longer borrows `--foreground` as its background.
- **Trap B, navbar:** new `--nav-bg` replaces the three hard-coded `#e5e5e5`
  (bar, scrolled bar, mobile menu). Menu-button hover is now
  `bg-[var(--foreground)]/5` instead of `bg-black/5`, so it shows in dark.
- Fixed in the first draft: dark `--foreground` was near-black (dark on dark),
  `--background` had no dark value, and `--primary-foreground` was darkened
  (would have put dark text on the maroon bands).
- **Light mode unchanged:** every new token's light value equals the color it
  replaced.
- Not done: `--rb-teal` is still mapped but undefined (trap H); no
  `theme-color` meta; photo dimming. Checked: `npm run build` passes. Not yet
  walked page by page in a browser.

### Gallery: one section per album

Asked for: "each gallery requires a dedicated folder", e.g. one for archive
photos, one for others.

- Each album already had its own photo folder
  (`src/assets/img/gallery/<album>/`). What changed is the page:
  `src/pages/gallery.astro` now shows **one section per album** (title, date,
  photo count, description, grid), newest first, instead of flattening every
  photo into Highlights (first 6) / Archive (rest).
- So "Archive", "Events 2026" etc. are just albums. The album **date** decides
  the order; give an Archive album an old date to keep it last.
- Albums with 7+ photos use the denser 4-across grid. Empty albums are hidden.
  Each section has an `id` (the album slug), so `/gallery#recovery-highlights-2026`
  links straight to it.
- Removed `HIGHLIGHT_COUNT` from `content.ts`. The lightbox still steps through
  every photo on the page, album after album.
- Checked: build passes, 32 tiles across the 2 albums, 0 missing files.

### Admin: Links, Accounts, Help pages + Dashboard quick actions

- **`/admin/links`** (Devan built it): every service behind the site, one card each.
- **`/admin/accounts`**: who owns each service, plan, renewal date; "critical"
  marks the ones that take the site down if they lapse. Owner emails and the
  domain renewal date are marked **Fill in**.
- **`/admin/help`**: step-by-step everyday tasks with "Go" buttons, plus an
  "If something goes wrong" table.
- **Dashboard**: quick-action buttons (Write a post, Add gallery photos, Read
  messages, Help). Fixed the outdated "asks for a GitHub login" text.
- Editor links use `/keystatic/...` in dev and `/keystatic/branch/main/...` live
  (`import.meta.env.DEV`), because Keystatic Cloud only deep-links with the branch.
- No passwords on any admin page, by design: they live in a shared password manager.
- How to add another: [how-to/admin-new-page.md](../how-to/admin-new-page.md).

### Gallery moved into the editor

Requested ASAP (lots of photos to add), so built rather than left as a
learning project.

- **Keystatic "Gallery" collection** (`keystatic.config.tsx`): one entry per
  album (title, date, description) with a list of photos (upload, required alt
  text, optional title + caption). Photos save into `src/assets/img/gallery/`
  (SETTING 3), so Astro still optimizes them: admins can upload phone photos.
- **`gallery` content collection** (`src/content.config.ts`): YAML albums,
  `image()` resolves each photo.
- **`src/pages/gallery.astro`** reads albums (newest first) and flattens them;
  page looks the same. `GALLERY_IMAGES` removed from `content.ts` (the
  `GalleryPhoto` type stays for `GalleryGrid`).
- **32 existing photos moved** into Keystatic's layout
  (`<album>/photos/<n>/image.jpg`) as two albums: *Picnic and Recovery
  Celebration* (Sept 5, 1 photo) and *Recovery Highlights* (Sept 20, 31
  photos). Same order on the page; 3 reviewed descriptions kept; the 29
  placeholders now have empty alt (page falls back to "Recovery Highlights,
  photo N") and can be fixed in the editor.
- **Bulk import:** `npm run gallery:add -- <folder> "Album" YYYY-MM-DD`
  (`scripts/gallery-add.mjs`): rotates, shrinks to ≤2400px, writes the album.
  Same title again = append. HEIC skipped.
- Checked: build passes, 32 tiles on `/gallery`, none missing; bulk import
  tested on 2 photos (then removed). **Not yet checked by hand in the editor
  UI**: open `/keystatic` → Gallery once to confirm albums load with photos.
- Guide: `how-to/gallery-editor.md`. `gallery-page.md` marked partly out of date.

## 2026-11-26

- New `notes/organization-summary-for-grants.md`: organization summary for
  grant research (programs, values, unconfirmed items, matching grant areas,
  what to gather). Linked from notes/README.md.
- New `how-to/admin-from-scratch.md`: the whole admin process in order
  (build the code A1–A10, live setup, Keystatic Cloud, hand-over), pointing
  to the detailed guide for each phase. Linked from how-to/README.md.
- `.env.example`: `BETTER_AUTH_URL` example corrected to the `www` address.
- `notes/todo-next-steps.md`: priority order after the admin launch added at
  the top; admin + Keystatic Cloud marked live.

## 2026-11-25

- `notes/admin-system.md` → plain-English answers: **"How does the editor
  work?"** Keystatic builds the form from the `schema`; line-by-line table of
  the `body: fields.mdx({…})` block; why images need both `directory` and
  `publicPath`; the save flow from typing to the live page.
- Decided: the user will build the remaining editor sections (meetings,
  gallery, FAQ, bios, homepage) themselves, as learning projects.

## 2026-11-24

### 🎉 Admin is live

- Admin sign-in works on `https://www.housingsupportrides.org/admin` (Phase 1 done).
- Admins invited in Keystatic Cloud. Each one must **accept the emailed
  invitation** before they can save posts; noted in the launch checklist.
- Still to do: the test post (Phase 3, Step 5) and the hand-over (Phase 4).

### New learning project: click-to-enlarge photos in posts

- `how-to/post-lightbox-exercises.md`: 4 exercises + 1 stretch for making
  photos inside journal posts open in a lightbox (`<dialog>`, click, keyboard,
  prev/next). Not built: the user builds it. Linked from the how-to README.

### Plain-English answers documented

- `notes/admin-system.md`: new **"Plain-English answers"** section near the top,
  collecting the questions asked 2026-11-18 to 11-24: Better Auth is a library,
  not an outside product; what the cookie is (a ticket, not an "admin" flag);
  admin comes from account creation, not sign-in; what the middleware guards
  and lets through; the 7 server files; the `prerender = false` line; the 6
  database tables; the secret key.
- `how-to/admin-launch-checklist.md`: Phase 1 now opens with a "What this phase
  does" box (3 steps + before/after), and the secret-key step explains what
  the key is, the exact command, and the rules.
- User progress (Phase 1): Turso database created, secret key made.
- **Keystatic Cloud turned on:** `KEYSTATIC_CLOUD_PROJECT = 'hsr-admin/housingsupportrides'` in
  `keystatic.config.tsx`, built and pushed (f6b65b1). Project URL set in
  Keystatic Cloud to `https://www.housingsupportrides.org` (no localhost needed:
  dev always uses local mode).
- ⚠️ The push revealed the GitHub repo **moved** to
  `nvnn-nvnn-nvnn/HousingSupportRides`. Pushes still work through GitHub's
  redirect. Old name still in the GitHub-mode fallback in keystatic.config.tsx
  and in the docs.
- Documented: "What is Keystatic?" and "How does admin:create make the password?"
  added to the plain-English answers in `notes/admin-system.md`;
  `how-to/keystatic-cloud.md` gained the **Project URLs** step (Step 1.5: www
  address only) and our project name; the checklist's Phase 3 is ticked up to the push,
  with a new item to check the Keystatic project is connected to the moved repo.
- **Local sign-in "not working" (diagnosed, not a bug):** the user's real
  account was created in Turso (`.env` filled in at the time). The dev server uses
  `local.db` (`.env` now commented out), which only had `techkage@proton.me`.
  5 failed tries also tripped the 1-minute sign-in lock. Documented in
  admin-system.md ("Why can't I sign in on localhost…") and as troubleshooting
  rows in admin-dashboard.md and admin-launch-checklist.md.
- **`keystatic.config.tsx` fully commented:** a plain-English comment on every
  block and setting (storage modes, the cloud spread, collections, each form
  field). The code is unchanged (verified by diff + build). The old repo name in
  the GitHub-mode fallback is flagged in a comment but not changed.
- Documented how `KEYSTATIC_CLOUD_PROJECT` works in production: admin-system.md
  (modes table + save flow) and keystatic-cloud.md → "How it works".
- New `notes/timeline.md`: one-page project history (Aug to Nov 2026, from git
  log + this changelog), an admin-launch progress table, and what's ahead.
- Checklist Phase 1, the sign-in step: how passwords work (the temporary password
  is generated and printed once, then replaced via Set password with 12+
  characters; no reset email, so another admin resets it).

## 2026-11-23

### Learning: storing another form + admin API routes

- New `how-to/forms-and-admin-routes.md` (in the 📘 Learning section). Nothing
  was built; it's for the user to follow.
  - **Example 1:** store a "Partner With Us" form. It maps every place the
    form names are hard-coded: `STORED_FORMS` (core.ts), `countSubmissions`
    (submissions.ts), `storeAs`/`storeCopy` (web3forms.ts), the
    admin/submissions tabs, the admin/index count cards. No schema change is
    needed.
  - **Example 2:** an admin-only `GET /api/admin/export.csv` route, with CSV
    injection escaping and `cache-control: no-store`.
  - A security checklist for any admin route (GET only for reads, because the
    session cookie is `SameSite=Lax`, confirmed in Better Auth's source), plus
    3 exercises.
- `notes/admin-system.md` got plain-English rewrites: "public pages", the
  flyer/front-desk analogy, Walkthrough 4 (where admins come from), and a
  piece-by-piece breakdown of Better Auth's `UNAUTHORIZED` line.

## 2026-11-18

### Learning section + dark mode project

- New **📘 Learning** section in `how-to/README.md`, grouping the guided
  projects (dark mode, slideshows).
- New `how-to/dark-mode-exercises.md`: 7 exercises the user will program
  themselves. Nothing was built. It covers dark tokens via
  `prefers-color-scheme`, a bug hunt, a `data-theme` override, a no-flash
  `is:inline` head script, the Navbar toggle, polish, and shipping.
- The bug hunt lists the traps actually found in the code:
  - `Footer.tsx` uses `--foreground` as its background, so it would turn light.
  - `Navbar.tsx` hard-codes `#e5e5e5` in three places.
  - `--primary` is used both as text and as band background (Support Us,
    Newsletter, admin buttons), so it needs splitting.
  - Shadows are hard-coded `rgba`.
  - No `color-scheme` is set.
  - `/admin` shares `global.css`.
- Found while auditing, not fixed: `global.css` maps `--color-rb-teal` to
  `--rb-teal`, which is never defined. It's left as bonus trap H in the exercises.
- Reverses the "Light-only palette (committed)" comment in `global.css` once
  built. The exercises tell the builder to update it.


### Domain is live, so the checklist and site address were updated

- Checked the live site: `housingsupportrides.org` redirects (308) to
  **`https://www.housingsupportrides.org`**, served by Vercel. `/admin` there
  says "not configured yet", as expected before Phase 1.
- `admin-launch-checklist.md`: domain step ticked, and `BETTER_AUTH_URL` is now
  spelled out as the `www` address (not vercel.app, not the bare domain).
  Phase 0's address is filled in.
- `astro.config.mjs`: `site` changed to the `www` address, so the sitemap,
  RSS and canonical links no longer point at a redirect.
- `astro.config.mjs`: the sitemap no longer lists `/admin/*` (it listed four
  admin pages, including the sign-in page). `/keystatic` and `/api` are
  filtered too. The pages were already protected by the middleware. This
  only stops advertising them.
- Guides brought up to date with the live domain: `admin-dashboard.md`
  (`BETTER_AUTH_URL` example is now the `www` address), `newsletter.md` (domain
  marked live, RSS URL), `form-spam-protection.md` (add the `www` hostname to
  Turnstile), and the deploying.md status row in `how-to/README.md`.

## 2026-11-16

### More photos, better sign-up and contact forms

Goal: make the site as visual as possible and show what the organization has
actually done. Full guide: [moments-section.md](../how-to/moments-section.md).

- **Homepage, "Out in the Community"** (new `Moments.tsx`, between How We Help
  and Support Us): a mosaic of 5 photos (crew, polar plunge, yard cleanup,
  celebration, room setup) with captions and a "See the full gallery" button.
  Data: `MOMENTS` in `content.ts`. Captions describe only what's visible;
  real event names are still to confirm.
- **Homepage, "Three Ways to Help":** icon cards became photo cards (icon badge
  on the photo's edge). `INVOLVEMENT` gained `image` + `alt`.
- **Photo page headers:** `PageHeader.astro` takes an optional `image` (and
  `focal`). Used on /volunteer, the three role pages, /volunteer/apply and
  /contact. Without `image`, the old plain header is unchanged.
- **/volunteer:** photo role cards + a "Not sure which fits?" band to the form.
- **/volunteer/apply:** the form is a card. Roles are clickable icon tiles
  (still real checkboxes, same `name`/`value`, so emails and
  /admin/submissions are unchanged). A photo + "What happens next" (3 steps)
  sits beside it, sticky on desktop and below the form on phones.
- **/contact:** form in a card, icon rows for phone/email/address, a photo
  linking to the sign-up form.
  - **Bug fixed:** a stray `http://127.0.0.1:4321` had been pasted after
    `eyebrow="Get in Touch"` in the page header.
- **New script:** `npm run img -- <photo> <out> <shape> <widths> [anchor]`
  (`scripts/optimize-image.mjs`), which crops and shrinks a photo the same way the
  hero/support photos were made.
- **Photos:** 16 new files, 35–195 KB each, in `public/img/headers/`,
  `cards/`, `moments/` and `forms/`. All from the gallery (releases signed).
- **Verified:** `npm run build` passes. Screenshots at 1280px and 390px for the
  homepage, /volunteer, /volunteer/apply and /contact: no horizontal scroll, no
  JS errors, `?role=` pre-ticks the right tile.
- **Not changed, flagged:** "Mileage is covered" still appears on the homepage
  driver card and /volunteer, but become-a-driver.astro says reimbursement
  isn't confirmed yet. See todo.

## 2026-11-12

### Support Us: photo slideshow beside the Donate button

The homepage's maroon "Support Us" block was a centred column of text and one
button. It's now two columns: photos left, the message and Donate right.

- **Layout:** one column below 1024px (photos on top, then text), two equal
  columns from `lg:` up. The Donate button is full width on phones and natural
  width from `sm:`.
- **Slideshow:** `SupportSlideshow` in `DonateBlock.tsx`, showing
  `SUPPORT_IMAGES` from `content.ts`.
  - 5 gallery photos chosen for people helping or achieving: kitchen group,
    outdoor setup, certificates, hall setup, hallway group. The bookstore photo
    was left out because of the store's logo.
  - A 4:3 frame at every size, with files pre-cropped to 4:3 at 1200 and 800
    wide (30–175 KB each) in `public/img/support/`.
  - A 1s crossfade, plus a slow 110%→100% zoom (6.5s, longer than the 5s
    slide) on the photo that's showing.
  - Dots, Pause, and hover pause. Reduced-motion visitors get no zoom and start
    paused.
- **"Where your gift goes":** three points from the program descriptions, with
  no dollar figures, because `DONATION_TIERS` aren't verified.
- **Shared hook:** `src/hooks/useSlideshow.ts`. The hero's slideshow logic moved
  out of `Hero.tsx`, so both sections use it. It adds `togglePlaying` (Play
  clears the hover hold) and `reduced`. This is Slideshow Exercise 2's
  solution, now marked done in the exercises.
- **Bug fixed:** the "GIVE" label above the heading was invisible, maroon on
  maroon. `.eyebrow` in `global.css` is unlayered CSS, so it beats Tailwind's
  `text-*` classes. Its color is now set inline. Any `.eyebrow` on a dark
  background has the same trap.
- **Verified:**
  - `npm run build` passes, with no type errors in the changed files.
  - Screenshots at 1280px and 390px: correct layout, no horizontal scroll.
  - Slides advance, and phones load the 800px files.
  - The hero still advances after the refactor.
- **Docs:** new [../how-to/support-section.md](../how-to/support-section.md).
  Updated: hero-carousel.md (the hook's new home), slideshow-exercises.md,
  the how-to index, component-responsibilities, folder-structure.
- ⚠️ **Open:** photo consent for these five as well.

## 2026-11-10

### Keystatic: image upload buttons for journal posts

The journal cover field used to be a text box. Editors had to copy a file
into `public/` by hand and type its path, which Keystatic Cloud editors can't
do at all.

- **Cover** is now `fields.image`, with a Choose file button and a preview.
  It saves to `public/img/journal/<slug>/cover.<ext>`.
- **Body** images: the MDX editor's image button saves to
  `public/img/journal/<original-filename>`.
- The folder and URL are set once in `keystatic.config.tsx`
  (`JOURNAL_IMAGE_DIR` / `JOURNAL_IMAGE_URL`). They must change together.
- **No other code changed.** The field still stores a plain URL string, so
  `content.config.ts` and the post pages work as before.
- **Not resized:** files in `public/` are served as uploaded. The field
  descriptions tell editors to resize to about 1600px / under 500 KB first.
  Moving uploads to `src/assets/` with Astro's `image()` would automate this,
  but is a bigger change.
- **Picnic post migrated:** its cover is now
  `/img/journal/recovery-picnic-2026/cover.jpg`, a 670 KB optimized copy, so
  Keystatic recognizes it. `public/img/cover.jpg` stays (gallery,
  `FIELD_STORIES`).
- **Tested locally:** the existing cover previews, a test upload replaced the
  file and kept the path (then reverted), and the build serves it on
  `/journal` and the post page. Not tested: body uploads, live-site uploads.
- **Docs:** full explanation in
  [../how-to/writing-a-post.md](../how-to/writing-a-post.md) → "Adding
  images", covering editor steps, resizing, where files go, local vs. live
  saving, and how it works. `using-the-admin.md` is updated to match.

### Decision: stay on Turso, not Supabase

Considered moving the admin database to Supabase before launch, and decided
against it. The main reasons:
- Supabase's free plan pauses idle projects. This admin area is used rarely,
  so it would often be asleep, blocking sign-in and the saving of submissions.
- The code is already built and tested on Turso.
- Only Supabase's plain Postgres would be used.

There was no data to move, because production hadn't been set up. The full
reasoning, when to reconsider, and the switching checklist (including the
`createdAt` → `BIGINT` trap) are in [admin-system.md](./admin-system.md) →
"Why Turso and not Supabase".

### Local `/admin` returned 500 `BetterAuthError`: empty `local.db`

- **Symptom:** `http://127.0.0.1:4321/admin/users` (and every other admin
  page) showed a blank 500 titled `BetterAuthError`.
- **Cause:** `local.db` was 0 bytes, so the auth tables had never been
  created on this machine. The production-only "not configured" check
  doesn't cover dev.
- **Fix:** ran `npm run db:migrate` (local file only, no `.env` present), then
  restarted the dev server. The old process still returned 500 after
  migrating. Now `/admin/users` redirects to `/admin/login` as it should.
- **Local admin created afterwards:** `techkage@proton.me` (display name
  "Techkage"), via `npm run admin:create`, in `local.db` only. Checked that
  sign-in works and `/admin/users` loads.
  - ⚠️ The temporary password was shown in a chat session, so treat it as
    exposed. Change it under Admins → "Set password".
  - Production has **no** admins yet. Run `admin:create` again against Turso
    once it exists.
  - The display name was a placeholder, because the script requires one. There
    is no rename in the UI, so a different name means removing the account and
    creating it again.
- **Docs:** new "Running it on your own computer" section in
  [admin-system.md](./admin-system.md), and a troubleshooting row in
  [../how-to/admin-dashboard.md](../how-to/admin-dashboard.md).

## 2026-11-09

### Hero carousel: five photos, crossfading every 6 seconds

The homepage hero now cycles through five community photos instead of one.

- **Photos:** the existing group cover, then gallery shots 024720 ("Recovery
  Is Everywhere" banner), 024724 (group on steps), 024705 (yellow backdrop)
  and 024715 (event hall).
  - Chosen from a contact sheet of the gallery, then checked in the 4:5 phone
    crop. All five keep their subjects.
  - Left out: the baptism photos and the single-person portraits.
- **List:** `HERO_IMAGES` in `src/lib/content.ts`. Each entry is a base path
  with alt text and an optional `focal`. `HERO_IMAGE` is still exported and
  now points at the first photo.
- **Files:** `public/img/hero/hero-N-1920.jpg` and `-1080.jpg`, made with
  sharp (quality 72, mozjpeg). The `srcset` serves the 1080 file on phones.
  - The first photo is now 208 KB on phones. It used to be the 2 MB
    `cover.jpg`, which stays in place for the gallery and field stories.
- **Crossfade:** CSS opacity on stacked `<img>`s, not `AnimatePresence` as
  the guide had planned. Under `AnimatePresence`, a slide's file only starts
  downloading when the slide mounts, so it would fade in black.
- **Loading:** slides 2–5 mount after `window.load`, so they don't compete
  with the first photo, which is the LCP image (`fetchpriority="high"`).
- **Controls:** dots and a Pause/Play button, top-right and clear of the
  headline.
  - Hovering pauses the slideshow, and clicking Play clears that hover hold.
    Without that, Play did nothing while the mouse was still over the hero.
  - Reduced-motion users start paused.
  - Covers WCAG 2.2.2, since phones have no hover.
  - Hidden slides are `aria-hidden`.
- **Verified:** `npm run build` passes. Tested the built output with headless
  Chrome at 1440px and 390px: slides advance, the right file size loads, no
  failed requests.
  - The running dev server had a stale Vite dependency cache (504 "Outdated
    Optimize Dep"), so the homepage didn't hydrate there. Not caused by this
    change; restarting `npm run dev` fixes it.
- ⚠️ **Open:** photo consent for front-page use, and review of the alt text,
  which was written from what's visible in each photo.
- **Docs:**
  - [../how-to/hero-carousel.md](../how-to/hero-carousel.md) is rewritten to
    match the built code: adding/swapping a photo, how the five parts work, a
    gotchas table. The outdated `AnimatePresence` plan is gone, and the reason
    it was dropped is kept.
  - New [../how-to/slideshow-exercises.md](../how-to/slideshow-exercises.md):
    six graded exercises with hints, self-checks and collapsed solutions.
    Topics: a shared `useSlideshow` hook, homepage testimonials, a `/gallery`
    highlights slideshow (Astro → React boundary), progress bar + arrow keys,
    swipe. **None of it is built.** The exercises are for practice.
  - Updated: how-to index, notes README, todo-next-steps.

## 2026-11-08

### Keystatic Cloud, so staff can edit posts without GitHub

Staff need to edit blog posts on the live site, and most don't have GitHub
accounts. In GitHub mode Keystatic needs one per editor. Keystatic Cloud
replaces that with emailed invites, and Keystatic's GitHub App makes the
commits on their behalf.

- `keystatic.config.tsx`: new `KEYSTATIC_CLOUD_PROJECT` constant
  (`team/project`).
  - Dev is always `local`.
  - Production uses `cloud` when the constant is set and falls back to
    `github` when it's empty.
- **Empty by default, on purpose.** The Cloud project doesn't exist yet. With
  the GitHub fallback, deploying this change breaks nothing. Pasting the
  project name is the only switch.
- The project name isn't a secret (Cloud's own sign-in protects it), so it
  lives in code, not an env var. That also avoids a client-side
  `PUBLIC_` variable.
- Cloud sign-in returns to `/keystatic/cloud/oauth/callback`. That path is
  under the admin gate and works because the editor is already signed in to
  `/admin`.
  - Result: two logins, admin first, then Keystatic Cloud.
  - Removing someone from `/admin/users` cuts editor access through the site.
    Remove them from the Cloud team too.
- **Roles:** decided to stay **admins only** for now. Everyone in
  `/admin/users` is a full admin. Better Auth's access control can add
  Staff/Editor levels later.
- ⚠️ Cloud's free plan covers 3 users.
- Verified: the build passes with the constant empty, and the cloud branch
  type-checks with a value set.
- New guide: [../how-to/keystatic-cloud.md](../how-to/keystatic-cloud.md).
  Updated: how-to index, admin-dashboard.md Part 4, admin-accounts.md,
  deploying.md, todo-next-steps, notes README.

## 2026-11-05

### Security: Astro 7.2.0 → 7.3.8, unused Node adapter removed

`npm audit` after the admin work flagged **Astro itself** as critical. None of
the new auth packages (better-auth, @libsql/*, kysely) had any advisories.

| Astro advisory | Applied here? | Fixed in |
| --- | --- | --- |
| **Critical** — RCE through AVIF image optimization | Low risk (no remote images, so it would need a malicious file committed to the repo) | 7.2.8 |
| Auth bypass via missing path-segment check on `base` | **No** — no `base` configured | 7.2.4 |
| XSS via unescaped `<script>`/`<style>` in JSX/MDX | Yes — journal posts are MDX | 7.3.2 |
| CSS injection in View Transitions (low) | Not used | after 7.3.2 |

- **Why 7.3.8 and not the latest 7.4.7:** ⚠️ Astro 7.4.2+ requires
  **Node ≥ 22.23.4**, and this machine runs 22.19.0. 7.4.7 was installed first
  and the build **failed** — while a stale `dist/` made the post-build checks
  look green. Caught only by cleaning `dist/` and reading the real exit code.
  7.3.x needs Node ≥ 22.12 and already contains all four fixes.
- **Pinned as `~7.3.8`** (patch updates only), so a fresh `npm install` can't
  jump to 7.4 and break the build on older Node. To move to 7.4: upgrade Node
  to the latest 22.x locally **and confirm Vercel's Node version** first.
- `@astrojs/vercel` 11.0.9 → 11.0.20 and `@astrojs/sitemap` → 3.7.4 (patch).
- **Removed `@astrojs/node`.** It was a leftover dependency — the config uses
  the Vercel adapter, and the DEPLOY warning says never to use Node on Vercel —
  but it still carried its own high-severity advisory.
- `@astrojs/react` (6 → 7) and `@astrojs/mdx` (7 → 8) left alone: major bumps.
- **Result:** 24 → 10 production advisories, **0 critical**, Astro clean.
  Remaining highs are build tooling (ReDoS/DoS in Vercel's route matching,
  brace-expansion, js-yaml — no fix within the adapter's major) and a
  paste-XSS in Keystatic's editor that needs an admin to paste hostile content
  into their own editor. None is in the login path.
- Admin feature re-verified on 7.3.8: 29/29 end-to-end checks.

## 2026-11-04

### Admin dashboard: sign-in, submissions, admin management

Staff sign in at `/admin` with email and password. Built on **Better Auth**
(self-hosted library) + its admin plugin, with **Turso/libSQL** storage — a
local file in dev, a hosted database in production. Full guide:
[../how-to/admin-dashboard.md](../how-to/admin-dashboard.md).

- **Pages:** `/admin` (counts + recent), `/admin/submissions` (filter, delete),
  `/admin/users` (add, remove, set password, sign out everywhere), and
  `/keystatic` now gated behind the same login.
- **Contact and volunteer forms save a copy** to the database — but only after
  Web3Forms confirms the email, so the dashboard never shows a submission the
  org didn't receive. Email stays the record of truth; storage failures are
  silent to the visitor.
- **Concern reports are deliberately NOT stored.** They're routed to a board
  member so a complaint can't land in front of the staff member it concerns. A
  dashboard every admin reads would undo that.
- **Everything initializes lazily.** Middleware also runs while static pages
  build, so opening the database at import would make a missing `DATABASE_URL`
  fail the whole build. Verified: the site builds with zero env vars set, and
  `/admin` returns "not configured" instead.
- **Rate limits use the database, not memory.** Better Auth's default memory
  store resets per Vercel serverless instance, which barely slows a
  password-guessing script.
- **No public sign-up.** The first admin comes from `npm run admin:create`,
  which works because Better Auth's admin plugin allows `createUser` as a
  direct server call with no request attached, while rejecting it over HTTP
  without an admin session — confirmed in the installed source.
- **Secrets via `astro:env` with `access: 'secret'`,** so they're read at
  runtime and never inlined into the build.
- **Verified end to end:** 28 checks plus CSRF. Notably, 3 checks first failed
  with 403 — the test script omitted `Origin` headers and Astro's built-in
  `checkOrigin` rejected them. A foreign-origin request carrying a valid admin
  cookie also gets 403. That's the CSRF layer working; don't disable it.
- **Prerender trap verified clear:** no admin page appears as HTML in
  `dist/client`.
- **Not done — needs you:** a Turso database and four Vercel env vars. Until
  then production `/admin` is inert. See todo-next-steps.md § 8.
- Updated `how-to/admin-accounts.md` with a banner pointing here; its earlier
  "nothing is wired in" line is no longer true.

## 2026-09-22

### how-to/ index reorganized

The folder had grown to 12 guides listed in one flat table in the order they
happened to be written. [../how-to/README.md](../how-to/README.md) now leads
with an **"I want to…"** lookup, then groups the guides by area (everyday
content · photos & media · forms & email · launch & operations).

- **Added a built-vs-planned status table**, which is the part that actually
  saves time. Four guides document features that **don't exist yet** —
  newsletter, spam protection, hero carousel, admin accounts — and nothing
  previously distinguished them from guides describing working code. Following
  one and hunting for the implementation is a guaranteed waste of an hour.
- **Files stayed flat rather than moving into subfolders.** The guides
  cross-link each other heavily; relocating them would break those links for no
  gain at this count. The grouping lives in the index.
- Verified every link resolves and every status claim against the code —
  arrow-key lightbox nav is real, gallery scroll-reveal genuinely isn't.

### Gallery archive restored, first journal post published

Two things that looked broken but were switched off on purpose.

- **The Archive wasn't missing, it was empty.** 29 of the 32 `GALLERY_IMAGES`
  entries were commented out, leaving 3 — and since `gallery.astro` does
  `photos.slice(0, HIGHLIGHT_COUNT)` with `HIGHLIGHT_COUNT = 6`, all 3 landed in
  Highlights and `slice(6)` returned nothing. The Archive block renders only
  when `archive.length > 0`, so the whole section vanished with no error.
  Worth remembering: **that section silently disappears any time the active
  photo count drops to 6 or fewer.**
- **Photo releases confirmed signed** for everyone pictured (asked before
  restoring — the entries show identifiable faces at recovery events, and the
  code comment had flagged releases as a precondition). All 29 uncommented;
  gallery is back to 32 photos.
- ⚠️ **Alt text is still the generic `PLACEHOLDER_ALT` on those 29.** The
  accessibility gap the comment warned about is real and now shipping. Tracked
  in [todo-next-steps.md](./todo-next-steps.md) § 7; the in-file comment was
  rewritten to say what's still owed rather than why it was disabled.
- Side effect: `PLACEHOLDER_ALT` / `PLACEHOLDER_BLURB` were tripping
  `no-unused-vars` in oxlint. Now referenced, so lint is clean.
- **`recovery-picnic-2026.mdx` published** (`draft: true` → `false`). It builds
  to `/journal/recovery-picnic-2026` and appears in `rss.xml`.
  ⚠️ **The notes describing this post as a placeholder were wrong** — it's real,
  specific, bylined copy about the September 5 picnic at Western Hills Park.
  Corrected in `todo-next-steps.md`, which had it queued for replacement.

### Hero rebuilt for legibility

Acted on a review of the hero: too much text over the photo, a scrim that only
covered the bottom, and a mobile crop that squashed the image.

- **The org paragraph moved off the image** into `OurWork`, as the lead
  paragraph above `MISSION.purpose`. Body copy over a photo is hard to read at
  any overlay strength, and it was pushing Donate down the frame. The hero now
  carries headline → tagline → button → location line, and nothing else.
- **The scrim covers the whole frame now.** It was `bottom-0 h-3/4`, which left
  the top half bright — so nothing could be placed there and the upper edge of
  the text block sat on unpredictable background. Now a flat `bg-black/40` over
  everything, plus a bottom-weighted gradient on top of it: ~45% at the top,
  ~88% at the very bottom.
- **The tagline is no longer `--primary-on-dark`.** That light red was too low
  contrast over a busy photo; near-white carries the same emphasis and actually
  reads. Copy also changed to `Support · Transportation · Housing · Resources`.
- **Mobile is 4:5, not 4:3.** A 4:3 frame on a 390px phone is ~290px tall — a
  letterbox that wasted the photo and crammed the text. ⚠️ The taller crop
  needed `object-[50%_32%]`, because the default centre crop cut heads off in
  the narrower frame.
- Headline is bolder and larger (`clamp(32px, 7.5vw, 64px)`, was
  `clamp(22px, 6vw, 56px)`), the CTA is `size="lg"` and full-width on phones,
  and all white text carries a subtle shadow for the bright patches.
- **Scrim lightened after a first pass came out too dark.** Flat tint dropped
  40% → 20% and the gradient eased (~82% at the bottom, ~20% at the top, from
  ~88%/~45%). ⚠️ **Tune the gradient, not the flat tint** — the flat layer
  covers the whole frame, so raising it dulls the photo everywhere, which is
  exactly what went wrong the first time. Noted in the component.
- **CTA is now "Learn More" → `/what-we-do`, not "Donate".** A first-time
  visitor who doesn't yet know what HSR does isn't ready to give; `DonateBlock`
  still carries the ask further down the page.
- **[../how-to/hero-carousel.md](../how-to/hero-carousel.md) updated to match.**
  It was written against the old single-ratio hero and would have produced a
  broken carousel: Step 1 now covers both crops and the shifted mobile focal
  point, `HERO_IMAGES` gains a per-image `focal` field, and Step 3 warns that
  the slides must sit **beneath both scrim layers** — appending them after the
  scrims makes each new slide fade in over the darkening and strip the text of
  its background every six seconds.

### Navbar logo enlarged

Logo went from `h-12 md:h-14` to `h-16 md:h-20`; the header grew from a flat
76px to `h-[88px] md:h-[100px]` to hold it with ~10px of breathing room.

- ⚠️ **Three values must move together**, and the old code said so in a comment
  ("Header is 76px — don't exceed h-14"): the sticky header height, the mobile
  menu's header row (so the logo doesn't jump when the menu opens), and
  `scroll-padding-top` in `global.css`. Miss the last one and anchor links land
  with the target hidden behind the bar. `scroll-padding-top` needed a media
  query since it can't take a responsive utility.
- The comment in `Navbar.tsx` was updated to name all three, rather than left
  describing the old 76px constraint.

### Notes audit — found a false confirmation in the newsletter section

No code changed here; recording a finding. `sections/Newsletter.tsx` sets a
local `submitted` state and **discards the email address**, so the visitor is
told "check your inbox to confirm" and is subscribed to nothing. Logged as 🚨 in
[todo-next-steps.md](./todo-next-steps.md) § 3 — it must be wired or removed
before launch.

- **Worse than a visibly broken form**, because it reports success. Nobody
  reports it, so it can sit there indefinitely while quietly losing every
  signup.
- Also corrected [../how-to/newsletter.md](../how-to/newsletter.md), which had
  described building a signup component from scratch without noting that this
  one already exists and is already hydrated inside the landing island.

### Favicon switched to the new logo

`public/favicon.svg` (the old mark) is no longer referenced. `BaseLayout.astro`
now points at three PNGs generated from `public/newlogo.png` with sharp, which
is already a dependency via `astro:assets` — no install needed.

| File | Size | Purpose |
| --- | --- | --- |
| `favicon-32.png` | 32×32 | Browser tab |
| `favicon-192.png` | 192×192 | Android / high-DPI |
| `apple-touch-icon.png` | 180×180 | iOS home screen |

- **The apple-touch icon is flattened onto `--background` (#fbf8f2).** iOS
  composites transparency onto black for home-screen icons, so the transparent
  logo would have sat in a black square. The tab icons keep their alpha, which
  is what lets them work on light and dark tab bars.
- **Replaced the SVG link rather than adding to it.** Browsers prefer
  `type="image/svg+xml"` when it's offered, so leaving the old link in place
  would have kept serving the old mark everywhere.
- `public/favicon.svg` is still on disk, unreferenced. Safe to delete.
- ⚠️ **No SVG version of the new logo exists** — only `newlogo.png`. An SVG
  favicon would be sharper at every size and a fraction of the weight; it needs
  the original vector file, which a PNG can't be converted back into cleanly.

### Corrected the mailing address

Now **1351 3rd St E, Saint Paul, MN 55106**, replacing 917 Edmund Ave / 55104
everywhere it appeared: footer, contact page, and the `PostalAddress` in the
schema.org block in `BaseLayout.astro`.

- **The old address came from the NPI registry**, applied wholesale in the
  entry below dated earlier in this log. ⚠️ **The registry itself still says
  Edmund Ave.** Worth updating at source — grantors and donors verify against
  that record, and a mismatch between it and the site invites questions.
- **The structured data matters more than it looks.** `streetAddress` and
  `postalCode` in the schema block feed Google's knowledge panel and map
  results. Changing the visible footer but not the schema is the easy miss,
  and leaves search engines serving the wrong address indefinitely.
- **The earlier log entry was left as written.** It records what was true when
  the NPI record was applied; correcting history in place would hide that the
  address was ever wrong.

### Forms now show a real success screen

Submitting `/contact` or `/volunteer/apply` used to change one line of grey text
under the button. On a phone, with the button under your thumb, that line was
frequently off-screen — so the honest read of the old behavior is that a
successful send looked identical to a broken one. New
`components/common/FormResult.astro` replaces the whole form with a
confirmation panel instead. See [../how-to/form-feedback.md](../how-to/form-feedback.md).

- **Success and failure are deliberately asymmetric.** Success swaps the form
  out entirely; failure *keeps the form and everything typed into it* and shows
  a red banner. Resetting a long message because of a network blip costs us the
  enquiry — and the person is unlikely to type it twice.
- **The grid swap is free.** On `/contact` the form and the contact `<aside>`
  are grid siblings. Because both the form and the panel toggle via Tailwind's
  `hidden` (`display: none`), a hidden element creates no grid item, so the
  panel lands in exactly the column the form vacated. No layout code needed.
- **Focus moves to the panel** (`tabindex="-1"`, focused with
  `preventScroll`, then scrolled deliberately). Without it a keyboard or screen
  reader user is left focused on a submit button that no longer exists.
- **The success panel is Astro, not React.** It needs no interactivity of its
  own — `initWeb3Form` owns all of it — so there's no island and no hydration.
- **`--muted` does not exist.** Reached for it out of habit while building the
  panel; the surface token in `global.css` is `--card`.

## 2026-09-21

### Founder's letter on /history

Kong Meng Vang's letter, *Why I Founded Housing Support Rides*, now leads the
history page, verbatim, from `FOUNDER_LETTER` in `content.ts`. Source copy
appended to [mission-and-programs.md](./mission-and-programs.md).

- **Replaced an invented founding story.** The page's previous lead — people
  losing housing they had qualified for because they could not get to the
  appointment — was a placeholder written during the build, not anything he
  said. The real story is different: the organization grew out of his own
  recovery. A useful reminder that placeholder copy in a plausible voice is the
  hardest kind to spot later.
- **Pull quote** — "someone willing to walk beside me, not in front of me or
  behind me", lifted verbatim from paragraph two.
- **The meetings he names are linked, not retyped.** Hnub Zoo Recovery and HSR
  NA render from `RECOVERY_MEETINGS`, so the history page cannot drift from
  the meetings page.
- Leadership card now reads *Founder & Executive Director* and links back up to
  the letter.

Still open on this page: the timeline years (2023, 2024, "Today") remain
unverified or empty — the letter gives the why, not the when.

### Lightbox: arrow-key navigation

Left/right arrows now move between photos while the lightbox is open, across
both grids — `tiles` is `[...6 highlights, ...27 archive]` in DOM order, so it
behaves as one continuous gallery.

Built by following [../how-to/lightbox-navigation.md](../how-to/lightbox-navigation.md).
For how a photo reaches the dialog in the first place, see
[gallery-pipeline.md](./gallery-pipeline.md).

#### The shape

Two pieces of state and one entry point:

```
tiles     every [data-lightbox] button, in DOM order   — the list
current   index of the photo on screen                 — the bookmark
show(i)   the ONLY thing that assigns img.src
```

Clicks, arrow keys, and any prev/next buttons added later all call `show()`.
They differ only in which number they hand it. That is the whole design, and
it is why the key handler is two lines: it adds or subtracts one and trusts
`show()` to land somewhere valid.

`show()` and `open()` are deliberately separate — `open()` is `show()` plus
`dialog.showModal()`. Arrow keys need the first without the second, because
**`showModal()` throws `InvalidStateError` on an already-open dialog.**

#### Wrap, not clamp

```js
const n = tiles.length
i = (i + n) % n
```

Past the last photo you land on the first. Chosen over clamping because `tiles`
already spans a section boundary the user cannot see, so it is functioning as
one continuous sequence; asserting an endpoint that is invisible in the UI would
be arbitrary. Clamping would also mean disabling `#lb-prev`/`#lb-next` at the
ends — a button that silently does nothing is worse than either behaviour — so
it is not the one-liner it looks like.

Revisit this if a position indicator ("7 of 33") is ever added. Once people can
see where they are, silently teleporting them to the start reads as a bug.

⚠️ **The `+ n` is load-bearing, and this is the classic bug in this feature.**
JavaScript's `%` is *remainder*, not modulo — it keeps the sign of the left
operand, so `-1 % 33` is `-1`, not `32`. Without the `+ n`, pressing ← on the
first photo evaluates `tiles[-1]`, which is `undefined`, and the dialog goes
blank **with nothing in the console**. Test for it directly: open the first
photo, press ←, expect the last archive photo.

It also only survives being *one* step out of range, which is all the current
callers ever do. If something is added that can pass an arbitrary index — a
thumbnail strip, "press 5 for photo 5" — it needs the general form
`((i % n) + n) % n`.

#### Four bugs worth remembering, because three were silent

Found while wiring this up:

1. **A duplicate click handler.** The original inline `forEach` over
   `[data-lightbox]` was still present alongside the new `tiles.forEach`, so
   every tile had two listeners. Both fired: `open(i)` opened the dialog, then
   the old handler called `showModal()` on it again and threw. The *new* code
   looked broken when it was not. **When extracting logic into a function,
   delete the original in the same edit** — there is now only one
   `querySelectorAll('[data-lightbox]')` in the file, and that is the invariant
   to preserve.
2. **`dialog.modal()`** instead of `showModal()` — no such method.
3. **`querySelectorAll` without the `<HTMLButtonElement>` generic** returns
   `Element[]`, and `Element` has no `.dataset`, so `tile.dataset.src` will not
   typecheck. This script is TypeScript; the generic is not optional.
4. **`img.alt = tile.dataset.alt ?? ' '`** — a space, not an empty string.
   `alt=""` means "decorative, skip this"; `alt=" "` is a character some screen
   readers announce. Use `''`.

Only #2 produced a build error. The rest either failed at runtime or degraded
accessibility quietly.

#### Prev/next buttons — two traps found while wiring them

**Never call `addEventListener` inside another event handler.**

```js
// ✗ every keypress registers two MORE click listeners
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') show(current + 1)
  prevBtn?.addEventListener('click', () => show(current - 1))
  nextBtn?.addEventListener('click', () => show(current + 1))
})

// ✓ registered once, in the straight-line body of the script
document.addEventListener('keydown', (e) => { … })

prevBtn?.addEventListener('click', () => show(current - 1))
nextBtn?.addEventListener('click', () => show(current + 1))
```

The outer handler runs on every keypress, so the inner registrations pile up and
nothing removes them. After twenty arrow presses one click on › calls `show()`
twenty times and jumps twenty photos. It degrades as the visitor browses, which
makes it look intermittent rather than wrong.

The rule that prevents it: **`addEventListener` is setup, not behaviour.** It
belongs in code that runs exactly once. If it sits inside something that runs
repeatedly, it is a leak.

**`?.` on a missing element fails silently.** `prevBtn` and `nextBtn` were being
queried before the `#lb-prev` / `#lb-next` markup existed, so both were `null`,
the optional chain swallowed it, and nothing attached — no error, no buttons, no
clue. Worth remembering that `?.` converts a wiring mistake into silence; when a
control does nothing at all, check the element was actually found before reading
the handler.

Note that [../how-to/lightbox-navigation.md](../how-to/lightbox-navigation.md)
Step 6 claims the skeleton already contains `#lb-prev` and `#lb-next`. **It does
not** — the dialog shipped with only zoom-out, zoom-in, and close. The markup has
to be written as well as wired.

#### Where the buttons go, and why

Siblings of `#lb-viewport`, inside the `<div class="relative">` that is the
positioning context — **not** children of the viewport. The viewport owns the
pointerdown/move/up handlers for drag-panning and pinch-zoom, and a button
inside it would compete with them for the same gestures.

`h-11 w-11` (44px) rather than the `h-9 w-9` of the zoom controls: 44px is the
accepted minimum touch target, and these are the primary navigation affordance on
a phone, where there are no arrow keys at all.

The glyphs are `‹` and `›`, not `<` and `>`. Raw angle brackets in text confuse
the Astro template parser.

The handlers are one line each — `show(current ± 1)`, identical to the arrow
keys. No bounds checking, because `show()` normalizes. That is the payoff for
routing everything through one entry point: a third input method costs two lines.

#### The naming contract: an `id` does nothing by itself

Every control in the lightbox is wired in **three steps, across two files-worth
of context**, and all three have to agree on one string:

```
MARKUP                          SCRIPT
id="lb-prev"   ←── matched ──→  querySelector('#lb-prev')
                                       ↓
                                prevBtn.addEventListener('click', …)
```

1. **Name it** — `id="lb-prev"` in the markup.
2. **Find it** — `querySelector('#lb-prev')` in the script.
3. **Give it behaviour** — `addEventListener` on what came back.

An `id` is only a name tag. It grants no behaviour and creates no connection;
it is useful solely because something else goes looking for that exact string.
Writing the id and the handler without the lookup agreeing between them gets you
a button that renders perfectly and does nothing.

This bit once: the markup said `Ib-prev` (capital i) while the script queried
`#lb-prev` (lowercase L). In most fonts those are the same glyph.
`querySelector` returned `null`, `prevBtn?.addEventListener` shrugged, and there
was no error anywhere — **asking for an element that does not exist is not a
failure in the DOM, it just returns `null`.**

When a control does nothing at all, check step 2 before suspecting the handler:

```js
console.log(document.querySelector('#lb-prev'))   // null means the names differ
```

It is the same contract the tiles already use — `data-lightbox` names them,
`querySelectorAll('[data-lightbox]')` finds them (see
[gallery-pipeline.md](./gallery-pipeline.md) Stage 5). Markup names things; the
script finds them by name; the name is the interface. Rename one side and the
feature goes quiet, not loud.

⚠️ Related trap in the same family: `?.` is what converts this from a crash into
silence. It is the right operator here — the script must not explode on a page
without a lightbox — but it means a wiring mistake produces no signal at all.

#### Lightbox captions — title and blurb over the photo

`title` and `blurb` now reach the dialog. Previously they existed on the grid
tile and stopped there, while `content.ts:274` claimed the blurb was "also shown
in the lightbox" — a comment describing an intention that was never built.

Same three-step naming contract as everything else here, run twice:

| Step | Where |
| --- | --- |
| Emit | `data-title` / `data-blurb` on the tile button, `GalleryGrid.astro` |
| Receive | `#lb-title` / `#lb-blurb` inside a `<figcaption>` in the dialog |
| Connect | read `tile.dataset.title/.blurb` in `show()`, write with `textContent` |

#### Five decisions, and why each went the way it did

**Overlay, not stacked.** The caption sits on the bottom of the photo behind a
`bg-gradient-to-t from-black/90 via-black/60 to-transparent` scrim, rather than
in a strip below it. Stacking would force the image to give back height from the
dialog's `max-h-[92vh]`, which hurts most on a phone in landscape where there is
least to spare. The overlay also matches the Hero's existing treatment, so it
reads as part of the site rather than a bolt-on.

**It fades above 1×.** `render()` sets `opacity: 0` whenever `scale > MIN_ZOOM`.
Someone who has zoomed to 4× is examining a face, and a paragraph across the
bottom is in the way; back at fitted size the context is welcome again. One line,
in a function that already ran on every zoom change, so it cost nothing.

**`pointer-events-none` is load-bearing.** The caption overlays the viewport. A
drag beginning anywhere in the bottom strip would otherwise land on the caption
instead of `#lb-viewport`, and panning would die in that region — an
intermittent-feeling bug that depends on where the user happens to grab. The
property lets pointer events fall straight through.

**The text is written inside `onReady()`, not beside `img.src`.** `textContent`
is synchronous; the image download is not. Setting the caption early paints the
new words over the *outgoing* photo for as long as the new one takes to arrive.
Deferring to the same callback that runs `measureBase()` keeps words and picture
in step.

**`textContent`, never `innerHTML`.** These are plain strings out of
`content.ts`. `textContent` keeps them incapable of injecting markup, which
matters more once the copy is being edited by someone other than a developer.

#### Markup change worth knowing

`<div class="relative">` became `<figure class="relative m-0">`. `<figcaption>`
is only valid inside `<figure>`, and the pairing is what lets a screen reader
associate the words with the image rather than announcing them as unrelated
text. The `relative` class is unchanged — it is still the positioning context
that the controls, the ‹ › buttons and now the caption all resolve against.

#### Side effect worth keeping

The feature makes the placeholder copy impossible to ignore: every photo except
the three marked `// ✓ reviewed` now shows "Placeholder title / Placeholder
caption — replace with what is happening here" across the bottom of the image.
That is a useful kind of visible, and it is already tracked as a launch blocker
alongside the alt text in [todo-next-steps.md](./todo-next-steps.md) § 7.

### Journal reset: one real post instead of four invented ones

Deleted `a-ride-that-changed-everything.mdx`, `from-shelter-to-keys.mdx`,
`volunteer-drivers-who-show-up.mdx` and `testing.mdx`. The first three were
fabricated client narratives — named people ("James", "Maria") with invented
circumstances, published as though they were reporting. That is the worst
category of placeholder the site carried: a visitor had no way to tell they
were not real, and a nonprofit caught inventing client stories loses more than
it could ever gain from having them.

Replaced with a single post: `recovery-picnic-2026.mdx`, dated 2026-09-05, for
the Recovery Picnic. Its body is **prompts rather than prose** — "lead with a
person or a moment", "name the volunteers once you have confirmed each is happy
to be named" — so nothing in it can be mistaken for finished copy. Cover is
`/img/cover.jpg`, the same group photo as the hero and the first gallery entry.

To hide it while it is being written: `draft: true` in the frontmatter. Drafts
are filtered out of `/journal`, the post routes, and the RSS feed.

#### Knock-on: the home page linked to three of the deleted posts

`FIELD_STORIES` in `content.ts` carries a `slug` per card and the "Read the
story" link resolves to `/journal/<slug>`. Three of those slugs pointed at files
that no longer existed, so all three would have 404'd. Repointed to a single
entry for the picnic.

**That broke the layout, which is worth knowing about.** `FieldStories` is a
3-column mosaic where the feature card carries `md:col-span-2 lg:row-span-2`.
With one story, `col-span-2` inside a single-column grid creates an *implicit*
second column and leaves a visible gap where the other cards used to be — CSS
grid does not clamp a span to the columns you declared. The component now
branches on `FIELD_STORIES.length === 1`: one story renders as a plain
full-width card, more than one returns to the mosaic. Adding a second post
restores the original layout with no further edits.

The same trap applies anywhere a span is hard-coded against a variable-length
list. If a grid ever shows phantom columns, look for a `col-span` larger than
the number of items can fill.

⚠️ Two strings still hold placeholder copy for this post and **they have to be
written together**: the `excerpt` in the post's frontmatter, and the `blurb` in
`FIELD_STORIES`. They are separate values and nothing keeps them in sync.

⚠️ `/img/cover.jpg` is the unoptimized 2 MB / 4080×3072 file in `public/`. It is
now the hero image, the first gallery entry, the social card source **and** this
post's cover, so optimizing it pays off four times over. See
[todo-next-steps.md](./todo-next-steps.md) § 1.

### Questions outstanding with the Executive Director

Everything still placeholder on the site now needs an answer from someone other
than a developer. The full list was delivered in-session; the short version of
what is blocked and where:

| Placeholder | Lives in | Status |
| --- | --- | --- |
| 1,850 housed / 24,000 rides / 76 partners / 610 volunteers | `IMPACT_STATS` | invented |
| Programs 89% / Fundraising 7% / Admin 4% | `BUDGET_SEGMENTS` + prose in `Transparency.tsx` | invented |
| Six supporter names, one reading "United Way (placeholder)" | `PARTNERS` | invented |
| Annual Report · 990 · Audited Financials · Board | `DOCUMENTS` | listed, all links dead |
| $25 / $60 / $150 / $400 impact claims | `DONATION_TIERS` | uncosted guesses |
| Rides are free; service area is "Saint Paul and surrounding" | `faq.astro`, marked `// CONFIRM` | unsourced |
| 501(c)(3) status and EIN | FAQ + `DonateBlock.tsx` TODO | unverified, already claimed |
| 2024 and "Today" milestones; board members | `history.astro` | empty |
| ~29 gallery alt texts and captions | `GALLERY_IMAGES` | `PLACEHOLDER_ALT` |
| Photo releases for identifiable faces | not a code issue | unknown |

The founding story, founder background, dated milestones and named events are
the largest gap — the history page is the one grantmakers read, and it is
currently the weakest page on the site.

**Standing principle for all of the above: a missing number is safer than a
wrong one.** Where an answer does not come back, remove the claim rather than
leave the placeholder standing in for it.

#### Still open

- ✅ The ‹ › on-screen buttons are in. Touch users can now navigate; arrow keys
  work; there is no visible affordance for navigation, which is a discoverability
  gap on touch devices where there is no keyboard at all. **Swipe or visible
  buttons should land before launch** — right now a phone user cannot move
  between photos without closing and reopening the dialog.
- Arrows navigate regardless of zoom level, and `resetView()` fits the new
  photo. The alternative (pan while zoomed, navigate only at 1×) was rejected:
  it makes the arrow keys mean two different things depending on state the user
  cannot see.
- `Lightbox.astro` is still the unused second implementation. This work went
  into the live inline version in `gallery.astro`, so the two have now diverged
  further — the component does not have navigation. Either port it or delete it;
  leaving both is the confusing option.

## 2026-09-20

### Logo assets, the social card, and why there is no vector logo

**The new logo is a raster image. There is no vector version of it.**

Three SVG exports out of Illustrator were tried (`NewLogoSVG.svg`,
`NewLogoSVG2.svg`, `NewLogoSVG2-01/02.svg`) and all four contained zero vector
paths. The linked variants were 463 bytes and reduced, in full, to:

```xml
<image width="1254" height="1254" xlink:href="newlogo.png" />
```

That is Illustrator reporting that the `.ai` document holds one placed PNG on
the artboard and nothing else. The embedded variant was the same thing with the
PNG base64'd inline, which is why it weighed 2 MB. This was not an export-settings
mistake — there was no vector art to export. Getting a true vector means redrawing
the mark or obtaining the original design source.

**Do not put a wrapped-raster SVG on the site.** Shipping the embedded one would
have loaded 2 MB on every page (the logo is in both the navbar and the footer)
in place of the current 43 KB, for zero quality gain — it is still a fixed
1254×1254 raster either way. The linked ones would render as a blank box, since
the browser resolves `newlogo.png` relative to the SVG.

For contrast, the *old* logo files are genuine vectors: `public/logo.svg` is
14 KB with 20 real paths. That is what a true export looks like, and it is the
quickest way to tell the two apart.

#### What each logo file is now

| File | What it is |
| --- | --- |
| `public/newlogo.png` | 320×320, 43 KB. **What the site serves** — navbar and footer. |
| `assets/newlogo-1254.png` | 1254×1254, 1.5 MB, transparent. Extracted from the embedded SVG; the highest-resolution copy of the new logo that exists. Source file, not served. |
| `assets/newlogo.png` | 1254×1254, 1.5 MB. The original Illustrator placed the artboard. |
| `public/logo.svg`, `public/HSRBlackSVG.svg` | The **old** logo, as real vectors. Still referenced nowhere; kept for reference. |

320px is not a shortcut: the logo renders at 48–96 px, so it is already past what
a 2× retina screen asks for. The site is not worse for the logo being raster.

#### The social card

`public/img/social-card.jpg` — 1200×630, 57 KB, the logo centred on the site's
ivory (`#fbf8f2`), generated from `assets/newlogo-1254.png` with sharp. Wired in
`BaseLayout.astro` as the default `ogImage`, so every page has a share image
without passing anything; a journal post can still override it with its cover.

Three constraints worth remembering if you regenerate it:

- **1200×630.** Facebook will not draw the large banner card much below ~600 px
  wide — it falls back to a small square thumbnail — and `twitter:card` is set to
  `summary_large_image`, which crops to roughly 2:1. A square logo loses its top
  and bottom.
- **Opaque, and a raster.** Transparent PNGs get composited onto each platform's
  own background and they disagree (Slack and Discord dark, Facebook white), so a
  logo tuned for one looks wrong on the other. And **SVG is rejected everywhere**
  for `og:image` — that was the original reason the SVG hunt was a dead end.
- **The URL must be absolute.** `new URL(ogImage, Astro.site)` handles that, which
  makes `site` in `astro.config.mjs` load-bearing for social previews, not just
  for the sitemap.

#### ⚠️ The logo and the site are different brands

The new logo is **navy blue and gold**. The entire site palette is **maroon** —
`--primary: #7f1416`, and the comment beside it in `global.css` still reads
"brand maroon (from logo)", which was true of the *old* logo and is not true of
this one. Nothing is broken, but a visitor sees a navy logo sitting on maroon
buttons and maroon section bands.

That is a decision, not a bug, and it is worth making deliberately before launch:
either restate the site palette around the logo's navy and gold, or accept the
mismatch, or revisit the logo. Whichever way it goes, fix the misleading comment
on `global.css` line 11.


### Program sections get their own "contact us" buttons

`/what-we-do` now ends each of the two formal program sections with an outline
CTA to `/contact`:

| Section | Button |
| --- | --- |
| Housing Support Program | Request housing support → |
| Transportation Support Program | Request a ride → |

Labels are per-program rather than a generic "Contact us," because someone who
has just finished reading what a program covers is at the moment of deciding
whether to ask for *that* thing. The label is set in the local `programs` array
in `what-we-do.astro`, **after** the `...DOC` spread so a future
`PROGRAM_DESCRIPTION` key named `cta` can't silently clobber it.

Community Support & Resource Navigation deliberately has no button — it is a
navigation/referral service rather than something you apply for, and the
page-level CTA below it already covers the general case.

**Not done:** the contact form has no topic field, so the buttons can't prefill
what the person is asking about (the volunteer form's `?role=` pattern has no
equivalent here). Adding a topic `<select>` to `contact.astro` and passing
`?topic=housing` / `?topic=rides` would let staff triage incoming messages
without reading each one first. Worth doing if inbound volume grows.

### Footer now leads with the badge; the old lockup kept as a colophon mark

`Footer.tsx` brand column renders `/newlogo.png` at `h-28`. The badge carries
its own gold rim and light interior, so it needs no filter on the near-black
footer (`--foreground`, `hsl(0, 10%, 15%)`).

**The old `logo.svg` stayed on the page, moved to the bottom strip** beside the
copyright line, at `h-9` with `opacity-50` and
`[filter:brightness(0)_invert(1)]`.

Two reasons for that treatment rather than dropping it in as-is:

- **Contrast.** `logo.svg` is maroon (`#7F1416` / `#7A121B`) plus off-white
  (`#F1F2F2`). At `h-9` on a near-black background the maroon portions would
  read as broken fragments. Flattening it to white keeps the shape legible;
  the opacity keeps it subordinate to the badge above.
- **Hierarchy.** Badge as the identity, original lockup as the colophon mark —
  a normal way to retain a legacy mark without implying two active brands.

It carries `alt=""` and `aria-hidden="true"`: the copyright line immediately
beside it already says "Housing Support Rides, Inc.", so a real alt would make
a screen reader announce the organization twice in a row.

Logo usage now: **navbar + footer brand = new badge; footer colophon =
`logo.svg`; `HSRBlackSVG.svg` = retained in `public/`, unreferenced.**

### New page: `/recovery-meetings` — weekly recovery meetings

Real, time-sensitive information supplied by the user: two standing weekly
meetings HSR hosts. New `src/pages/recovery-meetings.astro`, data in
`RECOVERY_MEETINGS` / `RECOVERY_CLOSING` in `content.ts`, and a `Meetings`
entry added to `NAV_LINKS` (second position, right after "What We Do").

| | Hnub Zoo Recovery | HSR Narcotics Anonymous |
| --- | --- | --- |
| Type | All Recovery | Narcotics Anonymous |
| When | Mondays, 5:30 PM | Saturdays, 6:30 PM |
| Where | 1440 Arcade Street, St. Paul, MN 55106 | 3207 Central Avenue NE, Minneapolis, MN 55418 |

**The layout is deliberately boring, and that's the point.** Someone may open
this page in a bad moment, so: day/time/address sit *above* the descriptive
prose on every card, nothing is behind an accordion or tab, and the address is
a tap-to-navigate Google Maps link rather than text to copy out. If you edit
the page, keep that order.

**Nav label is "Meetings," not "Recovery Meetings."** The desktop nav renders at
`lg:` with `gap-8` inside a 1200px container and now carries nine items; the
longer label risked overflow. "Meetings" is also the word people in recovery
actually use. The page's own `<h1>` is explicit, so nothing is lost for someone
who lands from search.

⚠️ **One unverified claim, marked `CONFIRM` in the page.** The "Need a ride to
a meeting?" block offers transportation to the meetings. Rides to recovery
meetings are **not** named in
[mission-and-programs.md](./mission-and-programs.md), which lists medical,
housing, employment, benefit and food appointments. HSR hosts these meetings so
it's plausible, and the wording is hedged ("we will do what we can") rather than
a guarantee — but confirm with the director or delete the block.

#### Not done, deliberately

- **No crisis-line information.** A page about addiction, mental health, grief
  and trauma is a reasonable place for the 988 Suicide & Crisis Lifeline, but
  what safety resources a nonprofit publishes is the organization's call, not a
  default. Offered to the user; not added.
- **No `Event` structured data.** Recurring-event schema would make these
  meetings eligible for rich results when people search for meetings nearby —
  worth considering given the page's purpose. The site already emits NGO schema
  in `BaseLayout.astro`, so the pattern exists.
- **No footer link.** The footer's "Programs" column maps every label to
  `/#our-work` rather than to real routes, so adding one entry properly would
  mean restructuring that column.

### Navbar logo swapped to the new circular badge (old logo kept)

`Navbar.tsx` now renders `/newlogo.png` — the circular navy-and-gold badge
(hands forming a heart over a house and a van, "PEOPLE · TRANSPORT · HOUSING ·
BRIGHTER TOMORROWS" around the rim). **The old logo was not removed**: the
footer still renders `logo.svg`, and `HSRBlackSVG.svg` remains in `public/`
and still ships, just unreferenced.

Where the files ended up:

| File | Role |
| --- | --- |
| `assets/newlogo.png` | 1254×1254 master, **not served** — lives with the other brand masters |
| `public/newlogo.png` | 320×320, 43 KB — what the site actually loads |
| `public/logo.svg` | old logo, still used by the footer |
| `public/HSRBlackSVG.svg` | old navbar logo, retained, no longer referenced |

**It was in the gallery — and was being rendered as one of the photos.** The
file sat at `src/assets/img/gallery/`, inside the gallery's `import.meta.glob`
path, and `GALLERY_IMAGES` had a real entry for it (committed in `2e477ba` as
`IMG_20260920_024743.png`, later renamed to `Newlogo.png` on disk). So the logo
was appearing in the public gallery as an event photo, captioned "Placeholder
title" with placeholder alt text.

Moving the file out left that entry dangling, which surfaced as a maroon
"Missing file:" tile — the fallback in `GalleryGrid.astro` doing exactly its
job. The entry has been deleted from `content.ts`.

**The gallery count was therefore wrong in earlier notes.** It was described as
33 photos; it was 32 photos plus the logo. Now 32 entries, 32 files on disk,
0 missing tiles — verified in the built output.

⚠️ **It was 1.5 MB at 1254×1254**, and the navbar displays it at 48–56 px. That
is exactly the trap in [../how-to/images.md](../how-to/images.md): a raster in
`public/` is served untouched, so every visitor on every page would have
downloaded 1.5 MB to fill a 56 px box. Resized to 320 px (enough for 3× DPR)
via sharp → **43 KB, a 97% reduction.** Regenerate from the master if the
display size ever changes.

**Sizing changed too.** The old mark was a horizontal wordmark at `h-9 md:h-10`.
A circular badge reads much smaller at the same height, so it is now
`h-12 md:h-14`. The header is a fixed `h-[76px]` — **do not exceed `h-14`** or
the logo will crowd or overflow the bar.

#### Open questions raised by the new logo (not acted on)

- **It clashes with the maroon theme.** The badge is navy + gold; the site
  palette is maroon (`--primary: hsl(359, 73%, 29%)`, derived from the previous
  logo's `#7f1416`) and was chosen deliberately. Navy/gold next to maroon reads
  as two brands. Either the palette follows the logo, or the logo is treated as
  a seal used sparingly. A decision, not a bug.
- **The rim text cannot be read at 56 px** — inherent to badge logos in
  navbars. Fine if treated as a mark rather than a wordmark, but it means the
  header no longer spells out the org name anywhere.
- **There is a visual artifact in the source image** — a red/yellow/black smudge
  in the lower middle, behind the hands. Looks unintentional; worth checking
  against the original artwork before launch.
- **The favicon still uses the old mark** (`public/favicon.svg`), as does the
  footer. If the badge is now the identity, those want updating for consistency.

### Admin accounts: researched, documented, deliberately not built

New: [../how-to/admin-accounts.md](../how-to/admin-accounts.md). **No code.**
The user is writing this themselves and asked for a study guide, so the doc is
concepts, shapes and exercises — it contains no paste-ready implementation on
purpose.

The question was whether admins could log in from inside the site without each
needing a GitHub account, "like Eleventy does."

**The answer turns on a mechanic worth writing down.** Keystatic is a git-based
CMS: there is no content database, so every save must become a commit, and
GitHub only accepts commits from an authenticated identity. That leaves exactly
two shapes — each editor authenticates as themselves (what we have), or a
server holds one token and commits on everyone's behalf (a **token broker**).
Every "in-site login, no GitHub" product is the second shape with the broker
hosted by someone else.

**The Eleventy memory is the deprecated path.** That setup was Decap CMS +
Netlify Identity + **Git Gateway**, where Git Gateway was the broker. Netlify
has deprecated Git Gateway; existing sites work, new ones are discouraged.
Netlify Identity itself was un-deprecated in Feb 2026, but the CMS-through-Git-
Gateway workflow specifically is on borrowed time. Recommended instead:
**Keystatic Cloud** — same broker role, maintained, one `storage:` line, free
to 3 users.

**Two separate logins, not one.** Editing content (git, commits, low stakes)
and viewing form submissions (database, PII, real stakes) are different
problems and should not share an implementation until the tradeoff is
understood. Today nothing stores submissions — Web3Forms emails them and keeps
nothing — which is a better privacy position than a dashboard would be, and
worth noticing before giving it up. For a transport org touching NEMT, a stored
ride manifest is health information in all but name.

**Correction recorded:** Better Auth was described to the user as a "managed
provider" while scoping. It is not — it's a self-hosted library, and we would
hold the password hashes ourselves. Clerk/WorkOS are the managed option. The
distinction changes who owns a breach, so it's called out in the guide too.

⚠️ **Astro-specific trap documented:** no `output` is set in
`astro.config.mjs`, so pages prerender by default and middleware does not run
for them. A protected page missing `export const prerender = false` ships as
public static HTML — no error, no warning, and a login form that appears to
work. The reliable check is whether the page lands in `dist/` after a build.

### Placeholder content: decided "hide, don't fill" — deferred

Recorded in [todo-next-steps.md](./todo-next-steps.md) § 5. Before launch, most
placeholder content gets *removed from the page* rather than filled with
invented numbers: an absent stats band reads as a young organization, a
fabricated one is a checkable claim. Explicitly **not now** — placeholders keep
layouts honest about their spacing while the site is still being built.

Flagged for whoever does that pass: emptying the arrays in `content.ts` is the
obvious lever, but whether each section actually *hides* versus rendering an
empty shell is unverified. Check per section rather than assuming.

### `how-to/gallery-page.md` rewritten to match the shipped code

The guide had drifted. It still described an earlier design where
`GalleryGrid` took a `resolve` prop and did its own lookups, and it referred to
`GALLERY_PHOTOS`, which is actually `GALLERY_IMAGES`. A teaching doc that
contradicts the code you're reading is worse than no doc, so Steps 2 and 3 now
mirror `gallery.astro` and `GalleryGrid.astro` exactly.

Substantive additions, all from questions that came up while reading the code:

**Three things with confusingly similar names.** The single biggest source of
confusion in the resolve block is that `photo`, `files[key]` and `img` sound
interchangeable:

| In the code | What it is |
| --- | --- |
| `photo` | the **data entry** from `content.ts` — words only, no module |
| `files['…/x.jpg']` | the **module**, shaped `{ default: … }` |
| `img` = `files[key].default` | the **metadata**, one level past the module |

**The image bytes are never in JavaScript.** `img` is not a picture, it's
`{ src, width, height, format }` — a pointer plus dimensions. The file stays on
disk. This is also *why* `<Image>` wants the metadata object rather than a URL
string: knowing the intrinsic size up front is what lets Astro pick `srcset`
entries and stamp `width`/`height` so the page doesn't jump.

**`...photo` is the moment the two halves combine.** The spread copies the five
content fields in; `img` and `fullSrc` are added alongside. That returned shape
*is* `GalleryItem` — and the `&` in `GalleryPhoto & { img; fullSrc }` is the
type-level version of the same operation. Worth stating plainly because the
value and the type are written in two different files.

**Why `async` / `Promise.all`.** `getImage()` really does resize a file, so it
returns a Promise; awaiting forces the callback `async`, which makes `.map()`
yield Promises rather than objects. `Promise.all` collapses them back — and
because all 33 are started before any is awaited, they process in parallel. All
at build time; visitors never wait.

Also added a short **"Adding a photo once this is built"** section near the top:
two manual steps (drop the file in, add the entry), two automatic ones. It
calls out explicitly that you never `import` a photo individually, and that
annotating in `content.ts` comes *before* resolving — `content.ts` is the
input, not the output.

⚠️ Restated in the guide: every entry in `GALLERY_IMAGES` currently shares the
date `2026-09-20`, so the sort is a no-op and the Highlights/Archive split is
arbitrary until real per-photo dates land.

### Gallery: Highlights/Archive grid + a zoomable lightbox

`/gallery` went from a static placeholder grid to real photos with a custom
lightbox. New: `src/components/GalleryGrid.astro`, photos in
`src/assets/img/gallery/`, and `GalleryPhoto` / `GALLERY_IMAGES` /
`HIGHLIGHT_COUNT` in `content.ts`.

**Photos live in `src/assets/`, not `public/`** — that is what lets Astro
optimize them at all. The cost is that you cannot build an import path out of a
variable, so `gallery.astro` uses `import.meta.glob` with a *literal* pattern
that Vite resolves at build time into a path→module map. The pattern cannot be
a variable either; that restriction is the whole mechanism.

**The split is driven by `date`, not a `section: 'highlight' | 'archive'` flag.**
Sort newest-first, slice at `HIGHLIGHT_COUNT`. Adding a photo automatically
demotes the oldest out of Highlights — nothing to remember to update by hand.
ISO `YYYY-MM-DD` sorts correctly as a plain string, so `localeCompare` is
enough and no `Date` parsing is involved.

#### Two renders per photo, and two size traps worth knowing

Each photo is rendered twice, because the grid tile and the lightbox need very
different things: the tile needs to be small, the lightbox needs enough pixels
to survive being zoomed to 5x.

1. **Tile** — `<Image widths={[400, 800]}>` in `GalleryGrid.astro`.
2. **Lightbox** — `await getImage({ src: img, width: 2000, format: 'webp', quality: 72 })`
   in `gallery.astro`, handed to the tile as `fullSrc`.

Both calls carry a parameter that looks redundant and is not:

- **`quality: 72` is explicit on purpose.** `getImage()` defaults to a quality
  high enough that a 2000px WebP re-encoded from a 4000px phone photo can come
  out **larger than the original JPEG** — you do the work of optimizing and ship
  a bigger file. Any time a render is unexpectedly heavy, check this first.
- **`width`/`height` are pinned on `<Image>`, not just `widths`.** Given only
  `widths`, Astro renders the plain `src` fallback at the source image's *full*
  size. Our sources are ~4000px multi-megabyte phone photos, so every client
  that ignores `srcset` would download one. Pinning `width` makes the fallback
  the 800px render.

Both are documented in [../how-to/images.md](../how-to/images.md) §"Two sizing
traps that cost real megabytes."

**A filename in `content.ts` with no matching file renders a visible
"Missing: …" tile** rather than failing the build. A typo shows up as an
obvious red square instead of a silent blank or a broken deploy.

#### The lightbox

Native `<dialog>` + `showModal()`, which buys Escape-to-close, focus trapping,
and an inert background for free. Three things that would otherwise cost an
afternoon each:

- **`m-auto` on the dialog is load-bearing.** A modal `<dialog>` is centered by
  the UA stylesheet's `margin: auto`, and **Tailwind's preflight sets
  `margin: 0` on every element**, clobbering it. Without `m-auto` the dialog
  pins to the top-left corner. This bites every `<dialog>` in a Tailwind
  project.
- **Zoom is `transform: translate() scale()` with hand-rolled panning** —
  drag on pointer, pinch on touch, wheel-to-zoom at the cursor, and a
  `clampPan()` that stops the photo's edges coming inside the frame. The
  zoom-at-a-point maths is derived in a comment above `zoomTo()`.
  ⚠️ **This supersedes the "Adding zoom" section of
  [../how-to/gallery-page.md](../how-to/gallery-page.md)**, which recommends
  zooming by changing the layout `width` so an `overflow-auto` parent gives you
  panning for free. That approach works, but it means scrollbars and a
  scroll container fighting the modal; the shipped version does the panning
  itself and keeps `overflow-hidden`. Treat the how-to's Step 4 zoom snippet as
  the older design.
- **Measure the fitted size inside `requestAnimationFrame` after `load`.**
  Measuring right after setting `img.src` captures the *previous* photo's
  dimensions. The view also resets on `close`, so a photo never opens at the
  last one's zoom level.

#### Content status

Three entries in `GALLERY_IMAGES` are marked `// ✓ reviewed` and have real alt
text, titles, and blurbs. **Everything below that divider has real files but
placeholder `alt`/`title`/`blurb`** — the alt text especially, since that is an
accessibility issue and not just unfinished copy.


### Gallery wired to the real photos (optimized, Highlights/Archive)
- `GALLERY_IMAGES` now holds **33 entries** keyed by bare filename (`file`),
  resolved through `import.meta.glob` — the workaround for "you can't build an
  import path from a variable." Added `HIGHLIGHT_COUNT = 6`.
- New `src/components/GalleryGrid.astro`, used twice (Highlights, then a denser
  Archive). A filename with no matching file renders a visible "Missing file:"
  tile rather than failing silently.
- `cover.jpg` copied into the gallery folder so the glob can see it; the hero
  still serves its own copy from `public/`.
- **Optimization is now real:** `cover.jpg` 1960 kB → **39 kB** at thumbnail
  size; the stray 1.5 MB PNG → **43 kB**. Thumbnails are lazy-loaded.

⚠️ **Most alt/title/blurb text is PLACEHOLDER.** Three entries are real
(reviewed); the other 30 say "Placeholder —". Shipping those `alt` strings
would be an accessibility failure. Consent is still unconfirmed — see below.

**Two image-sizing traps worth remembering** (both cost real megabytes):

1. **`<Image widths={[...]}>` without `width`** makes the plain `src` fallback
   a render at the source's *full* size. Our 4080px phone photos produced a
   **3 MB** fallback per image — downloaded by anything that ignores `srcset`.
   Setting `width`/`height` explicitly pins the fallback to the 800px render
   (3000 kB → 164 kB).
2. **`getImage()` default quality is high.** A 2000px WebP off a 4080px source
   came out *larger than the original JPEG*. Pass `quality` explicitly (we use
   72 for the lightbox render).

Together these took the generated image output from **28 MB → 16 MB**.

### 32 real event photos moved into `src/assets/img/gallery/`
Photos landed in the repo-root `assets/` folder, which **Astro ignores** — it's
neither `public/` (served as-is) nor `src/` (optimized). Nothing there reaches
the site. Moved them to `src/assets/img/gallery/` so `astro:assets` can process
them. 32 files, 19 MB (31 jpg + 1 png).

**Nothing is published yet.** The files are unreferenced, so Astro doesn't even
bundle them and the build output is unchanged. They go live only when added to
`GALLERY_IMAGES` in `content.ts`.

⚠️ **Consent is an open question, and it's the blocker here.** The photos show
identifiable faces at recovery-related events (a Walk for Recovery gathering, a
"Recovery Is Everywhere" story banner, volunteers setting up a venue). Someone's
recovery status is health information — publishing a photo that identifies a
person as being in recovery without informed consent is a real privacy problem,
and for an org that *serves* this population it's a trust problem too. Confirm
photo releases before any of these are wired into the gallery.

Also still to do for these:
- **Rename them.** `IMG_20260920_024632.jpg` doesn't scale as a data key.
- **Alt text** for each.
- **Mixed aspect ratios** — 23 are 4:3, 4 portrait (3:4), 4 at 16:9, 1 square.
  The grid's `aspect-[4/3]` + `object-cover` crops portraits hard (fine for
  thumbnails; the lightbox shows them whole). Same issue applies to the hero
  carousel — see [../how-to/hero-carousel.md](../how-to/hero-carousel.md).
- **`IMG_20260920_024743.png`** is a 1.5 MB PNG of a photo — wrong format;
  Astro converts it automatically now that it's under `src/`.

Left alone deliberately: `cover.jpg` still serves from `public/img/` as the hero
(2 MB, unoptimized). Moving it means reworking `Hero.tsx`, which is React and
can't use `<Image />` — needs the `getImage()` workaround in
[../how-to/images.md](../how-to/images.md). Separate job.

### Gallery lightbox: centered, and zoomable
- **Centering fix.** The lightbox was pinning to the top-left corner. Cause:
  **Tailwind's preflight sets `margin: 0` on every element**, which overrides
  the UA stylesheet's `margin: auto` that normally centers a modal `<dialog>`.
  Fix is one class — `m-auto` on the dialog. Worth remembering: any `<dialog>`
  in this project needs it.
- **Zoom added**, then **reworked to zoom-at-cursor** (no scrollbars), which is
  how image lightboxes normally behave:
  - **Wheel** zooms toward the pointer; **pinch** zooms toward the midpoint.
  - **Drag** to pan; **click the photo** toggles fitted ↔ 2.5x anchored where
    you clicked; clicking the space *around* the photo closes.
  - `+` / `−` buttons zoom about centre (1x–5x). Buttons disable at the limits,
    and the view resets on close so a photo never opens at the last one's zoom.
- **Implementation note — the approach changed.** The first version resized the
  image's **layout width** so an `overflow-auto` container could scroll to pan.
  That works, but it means scrollbars and it can't anchor zoom to the cursor.
  Now it's `transform: translate(tx,ty) scale(s)` on an `overflow-hidden`
  viewport, with pan done by dragging. Keeping the point under the cursor fixed
  while scaling is one formula — with `u` = cursor measured from the photo's
  centre: `t2 = u - (u - t) * (next / scale)`. Panning is clamped so the photo's
  edges can't come inside the frame (and at 1x that pins it back to centre).
- Guide updated to match: [../how-to/gallery-page.md](../how-to/gallery-page.md) § lightbox.

### Real mission + program copy replaces the placeholder draft
The organization's official program description (mission, Housing Support
Program, Transportation Support Program, community support / resource
navigation, charitable purpose) landed. Rather than paste it page by page, it
went into `src/lib/content.ts` as **one source of truth**:

- **`MISSION`** — three registers of the same message so the site, a grant
  summary, and a social bio never drift apart:
  - `.short` — one line. Doubles as the site-wide `<meta description>` and as
    the Instagram/Facebook bio.
  - `.statement` — the official two-sentence mission, verbatim.
  - `.purpose` — the "what we provide" paragraph: *"Providing a trustworthy
    community, stable housing, and reliable transportation — the three things
    people need at the same time, not one at a time. Together we make sure a
    missing ride never costs someone their home, their health, or their job."*
- **`CHARITABLE_PURPOSE`** — the 501(c)(3) "in furtherance of its charitable
  purposes / not for private benefit" language, **verbatim**, as a two-element
  array so it renders as the two paragraphs it is. The wording donors, the IRS,
  and grant reviewers look for — do not reword it.
- **`PROGRAM_DESCRIPTION`** — the entire program description transcribed
  verbatim and structured for rendering: the opening paragraph, each program's
  plain-language description *and* its formal description + activity list, the
  Community Support and Resource Navigation paragraph, and Overall Purpose.
  `/what-we-do` renders it in document order, so the page **is** the document.
- **`PROGRAMS`** (the home-page cards) is now the three real programs, not four
  invented ones — Housing Support Program, Transportation Support Program,
  Community Support and Resource Navigation. Card bodies are verbatim sentences;
  `details` point at the verbatim activity arrays. `OurWork` went 2×2 → 3-up.
  The `#housing` / `#rides` / `#community` anchors still resolve; `#support`
  is gone (it was never a real program).

**The rule this establishes:** mission and program text on the site is the
organization's own wording, not a marketing rewrite of it. The one deliberate
exception is `MISSION.purpose`, a short plain-language line used as a pull quote
on the home page and nowhere load-bearing.

Where each field surfaces:

| Where | Field |
| --- | --- |
| `<meta description>` + social previews, every page | `MISSION.short` |
| `/what-we-do` + `/history` mission blocks, JSON-LD | `MISSION.statement` |
| Home "How We Help" intro, `/what-we-do` mission block | `MISSION.purpose` |
| Home "Where the Money Goes", `/what-we-do` charitable-purpose section | `CHARITABLE_PURPOSE` |

Pages touched: `Hero.tsx` (subhead now names the three barriers),
`OurWork.tsx`, `Transparency.tsx` (charitable-purpose statement sits beside the
financial documents — the "not for private benefit" line is what a cautious
donor wants there), `what-we-do.astro` (mission block + new Charitable Purpose
section), `history.astro` (mission block + a real 2023 founding milestone),
`faq.astro` (6 placeholders → 10 real answers), `volunteer.astro`,
`Footer.tsx` (program names synced; mission blurb replaces the narrower
"non-emergency medical transport" framing).

### SEO: schema.org NGO structured data
`BaseLayout.astro` now emits a JSON-LD `NGO` block (name, mission, address,
phone, email, service area). This is what feeds a Google knowledge panel and the
nonprofit treatment in search results — worth having before launch, not after.

### Removed an unverified third-party claim
The hero's "Charity Navigator 4-Star · 89 cents of every dollar goes to
programs" was placeholder copy asserting a real third party's rating. Replaced
with "A nonprofit charitable organization serving Saint Paul, Minnesota."
⚠️ The **89 / 7 / 4 budget split is still placeholder** in `BUDGET_SEGMENTS` and
in the `Transparency.tsx` paragraph, and all four `IMPACT_STATS` are
placeholder — both are stated as fact on the live site. See
[todo-next-steps.md](./todo-next-steps.md) § 5.

### Two FAQ answers need confirming
`faq.astro` has `// CONFIRM` comments on the two answers that aren't in the
program description: that rides are free, and that the service area is "Saint
Paul and surrounding communities." Both are reasonable, neither is sourced.

### New: `notes/mission-and-programs.md`
The official program description, **reproduced verbatim** — both halves (the
plain-language "Program Description" and the formal "Mission and Program
Confirmation"). It is the source of truth: the site copy derives from it, and
where the two disagree, the document wins. It also draws the line we now hold —
anything the site asserts that *isn't* in that document (impact numbers, budget
split, service area, whether rides are free) is unverified and flagged in
[todo-next-steps.md](./todo-next-steps.md) § 5.

Docs: [../how-to/editing-the-site.md](../how-to/editing-the-site.md) gained a
"Change the mission statement" section with the same field→location table.

## 2026-09-16

### Web3Forms integration: Contact + a unified Volunteer intake form
- Verified the exact current Web3Forms AJAX API before writing code (endpoint,
  JSON payload shape, `botcheck` honeypot) rather than guessing.
- New `src/lib/web3forms.ts` — shared `initWeb3Form(form, statusEl)` handler:
  submits via fetch (no page reload), shows inline success/error text, honors
  the honeypot, disables the button while in flight. Gated on
  `WEB3FORMS_ACCESS_KEY` in `content.ts` (empty by default → friendly
  "not connected yet" message, same pattern as Givebutter/Hero image).
- **`/contact`** — the form (previously `onsubmit="return false"`, fully
  inert) now actually submits.
- **New `/volunteer/apply`** — one shared intake form (name/email/phone +
  "how would you like to help?" checkboxes + notes) instead of a form per
  role. Chosen because: simpler to maintain, one inbox for staff to triage,
  and role-specific vetting (license, background check) belongs in the
  follow-up conversation, not the web form. Supports `?role=driver` /
  `?role=coordinator` to pre-check the matching box.
- `become-a-driver.astro` / `help-coordinate.astro` CTAs now point to
  `/volunteer/apply?role=…` instead of the generic `/contact`. `give-monthly`
  intentionally untouched — it already correctly goes to `/#donate`.
- Setup: [../how-to/deploying.md](../how-to/deploying.md) → "Connecting Web3Forms."
- Also fixed several stale spots found while updating notes for this: wrong
  adapter name, wrong Keystatic mode, dead `BrandMark` reference, outdated
  Hero description, `master`→`main` branch name — across README.md,
  component-responsibilities.md, and folder-structure.md. Flagged (not
  deleted): `src/components/layout/Header.tsx` is a 0-byte unused file.

## 2026-09-15

### Givebutter donation integration
- Wired real donation processing via **Givebutter** (custom-element widgets:
  https://docs.givebutter.com/widgets/getting-started).
- `src/lib/content.ts` — new `GIVEBUTTER_ACCOUNT_ID` / `GIVEBUTTER_CAMPAIGN_CODE`
  config (both empty by default; nothing loads/renders as active until set).
- `BaseLayout.astro` — conditionally loads Givebutter's widget script
  (`widgets.givebutter.com/latest.umd.cjs?acct=...`) site-wide once configured.
- `DonateBlock.tsx` — the CTA button (previously **completely inert**, no
  href/onClick) now renders a real `<givebutter-button>` that opens Givebutter's
  checkout popup when configured, or a clearly-disabled placeholder otherwise.
  Our tier-selector/impact-copy UI is unchanged — it now leads into a real
  payment flow instead of a dead end.
- `src/types/givebutter.d.ts` — TS declarations for the custom elements. Note:
  **React 19 requires `class` (not `className`) on true custom elements** for
  styling to apply — documented there and in how-to/deploying.md.
- Setup steps for connecting a real account: how-to/deploying.md → "Connecting
  Givebutter (donations)".
- Not yet confirmed: whether the selected $ amount can be passed into
  Givebutter's popup (no documented preset param found) — currently the donor
  chooses/confirms the amount inside Givebutter's own checkout.

## 2026-09-01

### ⚠️ Vercel deploy fix — adapter (IMPORTANT)
**Vercel was not working because the adapter was `@astrojs/node`.** Vercel cannot
serve the Node adapter's standalone server — it needs `@astrojs/vercel`, which
emits `.vercel/output/`. A Node-adapter build looks green but the site is broken.
- Installed `@astrojs/vercel`; `astro.config.mjs` now `adapter: vercel()`.
- Fixed the Keystatic repo string to the real repo
  `devvdevvdevv/HousingSuportRides` (note: repo name misspells "Support").
- Added `.vercel` to `.gitignore`.
- **Still required for `/keystatic` in prod:** set `KEYSTATIC_GITHUB_CLIENT_ID`,
  `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` in Vercel env vars, and
  push to GitHub `main` (Vercel deploys from there). Full steps + the adapter
  gotcha are in [../how-to/deploying.md](../how-to/deploying.md).

### Mobile fixes: navbar drawer + logo size
- Mobile drawer was rendering transparent/collapsed because the `fixed` overlay
  lived inside `<header>`, whose `backdrop-blur` (a `backdrop-filter`) creates a
  containing block for fixed children. Moved the overlay to be a **sibling of
  `<header>`** and gave it a solid `bg-[#e5e5e5]`.
- Navbar logo was `h-32` (128px) on mobile — shrank it to `h-9 md:h-10`.
- Hero text no longer clips into the image (text column constrained to the left
  half; image set to `md:w-1/2`).

## 2026-08-29

### Hero overlap fix + multi-editor CMS setup
- **Hero:** text no longer clips into the image. Constrained the text column to
  the left half (`md:w-1/2 md:pr-10`) and set the image to `md:w-1/2` — since the
  container is centered, the text's right edge now lands exactly at the midpoint
  where the image begins. (Dropped the old `lg:w-[52%]` that caused the overlap.)
- **Multiple editors / news admin:** `keystatic.config.tsx` now uses local mode
  in dev and **GitHub mode in production** (`import.meta.env.DEV` guard), so
  several people can sign in at `/keystatic` and each save becomes a commit.
  Editor access = GitHub repo write access. TODO: set `repo: 'OWNER/…'`, install
  the Keystatic GitHub App, set env vars, deploy with an adapter — steps in
  how-to/deploying.md ("Multiple editors"). Keystatic Cloud is the option for
  editors without GitHub accounts.

### Real org details from the NPI registry (NPI 1801751094)
- Applied the official record: legal name **Housing Support Rides, Inc.**,
  address **917 Edmund Ave, Saint Paul, MN 55104**, phone **(763) 501-7764**,
  Executive Director **Kong Meng Vang** (added to the History page), and the
  registered service **Non-emergency Medical Transport (VAN)** — worked into the
  Rides program copy. Footer/contact updated; footer now shows NPI 1801751094.
- **Removed the fabricated "501(c)(3) · EIN 45-2810394" claim** from the donate
  block and footer (template placeholder). Left a TODO: confirm 501(c)(3) status
  and add the real EIN before accepting donations / claiming tax-deductibility.
- Note: NPI was enumerated 2025-12-19; founding kept at 2023 per the user.

### "What We Do" page + founding year fix
- Added `/what-we-do` — expands each program with detail bullets, re-states the
  impact numbers with context, and ends with a CTA. `PROGRAMS` in content.ts
  gained `slug` + `details`.
- Home "Our Work" cards' "Learn more" now deep-link to `/what-we-do#<slug>`;
  the nav item "Our Work" was renamed **What We Do** and points to the page.
- Corrected the founding year **1997 → 2023** (hero eyebrow, footer, and the
  History timeline, now 2023 / 2024 / Today).

### Dedicated pages for each involvement path
- Added `src/pages/volunteer/become-a-driver.astro`, `help-coordinate.astro`,
  and `give-monthly.astro` — each a full page (PageHeader + role details + CTA).
- The `/volunteer` cards are now clickable links to those pages, and the home
  "Get Involved" CTAs point at them too (`INVOLVEMENT[].href` in content.ts).
  Give Monthly's CTA leads to `/volunteer/give-monthly`; its page CTA → `/#donate`.

### Content pass: watershed → Housing Support Rides
Replaced all the leftover clean-water/Riverbend copy with Housing Support Rides
placeholder content (housing, rides, support, community, resources, reintegration).
- **content.ts** — new impact stats (neighbors housed, rides provided…), four
  programs (Housing Placement, Rides & Transportation, Support & Case Management,
  Community & Resources — new lucide icons Key/Car/Handshake/Users), donation
  tier impacts, involvement routes (+ per-route `href`), partners.
- **Sections** — Hero headline/subline/eyebrow/trust + image alt; OurWork title
  ("How We Help"); FieldStories heading; DonateBlock custom-impact line;
  Transparency paragraph; Newsletter subline.
- **Footer** — mission "Housing. Rides. Belonging.", program/involve links,
  neutral placeholder address, and the orange link → "Need a ride or support?"
  (LifeBuoy icon) pointing to /contact.
- **Blog** — removed the 3 watershed posts; added 3 new placeholder stories
  (a-ride-that-changed-everything, from-shelter-to-keys,
  volunteer-drivers-who-show-up). Keystatic categories + RSS description updated.
- **GetInvolved CTAs** now use each route's own `href` (no longer all → donate).
- Removed the now-unused `BrandMark` component. `BaseLayout` default description
  + contact page address updated.
- Still placeholder throughout — swap in real numbers, names, and consented
  stories before launch. The `testing.mdx` post is still present.

## 2026-08-15

### Brand logo + maroon theme + formatting pass + Contact page (release prep)
- **Logo.** Added `public/logo.svg` (from `assets/HousingSupportRidesLogoSVG.svg`)
  and replaced the text wordmark in the Navbar and Footer with it (Footer uses a
  `brightness-0 invert` filter so it reads on the dark background). `BrandMark`
  component is now unused.
- **Color scheme → maroon**, built from the logo's own color. `--primary`
  = `#7f1416` (deep oxblood maroon, hsl 359/73/29), warm near-black text, and a
  pale warm-sand `--accent-soft` (deliberately not pink). Renamed `--rb-teal`
  → `--rb-maroon`; updated the `MediaPlaceholder` gradient, FieldStories scrim,
  and OurWork shadow to warm/maroon. Orange donate accent kept.
  (Note: an earlier rose-leaning maroon was reverted first, then redone.)
- **Shared `PageHeader.astro`** — one consistent header (eyebrow + title + lead)
  now used by Volunteer, History, FAQ, Contact, and the Journal index (which had
  its own bespoke header + stale "watershed" copy, now neutral "News & Stories").
- **New `/contact` page** with a placeholder form (name/email/phone/message).
  Form is inert (`onsubmit="return false"`) — TODO: wire to web3 intake.
- **Navbar links** bumped to `font-medium`. Contact added to `NAV_LINKS`.

### Added standalone pages: Volunteer, History, FAQ
- `src/pages/volunteer.astro` (`/volunteer`) — renamed/fixed from a draft
  `getInvolved.astro` (it was missing the `---` frontmatter fences and had the
  wrong import depth). Skeleton with a ways-to-help grid.
- `src/pages/history.astro` (`/history`) — skeleton with a placeholder timeline.
- `src/pages/faq.astro` (`/faq`) — native `<details>` accordion (no JS), seeded
  with placeholder rides-org Q&A.
- Nav (`NAV_LINKS` in `content.ts`) now: Our Work · Impact · Volunteer · History ·
  FAQ · News. Dropped the old "About → #transparency" mapping.
- Still placeholder copy; still to build (recommended): Contact, a full Donate
  page, and a client-facing **Request a Ride / Get Help** page.

### Back-to-Journal link repositioned
- Moved the **"← Back to the Journal"** link out of the narrow centered article
  column into its own bar at the **top-left**, flush with the site gutter
  (`max-w-[1200px] px-16`, matching the navbar edge). Previously it floated in
  from the left on wide screens.
- File: `src/pages/journal/[...slug].astro`.

### Fixed content-collection crash on posts missing an excerpt
- **Symptom:** creating a post in Keystatic without an excerpt broke the whole
  dev server (`InvalidContentEntryDataError … excerpt: Required`), because Astro
  rejects the entire collection when one entry fails validation.
- **Fix (two-sided):**
  - `src/content.config.ts` — `excerpt` now `z.string().default('')` so an
    in-progress draft can't take down the site.
  - `keystatic.config.tsx` — Excerpt field is now **required** in the editor
    (`validation: { length: { min: 1 } }`) so real posts still get one.
  - `[...slug].astro` + `rss.xml.js` — meta description / feed fall back to the
    title if an excerpt is ever empty.

### Initialized git
- `git init` + first commit (`Initial commit: Housing Support Rides site`),
  53 files tracked on branch `master`.
- `.gitignore` extended to ignore Astro's generated `.astro/` and `.env` secrets.
- Note: default branch is `master`; rename to `main` before pushing to GitHub if
  desired (`git branch -M main`).

### Rebrand: Riverbend Foundation → Housing Support Rides
- Swapped the org **name** everywhere user-facing + in config/docs: navbar &
  footer wordmarks, page titles, meta/OG, aria labels, email domain
  (`housingsupportrides.org`), 501(c)(3) line, RSS title, `astro.config` `site`,
  Keystatic brand, default post author.
- Two brand-tied taglines were **adapted** (not literal swaps) and can be
  changed: hero eyebrow → "Rides to housing, healthcare, and home since 1997";
  landing `<title>` → "Getting neighbors where they need to be".
- ⚠️ **Still pending:** the watershed *body copy* (mission "Monitor. Restore.
  Defend.", river impact stats, programs, address, "Report a pollution
  incident") is unchanged — name-only rebrand. Update in `src/lib/content.ts`,
  `Footer.tsx`, `Hero.tsx` when real copy is ready.

### Migrated Vite React SPA → Astro 7 (blog + CMS)
- **Option A** from [blog-cms-plan.md](./blog-cms-plan.md): whole site moved to
  Astro. Landing page reuses the React components as one `client:load` island.
- **Blog** at `/journal` from an MDX content collection
  (`src/content/journal/*.mdx`); article pages, **RSS** (`/rss.xml`), sitemap.
- **Keystatic** git-based CMS at `/keystatic` (local mode); `@astrojs/node`
  adapter (only its admin route needs a server).
- Removed the Vite entry (`index.html`, `main.tsx`) + `react-router-dom`; moved
  `index.css` → `src/styles/global.css`; scripts now `astro dev/build/preview`.
- Added the **[../how-to/](../how-to/)** guides (writing posts, the admin,
  deploying, editing the site).

## 2026-08 (earlier — the foundation)

- Built the **single-page nonprofit site**: navbar, hero, impact counters,
  programs, donate block, field stories, get-involved, transparency, partners,
  newsletter, footer — Tailwind v4 design system (ivory/teal), Framer Motion
  effects. (Then the color scheme was set to white/red, later replaced by the
  ivory/teal Riverbend design system that carried into the rebrand.)
- Before that: scaffolded a React + Vite + TypeScript skeleton with notes.

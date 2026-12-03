# Learning Project: A Page per Gallery Album

**Goal:** `/gallery` becomes a grid of album cards (cover photo, title, photo
count). Clicking one opens that album's own page, e.g.
`/gallery/recovery-highlights-2026`, with its photos and the lightbox.

**You'll learn:** dynamic routes (`[slug]`), `getStaticPaths`, moving shared
code into a component and a helper, and reading a content collection.

**Level:** beginner → intermediate. 4 exercises. Try each before opening the
answer. Work on a branch: `git checkout -b album-pages`.

---

## The big idea: what `[slug]` means

A normal file is one page: `src/pages/gallery.astro` → `/gallery`.

A file with **square brackets** is a *template* for many pages:

```
src/pages/gallery/[slug].astro   →   /gallery/recovery-highlights-2026
                                     /gallery/picnic-and-recovery-celebration-2026
                                     /gallery/<any album>
```

`slug` is just a name you choose for "the changing part of the address". It
arrives in the page as `Astro.params.slug`.

**But which pages should exist?** The gallery is built ahead of time (static),
so Astro needs the full list *at build time*. You give it that list with
`getStaticPaths()`: "here's every album; make one page for each."

```ts
export async function getStaticPaths() {
  return [
    { params: { slug: 'album-a' }, props: { /* anything the page needs */ } },
    { params: { slug: 'album-b' }, props: { ... } },
  ]
}
```

📌 **You already have one of these.** Open `src/pages/journal/[...slug].astro`:
it's the same idea for blog posts. Read its first 15 lines before you start.

**The album's slug already exists.** Each album file is
`src/content/gallery/<slug>.yaml`, and `getCollection('gallery')` gives each
album an `id` equal to that slug. That's your `params.slug`.

---

## Where you're going

```
src/
├── lib/gallery.ts                ← Ex 2: "turn an album into photos" (shared)
├── components/GalleryLightbox.astro  ← Ex 1: the lightbox, moved out (shared)
└── pages/
    ├── gallery.astro             ← Ex 4: becomes the album cards
    └── gallery/[slug].astro      ← Ex 3: one page per album
```

Why two shared pieces? **Both pages need the lightbox and the photo-building
code.** Copy-pasting them would mean fixing every future bug twice.

---

## Exercise 1: Move the lightbox into its own component

Right now `src/pages/gallery.astro` has, after the photo sections, a
`<dialog id="lightbox">…</dialog>` and a big `<script>…</script>`. That's the
lightbox. Move it so any page can use it with one line: `<GalleryLightbox />`.

**Steps**
1. Create `src/components/GalleryLightbox.astro`.
2. **Cut** everything from the `{/* Lightbox — native <dialog>…` comment down
   to the closing `</script>` out of `gallery.astro`, and paste it into the
   new file.
3. In `gallery.astro`, import it and put `<GalleryLightbox />` where the code
   was.

**Hints**
- A component with no props needs no `---` section at all. It can be just HTML
  + `<script>`.
- The script finds tiles with `querySelectorAll('[data-lightbox]')`, so it
  doesn't care which page it's on. That's why it moves cleanly.

**Check it works:** `npm run dev` → `/gallery` → click a photo. It opens,
arrows work, Esc closes. Nothing changed visibly. *That's the point.*

<details><summary>Answer</summary>

`src/components/GalleryLightbox.astro`: the pasted `<dialog>…</dialog>` and
`<script>…</script>`, unchanged.

`gallery.astro`:
```astro
---
import GalleryLightbox from '../components/GalleryLightbox.astro'
// …the rest unchanged
---
<SiteLayout …>
  …the sections…
  <GalleryLightbox />
</SiteLayout>
```
</details>

---

## Exercise 2: Move "album → photos" into a helper

In `gallery.astro` there's a block that takes one album and builds its photo
list (`album.data.photos.map(async (p, i) => { … getImage … })`). Both pages
need it. Move it into a function.

**Steps**
1. Create `src/lib/gallery.ts`.
2. Write `export async function albumPhotos(album) { … }` that returns the
   finished photo list for one album.
3. Use it in `gallery.astro` in place of the inline code.

**Hints**
- The album's type is `CollectionEntry<'gallery'>`, imported from
  `astro:content`.
- `getImage` comes from `astro:assets`, and works in a `.ts` file too.
- `GalleryPhoto` comes from `./content`.

**Check it works:** `/gallery` looks the same; `npm run build` passes.

<details><summary>Answer</summary>

```ts
// src/lib/gallery.ts
import { getImage } from 'astro:assets'
import type { CollectionEntry } from 'astro:content'
import type { GalleryPhoto } from './content'

/** One album → the photo list GalleryGrid draws. */
export async function albumPhotos(album: CollectionEntry<'gallery'>) {
  return Promise.all(
    album.data.photos.map(async (p, i) => {
      const photo: GalleryPhoto = {
        file: `${album.id}, photo ${i + 1}`,
        alt: p.alt || `${album.data.title}, photo ${i + 1}`,
        title: p.title || album.data.title,
        blurb: p.caption || album.data.description,
        date: album.data.date.toISOString().slice(0, 10),
      }
      const img = p.image ?? null
      const full = img
        ? await getImage({ src: img, width: 2000, format: 'webp', quality: 72 })
        : null
      return { ...photo, img, fullSrc: full?.src ?? '' }
    }),
  )
}
```

In `gallery.astro`: `const photos = await albumPhotos(album)`.
</details>

---

## Exercise 3: The album page (`[slug].astro`)

**Steps**
1. Create the folder `src/pages/gallery/` and the file `[slug].astro` in it.
   (Yes, the brackets are part of the file name.)
2. Write `getStaticPaths()`: get every album that has photos, and return one
   `{ params: { slug }, props: { album } }` per album.
3. Read the album from `Astro.props`, build its photos with `albumPhotos`.
4. Show: a "← All albums" link to `/gallery`, a `PageHeader` with the album
   title and description, the date + photo count, the `GalleryGrid`, and
   `<GalleryLightbox />`.

**Hints**
- `getCollection('gallery', ({ data }) => data.photos.length > 0)` filters
  while it reads.
- `src/pages/gallery.astro` and `src/pages/gallery/[slug].astro` can live side
  by side: one is `/gallery`, the other is `/gallery/<slug>`.
- The file is one folder deeper, so imports start with `../../`.
- Copy the date format from `gallery.astro` (`Intl.DateTimeFormat`, with
  `timeZone: 'UTC'` so the date doesn't slip a day).

**Check it works:**
- `http://localhost:4321/gallery/recovery-highlights-2026` shows 31 photos.
- `/gallery/picnic-and-recovery-celebration-2026` shows 1.
- `/gallery/nope` shows the 404 page. (Only the slugs you returned exist.)
- Click a photo: the lightbox works.

<details><summary>Answer</summary>

```astro
---
import { getCollection } from 'astro:content'
import SiteLayout from '../../layouts/SiteLayout.astro'
import PageHeader from '../../components/PageHeader.astro'
import GalleryGrid from '../../components/GalleryGrid.astro'
import GalleryLightbox from '../../components/GalleryLightbox.astro'
import { albumPhotos } from '../../lib/gallery'

export async function getStaticPaths() {
  const albums = await getCollection('gallery', ({ data }) => data.photos.length > 0)
  return albums.map((album) => ({
    params: { slug: album.id },
    props: { album },
  }))
}

const { album } = Astro.props
const photos = await albumPhotos(album)
const date = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
  .format(album.data.date)
---

<SiteLayout
  title={`${album.data.title} — Gallery — Housing Support Rides`}
  description={album.data.description || `Photos: ${album.data.title}`}
>
  <PageHeader eyebrow="Gallery" title={album.data.title} lead={album.data.description} />

  <div class="mx-auto max-w-[1200px] px-5 py-12 md:px-16">
    <a href="/gallery" class="text-sm font-medium text-[var(--primary)] hover:underline">
      ← All albums
    </a>
    <p class="mt-4 text-sm text-[var(--muted-foreground)]">
      {date} · {photos.length} {photos.length === 1 ? 'photo' : 'photos'}
    </p>
    <div class="mt-6">
      <GalleryGrid photos={photos} dense={photos.length > 6} />
    </div>
  </div>

  <GalleryLightbox />
</SiteLayout>
```
</details>

---

## Exercise 4: Turn `/gallery` into album cards

Now `/gallery` should show one **card per album** instead of every photo:
cover photo (the album's first photo), title, date, photo count. The card
links to `/gallery/<album.id>`.

**Steps**
1. In `gallery.astro`, keep reading + sorting the albums. Remove the photo
   sections, the `albumPhotos` call and `<GalleryLightbox />` (no photos to
   enlarge here any more).
2. Loop over the albums and draw a card: `<a href={`/gallery/${album.id}`}>`
   with an `<Image>` of `album.data.photos[0].image`, the title, and the date
   + count.

**Hints**
- `import { Image } from 'astro:assets'`. Give it `width={800}` and
  `class="aspect-[4/3] w-full object-cover"` so every cover is the same shape.
- The cover's `alt` should be `""`: the title right next to it already says
  what it is, and a screen reader would otherwise read it twice.
- A grid: `<ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">`.

**Check it works:**
- `/gallery` shows 2 cards, newest first. Each opens its album page.
- `npm run build` passes, and `dist/client/gallery/` has a folder per album.

<details><summary>Answer (the loop)</summary>

```astro
<ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
  {albums.map((album) => (
    <li>
      <a
        href={`/gallery/${album.id}`}
        class="block overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] transition-shadow hover:shadow-md"
      >
        <Image
          src={album.data.photos[0].image}
          alt=""
          width={800}
          class="aspect-[4/3] w-full object-cover"
        />
        <div class="p-5">
          <h2 class="font-serif text-xl font-semibold">{album.data.title}</h2>
          <p class="mt-1 text-sm text-[var(--muted-foreground)]">
            {dateFmt.format(album.data.date)} · {album.data.photos.length} photos
          </p>
        </div>
      </a>
    </li>
  ))}
</ul>
```
</details>

---

## Stretch goals

- **Cover choice:** add a `cover` field to the album in `keystatic.config.tsx`
  (or "use photo number N") so admins pick the cover instead of always the first.
- **Prev / next album** links at the bottom of each album page.
- **Admin link:** on each album page, nothing for visitors; but in
  `src/pages/admin/help.astro`, link "View it on the site" to
  `/gallery/<slug>`.

## When you're done

1. `npm run build` must pass.
2. Update [gallery-editor.md](./gallery-editor.md) → "How it works" (the page
   is now cards + album pages) and add a CHANGELOG line.
3. Ask Claude to **review** your branch (not write it).
4. Merge, push.

# Gallery in the Editor: Adding Photos to /gallery

*Built 2026-12-02.* Admins can now add photos to the gallery from the blog
editor, without a developer. There's also a bulk command for adding a whole
folder of photos at once.

---

## For admins: add photos in the editor

1. Sign in at `/admin` → **Edit content** → **Gallery** in the sidebar.
2. **New album?** Click **Create**. Fill in:
   - **Album title:** the event, e.g. *Vang Hmong Pre-New Year 2026*
   - **Date of the event:** newest albums show first
   - **Album description:** one sentence, shown under photos with no caption
3. **Adding to an existing album?** Click it in the list instead.
4. Under **Photos**, click **Add** for each photo:
   - **Photo:** choose the file. **Phone photos are fine**: the site shrinks
     them automatically (unlike blog photos).
   - **Alt text (required):** describe it for someone who can't see it.
   - **Photo title / Caption:** optional. Empty = the album's title and
     description.
5. Drag rows to reorder. Photos show in this order.
6. **Save.** The site rebuilds and the photos appear in a few minutes.

**Each album is its own section on /gallery** (its title as the heading, then
the date, description and photos), newest album first. Its photos are saved
in their own folder, `src/assets/img/gallery/<album>/`. So to group photos,
make an album per group: *Archive*, *Events 2026*, *Move-in days*, etc. The
**date** decides where the section sits: give *Archive* an old date to keep it
at the bottom.

**Tips**
- Lots of photos? Save every 10–15, so a slow upload doesn't lose your work.
- Only post photos of people who have agreed to it (signed photo release).
- To remove a photo: open the album, click the row's **⋯** → **Remove**, save.

---

## For developers: add a whole folder at once

When there are dozens of photos, uploading one by one is slow. Instead:

```bash
git pull
npm run gallery:add -- "C:/path/to/photos" "Album title" 2026-10-03 "Optional description"
```

What it does:
- Every `.jpg`, `.jpeg`, `.png` and `.webp` in the folder (sorted by file
  name) is straightened (phone rotation), shrunk to at most 2400px, and saved
  where the editor would save it.
- It writes the album file `src/content/gallery/<album-slug>.yaml`.
- **Same title again = adds to that album** instead of making a new one.
- **iPhone HEIC photos are skipped.** Export them as JPEG first (Photos app →
  Export, or set the iPhone camera to "Most Compatible").

Then:
1. `npm run dev` → `http://localhost:4321/keystatic` → **Gallery** → open the
   album → write **alt text** for each photo → Save.
   (Until then the page shows "Album title, photo 3" as the alt text, so it
   still works, but write real ones.)
2. `npm run build` (must pass).
3. Commit and push:
   ```bash
   git add src/content/gallery src/assets/img/gallery
   git commit -m "Gallery: add <album name>"
   git push
   ```

---

## How it works

```
Keystatic "Gallery" (or npm run gallery:add)
  → album file:  src/content/gallery/<album>.yaml       (title, date, description, photos)
  → photo files: src/assets/img/gallery/<album>/photos/<n>/image.jpg
  → src/content.config.ts  (`gallery` collection; image() finds each photo)
  → src/pages/gallery.astro (one section per album, newest first; albums with
                             7+ photos get the tighter 4-across grid; empty
                             albums are hidden; Astro resizes + converts to WebP)
```

| File | Role |
| --- | --- |
| [keystatic.config.tsx](../keystatic.config.tsx) | The `gallery` collection = the editor form. SETTING 3 = where photos are saved. |
| [src/content.config.ts](../src/content.config.ts) | The `gallery` collection schema. Field names must match the editor. |
| [src/pages/gallery.astro](../src/pages/gallery.astro) | Reads the albums, flattens them into one list of photos |
| [scripts/gallery-add.mjs](../scripts/gallery-add.mjs) | The bulk import command |
| [src/components/GalleryGrid.astro](../src/components/GalleryGrid.astro) | Draws the tiles (unchanged) |

**Why photos go in `src/assets/` and not `public/`:** files in `src/` are
optimized by Astro at build time (a 2 MB phone photo becomes ~120 KB WebP).
Files in `public/` are served as uploaded. That's why blog photos need
resizing first but gallery photos don't.

**Why the odd file names** (`photos/0/image.jpg`): that's how Keystatic names
a photo inside a list: list name, position, field name. Don't rename them by
hand, or the editor loses track of them. Reordering in the editor renames
them for you.

**Why `publicPath` is `../../assets/img/gallery/`:** it's not a web address
here. It's the path from the album file (`src/content/gallery/`) to the photo
folder, which `image()` follows to find the photo.

**Moved 2026-12-02:** the 32 original photos (formerly `GALLERY_IMAGES` in
`src/lib/content.ts`) became two albums: *Picnic and Recovery Celebration*
(Sept 5) and *Recovery Highlights* (Sept 20). 29 of them still need real alt
text, which can now be written in the editor.

**Build time:** every photo is resized during each build. A few hundred photos
is fine; if builds get slow, see "Revisit later: Cloudinary" in
[notes/todo-next-steps.md](../notes/todo-next-steps.md).

---

## If something goes wrong

| Problem | Fix |
| --- | --- |
| Build fails: "could not find image" | An album file points at a photo that isn't there. Usually a renamed or deleted photo folder. Re-add the photo in the editor, or remove that row. |
| Editor won't save the album | A photo has no alt text (it's required). The row is labelled "Photo (needs alt text)". |
| Photo appears sideways | Rare: the bulk command fixes rotation. Re-export the photo and add it again. |
| New photos aren't on the site | Vercel is still rebuilding (a few minutes), or the deploy failed. Check Vercel → Deployments. |
| `gallery:add` says "No photos in that folder" | They're HEIC (iPhone). Export as JPEG. |

# Admin From Scratch: The Whole Process, Start to Finish

**Use this page when you want to build the admin system again**, on a new site
or a rebuilt one. It's the map: every phase in order, what it's for, which
files are involved, and **which detailed guide to open when you reach that
phase**.

This site is the finished example. Whenever a step says "see `src/…`", open
that file in this repo and copy the idea.

Written 2026-11-26, after the admin went live on www.housingsupportrides.org.

---

## The big picture first

```
 visitor ──▶ public pages (static, built once)              no login, no database
 admin   ──▶ /admin, /keystatic ──▶ MIDDLEWARE checks cookie
                                        │
                                   ✅ valid ──▶ server page runs ──▶ Turso database
                                   ❌ none  ──▶ redirect to /admin/login
```

| Piece | Job | Tool |
| --- | --- | --- |
| **Sign-in** | Checks email + password, issues a session cookie | Better Auth (library in our code) |
| **Database** | Stores admins, sessions, rate limits, form messages | Turso (hosted libSQL / SQLite) |
| **Middleware** | The guard at the door of every admin URL | `src/middleware.ts` |
| **Admin pages** | Dashboard, Submissions, Admins | Astro server pages (`prerender = false`) |
| **Blog editor** | Write posts without code | Keystatic (+ Keystatic Cloud for email sign-in) |
| **Hosting** | Runs the server pages, holds the secrets | Vercel |

Two halves, always in this order:
- **Part A: build the code** (once, on your computer)
- **Part B: set it up live** (database, settings, first admin)

---

## Part A: Build the code

### A1. Prepare the project (15 min)

- Astro site with the **Vercel adapter** (`adapter: vercel()` in
  `astro.config.mjs`). Without an adapter, nothing can run on the server.
- Public pages stay **static** by default. Only admin pages will opt into the
  server.
- Install: `better-auth`, `@libsql/client`, `kysely`, `@libsql/kysely-libsql`.

📖 **When you're here, read:** [notes/admin-system.md](../notes/admin-system.md)
→ "The idea everything rests on: two kinds of page".

### A2. Declare the 4 secret settings (10 min)

In `astro.config.mjs` → `env.schema`: `DATABASE_URL`, `DATABASE_AUTH_TOKEN`,
`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, each with
`access: 'secret', optional: true`.

- `secret` = read on the server at runtime, never baked into the build.
- `optional` = the public site still builds before they're set.
- Also make `.env.example` listing the same 4 keys (no values), and make sure
  `.env` and `local.db` are in `.gitignore`.

📖 **Read:** [notes/admin-system.md](../notes/admin-system.md) → "Why secrets
go through `astro:env`".

### A3. Database + auth core (1–2 hours)

Two files (see `src/lib/server/`):

| File | What goes in it |
| --- | --- |
| `core.ts` | Opens the database (`file:local.db` if no URL is set), Better Auth settings, the submissions table. **No `astro:` imports** so plain Node scripts can use it too. |
| `index.ts` | The Astro side: reads the 4 secrets, opens things **lazily** (only when asked), and fails with "not configured" if production is missing settings. |

Better Auth settings that matter:
- `emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 }`
  ⚠️ `disableSignUp` is what stops strangers creating accounts.
- the **admin plugin** (gives users a `role`, and the add/remove/set-password tools)
- database-backed **rate limit** (5 sign-in tries per minute)

📖 **Read:** [notes/admin-system.md](../notes/admin-system.md) → "Why the code
is split across `core.ts` and `index.ts`" and "The security upgrade".

### A4. The sign-in endpoint (5 min)

`src/pages/api/auth/[...all].ts`: three lines that hand every `/api/auth/*`
request to Better Auth. Must have `export const prerender = false`.

### A5. Scripts for the database (30 min)

| Script | npm command | Does |
| --- | --- | --- |
| `scripts/db-migrate.ts` | `npm run db:migrate` | Creates the 6 tables (user, account, session, rateLimit, verification, submission). Prints **which** database it's using. |
| `scripts/create-admin.ts` | `npm run admin:create -- email "Name"` | Makes the first admin with a random temporary password, printed once |

Both use `node --env-file-if-exists=.env`, so `.env` decides which database
they talk to.

📖 **Read:** [notes/admin-system.md](../notes/admin-system.md) → Walkthrough 4
("where admins come from") and "How does `admin:create` make the password?".

### A6. The middleware (1 hour)

`src/middleware.ts` runs before every request:
- **Guards:** `/admin/*`, `/api/admin/*`, `/keystatic`, `/api/keystatic`
- **Lets through:** `/admin/login`, `/api/auth/*`, `/api/submissions` (the
  public forms)
- No valid session → pages redirect to `/admin/login?next=…`, API calls get
  `401`. Signed in but not `role: 'admin'` → refused.
- Database not configured → `503 "not configured"`, **only** on admin URLs.

📖 **Read:** [notes/admin-system.md](../notes/admin-system.md) → "Plain-English
answers" (the cookie, the middleware) and Walkthroughs 1–2.

### A7. The admin pages (half a day)

All in `src/pages/admin/`, all with `export const prerender = false`:

| Page | Does |
| --- | --- |
| `login.astro` | Email + password form |
| `index.astro` | Dashboard: counts, links |
| `submissions.astro` | Read, filter, delete form messages |
| `users.astro` | Add / remove admins, set password, sign out everywhere |

Plus `src/pages/api/admin/submissions/[id].ts` (delete one message).

⚠️ **The prerender trap:** forget `prerender = false` and the page is built
once as static HTML: everyone sees the same frozen page. After building, check
no admin page appears in `.vercel/output/static`.

### A8. Save form messages (1 hour)

`src/pages/api/submissions.ts` (public, rate-limited) + `src/lib/server/submissions.ts`.
The contact and volunteer forms save a copy here **after** the email sends.

📖 **Read:** [forms-and-admin-routes.md](./forms-and-admin-routes.md): how to
store another form, and how to add a new admin route safely.

### A9. The blog editor behind the login (30 min)

- Add `keystatic()` to `integrations` and write `keystatic.config.tsx`.
- The middleware from A6 already guards `/keystatic`.
- Keep admin URLs out of the sitemap (the `sitemap({ filter })` line).

📖 **Read:** the comments in [keystatic.config.tsx](../keystatic.config.tsx)
(every block is explained) and [notes/admin-system.md](../notes/admin-system.md)
→ "What is Keystatic?" and "How does the editor work?".

### A10. Test on your computer

1. `.env` **empty** → `npm run db:migrate` (must say `local.db`)
2. `npm run admin:create -- you@email.com "Your Name"`
3. `npm run dev` → `http://localhost:4321/admin` → sign in
4. Send a test contact form → it shows under Submissions
5. `npm run build` must pass

📖 **Read:** [notes/admin-system.md](../notes/admin-system.md) → "Running it on
your own computer".

---

## Part B: Set it up live

📖 **From here on, follow [admin-launch-checklist.md](./admin-launch-checklist.md)
with its tick boxes.** Details for each step are in
[admin-dashboard.md](./admin-dashboard.md), Part 2. Summary:

| Step | What | Watch out for |
| --- | --- | --- |
| B1 | **Turso database** (app.turso.tech on Windows): copy its URL, create a token | Token shows once. Password manager, never chat or git. |
| B2 | **Secret key:** `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` | Make it once. Changing it signs everyone out. |
| B3 | **4 settings in Vercel** | `BETTER_AUTH_URL` = the exact address bar URL (`https://www.…`, no slash at the end) |
| B4 | Fill `.env` with the same 4 → `db:migrate` (must say **Turso**) → `admin:create` with **your real email** | ⚠️ Then **empty `.env`** again |
| B5 | **Redeploy** in Vercel | Settings only apply after a redeploy |
| B6 | Sign in live → **Set password** on your row | 12+ characters, password manager |
| B7 | **Add 2+ more admins** on the Admins page | No "forgot password" email: admins reset each other |

---

## Part C: Let admins write posts (Keystatic Cloud)

📖 **Follow [keystatic-cloud.md](./keystatic-cloud.md), Steps 1–5.**

1. keystatic.cloud → team → project → connect the GitHub repo.
2. **Project URLs:** the live `www` address only.
3. Paste `team/project` into `KEYSTATIC_CLOUD_PROJECT` in `keystatic.config.tsx`
   → commit → push.
4. Invite admins (free plan = 3 people). **They must accept the email invite.**
5. Test post → a commit appears on GitHub → Vercel rebuilds → delete it.

---

## Part D: Hand it over

- Send admins the live address + [using-the-admin.md](./using-the-admin.md) +
  [writing-a-post.md → Adding images](./writing-a-post.md#adding-images).
- Board decisions: how long to keep form messages, deletion requests
  ([admin-dashboard.md](./admin-dashboard.md), Part 6).
- Organization email as a second owner on GitHub, Vercel, Turso, Keystatic Cloud.
- From now on, run **`git pull` before working**: admins commit posts to `main`.

---

## If something breaks

| Symptom | Where to look |
| --- | --- |
| `/admin` says "not configured" | Vercel settings missing or not redeployed. Checklist → "If something goes wrong" |
| Live sign-in always fails | `BETTER_AUTH_URL` doesn't match the address bar exactly |
| Can't sign in on localhost | Live accounts are in Turso; your computer uses `local.db`. Make a local account |
| Locked out after wrong passwords | Wait 1 minute (5 tries per minute) |
| Editor asks for GitHub login | `KEYSTATIC_CLOUD_PROJECT` empty or not deployed |
| Admin can't save posts | They haven't accepted the Keystatic Cloud invite |

Full tables: [admin-launch-checklist.md](./admin-launch-checklist.md) and
[admin-dashboard.md](./admin-dashboard.md) → Part 5.

---

## Every related document

| Doc | Use it for |
| --- | --- |
| **This page** | The order of everything |
| [admin-launch-checklist.md](./admin-launch-checklist.md) | Tick-box live setup (Parts B–D) |
| [admin-dashboard.md](./admin-dashboard.md) | Detailed steps + troubleshooting |
| [keystatic-cloud.md](./keystatic-cloud.md) | Email sign-in for the blog editor |
| [forms-and-admin-routes.md](./forms-and-admin-routes.md) | Storing another form, adding an admin route |
| [admin-accounts.md](./admin-accounts.md) | Why this design was chosen |
| [notes/admin-system.md](../notes/admin-system.md) | How it all works, in plain English |
| [notes/timeline.md](../notes/timeline.md) | When each piece was built here |

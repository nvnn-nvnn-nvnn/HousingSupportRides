# Adding a page to the admin dashboard

Example: a **Links** page (`/admin/links`) that lists the services behind the
site: GitHub, Vercel, Givebutter and so on. About 10 minutes.

## How it works (2 facts)

1. **A file is a page.** `src/pages/admin/links.astro` becomes `/admin/links`.
2. **It's private automatically.** `src/middleware.ts` makes everything under
   `/admin/` need a sign-in, **as long as the page has
   `export const prerender = false`**. Without that line it's built as a public
   file, and the check never runs.

## Step 1: Make the page

Create `src/pages/admin/links.astro`:

```astro
---
import AdminLayout from '../../layouts/AdminLayout.astro'

// ⚠️ Required on every admin page. Without it, this page is PUBLIC.
export const prerender = false

const links = [
  { name: 'GitHub', href: 'https://github.com/nvnn-nvnn-nvnn/HousingSupportRides', what: 'The site code. Every saved post becomes a commit here.' },
  { name: 'Vercel', href: 'https://vercel.com/dashboard', what: 'Hosting. Deploys, settings (env vars), domain.' },
  { name: 'Keystatic Cloud', href: 'https://keystatic.cloud', what: 'Who can edit posts and the gallery. Invite people here.' },
  { name: 'Turso', href: 'https://app.turso.tech', what: 'The database: admin accounts and form messages.' },
  { name: 'Givebutter', href: 'https://givebutter.com', what: 'Donations.' },
  { name: 'Web3Forms', href: 'https://web3forms.com', what: 'Delivers the contact and volunteer forms by email.' },
  { name: 'Squarespace Domains', href: 'https://account.squarespace.com/domains', what: 'The housingsupportrides.org domain. Renews yearly.' },
]
---

<AdminLayout title="Links" active="links">
  <h1 class="font-serif text-3xl font-semibold">Links</h1>
  <p class="mt-2 max-w-prose text-sm text-[var(--muted-foreground)]">
    The services behind the site. Sign-ins are in the password manager, never here.
  </p>

  <ul class="mt-8 grid gap-3 sm:grid-cols-2">
    {links.map((l) => (
      <li>
        <a
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          class="block rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 hover:border-[var(--primary)]"
        >
          <span class="font-semibold">{l.name} ↗</span>
          <span class="mt-1 block text-sm text-[var(--muted-foreground)]">{l.what}</span>
        </a>
      </li>
    ))}
  </ul>
</AdminLayout>
```

Want a new service? Add one line to `links`.

## Step 2: Put it in the menu

In `src/layouts/AdminLayout.astro`, change two places:

```ts
// 1. allow the new "active" name
active?: 'dashboard' | 'submissions' | 'users' | 'links'

// 2. add a menu item
const nav = [
  { key: 'dashboard', label: 'Dashboard', href: '/admin' },
  { key: 'submissions', label: 'Submissions', href: '/admin/submissions' },
  { key: 'users', label: 'Admins', href: '/admin/users' },
  { key: 'links', label: 'Links', href: '/admin/links' },
] as const
```

## Step 3: Check it

1. `npm run dev`, then open `http://localhost:4321/admin/links`. It shows the
   page with **Links** in the menu.
2. **The security check:** open a private/incognito window and go to
   `http://localhost:4321/admin/links`. It must send you to the **login page**.
   If it shows the links instead, `prerender = false` is missing.
3. `npm run build`. It must pass.
4. Commit and push. Vercel deploys it.

## Rules for any admin page

| Do | Don't |
| --- | --- |
| `export const prerender = false` at the top | Forget it. The page goes public |
| Use `AdminLayout` | Use `BaseLayout` (it adds public-site extras) |
| Link to services | Put passwords, tokens or API keys on the page. Anyone signed in can see it, and it's in GitHub |
| `target="_blank" rel="noopener noreferrer"` on outside links | Leave out `rel` |

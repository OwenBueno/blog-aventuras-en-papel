# 01 Sector Primaria

A clean, minimalist, ultra-fast personal blog built with **Hugo Extended** and the **PaperMod** theme, deployed for free on **Cloudflare Pages**.

**Live URL (after deploy):** [https://01sectorprimaria.pages.dev](https://01sectorprimaria.pages.dev)

---

## Table of contents

1. [Local setup & initialization](#1-local-setup--initialization)
2. [Production configuration (`hugo.toml`)](#2-production-configuration-hugotoml)
3. [Content workflow](#3-content-workflow)
4. [GitHub & Cloudflare Pages deployment](#4-github--cloudflare-pages-deployment)
5. [Publishing checklist](#5-publishing-checklist)

---

## 1. Local setup & initialization

### Install Hugo Extended

Hugo comes in several editions. You need **Extended** (includes Sass/SCSS support used by many themes). Verify with `hugo version` — output must contain `+extended`.

#### macOS

```bash
brew install hugo
hugo version
```

Homebrew installs the extended edition by default.

#### Windows

Pick one package manager:

```powershell
# Chocolatey
choco install hugo-extended --confirm

# Scoop
scoop install hugo-extended

# Winget
winget install Hugo.Hugo.Extended
```

#### Linux

```bash
# Debian / Ubuntu
sudo apt install hugo

# Arch Linux
sudo pacman -S hugo

# Snap
sudo snap install hugo
```

Most distro packages ship the extended build. When in doubt, download a prebuilt binary from the [Hugo releases page](https://github.com/gohugoio/hugo/releases) (choose a file with `extended` in the name).

---

### Initialize the site and Git

If you are cloning this repo, skip to [Add the PaperMod theme](#add-the-papermod-theme-via-git-submodule). For a brand-new project:

```bash
mkdir 01sectorprimaria && cd 01sectorprimaria
hugo new site . --force
git init
```

### Add the PaperMod theme via Git submodule

A Git submodule pins an exact version of the theme without copying its full history into your repo. Cloudflare Pages can fetch it during build.

```bash
git submodule add --depth=1 https://github.com/adityatelange/hugo-PaperMod.git themes/PaperMod
git submodule update --init --recursive
```

**Why submodule instead of `git clone`?**

- Your repo stores only a pointer (commit hash) to the theme, not thousands of theme files.
- Updates are deliberate: `cd themes/PaperMod && git pull && cd ../.. && git add themes/PaperMod`.
- CI/CD platforms fetch submodules with one command (see [deployment](#cloudflare-pages-setup)).

Set the theme in `hugo.toml`:

```toml
theme = "PaperMod"
```

(This repo already has PaperMod configured.)

---

## 2. Production configuration (`hugo.toml`)

The full production config lives in [`hugo.toml`](hugo.toml). Key sections explained below.

### Site basics

```toml
baseURL = "https://01sectorprimaria.pages.dev/"
locale = "en-us"
title = "01 Sector Primaria"
theme = "PaperMod"
```

| Setting | Purpose |
|---------|---------|
| `baseURL` | Canonical URL for RSS, sitemap, and OpenGraph links. Must match your Cloudflare Pages subdomain (or custom domain). |
| `locale` | Sets the HTML `lang` attribute and RSS language. |
| `title` | Browser tab title, header label, and social preview title. |

### Dark / light mode toggle

```toml
[params]
  defaultTheme = "auto"   # "auto" | "light" | "dark"
  # disableThemeToggle = false  # hide the header toggle when true
```

- `auto` — follows the visitor's OS preference; toggle still available unless disabled.
- `light` / `dark` — force a default; toggle remembers user choice in local storage.

### Table of contents (TOC)

```toml
[params]
  ShowToc = true    # show TOC on posts globally
  TocOpen = false   # collapsed by default
```

Override per post in frontmatter:

```yaml
ShowToc: true
TocOpen: true
```

### Reading time & word count

```toml
[params]
  ShowReadingTime = true
  ShowWordCount = true
```

### Social icons (GitHub, X, Email, RSS)

```toml
[[params.socialIcons]]
  name = "github"
  url = "https://github.com/YOUR_USERNAME"

[[params.socialIcons]]
  name = "x"
  url = "https://x.com/YOUR_HANDLE"

[[params.socialIcons]]
  name = "email"
  url = "mailto:you@example.com"

[[params.socialIcons]]
  name = "rss"
  url = "index.xml"
```

Replace placeholder URLs with your real profiles. PaperMod supports many [icon names](https://github.com/adityatelange/hugo-PaperMod/wiki/Icons).

### OpenGraph / Twitter Card metadata (SEO)

```toml
[params]
  env = "production"   # enables OpenGraph, Twitter Cards, JSON-LD schema
  description = "A minimalist personal blog — stories, ideas, and adventures on paper."
  author = "Andrea"
  images = ["images/og-default.png"]
```

- `env = "production"` is required for social meta tags to render.
- `images` points to a default share image in `static/images/`. Recommended size: **1200×630 px**.

### Search page (PaperMod built-in fast search)

PaperMod uses [Fuse.js](https://fusejs.io/) for instant client-side search. Two config pieces are required:

**1. Enable JSON output on the home page** (builds the search index):

```toml
[outputs]
  home = ["HTML", "RSS", "JSON"]
```

**2. Create a search page** at [`content/search.md`](content/search.md):

```yaml
---
title: "Search"
layout: "search"
summary: "search"
placeholder: "Search posts..."
---
```

**3. Optional Fuse.js tuning** in `hugo.toml`:

```toml
[params.fuseOpts]
  isCaseSensitive = false
  shouldSort = true
  location = 0
  distance = 1000
  threshold = 0.4
  minMatchCharLength = 0
  keys = ["title", "permalink", "summary", "content"]
```

Hide a page from search results with frontmatter: `searchHidden: true`.

---

## 3. Content workflow

### Post frontmatter template (`archetypes/default.md`)

Every new post inherits this template from [`archetypes/default.md`](archetypes/default.md):

```yaml
---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
date: {{ .Date }}
draft: true
tags: []
categories: []
description: ""
cover:
  image: ""
  alt: ""
  caption: ""
ShowToc: true
---
```

### Create a new post

```bash
hugo new content posts/my-first-post.md
```

Example frontmatter for a published post:

```yaml
---
title: "My First Post"
date: 2026-08-26T17:00:00-06:00
draft: false
tags: ["hugo", "blog"]
description: "A short summary for SEO and list pages."
cover:
  image: "images/my-cover.jpg"
  alt: "Cover description"
  caption: "Optional caption"
ShowToc: true
---
```

Place cover images in `static/images/` (e.g. `static/images/my-cover.jpg` → reference as `images/my-cover.jpg`).

### Preview locally (hot reload)

```bash
hugo server -D
```

Open [http://localhost:1313](http://localhost:1313). The `-D` flag includes **draft** posts. Omit `-D` to preview exactly what production will build.

Production build (what Cloudflare runs):

```bash
hugo --gc --minify
```

Output lands in `public/` (git-ignored).

---

## 4. GitHub & Cloudflare Pages deployment

### What to commit

| Commit | Do NOT commit |
|--------|---------------|
| `hugo.toml` | `public/` (build output) |
| `archetypes/`, `content/`, `static/` | `resources/` (Hugo cache) |
| `.gitignore`, `.gitmodules` | `.hugo_build.lock` |
| `themes/PaperMod` (submodule pointer) | `.DS_Store`, `Thumbs.db` |

### `.gitignore`

```gitignore
/public/
/resources/
.hugo_build.lock
.DS_Store
Thumbs.db
```

### Push to GitHub

```bash
git add .
git commit -m "Initial Hugo + PaperMod site"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/01sectorprimaria.git
git push -u origin main
```

### Cloudflare Pages setup

1. Go to the [Cloudflare dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Authorize GitHub and select your repository.
3. Set **Project name** to `01sectorprimaria` — this gives you `https://01sectorprimaria.pages.dev`.
4. Configure build settings:

| Setting | Value |
|---------|-------|
| **Framework preset** | Hugo |
| **Production branch** | `main` |
| **Build command** | `git submodule update --init --recursive && hugo --gc --minify` |
| **Build output directory** | `public` |

5. Add **Environment variables** (Settings → Variables — set for both **Production** and **Preview**):

| Variable | Example value | Why |
|----------|---------------|-----|
| `HUGO_VERSION` | `0.165.0` | Match your local `hugo version`. Cloudflare's default is often too old for PaperMod. |
| `HUGO_ENV` | `production` | Enables production-only Hugo features. |

**Important notes:**

- Use a **plain version number** for `HUGO_VERSION` (e.g. `0.165.0`). Do **not** prefix with `extended_` — Cloudflare installs Hugo Extended automatically.
- The build command includes `git submodule update --init --recursive` so PaperMod is fetched on every deploy.
- `baseURL` in `hugo.toml` is already set to `https://01sectorprimaria.pages.dev/` — no `$CF_PAGES_URL` override needed unless you switch to a custom domain.

6. Click **Save and Deploy**. First build takes 1–3 minutes.

### Page view counter (KV)

Public “vistas” chips use a Pages Function + Cloudflare KV (no database).

1. Cloudflare dashboard → **Workers & Pages** → **KV** → **Create a namespace** (e.g. `page-views`).
2. Open your Pages project → **Settings** → **Bindings** → **Add** → **KV namespace**:
   - Variable name: `PAGE_VIEWS`
   - KV namespace: the one you created
3. (Optional) Put the same ID in `wrangler.toml` under `[[kv_namespaces]]` → `id`.
4. **Redeploy** the Pages project so the binding applies.

API: `GET /api/views?path=/libros-tipi-lector/` (add `&read=1` to fetch without incrementing). Local `hugo server` shows the chip with “—” until this is deployed.

### Deployment flow

```
Write markdown → git push → Cloudflare builds → 01sectorprimaria.pages.dev
```

---

## 5. Publishing checklist

Three steps from draft to live:

### Step 1 — Write

```bash
hugo new content posts/my-new-post.md
# Edit the file: set draft: false, add tags, description, cover image
hugo server -D   # preview at http://localhost:1313
```

### Step 2 — Commit

```bash
git add .
git commit -m "Add post: My New Post"
git push
```

### Step 3 — Live

Cloudflare Pages automatically rebuilds on every push to `main`. Check the **Deployments** tab in the Cloudflare dashboard. Your post appears at:

```
https://01sectorprimaria.pages.dev/posts/my-new-post/
```

---

## Custom domain (optional)

To use your own domain (e.g. `01sectorprimaria.com`):

1. Add the custom domain in Cloudflare Pages → **Custom domains**.
2. Update `baseURL` in `hugo.toml` to match (e.g. `https://01sectorprimaria.com/`).
3. Commit and push — Cloudflare redeploys automatically.

---

## Useful commands reference

```bash
hugo version                              # check installed version
hugo server -D                            # local dev server with drafts
hugo --gc --minify                        # production build
hugo new content posts/slug.md            # new post from archetype
git submodule update --remote themes/PaperMod  # update theme
```

## Links

- [Hugo documentation](https://gohugo.io/documentation/)
- [PaperMod wiki](https://github.com/adityatelange/hugo-PaperMod/wiki)
- [Cloudflare Pages — Hugo guide](https://developers.cloudflare.com/pages/framework-guides/deploy-a-hugo-site/)

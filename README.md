# Davies Folorunso — Portfolio

Personal portfolio and blog, live at **[www.oladavies.online](https://www.oladavies.online)**.

A minimalist, single-page-feel site with an interactive star-field background, a light/dark theme, a projects gallery and a markdown blog. Every page is pre-rendered to static HTML at build time, so it loads fast and search engines and link previews see real content.

## Tech stack

- [Vue 3](https://vuejs.org/) + TypeScript, built with [Vite](https://vite.dev/)
- [vite-ssg](https://github.com/antfu-collective/vite-ssg) for static pre-rendering, with [@unhead/vue](https://unhead.unjs.io/) for page titles and link-preview tags
- [Bootstrap 5](https://getbootstrap.com/) (Sass, only the modules in use) and [lucide](https://lucide.dev/) icons
- [@vueuse/core](https://vueuse.org/) and [@vueuse/motion](https://motion.vueuse.org/) for theme, input tracking and scroll animations
- Blog posts are markdown files rendered by [unplugin-vue-markdown](https://github.com/unplugin/unplugin-vue-markdown) with Prism highlighting
- Hosted on [Vercel](https://vercel.com/)

## Getting started

Requires Node.js 20.19 or newer (needed by Vite 7).

```bash
npm install
npm run dev       # dev server at http://localhost:5173
npm run build     # type-check, then pre-render everything into dist/
npm run preview   # serve dist/ to check the production build
```

## Project structure

```
content/blog/          Blog posts (markdown with front matter)
public/                Copied as-is: CV, favicon, robots.txt, blog preview images
src/
  assets/              Images, tech icons and the global stylesheet (scss/main.scss)
  components/          Dock, theme toggle, star-field background, blog preview
  composables/         useBlog (posts), usePageMeta (titles/previews), useTextMorph (hero text)
  constants/           The site's content: personal.ts, projects.ts, automations.ts, skills.ts
  views/               Home, Projects, Blog list, Blog post and 404 pages
  utils/slug.ts        Turns blog file names into URLs
vite.config.ts         Build setup, blog pre-rendering and sitemap generation
vercel.json            Clean URLs and the redirect for the old blog-post address
```

## Editing content

Most text lives in `src/constants/`:

- **About, experience, email and social links:** `personal.ts`
- **Projects:** `projects.ts` — add an entry and a screenshot in `src/assets/images/projects/` (WebP, about 1280px wide keeps pages light)
- **Scripts & automations:** `automations.ts` — work that is not a website (scripts, workflows, integrations); no screenshot needed, and `github` / `link` are optional
- **Skills:** `skills.ts`, with icons in `src/assets/icons/`

### The CV

The downloadable CV (`public/documents/Davies_Folorunso_CV.pdf`) is built from `cv/cv.html`. Edit the HTML (open it in a browser to preview), then rebuild the PDF with:

```bash
npm run cv:pdf
```

This prints the page with a headless Chrome or Edge, so no extra packages are needed. Set `CHROME_PATH` if the browser is somewhere unusual. Keep its job titles and dates in step with `personal.ts`.

### Writing a blog post

Add a markdown file to `content/blog/`. Its address comes from the file name: `My New Post.md` becomes `/blog/my-new-post`. Start it with front matter:

```markdown
---
title: "My New Post"
description: "One or two sentences shown on cards and in link previews."
date: "2026-12-14"
readTime: "4 min read"
tags: ["Vue", "Notes"]
image: "/images/Blog/my-new-post.jpg"
---
```

- `image` is the card and link-preview picture; put it in `public/images/Blog/`. Use JPG or PNG there, since some link-preview services don't accept WebP.
- Images inside the post can live in `src/assets/images/Blog/` and be referenced relatively, e.g. `![Alt text](../../src/assets/images/Blog/picture.webp)`.

The build pre-renders the new page and adds it to `sitemap.xml` automatically.

## Deployment

Pushing to `main` deploys to production on Vercel; other branches get preview deployments. The site's address is set in `SITE_URL` in `src/composables/usePageMeta.ts` and `vite.config.ts` (used for canonical links, share links and the sitemap) — update both if the domain changes.

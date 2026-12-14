import { fileURLToPath, URL } from 'node:url'
import { readdirSync, writeFileSync } from 'node:fs'

import { defineConfig } from 'vite'
import type {} from 'vite-ssg' // adds the `ssgOptions` key to Vite's config type
import vue from '@vitejs/plugin-vue'
import Markdown from 'unplugin-vue-markdown/vite'
import Prism from 'markdown-it-prism'
import { slugify } from './src/utils/slug'

const SITE_URL = 'https://www.oladavies.online'

// One pre-rendered page per markdown file in content/blog, using the same
// slug the app builds its links with.
const blogSlugs = readdirSync(fileURLToPath(new URL('./content/blog', import.meta.url)))
  .filter((file) => file.endsWith('.md'))
  .map((file) => slugify(file.replace(/\.md$/, '')))

const blogRoutes = blogSlugs.map((slug) => `/blog/${slug}`)

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  define: {
    // Build time, so the pre-rendered HTML and the first browser render agree
    // on time-based content (featured project, copyright year).
    __BUILD_TIME__: JSON.stringify(Date.now()),
  },
  plugins: [
    vue({
      include: [/\.vue$/, /\.md$/], // allow Vue to process .md files
    }),
    Markdown({
      wrapperClasses: 'prose',
      frontmatter: true,
      exportFrontmatter: true,
      markdownItSetup(md) {
        md.use(Prism as any)
      }
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  ssgOptions: {
    // vite-ssg only renders static routes by default; add every blog post so
    // /blog/<slug> exists as a real page instead of a 404.
    includedRoutes: (paths) => [
      ...paths.filter((path) => !path.includes(':')),
      ...blogRoutes,
    ],
    // List every page for search engines (robots.txt points here).
    onFinished() {
      const pages = ['/', '/projects', '/blog', ...blogRoutes]
      const urls = pages
        .map((path) => `  <url><loc>${SITE_URL}${path === '/' ? '/' : path}</loc></url>`)
        .join('\n')
      writeFileSync(
        fileURLToPath(new URL('./dist/sitemap.xml', import.meta.url)),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      )
    },
  },
})

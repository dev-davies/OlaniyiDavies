import { fileURLToPath, URL } from 'node:url'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

import { defineConfig } from 'vite'
import type {} from 'vite-ssg' // adds the `ssgOptions` key to Vite's config type
import vue from '@vitejs/plugin-vue'
import Markdown from 'unplugin-vue-markdown/vite'
import Prism from 'markdown-it-prism'
import { slugify } from './src/utils/slug'
import { imageDimensions } from './src/utils/imageDimensions'

const SITE_URL = 'https://www.oladavies.online'

// One pre-rendered page per markdown file in content/blog, using the same
// slug the app builds its links with.
const blogDir = fileURLToPath(new URL('./content/blog', import.meta.url))
const blogPosts = readdirSync(blogDir)
  .filter((file) => file.endsWith('.md'))
  .map((file) => {
    // Last real edit for the sitemap: `updated` in the front matter, else `date`
    const frontMatter = readFileSync(resolve(blogDir, file), 'utf-8').split(/^---$/m)[1] ?? ''
    const field = (name: string) => frontMatter.match(new RegExp(`^${name}:\\s*"?([\\d-]+)"?`, 'm'))?.[1]
    return {
      route: `/blog/${slugify(file.replace(/\.md$/, ''))}`,
      lastmod: field('updated') ?? field('date'),
    }
  })

const blogRoutes = blogPosts.map((post) => post.route)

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

        // Blog images: give each one its width and height, so the page keeps
        // room for it while it loads. The first (the header) loads straight
        // away; the rest wait until they are scrolled near.
        const renderImage = md.renderer.rules.image!
        md.renderer.rules.image = (tokens, idx, options, env, self) => {
          const token = tokens[idx]!
          const src = token.attrGet('src')
          if (src && env?.id && !/^(?:[a-z]+:|\/\/)/i.test(src)) {
            try {
              const size = imageDimensions(readFileSync(resolve(dirname(env.id), decodeURI(src))))
              if (size) {
                token.attrSet('width', String(size.width))
                token.attrSet('height', String(size.height))
              }
            } catch {
              // Leave the image as written if the file can't be read
            }
          }
          env.imageCount = (env.imageCount ?? 0) + 1
          if (env.imageCount === 1) {
            token.attrSet('fetchpriority', 'high')
          } else {
            token.attrSet('loading', 'lazy')
          }
          token.attrSet('decoding', 'async')
          return renderImage(tokens, idx, options, env, self)
        }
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
      // Last-updated dates only where they are known for certain: each post,
      // and the blog list (its newest post). The other pages have none.
      const newestPost = blogPosts.map((post) => post.lastmod).filter(Boolean).sort().at(-1)
      const pages: { path: string; lastmod?: string }[] = [
        { path: '/' },
        { path: '/projects' },
        { path: '/blog', lastmod: newestPost },
        ...blogPosts.map((post) => ({ path: post.route, lastmod: post.lastmod })),
      ]
      const urls = pages
        .map(({ path, lastmod }) =>
          `  <url><loc>${SITE_URL}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`,
        )
        .join('\n')
      writeFileSync(
        fileURLToPath(new URL('./dist/sitemap.xml', import.meta.url)),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      )
    },
  },
})

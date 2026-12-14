import { fileURLToPath, URL } from 'node:url'
import { readdirSync } from 'node:fs'

import { defineConfig } from 'vite'
import type {} from 'vite-ssg' // adds the `ssgOptions` key to Vite's config type
import { slugify } from './src/utils/slug'

// One pre-rendered page per markdown file in content/blog, using the same
// slug the app builds its links with.
const blogSlugs = readdirSync(fileURLToPath(new URL('./content/blog', import.meta.url)))
  .filter((file) => file.endsWith('.md'))
  .map((file) => slugify(file.replace(/\.md$/, '')))
import vue from '@vitejs/plugin-vue'
import Markdown from 'unplugin-vue-markdown/vite'
import Prism from 'markdown-it-prism'

// https://vite.dev/config/
export default defineConfig({
  base: '/',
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
      ...blogSlugs.map((slug) => `/blog/${slug}`),
    ],
  },
})

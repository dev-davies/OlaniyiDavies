import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { personal } from '@/constants/personal'
import portraitUrl from '@/assets/images/portrait.jpg'

/** The live site's address (the bare domain redirects here). */
export const SITE_URL = 'https://www.oladavies.online'

const SITE_NAME = 'Davies Folorunso'
const JOB_TITLE = 'Full Stack Developer & Bitrix24 Automation Specialist'
// Search results show about 60 characters of a title and 155-160 of a description.
const DEFAULT_TITLE = 'Davies Folorunso | Full Stack Developer & Bitrix24 Specialist'
const DEFAULT_DESCRIPTION =
  'Davies Folorunso is a full stack developer and Bitrix24 automation specialist who builds web apps, e-commerce sites, REST API integrations and workflows.'

/** Wide (1200×630) link-preview card used by pages without their own picture. */
const DEFAULT_IMAGE = {
  url: '/images/og-card.jpg',
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}, ${JOB_TITLE}`,
}

export interface PageMeta {
  /** Page name; " | Davies Folorunso" is appended. Leave out for the home page. */
  title?: string
  /** Shorter title for the browser tab and search results, when `title` is long. */
  seoTitle?: string
  description?: string
  /** Site path ("/images/x.jpg") or full URL of the link-preview image. */
  image?: string
  type?: 'website' | 'article'
  /** Keep the page out of search results (e.g. "post not found"). */
  noindex?: boolean
  /** Articles: first published and last updated (YYYY-MM-DD). */
  publishedTime?: string
  modifiedTime?: string
  tags?: string[]
  /** Schema.org structured data describing the page, for search engines. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}

export const absoluteUrl = (pathOrUrl: string) =>
  /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`

/** Schema.org description of Davies, shared by the home page and the blog. */
export const personSchema = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#person`,
  name: personal.name,
  url: `${SITE_URL}/`,
  image: absoluteUrl(portraitUrl),
  jobTitle: JOB_TITLE,
  worksFor: { '@type': 'Organization', name: personal.experience[0]!.company },
  address: { '@type': 'PostalAddress', addressLocality: 'Ibadan', addressCountry: 'NG' },
  sameAs: [personal.social.github, personal.social.linkedin],
  knowsAbout: [
    'Bitrix24', 'Workflow automation', 'REST APIs', 'Webhooks', 'Vue.js', 'Nuxt',
    'Node.js', 'Laravel', 'Python', 'WordPress', 'E-commerce',
  ],
}

/**
 * Sets the tab title, description, canonical URL, the Open Graph / Twitter
 * tags that link previews (WhatsApp, LinkedIn, X, Slack...) read, and any
 * structured data. vite-ssg writes these into each pre-rendered page.
 */
export function usePageMeta(meta: MaybeRefOrGetter<PageMeta>) {
  const route = useRoute()

  useHead(
    computed(() => {
      const m = toValue(meta)
      const title = m.seoTitle || m.title
        ? `${m.seoTitle || m.title} | ${SITE_NAME}`
        : DEFAULT_TITLE
      // Previews have room for the full title
      const shareTitle = m.title ? `${m.title} | ${SITE_NAME}` : DEFAULT_TITLE
      const description = m.description || DEFAULT_DESCRIPTION
      const url = absoluteUrl(route.path)
      const image = m.image
        ? { url: absoluteUrl(m.image), alt: m.title || SITE_NAME }
        : { ...DEFAULT_IMAGE, url: absoluteUrl(DEFAULT_IMAGE.url) }
      const isArticle = m.type === 'article'
      const jsonLd = m.jsonLd ? (Array.isArray(m.jsonLd) ? m.jsonLd : [m.jsonLd]) : []

      return {
        title,
        link: [{ rel: 'canonical', href: url }],
        meta: [
          { name: 'description', content: description },
          ...(m.noindex ? [{ name: 'robots', content: 'noindex' }] : []),
          { name: 'author', content: SITE_NAME },
          { property: 'og:site_name', content: SITE_NAME },
          { property: 'og:locale', content: 'en_GB' },
          { property: 'og:type', content: m.type || 'website' },
          { property: 'og:title', content: shareTitle },
          { property: 'og:description', content: description },
          { property: 'og:url', content: url },
          { property: 'og:image', content: image.url },
          { property: 'og:image:alt', content: image.alt },
          ...('width' in image
            ? [
                { property: 'og:image:width', content: String(image.width) },
                { property: 'og:image:height', content: String(image.height) },
              ]
            : []),
          ...(isArticle
            ? [
                { property: 'article:author', content: SITE_NAME },
                ...(m.publishedTime ? [{ property: 'article:published_time', content: m.publishedTime }] : []),
                ...(m.modifiedTime ? [{ property: 'article:modified_time', content: m.modifiedTime }] : []),
                ...(m.tags ?? []).map((tag) => ({ property: 'article:tag', content: tag })),
              ]
            : []),
          { name: 'twitter:card', content: 'summary_large_image' },
          { name: 'twitter:title', content: shareTitle },
          { name: 'twitter:description', content: description },
          { name: 'twitter:image', content: image.url },
          { name: 'twitter:image:alt', content: image.alt },
        ],
        script: jsonLd.map((data) => ({
          type: 'application/ld+json',
          // Escape "<" so text in the data can never close the script tag
          innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c'),
        })),
      }
    }),
  )
}

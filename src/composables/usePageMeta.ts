import { computed, toValue, type MaybeRefOrGetter } from 'vue'
import { useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import portraitUrl from '@/assets/images/portrait.jpg'

/** The live site's address (the bare domain redirects here). */
export const SITE_URL = 'https://www.oladavies.online'

const SITE_NAME = 'Davies Folorunso'
const DEFAULT_TITLE = 'Davies Folorunso | Full Stack Developer Portfolio'
const DEFAULT_DESCRIPTION =
  'Portfolio of Davies Folorunso, a Full Stack Developer specializing in clean, responsive, and accessible web experiences.'

export interface PageMeta {
  /** Page name; " | Davies Folorunso" is appended. Leave out for the home page. */
  title?: string
  description?: string
  /** Site path ("/images/x.jpg") or full URL of the link-preview image. */
  image?: string
  type?: 'website' | 'article'
  /** Keep the page out of search results (e.g. "post not found"). */
  noindex?: boolean
}

const absolute = (pathOrUrl: string) =>
  /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`

/**
 * Sets the tab title, description, canonical URL and the Open Graph / Twitter
 * tags that link previews (WhatsApp, LinkedIn, X, Slack...) read. vite-ssg
 * writes these into each pre-rendered page.
 */
export function usePageMeta(meta: MaybeRefOrGetter<PageMeta>) {
  const route = useRoute()

  useHead(
    computed(() => {
      const m = toValue(meta)
      const title = m.title ? `${m.title} | ${SITE_NAME}` : DEFAULT_TITLE
      const description = m.description || DEFAULT_DESCRIPTION
      const url = absolute(route.path)
      const image = absolute(m.image || portraitUrl)

      return {
        title,
        link: [{ rel: 'canonical', href: url }],
        meta: [
          { name: 'description', content: description },
          ...(m.noindex ? [{ name: 'robots', content: 'noindex' }] : []),
          { property: 'og:site_name', content: SITE_NAME },
          { property: 'og:type', content: m.type || 'website' },
          { property: 'og:title', content: title },
          { property: 'og:description', content: description },
          { property: 'og:url', content: url },
          { property: 'og:image', content: image },
          { name: 'twitter:card', content: 'summary_large_image' },
          { name: 'twitter:title', content: title },
          { name: 'twitter:description', content: description },
          { name: 'twitter:image', content: image },
        ],
      }
    }),
  )
}

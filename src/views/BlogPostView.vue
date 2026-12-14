<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBlog } from '@/composables/useBlog'
import { formatPostDate, toIsoDateTime } from '@/utils/date'
import { usePageMeta, personSchema, absoluteUrl, SITE_URL } from '@/composables/usePageMeta'
import { personal } from '@/constants/personal'
import { ArrowLeft, Linkedin } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const slug = computed(() => route.params.slug as string)

const { getPostBySlug, getAdjacentPosts } = useBlog()
const post = computed(() => getPostBySlug(slug.value))

// An old-style link (e.g. with spaces) still finds the post; swap the address
// bar to the clean URL so it is the one people copy and share.
onMounted(() => {
  if (post.value && post.value.slug !== slug.value) {
    router.replace({ path: `/blog/${post.value.slug}`, query: route.query, hash: route.hash })
  }
})
const adjacentPosts = computed(() => getAdjacentPosts(slug.value))

// The post's public address. Built from the live domain and the clean slug, so
// it is identical in the pre-rendered HTML and in the browser, and shares
// never carry an old-style or localhost URL.
const postUrl = computed(() => (post.value ? `${SITE_URL}/blog/${post.value.slug}` : SITE_URL))

const shareOnX = computed(() =>
  `https://x.com/intent/post?text=${encodeURIComponent(post.value?.frontmatter.title ?? '')}&url=${encodeURIComponent(postUrl.value)}`
)
const shareOnLinkedIn = computed(() =>
  `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl.value)}`
)

usePageMeta(() => {
  if (!post.value) return { title: 'Post not found', noindex: true }
  const fm = post.value.frontmatter
  const published = toIsoDateTime(fm.date)
  const modified = toIsoDateTime(fm.updated || fm.date)
  return {
    title: fm.title,
    seoTitle: fm.seoTitle,
    description: fm.description,
    image: fm.image,
    type: 'article',
    publishedTime: published,
    modifiedTime: modified,
    tags: fm.tags,
    jsonLd: [
      {
        '@type': 'BlogPosting',
        headline: fm.title,
        description: fm.description,
        url: postUrl.value,
        mainEntityOfPage: postUrl.value,
        ...(fm.image ? { image: absoluteUrl(fm.image) } : {}),
        datePublished: published,
        dateModified: modified,
        ...(fm.tags?.length ? { keywords: fm.tags.join(', ') } : {}),
        inLanguage: 'en',
        author: personSchema,
        publisher: { '@id': personSchema['@id'] },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: fm.title, item: postUrl.value },
        ],
      },
    ],
  }
})
</script>

<template>
  <main id="main-content" class="blog-post-view py-5">
    <div class="container" v-if="post">
      <div class="row justify-content-center">
        <div class="col-lg-8 col-md-10">
          <RouterLink to="/blog" class="text-decoration-none text-muted mb-4 d-inline-flex align-items-center gap-2 transition-hover">
            <ArrowLeft :size="16" /> Back to Blog
          </RouterLink>

          <header class="mb-5">
            <h1 class="fw-bold mb-3 display-5">{{ post.frontmatter.title }}</h1>
            <div class="d-flex align-items-center text-muted gap-3">
              <time :datetime="post.frontmatter.date">{{ formatPostDate(post.frontmatter.date) }}</time>
              <span>•</span>
              <span>{{ post.frontmatter.readTime }}</span>
            </div>
            <hr class="mt-4 mb-5" />
          </header>

          <!-- Render the markdown content -->
          <article class="prose mb-5">
            <component :is="post.component" />
          </article>

          <!-- Tags Section -->
          <div v-if="post.frontmatter.tags?.length" class="mt-5 pt-4 border-top">
            <h2 class="h5 fw-bold mb-3">Tags</h2>
            <div class="d-flex flex-wrap gap-2">
              <span v-for="tag in post.frontmatter.tags" :key="tag" class="badge bg-body-secondary text-body-emphasis border px-3 py-2">
                #{{ tag }}
              </span>
            </div>
          </div>

          <!-- Share Section -->
          <div class="mt-4 d-flex align-items-center gap-3">
            <p class="h6 mb-0 fw-bold">Share this article:</p>
            <a :href="shareOnX" target="_blank" rel="noopener noreferrer" class="btn btn-sm share-btn rounded-pill px-3 d-inline-flex align-items-center" aria-label="Share on X (opens in new tab)">
              <!-- X logo (lucide has no brand icon for it) -->
              <svg class="me-1" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
              </svg>
              X
            </a>
            <a :href="shareOnLinkedIn" target="_blank" rel="noopener noreferrer" class="btn btn-sm share-btn rounded-pill px-3 d-inline-flex align-items-center" aria-label="Share on LinkedIn (opens in new tab)">
              <Linkedin :size="16" class="me-1" aria-hidden="true" /> LinkedIn
            </a>
          </div>

          <!-- What do you think Section -->
          <div class="mt-5 bg-body-tertiary border p-4 rounded-4 text-center">
            <h2 class="h4 fw-bold mb-2 text-body-emphasis">What do you think?</h2>
            <p class="text-body-secondary mb-3">Do you disagree, have additions, or just want to discuss? I'd love to hear from you.</p>
            <a :href="`mailto:${personal.email}`" class="btn btn-primary px-4 py-2 fw-medium">
              Email me at {{ personal.email }}
            </a>
          </div>

          <!-- Previous / Next Section -->
          <div class="mt-5 pt-4 border-top d-flex justify-content-between">
             <RouterLink v-if="adjacentPosts.prev" :to="`/blog/${adjacentPosts.prev.slug}`" class="text-decoration-none w-50 pe-3 transition-hover">
               <div class="text-body-secondary small mb-1">← Previous Post</div>
               <div class="fw-bold text-body-emphasis">{{ adjacentPosts.prev.frontmatter.title }}</div>
             </RouterLink>
             <div v-else class="w-50 pe-3"></div>

             <RouterLink v-if="adjacentPosts.next" :to="`/blog/${adjacentPosts.next.slug}`" class="text-decoration-none text-end w-50 ps-3 transition-hover">
               <div class="text-body-secondary small mb-1">Next Post →</div>
               <div class="fw-bold text-body-emphasis">{{ adjacentPosts.next.frontmatter.title }}</div>
             </RouterLink>
             <div v-else class="w-50 ps-3"></div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="container text-center py-5" v-else>
      <h1 class="h2 fw-bold mb-3">Post not found</h1>
      <p class="text-secondary mb-4">The article you're looking for doesn't exist or has been moved.</p>
      <RouterLink to="/blog" class="btn btn-primary px-4 py-2">Return to Blog</RouterLink>
    </div>
  </main>
</template>

<style scoped>
.transition-hover {
  transition: color 0.2s ease;
}
.transition-hover:hover {
  color: var(--bs-primary) !important;
}

/* Base styles for the prose markdown content */
.prose :deep(h1), .prose :deep(h2), .prose :deep(h3), .prose :deep(h4), .prose :deep(h5), .prose :deep(h6) {
  margin-top: 2rem;
  margin-bottom: 1rem;
  font-weight: 700;
  color: var(--bs-heading-color);
}
.prose :deep(p), .prose :deep(li) {
  margin-bottom: 1.25rem;
  line-height: 1.7;
  color: var(--bs-body-color);
}
.prose :deep(pre) {
  background-color: var(--bs-tertiary-bg, #f8f9fa);
  color: var(--bs-body-color);
  border-radius: 8px;
  padding: 1rem;
  overflow-x: auto;
  margin-bottom: 1.5rem;
}
.prose :deep(code) {
  font-family: SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 0.875em;
}
.prose :deep(img) {
  max-width: 100%;
  /* The width/height attributes only set the shape, so the space is kept while it loads */
  height: auto;
  max-height: 400px;
  object-fit: cover;
  border-radius: 16px;
  box-shadow: 0 0.5rem 1.5rem rgba(0, 0, 0, 0.1);
  margin: 2.5rem auto;
  display: block;
}

.share-btn {
  border: 1px solid var(--bs-border-color);
  color: var(--bs-body-color);
  background-color: transparent;
  transition: all 0.2s ease;
}
.share-btn:hover {
  background-color: var(--bs-primary);
  border-color: var(--bs-primary);
  color: #fff !important;
}
</style>

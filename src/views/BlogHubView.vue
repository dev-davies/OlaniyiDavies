<script setup lang="ts">
import { useBlog } from '@/composables/useBlog'
import { formatPostDate, toIsoDateTime } from '@/utils/date'
import { ArrowRight } from 'lucide-vue-next'
import { usePageMeta, personSchema, SITE_URL } from '@/composables/usePageMeta'

const { posts } = useBlog()

usePageMeta(() => ({
  title: 'Thoughts, Ramblings & Rumination',
  description: 'Essays by Davies Folorunso on stories, philosophy, pop culture, and the moments that make you think twice.',
  jsonLd: {
    '@type': 'Blog',
    name: 'Davies Folorunso | Blog',
    url: `${SITE_URL}/blog`,
    author: personSchema,
    blogPost: posts.value.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.frontmatter.title,
      url: `${SITE_URL}/blog/${post.slug}`,
      datePublished: toIsoDateTime(post.frontmatter.date),
    })),
  },
}))
</script>

<template>
  <main id="main-content" class="blog-hub-view py-5">
    <div class="container">
      <div class="mb-5 text-center">
        <h1 class="display-4 fw-bold">Thoughts, Ramblings &amp; Rumination</h1>
        <p class="lead text-secondary">Essays on stories, philosophy, pop culture, and the moments that make you think twice.</p>
      </div>

      <div class="row g-4">
        <div v-for="post in posts" :key="post.slug" class="col-md-6 col-lg-4">
          <RouterLink :to="`/blog/${post.slug}`" class="text-decoration-none">
            <div class="card h-100 border-0 shadow-sm blog-card transition-hover overflow-hidden">
              <img v-if="post.frontmatter.thumbnail || post.frontmatter.image" :src="post.frontmatter.thumbnail || post.frontmatter.image" class="card-img-top" :alt="post.frontmatter.title" width="800" height="400" loading="lazy" decoding="async" style="height: 200px; object-fit: cover;" />
              <div class="card-body p-4 d-flex flex-column">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <time class="text-body-secondary small" :datetime="post.frontmatter.date">{{ formatPostDate(post.frontmatter.date) }}</time>
                  <span class="badge bg-body-secondary text-body-emphasis border">{{ post.frontmatter.readTime }}</span>
                </div>
                <h2 class="h4 card-title fw-bold text-body-emphasis mb-3">{{ post.frontmatter.title }}</h2>
                <p class="card-text text-body-secondary mb-4 flex-grow-1">
                  {{ post.frontmatter.description }}
                </p>
                <div class="mt-auto text-body-emphasis fw-medium d-flex align-items-center">
                  Read More
                  <ArrowRight class="ms-2" :size="16" />
                </div>
              </div>
            </div>
          </RouterLink>
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.blog-hub-view {
  min-height: 100vh;
}
.blog-card {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border-radius: 12px;
}
.blog-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 1rem 3rem rgba(0,0,0,.175)!important;
}
</style>

<script setup lang="ts">
import { useBlog } from '@/composables/useBlog'
import { formatPostDate } from '@/utils/date'
import { ArrowRight } from 'lucide-vue-next'
import { usePageMeta } from '@/composables/usePageMeta'

const { posts } = useBlog()

usePageMeta({
  title: 'Blog',
  description: 'Thoughts, tutorials, and insights on development by Davies Folorunso.',
})
</script>

<template>
  <main id="main-content" class="blog-hub-view py-5">
    <div class="container">
      <div class="mb-5 text-center">
        <h1 class="display-4 fw-bold">Blog</h1>
        <p class="lead text-secondary">Thoughts, tutorials, and insights on development.</p>
      </div>

      <div class="row g-4">
        <div v-for="post in posts" :key="post.slug" class="col-md-6 col-lg-4">
          <RouterLink :to="`/blog/${post.slug}`" class="text-decoration-none">
            <div class="card h-100 border-0 shadow-sm blog-card transition-hover overflow-hidden">
              <img v-if="post.frontmatter.image" :src="post.frontmatter.image" class="card-img-top" :alt="post.frontmatter.title" style="height: 200px; object-fit: cover;" />
              <div class="card-body p-4 d-flex flex-column">
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <time class="text-body-secondary small" :datetime="post.frontmatter.date">{{ formatPostDate(post.frontmatter.date) }}</time>
                  <span class="badge bg-body-secondary text-body-emphasis border">{{ post.frontmatter.readTime }}</span>
                </div>
                <h2 class="h4 card-title fw-bold text-body-emphasis mb-3">{{ post.frontmatter.title }}</h2>
                <p class="card-text text-body-secondary mb-4 flex-grow-1">
                  {{ post.frontmatter.description }}
                </p>
                <div class="mt-auto text-primary fw-medium d-flex align-items-center">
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

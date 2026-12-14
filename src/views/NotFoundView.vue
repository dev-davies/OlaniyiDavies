<script setup lang="ts">
import { ArrowLeft, FolderGit2, BookOpen } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'
import { usePageMeta } from '@/composables/usePageMeta'

usePageMeta({
  title: 'Page not found',
  description: "The page you're looking for doesn't exist or has moved.",
  noindex: true,
})
</script>

<template>
  <main id="main-content" class="container not-found d-flex align-items-center justify-content-center text-center">
    <div class="py-5">
      <p class="error-code fw-bold mb-2" aria-hidden="true">404</p>
      <h1 class="h2 fw-bold mb-3">Page not found</h1>
      <p class="lead text-secondary mx-auto mb-5" style="max-width: 520px;">
        This page doesn't exist or has moved. It may have drifted off with the stars.
      </p>

      <div class="d-flex justify-content-center gap-3 flex-wrap">
        <RouterLink to="/" class="btn btn-primary btn-lg rounded-pill px-4 d-inline-flex align-items-center">
          <ArrowLeft class="me-2" :size="20" aria-hidden="true" /> Back to Home
        </RouterLink>
        <RouterLink to="/projects" class="btn btn-outline-secondary btn-lg rounded-pill px-4 d-inline-flex align-items-center">
          <FolderGit2 class="me-2" :size="20" aria-hidden="true" /> Projects
        </RouterLink>
        <RouterLink to="/blog" class="btn btn-outline-secondary btn-lg rounded-pill px-4 d-inline-flex align-items-center">
          <BookOpen class="me-2" :size="20" aria-hidden="true" /> Blog
        </RouterLink>
      </div>
    </div>
  </main>
</template>

<style scoped>
/* Full screen minus the bottom dock, like the home hero */
.not-found {
  min-height: calc(100vh - 7rem);
  min-height: calc(100svh - 7rem);
}

.error-code {
  font-size: clamp(6rem, 22vw, 11rem);
  line-height: 1;
  letter-spacing: -0.05em;
  color: var(--text-color);
  opacity: 0.12;
}
</style>

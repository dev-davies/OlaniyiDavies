<script setup lang="ts">
import { Github, ExternalLink } from 'lucide-vue-next';
import type { Automation } from '@/types/automation';

defineProps<{
  item: Automation;
  /** Heading level for the title, so it fits the page's outline */
  headingTag?: 'h3' | 'h2';
}>();
</script>

<template>
  <div class="card h-100 automation-card p-4">
    <div class="d-flex align-items-center gap-2 mb-3">
      <span class="icon-badge d-inline-flex align-items-center justify-content-center rounded-3" aria-hidden="true">
        <component :is="item.icon" :size="20" />
      </span>
      <component :is="headingTag || 'h3'" class="h6 fw-bold mb-0">{{ item.title }}</component>
    </div>

    <p class="text-secondary small mb-3 flex-grow-1">{{ item.description }}</p>

    <div class="d-flex flex-wrap gap-2">
      <span v-for="tag in item.tags" :key="tag" class="tech-badge">{{ tag }}</span>
    </div>

    <div v-if="item.github || item.link" class="d-flex gap-3 mt-3">
      <a
        v-if="item.github"
        :href="item.github"
        target="_blank"
        rel="noopener noreferrer"
        class="small text-secondary text-decoration-none d-inline-flex align-items-center gap-1 card-link-text"
        :aria-label="`${item.title} code on GitHub (opens in new tab)`"
      >
        <Github :size="16" aria-hidden="true" /> Code
      </a>
      <a
        v-if="item.link"
        :href="item.link"
        target="_blank"
        rel="noopener noreferrer"
        class="small text-secondary text-decoration-none d-inline-flex align-items-center gap-1 card-link-text"
        :aria-label="`More about ${item.title} (opens in new tab)`"
      >
        <ExternalLink :size="16" aria-hidden="true" /> Details
      </a>
    </div>
  </div>
</template>

<style scoped>
.automation-card {
  background-color: var(--card-bg);
  border: 1px solid var(--border-color) !important;
  transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
}

.automation-card:hover {
  transform: translateY(-4px);
  border-color: rgba(0, 0, 0, 0.2) !important;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.06);
}

[data-bs-theme="dark"] .automation-card:hover {
  border-color: rgba(255, 255, 255, 0.3) !important;
  box-shadow: 0 12px 30px rgba(255, 255, 255, 0.04);
}

.icon-badge {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  background: rgba(0, 0, 0, 0.05);
  color: var(--text-color);
}

[data-bs-theme="dark"] .icon-badge {
  background: rgba(255, 255, 255, 0.08);
}

.tech-badge {
  padding: 0.3rem 0.7rem;
  border-radius: 99px;
  font-size: 0.7rem;
  font-weight: 500;
  background: rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.08);
  color: var(--text-secondary);
}

[data-bs-theme="dark"] .tech-badge {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.card-link-text:hover {
  color: var(--text-color) !important;
}
</style>

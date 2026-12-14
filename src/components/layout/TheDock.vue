<script setup lang="ts">
import { Home, FolderGit2, Github, Linkedin, Mail } from 'lucide-vue-next';
import ThemeToggle from './ThemeToggle.vue';
import { RouterLink } from 'vue-router';
import { personal } from '@/constants/personal';

// Defines the items in the dock
const dockItems = [
  { name: 'Home', icon: Home, route: '/' },
  { name: 'Projects', icon: FolderGit2, route: '/projects' },
  { name: 'GitHub', icon: Github, href: personal.social.github },
  { name: 'LinkedIn', icon: Linkedin, href: personal.social.linkedin },
  { name: 'Contact', icon: Mail, href: `mailto:${personal.email}` },
]
</script>

<template>
  <!-- pe-none / pe-auto (Bootstrap's pointer-events utilities): the full-width
       strip lets clicks through to the page; only the dock itself catches them -->
  <nav class="fixed-bottom mb-4 d-flex justify-content-center pe-none" style="z-index: 1050;" aria-label="Main Navigation">
    <div class="dock-container glass-effect p-2 rounded-4 d-flex gap-2 align-items-center shadow-lg pe-auto">
      
      <template v-for="item in dockItems" :key="item.name">
        <!-- Internal Link -->
        <RouterLink 
          v-if="item.route"
          :to="item.route"
          class="dock-item btn btn-link text-decoration-none d-flex align-items-center justify-content-center"
          :aria-label="item.name"
        >
          <component :is="item.icon" class="icon-size" aria-hidden="true" />
        </RouterLink>

        <!-- External Link -->
        <a 
          v-else
          :href="item.href"
          target="_blank"
          rel="noopener noreferrer"
          class="dock-item btn btn-link text-decoration-none d-flex align-items-center justify-content-center"
          :aria-label="`${item.name} (opens in new tab)`"
        >
          <component :is="item.icon" class="icon-size" aria-hidden="true" />
        </a>
      </template>

      <div class="vr mx-1 bg-secondary opacity-50" aria-hidden="true"></div>
      
      <ThemeToggle />
      
    </div>
  </nav>
</template>

<style scoped>
.glass-effect {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

[data-bs-theme="dark"] .glass-effect {
  background: rgba(20, 20, 20, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.dock-item {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  color: var(--text-color);
  transition: background-color 0.2s;
  /* No .btn padding: it squeezed the icons below their set size (14px
     instead of 20px on phones) and left them no room to grow on hover */
  padding: 0;
}

.dock-item:hover {
  background-color: rgba(128, 128, 128, 0.1);
}

/* Hover/focus grows the icon's real size instead of scaling it with a
   transform: the SVG is redrawn at every size, so it stays sharp (a scale
   transform enlarges a flat snapshot of the icon, which looks blurry). The
   48px button doesn't change size, so the dock never shifts. */
.icon-size {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  transition: width 0.2s ease, height 0.2s ease;
}

.dock-item:hover .icon-size,
.dock-item:focus-visible .icon-size {
  width: 30px;
  height: 30px;
}

@media (max-width: 768px) {
  .dock-container {
    padding: 0.25rem !important; /* Smaller padding */
    gap: 0.25rem !important;
  }

  .dock-item {
    width: 40px;
    height: 40px;
    border-radius: 10px;
  }

  .icon-size {
    width: 20px;
    height: 20px;
  }

  .dock-item:hover .icon-size,
  .dock-item:focus-visible .icon-size {
    width: 25px;
    height: 25px;
  }
}
</style>

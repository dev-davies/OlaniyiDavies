<script setup lang="ts">
import { FolderGit2, Github, Linkedin, Mail, MessageCircle, Download } from 'lucide-vue-next';
import portraitUrl from '@/assets/images/portrait.jpg';

// Import constants
import { skills } from '@/constants/skills';
import { personal } from '@/constants/personal';
import { projects } from '@/constants/projects';
import { automations } from '@/constants/automations';
import { computed, onMounted, ref } from 'vue';
import { useResizeObserver } from '@vueuse/core';

// Import composables
import { useTextMorph } from '@/composables/useTextMorph';
import { useScrollZoomHero } from '@/composables/useScrollZoomHero';
import BlogPreviewSection from '@/components/BlogPreviewSection.vue';
import ParticleField from '@/components/ParticleField.vue';
import AutomationCard from '@/components/AutomationCard.vue';
import { usePageMeta, personSchema, SITE_URL } from '@/composables/usePageMeta';

usePageMeta({
  jsonLd: [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: personal.name,
      url: `${SITE_URL}/`,
      author: { '@id': personSchema['@id'] },
    },
    { '@type': 'ProfilePage', url: `${SITE_URL}/`, mainEntity: personSchema },
  ],
});

// Use text morphing composable
const { wordGroups, isFadingOut } = useTextMorph(personal.titles);

// Scroll-pinned zoom/fade on the hero, prototype of antigravity.google's hero transition
const heroSection = ref<HTMLElement | null>(null);
const heroZoomTarget = ref<HTMLElement | null>(null);
useScrollZoomHero(heroSection, heroZoomTarget);

// Reserve room for the tallest title at the current width, so a title that
// wraps onto an extra line never pushes the text and buttons below it down
// (and back up) as the titles cycle. Measured with a hidden copy of the
// heading; re-measured whenever the box's width changes (resize, rotation).
const heroTitleBox = ref<HTMLElement | null>(null);
const heroTitleMinHeight = ref(80);
let measuredWidth = 0;

const measureHeroTitles = () => {
  const box = heroTitleBox.value;
  const heading = box?.querySelector('h1');
  const sampleChar = box?.querySelector('.morph-char');
  if (!box || !heading || !sampleChar) return;

  const width = box.clientWidth;
  if (width === measuredWidth) return;
  measuredWidth = width;

  // Scoped styles need the component's data-v-* attribute on the copies too
  const scopeAttr = [...sampleChar.attributes].find(a => a.name.startsWith('data-v-'))?.name;
  const probe = heading.cloneNode(true) as HTMLElement;
  Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', width: `${width}px` });
  const words = probe.querySelector('.morph-container');
  if (!words) return;
  box.appendChild(probe);

  let tallest = 0;
  for (const title of personal.titles) {
    words.replaceChildren(...title.split(' ').map(word => {
      const group = document.createElement('span');
      group.className = 'd-inline-block text-nowrap';
      if (scopeAttr) group.setAttribute(scopeAttr, '');
      for (const ch of word) {
        const char = document.createElement('span');
        char.className = 'morph-char';
        if (scopeAttr) char.setAttribute(scopeAttr, '');
        char.textContent = ch;
        group.appendChild(char);
      }
      return group;
    }));
    tallest = Math.max(tallest, probe.getBoundingClientRect().height);
  }
  probe.remove();
  heroTitleMinHeight.value = Math.max(80, Math.ceil(tallest));
};

useResizeObserver(heroTitleBox, measureHeroTitles);
onMounted(() => {
  // Fonts can change the measurements once they finish loading
  document.fonts?.ready.then(() => { measuredWidth = 0; measureHeroTitles(); });
});

// "Now" starts as the build time, so the pre-rendered HTML and the browser's
// first render match (no hydration mismatch); it switches to the real time
// once the page is running.
const now = ref(__BUILD_TIME__);
onMounted(() => {
  now.value = Date.now();
});

const currentYear = computed(() => new Date(now.value).getFullYear());

// Logic to rotate highlighted project every 3 days
const highlightedProject = computed(() => {
  if (!projects.length) return null;

  const ROTATION_DAYS = 3;
  const startOfEpoch = new Date('2024-01-01').getTime(); // Fixed reference point

  const msInDay = 1000 * 60 * 60 * 24;
  const daysSinceEpoch = Math.floor((now.value - startOfEpoch) / msInDay);
  
  // Use modulo to cycle through projects
  const rotationIndex = Math.floor(daysSinceEpoch / ROTATION_DAYS) % projects.length;
  return projects[rotationIndex];
});
</script>

<template>
  <main id="main-content" class="container py-5" role="main">
    <!-- Hero Section -->
    <div class="row hero-section align-items-center mb-5" ref="heroSection">
      <ParticleField />
      <div class="col-12 text-center hero-zoom" ref="heroZoomTarget">
        
        <!-- Portrait -->
        <div class="d-inline-block mb-4 p-1 rounded-4 border border-2 border-secondary overflow-hidden position-relative avatar-container">
          <img :src="portraitUrl" alt="Davies Folorunso" width="687" height="1024" fetchpriority="high" class="w-100 h-100 object-fit-cover" />
        </div>

        <div
          ref="heroTitleBox"
          class="mb-4 d-flex align-items-center justify-content-center position-relative"
          :style="{ minHeight: `${heroTitleMinHeight}px` }"
        >
           <h1 class="display-1 fw-bold mb-0 tracking-tighter">
             <!-- Read by screen readers and search engines as one stable heading -->
             <span class="visually-hidden">{{ personal.name }}, Full Stack Developer &amp; Bitrix24 Automation Specialist</span>
             <!-- The animated letters are decoration only -->
             <span class="morph-container" style="column-gap: 0.3em; row-gap: 0;" aria-hidden="true">
               <span
                 v-for="(group, gIndex) in wordGroups"
                 :key="gIndex"
                 class="d-inline-block text-nowrap"
               >
                 <span
                   v-for="(char, cIndex) in group.chars"
                   :key="cIndex"
                   class="morph-char"
                   :class="{ 'out': isFadingOut, 'in': !isFadingOut }"
                   :style="{ '--delay': `${(group.startIndex + cIndex) * 0.03}s` }"
                 >{{ char }}</span>
               </span>
             </span>
           </h1>
        </div>
        
        <p class="lead mb-4 text-secondary mx-auto" style="max-width: 700px; line-height: 1.6;">
          {{ personal.tagline }}
        </p>
        <div class="d-flex justify-content-center gap-3 flex-wrap">
          <RouterLink to="/projects" class="btn btn-primary btn-lg rounded-pill px-4">
             <FolderGit2 class="me-2" :size="20" aria-hidden="true" /> View Work
          </RouterLink>
          <a href="/documents/Davies_Folorunso_CV.pdf" download="Davies_Folorunso_CV.pdf" class="btn btn-outline-dark btn-lg rounded-pill px-4 cv-download-btn">
             <Download class="me-2" :size="20" aria-hidden="true" /> Download CV
          </a>
          <a :href="`mailto:${personal.email}`" class="btn btn-glass btn-lg rounded-pill px-4">
             Contact Me
          </a>
        </div>
      </div>
    </div>

    <!-- About Me Section -->
    <div class="row justify-content-center py-5">
      <div class="col-lg-8 text-center">
        <h2 class="h3 fw-bold mb-4">About Me</h2>
        <div 
          class="card about-card border-0 shadow-sm p-4 p-md-5 motion-reveal"
          v-motion
          :initial="{ opacity: 0, y: 30 }"
          :visible="{ opacity: 1, y: 0, transition: { duration: 600 } }"
        >
          <p class="lead text-secondary mb-4 mx-auto" style="max-width: 700px;">
            {{ personal.about.intro }}
          </p>
          <p class="text-secondary mb-0 mx-auto" style="max-width: 700px;">
            {{ personal.about.description }}
          </p>
          <p class="text-secondary mb-0 mt-3 mx-auto" style="max-width: 700px;">
            {{ personal.about.interests }}
          </p>
        </div>
      </div>
    </div>

    <!-- Skills Section -->
    <div class="row justify-content-center py-5">
      <div class="col-12 mb-4 text-center">
        <h2 class="h3 fw-bold mb-2">Technical Arsenal</h2>
        <p class="text-secondary">The tools I use to bring ideas to life</p>
      </div>
      
      <div class="col-lg-10">
        <div class="row g-4">
          <div class="col-12 col-md-6 col-lg-4" v-for="skill in skills" :key="skill.name">
            <div 
              class="card h-100 border-0 shadow-sm skill-card motion-reveal"
              v-motion
              :initial="{ opacity: 0, y: 20 }"
              :visible="{ opacity: 1, y: 0, transition: { duration: 500 } }"
            >
              <div class="card-body p-5 d-flex flex-column align-items-center text-center">
                <h3 class="card-title fw-bold mb-4 h5">{{ skill.name }}</h3>
                <div class="icons-grid mb-3">
                  <div 
                    v-for="(icon, index) in skill.icons" 
                    :key="index"
                    class="icon-item"
                  >
                    <img 
                      :src="icon.src" 
                      :alt="icon.name" 
                      width="64"
                      height="64"
                      loading="lazy"
                      class="tech-icon mb-2" 
                    />
                    <span class="tech-name">{{ icon.name }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- What I have been up to Section -->
    <div class="row justify-content-center py-5">
       <div class="col-lg-10">
          <h2 class="h3 fw-bold mb-4 text-center">What I have been up to</h2>
          <div 
            v-if="highlightedProject"
            class="card about-card border-0 shadow-sm p-4 p-md-5 overflow-hidden mb-4 motion-reveal"
            v-motion-slide-visible-once-bottom
          >
            <div class="row align-items-center g-5">
               <div class="col-md-6 order-2 order-md-1">
                  <div class="d-flex align-items-center gap-2 mb-3">
                     <component :is="highlightedProject.icon" :size="24" class="text-body-emphasis" aria-hidden="true" />
                     <h3 class="h4 fw-bold mb-0">{{ highlightedProject.title }}</h3>
                  </div>
                  <p class="text-secondary mb-4">
                     {{ highlightedProject.description }}
                  </p>
                  
                  <div class="d-flex flex-wrap gap-2 mb-4">
                    <span 
                      v-for="tag in highlightedProject.tags" 
                      :key="tag" 
                      class="tech-badge"
                    >
                      {{ tag }}
                    </span>
                  </div>

                  <a v-if="highlightedProject.link" :href="highlightedProject.link" target="_blank" rel="noopener noreferrer" class="btn btn-primary rounded-pill px-4" :aria-label="`View ${highlightedProject.title} project (opens in new tab)`">
                      View Project
                  </a>
               </div>
               <div class="col-md-6 order-1 order-md-2">
                  <div class="rounded-4 overflow-hidden shadow-sm position-relative">
                     <img :src="highlightedProject.image" :alt="`${highlightedProject.title} Project Showcase`" :width="highlightedProject.imageWidth" :height="highlightedProject.imageHeight" class="img-fluid w-100 object-fit-cover" loading="lazy" />
                  </div>
               </div>
            </div>
          </div>
          
          <!-- Scripts & Automations: work that isn't a website -->
          <div v-if="automations.length" class="mt-5 mb-4">
             <h3 class="h5 fw-bold mb-1 text-center">Scripts &amp; Automations</h3>
             <p class="text-secondary small text-center mb-4">Behind-the-scenes tools that keep a business running</p>
             <div class="row g-4">
                <div
                  v-for="item in automations"
                  :key="item.id"
                  class="col-md-6 motion-reveal"
                  v-motion-slide-visible-once-bottom
                >
                   <AutomationCard :item="item" heading-tag="h3" />
                </div>
             </div>
          </div>

          <div class="text-center motion-reveal" v-motion-fade-visible-once>
             <RouterLink to="/projects" class="btn btn-outline-secondary rounded-pill px-5 btn-lg">
                View More Projects
             </RouterLink>
          </div>

       </div>
    </div>

    <!-- Experience Section -->
    <div class="row justify-content-center py-5">
      <div class="col-12 mb-4 text-center">
        <h2 class="h3 fw-bold mb-2">My Journey</h2>
        <p class="text-secondary">Where I've added value alongside great teams</p>
      </div>

      <div class="col-lg-8">
        <div class="experience-timeline position-relative">
          <!-- Timeline Vertical Line -->
          <div class="timeline-line bg-secondary opacity-25 position-absolute start-0 h-100" style="width: 2px; left: 24px;"></div>

          <!-- Experience Item 1 (Novel Integrated Services) -->
          <div 
            v-for="(exp, index) in personal.experience" 
            :key="index"
            class="d-flex position-relative motion-reveal"
            :class="{ 'mb-5': index < personal.experience.length - 1 }"
            v-motion-slide-visible-once-bottom
          >
            <div class="timeline-dot bg-dark rounded-circle border border-4 border-light position-absolute" style="width: 16px; height: 16px; left: 17px; top: 5px;"></div>
            <div class="ps-5">
              <h3 class="h5 fw-bold mb-1">{{ exp.title }}</h3>
              <p class="text-secondary small mb-2">{{ exp.company }} &bull; {{ exp.period }}</p>
              <p class="text-muted">{{ exp.description }}</p>
            </div>
          </div>

        </div>
      </div>
    </div>

    <!-- Blog Preview Section -->
    <BlogPreviewSection />

    <!-- Contact Section -->
    <div class="row justify-content-center py-5 mb-5">
      <div class="col-lg-8 text-center">
        <h2 class="h3 fw-bold mb-4">Get in Touch</h2>
        <p class="lead text-secondary mb-5">
          Whether you have a question, a project idea, or just want to say hi, my inbox is always open.
        </p>

        <div class="d-flex justify-content-center gap-4 mb-4">
           
           <a :href="personal.social.github" target="_blank" rel="noopener noreferrer" class="text-decoration-none text-secondary social-link" aria-label="GitHub (opens in new tab)">
             <Github :size="32" aria-hidden="true" />
             <span class="d-block small mt-2">GitHub</span>
           </a>

           <a :href="personal.social.linkedin" target="_blank" rel="noopener noreferrer" class="text-decoration-none text-secondary social-link" aria-label="LinkedIn (opens in new tab)">
             <Linkedin :size="32" aria-hidden="true" />
             <span class="d-block small mt-2">LinkedIn</span>
           </a>

           <a :href="`mailto:${personal.email}`" class="text-decoration-none text-secondary social-link">
             <Mail :size="32" aria-hidden="true" />
             <span class="d-block small mt-2">Email</span>
           </a>

           <a :href="personal.social.whatsapp" target="_blank" rel="noopener noreferrer" class="text-decoration-none text-secondary social-link" aria-label="WhatsApp (opens in new tab)">
             <MessageCircle :size="32" aria-hidden="true" />
             <span class="d-block small mt-2">WhatsApp</span>
           </a>

        </div>
        
        <p class="text-muted small">
          &copy; {{ currentYear }} Davies Folorunso. Built with Vue & Bootstrap.
        </p>

      </div>
    </div>
  </main>
</template>

<style scoped>
/* The space between the page's top padding (3rem) and the bottom dock
   (about 7rem with its margin), so the centred hero (and its buttons) sits
   above the dock instead of behind it */
.hero-section {
  min-height: calc(100vh - 10rem);
  min-height: calc(100svh - 10rem);
  position: relative;
}

.tracking-tighter {
  letter-spacing: -0.05em;
}

.hero-zoom {
  position: relative;
  z-index: 1;
}

.skill-card {
  background-color: var(--card-bg);
  border: 1px solid var(--border-color) !important;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  min-height: 320px;
}

.skill-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0,0,0,0.05) !important;
}

.icons-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  justify-items: center;
  align-items: start;
  width: 100%;
  max-width: 280px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.tech-icon {
  width: 64px;
  height: 64px;
  object-fit: contain;
  /* Grayscale by default */
  filter: grayscale(100%) brightness(1.2);
  transition: filter 0.3s ease, transform 0.3s ease;
  /* Optimize rendering */
  will-change: filter, transform;
  backface-visibility: hidden;
}

.tech-name {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-color);
  text-align: center;
  line-height: 1.2;
}

/* Full color on hover */
.skill-card:hover .tech-icon {
  filter: grayscale(0%) brightness(1);
  transform: scale(1.1);
}

/* Dark theme adjustments */
[data-bs-theme="dark"] .tech-icon {
  filter: grayscale(100%) brightness(0.8) invert(1);
}

[data-bs-theme="dark"] .skill-card:hover .tech-icon {
  filter: grayscale(0%) brightness(1) invert(0);
}

.avatar-container {
  /* Full size (200 x 280) on tall screens; shrinks on short laptop screens so
     the hero's buttons stay above the dock */
  height: clamp(180px, 26vh, 280px);
  aspect-ratio: 5 / 7;
  background-color: var(--card-bg);
  transition: transform 0.3s ease;
}

.avatar-container:hover {
  transform: scale(1.05);
}

.morph-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}

.morph-char {
  display: inline-block;
  opacity: 1;
  filter: blur(0);
  transform: translateY(0) scale(1);
  transition: opacity 0.5s ease, filter 0.5s ease, transform 0.5s ease;
  transition-delay: var(--delay);
  will-change: opacity, filter, transform;
}

/* Exit State: Blur out, move up, scale down */
.morph-char.out {
  opacity: 0;
  filter: blur(8px);
  transform: translateY(-10px) scale(0.9);
}

/* Enter Initial State (handled by Vue conditional class swapping, 
   but we want them to start invisible if we were using v-enter-from.
   Since we use a persistent list and toggle class 'out', 
   when 'out' is removed, it transitions back to base state.) */

@media (max-width: 768px) {
  .display-1 {
    font-size: 3rem; /* Scale down hero text */
  }
  
  .avatar-container {
    width: 160px;
    height: 220px;
  }
  
  .lead {
    font-size: 1rem;
  }

  /* Adjust timeline for smaller screens */
  .experience-timeline .ps-5 {
    padding-left: 2rem !important;
  }
}

.social-link {
  transition: transform 0.2s ease, color 0.2s ease;
}

.social-link:hover {
  transform: translateY(-3px);
  color: var(--text-color) !important;
}


.about-card {
  background-color: var(--card-bg);
  border: 1px solid var(--border-color) !important;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.about-card:hover {
  transform: translateY(-8px); /* Stronger lift */
  border-color: rgba(0,0,0,0.2) !important;
  box-shadow: 0 20px 40px rgba(0,0,0,0.08) !important;
}

[data-bs-theme="dark"] .about-card:hover {
  border-color: rgba(255,255,255,0.3) !important;
  box-shadow: 0 20px 40px rgba(255,255,255,0.05) !important; /* White glow */
}

/* Download CV Button - Theme Adaptive */
.cv-download-btn {
  border-width: 2px !important;
  transition: all 0.3s ease;
}

/* Dark mode - Light outline with light text */
[data-bs-theme="dark"] .cv-download-btn {
  border-color: rgba(255, 255, 255, 0.8) !important;
  color: rgba(255, 255, 255, 0.9) !important;
}

[data-bs-theme="dark"] .cv-download-btn:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
  border-color: rgba(255, 255, 255, 1) !important;
  color: #fff !important;
}

.tech-badge {
  padding: 0.4rem 0.8rem;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 500;
  background: rgba(0, 0, 0, 0.04);
  border: 1px solid rgba(0, 0, 0, 0.08);
  color: var(--text-secondary);
  transition: all 0.3s ease;
}

[data-bs-theme="dark"] .tech-badge {
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.tech-badge:hover {
  background: var(--text-color);
  color: var(--bg-color);
  border-color: var(--text-color);
  transform: translateY(-2px);
}
</style>

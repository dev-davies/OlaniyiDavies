import { onMounted, onUnmounted, type Ref } from 'vue';
import { usePreferredReducedMotion } from '@vueuse/core';

/**
 * Pins the hero section briefly and scales/fades its content as the user
 * starts to scroll past it, similar to antigravity.google's hero transition.
 * No-ops under SSR (no window) and under prefers-reduced-motion.
 */
export function useScrollZoomHero(pinTarget: Ref<HTMLElement | null>, zoomTarget: Ref<HTMLElement | null>) {
  const reducedMotion = usePreferredReducedMotion();
  let ctx: { revert: () => void } | null = null;

  onMounted(async () => {
    if (typeof window === 'undefined' || reducedMotion.value === 'reduce') return;
    if (!pinTarget.value || !zoomTarget.value) return;

    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);
    gsap.registerPlugin(ScrollTrigger);

    ctx = gsap.context(() => {
      gsap.timeline({
        scrollTrigger: {
          trigger: pinTarget.value,
          start: 'top top',
          end: '+=60%',
          scrub: 0.5,
          pin: true,
          pinSpacing: true,
        },
      }).to(zoomTarget.value, {
        scale: 1.08,
        opacity: 0,
        ease: 'none',
      });
    });
  });

  onUnmounted(() => {
    ctx?.revert();
  });
}

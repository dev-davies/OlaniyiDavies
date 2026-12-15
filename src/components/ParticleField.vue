<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useDark, usePreferredReducedMotion } from '@vueuse/core';

// Ambient scattered dots, plus a trail of small confetti pieces spawned at
// the cursor as it moves: they inherit a bit of the cursor's velocity, then
// gravity and drag take over so they fall and fade behind it, like
// antigravity.google's cursor trail.

const canvasRef = ref<HTMLCanvasElement | null>(null);
const reducedMotion = usePreferredReducedMotion();
const isDark = useDark({ selector: 'body', attribute: 'data-bs-theme', valueDark: 'dark', valueLight: 'light' });

interface AmbientDot {
  baseX: number;
  baseY: number;
  r: number;
  driftSeed: number;
  opacity: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  size: number;
  opacity: number;
  life: number;
}

// Monochrome: white specks on the dark theme, soft black on the light one
let dotColor = '26, 26, 26';
function updateDotColor() {
  dotColor = isDark.value ? '255, 255, 255' : '26, 26, 26';
}

const GRAVITY = 0.16;
const DRAG = 0.98;
const MAX_TRAIL = 220;
const SPAWN_PER_FRAME = 2;
const MOVE_IDLE_MS = 120;

let ctx: CanvasRenderingContext2D | null = null;
let ambientDots: AmbientDot[] = [];
let trail: ConfettiPiece[] = [];
let rafId = 0;
let width = 0;
let height = 0;
let dpr = 1;
let canHover = false;
const pointer = { x: -9999, y: -9999, prevX: -9999, prevY: -9999, vx: 0, vy: 0, active: false, lastMoveAt: 0 };
let resizeObserver: ResizeObserver | null = null;
let container: HTMLElement | null = null;

function seedAmbientDots() {
  const count = Math.min(Math.round((width * height) / 11000), 130);
  ambientDots = Array.from({ length: count }, () => ({
    baseX: Math.random() * width,
    baseY: Math.random() * height,
    r: Math.random() * 1.3 + 0.5,
    driftSeed: Math.random() * Math.PI * 2,
    opacity: Math.random() * 0.4 + 0.3,
  }));
}

function resize() {
  const canvas = canvasRef.value;
  if (!canvas || !container) return;
  const rect = container.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  seedAmbientDots();
}

function spawnConfetti(time: number) {
  if (!pointer.active || time - pointer.lastMoveAt > MOVE_IDLE_MS) return;

  for (let i = 0; i < SPAWN_PER_FRAME; i++) {
    trail.push({
      x: pointer.x,
      y: pointer.y,
      vx: pointer.vx * (0.25 + Math.random() * 0.35) + (Math.random() - 0.5) * 2.2,
      vy: pointer.vy * (0.25 + Math.random() * 0.35) + (Math.random() - 0.5) * 2.2 - 1.2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.3,
      size: Math.random() * 3 + 2.5,
      opacity: Math.random() * 0.3 + 0.5,
      life: 1,
    });
  }

  if (trail.length > MAX_TRAIL) trail.splice(0, trail.length - MAX_TRAIL);
}

function updateAndDrawConfetti() {
  if (!ctx) return;
  trail = trail.filter(p => p.life > 0 && p.y < height + 20);

  for (const p of trail) {
    p.vy += GRAVITY;
    p.vx *= DRAG;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.rotationSpeed;
    p.life -= 0.016;

    const alpha = Math.max(p.life, 0) * p.opacity;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = `rgba(${dotColor}, ${alpha})`;
    ctx.fillRect(-p.size / 2, -p.size / 2.6, p.size, p.size / 1.3);
    ctx.restore();
  }
}

function drawAmbientDots(time: number) {
  if (!ctx) return;
  for (const d of ambientDots) {
    const x = d.baseX + Math.sin(time / 2600 + d.driftSeed) * 4;
    const y = d.baseY + Math.cos(time / 3100 + d.driftSeed) * 4;
    ctx.beginPath();
    ctx.fillStyle = `rgba(${dotColor}, ${d.opacity})`;
    ctx.arc(x, y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function frame(time: number) {
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  drawAmbientDots(time);
  spawnConfetti(time);
  updateAndDrawConfetti();
  rafId = requestAnimationFrame(frame);
}

function onPointerMove(e: PointerEvent) {
  if (!container) return;
  const rect = container.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  pointer.vx = x - pointer.prevX;
  pointer.vy = y - pointer.prevY;
  pointer.prevX = x;
  pointer.prevY = y;
  pointer.x = x;
  pointer.y = y;
  pointer.active = true;
  pointer.lastMoveAt = performance.now();
}

function onPointerLeave() {
  pointer.active = false;
}

onMounted(() => {
  const canvas = canvasRef.value;
  if (!canvas || reducedMotion.value === 'reduce') return;
  container = canvas.parentElement;
  if (!container) return;

  ctx = canvas.getContext('2d');
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  updateDotColor();
  watch(isDark, updateDotColor);
  resize();

  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);

  if (canHover) {
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });
  }

  rafId = requestAnimationFrame(frame);
});

onUnmounted(() => {
  cancelAnimationFrame(rafId);
  resizeObserver?.disconnect();
  container?.removeEventListener('pointermove', onPointerMove);
  container?.removeEventListener('pointerleave', onPointerLeave);
});
</script>

<template>
  <canvas v-if="reducedMotion !== 'reduce'" ref="canvasRef" class="particle-field" aria-hidden="true"></canvas>
</template>

<style scoped>
.particle-field {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
}
</style>

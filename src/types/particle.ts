/** One star in the animated background (GridBackground.vue). */
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;      // Current opacity
  twinkleSpeed: number; // Speed of twinkling
  targetX?: number;     // Target position for formation
  targetY?: number;
  isFormationParticle?: boolean; // Whether this particle is part of the shape
}

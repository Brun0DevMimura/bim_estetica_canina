// Shared mutable state animated by GSAP ScrollTrigger and read at 60fps inside Three.js useFrame
export const scrollState = {
  // Hero sculpture transform
  posX: 0,
  posY: 0,
  posZ: 0,
  rotX: 0.12,
  rotY: 0.3,
  rotZ: -0.06,
  scale: 1.12,

  // Section-driven effects (0 to 1)
  bubblesProgress: 0,
  orbitersProgress: 0,
  darkModeProgress: 0,
  overallProgress: 0,
}

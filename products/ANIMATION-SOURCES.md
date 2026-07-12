# Animation and Product-Page References

## Interaction patterns used

1. **Controlled hero product reveal**
   - Inspired by premium product pages that give one product visual dominant screen space and reveal it with restrained motion.
   - Implemented with native Web Animations and CSS clip-path; no large runtime is required.

2. **Sticky product storytelling**
   - Inspired by Apple/Tesla-style product narratives where the visual remains stable while feature copy progresses.
   - Implemented with CSS `position: sticky` and `IntersectionObserver`.

3. **Clip-path image replacement**
   - Referenced from Codrops product-grid and image-reveal demonstrations.
   - Rewritten for a single product visual and backend-controlled image paths.

4. **Pointer-responsive card lighting**
   - Reuses the interaction language established in the ULIXES robot selector.
   - Uses CSS custom properties and a radial light layer; disabled for touch and reduced-motion environments.

## Sources reviewed
- GSAP official site and ScrollTrigger documentation
- Codrops: Animated Product Grid Preview with GSAP & Clip-Path
- Codrops: GSAP Highlights / sticky scroll experiments
- Apple Mac product lineup and product-story hierarchy
- Tesla Model 3 product presentation
- Dyson robot and floor-care product pages

No third-party visual design, product-page markup or complete animation code was copied. The page uses original ULIXES structure, timing, palette and component code.

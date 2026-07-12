# Animation research and implementation notes

## Primary open-source library

### Motion

- Project: Motion for JavaScript
- Domain: motion.dev
- Licence: MIT
- Use in this prototype: optional enhanced transitions, spring-like selection response and staggered content reveals
- Production note: lock the reviewed version and self-host it after legal and performance review

The page dynamically imports a fixed Motion version from jsDelivr. Native Web Animations remain as the fallback, so a CDN failure does not break the selector.

## Human-authored interaction patterns studied

### Minimal Form Interface — Codrops

Pattern retained:

- One question at a time
- Clear progress state
- Reduced cognitive load
- Keyboard-accessible progression

The visual design and implementation were rewritten for ULIXES rather than copied as a finished component.

### Card Expansion with SVG clipPath — Codrops

Pattern retained:

- Geometric reveal instead of ordinary fades
- Controlled clipping during view changes
- Strong spatial continuity between states

This prototype uses its own CSS geometry, timing and content.

### Animated Product Grid Preview with GSAP and clip-path — Codrops

Pattern retained:

- Opposing shutters reveal the recommended robot image
- The result first establishes structure, then reveals content

No source imagery or complete demo code was copied.

### Sliced Image Hover Effect — Codrops

Pattern retained:

- A narrow diagonal highlight crosses selectable cards on hover
- The treatment is heavily restrained to avoid a gaming or ecommerce feel

### Page-transition and structured-reveal studies — Codrops

Pattern retained:

- Incoming and outgoing panels have directional continuity
- The analysis view creates a short transition between input and result

## Custom ULIXES animation system

The final implementation combines those researched principles with custom code:

- Isometric digital-twin floor stack generated from user inputs
- Live route agent moving along an SVG path
- Directional step transitions
- Sequential facility-analysis statuses
- Dual-shutter product reveal
- Pointer-sensitive card light and subtle 3D tilt
- Reduced-motion mode

No Three.js, WebGL, autoplay video, particle engine or large animation bundle is used.

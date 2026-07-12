# ULIXES Facility Match Engine

A standalone interactive selector that gives a preliminary recommendation between KLEENBOT C40 and C55.

## Files

- `index.html` — semantic page structure and editable content
- `styles.css` — complete visual system and responsive layout
- `script.js` — wizard state, digital twin, recommendation logic and animation
- `ULIXES-robot-selector-v1-preview.html` — single-file review version
- `assets/images/` — ULIXES logo and current official product-image references
- `PRODUCT-LOGIC.md` — rule set and factual basis
- `ANIMATION-SOURCES.md` — open-source motion research and adaptation notes
- `REPLACE-BEFORE-LAUNCH.md` — production checklist

## Open locally

Double-click `index.html`, or open the folder with VS Code Live Server.

The page attempts to load Motion from jsDelivr for enhanced transitions. If the CDN is unavailable, the interaction continues through the native Web Animations API. The form and recommendation remain usable without the animation library.

## Important limitation

This selector is a front-end preliminary matching tool. It does not replace a site assessment. It does not submit customer information and does not connect to product or contact pages yet.


## v1.0.1 interaction fix

- Fixed the Continue transition when Motion is available.
- Converts Web Animations keyframe arrays into Motion-compatible property arrays.
- Explicitly commits the final visual state after every animation.
- Binds all controls before attempting to load the external animation library, so a slow or blocked CDN cannot disable navigation.

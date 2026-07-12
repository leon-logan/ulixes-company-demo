# Animation and UI research

This page uses original implementation code, with interaction patterns researched from established public references.

## Codrops — Minimal Form Interface

Reference pattern:
- restrained form progression
- focus on one interaction at a time
- subtle transitions rather than decorative motion everywhere

Source:
https://tympanus.net/codrops/2014/04/01/minimal-form-interface/

## Codrops — Text Input Effects

Reference pattern:
- animated input baselines
- focus-state feedback
- visual state changes that remain compatible with ordinary form fields

Source:
https://tympanus.net/codrops/2015/01/08/inspiration-text-input-effects/

## Codrops — Dynamic Tooltip Reveal Animations

Reference pattern:
- layered translucent surfaces
- contextual reveal motion
- futuristic but restrained depth treatment

Source:
https://tympanus.net/codrops/2023/11/08/dynamic-tooltip-reveal-animations/

## Implementation decisions

The prototype uses:
- CSS transforms and opacity
- native Web Animations API for entrance and feedback motion
- pointer-position CSS variables for light fields
- no WebGL
- no Three.js
- no background video
- no external animation runtime

The orbital identity visual, ULIXES core, timing, colors, and form transitions are original to this prototype.

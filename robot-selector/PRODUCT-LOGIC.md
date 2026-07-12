# Product recommendation logic

## Purpose

The engine makes a transparent preliminary match using four inputs:

1. Building type
2. Total cleanable area
3. Number of included floors
4. Primary floor surface

Area is the primary variable. Building type, area per floor and surface compatibility modify the result.

## Verified C40 baseline

Source: KEENON Robotics official KLEENBOT C40 product page.

- Positioned for small-to-medium spaces
- Published area range: 500–4,500 m²
- Floor compatibility includes short-pile carpet and multiple hard-floor materials
- Maximum published efficiency: up to 1,100 m²/h
- Minimum passage width: 65 cm
- Clean-water / wastewater tanks: 16 L / 14 L
- Scrubbing runtime: up to 5 hours

## Verified C55 baseline

Source: KEENON Robotics official KLEENBOT C55 product page.

- Positioned for medium-to-large spaces, generally 3,000 m² and above
- Maximum theoretical efficiency: up to 2,376 m²/h
- Scrubbing width: 550 mm
- Clean-water / wastewater tanks: 60 L / 47 L
- Runtime: up to 5 hours
- 360-degree perception system
- Optional workstation functions may support charging, clean-water filling and wastewater drainage

## Decision model

### Strong C40 signals

- Total area below approximately 3,000 m²
- Average area per floor is relatively compact
- Multiple floors divide the total area into smaller operating zones
- Short-pile carpet is part of the main route
- Office, school, hotel or tighter indoor circulation

### Strong C55 signals

- Total area exceeds approximately 4,500 m²
- Average area per floor exceeds approximately 3,000 m²
- Wide hard-floor routes
- Mall, warehouse, parking or large healthcare circulation zones
- Tank capacity and fewer refill interruptions are operational priorities

### Overlap range

Between 3,000 and 4,500 m², both platforms may be relevant. The engine therefore uses building type, average area per floor and floor surface as contextual modifiers.

### Surface correction

A carpet-plus-hard-floor selection strongly favours C40 because C40's official compatibility explicitly includes short-pile carpet. C55 is treated primarily as a large hard-floor platform.

## Floor-count interpretation

Floor count is not treated as proof of elevator autonomy. The engine only calculates average area per floor and flags multi-level deployment for map, elevator, charging and route review.

## Fit labels

- `STRONG` — the selected profile aligns clearly with one model and has no major conflict
- `BALANCED` — one model leads, but the overlap requires confirmation
- `REVIEW` — surface, size or multi-floor conditions create an important qualification

The visual percentage is a communication aid for preliminary fit, not a statistical confidence or guaranteed accuracy score.

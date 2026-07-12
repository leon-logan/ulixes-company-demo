/*
 * ULIXES Facility Match Engine v1.0.1
 * Standalone, rule-based C40 / C55 preliminary selector.
 * Motion is loaded from jsDelivr when available; all essential interactions
 * retain a native Web Animations / no-animation fallback.
 */
(function () {
  "use strict";

  const root = document.getElementById("ulx-selector");
  if (!root || root.dataset.initialized === "true") return;
  root.dataset.initialized = "true";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const numberFormat = new Intl.NumberFormat(window.ULXI18N?.lang === "fr" ? "fr-CA" : "en-CA");

  const BUILDINGS = {
    mall: { label: "SHOPPING MALL", short: "MALL / RETAIL", bias: "c55", width: 1.08 },
    office: { label: "OFFICE BUILDING", short: "OFFICE", bias: "c40", width: 0.88 },
    school: { label: "SCHOOL / INSTITUTION", short: "SCHOOL", bias: "c40", width: 0.96 },
    hospital: { label: "HOSPITAL / HEALTHCARE", short: "HEALTHCARE", bias: "c55", width: 1.0 },
    warehouse: { label: "WAREHOUSE / PARKING", short: "WAREHOUSE", bias: "c55", width: 1.16 },
    hotel: { label: "HOTEL / PUBLIC VENUE", short: "HOTEL", bias: "c40", width: 0.92 }
  };

  const FLOORING = {
    smooth: { label: "SMOOTH HARD FLOOR", short: "SMOOTH HARD", bias: "both" },
    textured: { label: "TEXTURED / CONCRETE", short: "TEXTURED", bias: "c55" },
    "mixed-hard": { label: "MIXED HARD SURFACES", short: "MIXED HARD", bias: "both" },
    "carpet-mix": { label: "CARPET + HARD FLOOR", short: "CARPET MIX", bias: "c40" }
  };

  const MODELS = {
    c40: {
      code: "C40",
      name: "KLEENBOT C40",
      image: "assets/images/keenon-c40-official.jpg",
      imageWidth: 750,
      imageHeight: 1200,
      alt: "KLEENBOT C40 commercial cleaning robot",
      plannedRoute: "../products/index.html?model=c40",
      officialArea: "500–4,500 m²",
      efficiency: "Up to 1,100 m²/h",
      tanks: "16 L / 14 L",
      fourthSpec: "65 cm minimum passage"
    },
    c55: {
      code: "C55",
      name: "KLEENBOT C55",
      image: "assets/images/keenon-c55-official.jpg",
      imageWidth: 650,
      imageHeight: 650,
      alt: "KLEENBOT C55 commercial cleaning robot",
      plannedRoute: "../products/index.html?model=c55",
      officialArea: "3,000+ m²",
      efficiency: "Up to 2,376 m²/h",
      tanks: "60 L / 47 L",
      fourthSpec: "550 mm scrub width"
    }
  };

  const state = {
    step: 0,
    building: null,
    area: 2500,
    floors: 1,
    flooring: null
  };

  const elements = {
    app: root.querySelector(".ulx-app-shell"),
    wizard: root.querySelector("[data-wizard]"),
    steps: Array.from(root.querySelectorAll(".ulx-step[data-step]")),
    currentStep: root.querySelector("[data-step-current]"),
    progressFill: root.querySelector("[data-progress-fill]"),
    progressNodes: Array.from(root.querySelectorAll(".ulx-progress i")),
    back: root.querySelector("[data-back]"),
    next: root.querySelector("[data-next]"),
    nextLabel: root.querySelector("[data-next-label]"),
    status: root.querySelector("[data-selection-status]"),
    areaInput: root.querySelector("#facility-area"),
    areaOutput: root.querySelector("[data-area-output]"),
    areaClass: root.querySelector("[data-area-class]"),
    areaPresets: Array.from(root.querySelectorAll("[data-area-preset]")),
    floorOutput: root.querySelector("[data-floor-output]"),
    areaPerFloor: root.querySelector("[data-area-per-floor]"),
    deploymentMode: root.querySelector("[data-deployment-mode]"),
    floorNote: root.querySelector("[data-floor-note]"),
    twinStatus: root.querySelector("[data-twin-status]"),
    twinCanvas: root.querySelector("[data-twin-canvas]"),
    twinSvg: root.querySelector(".ulx-twin-svg"),
    floorStack: root.querySelector("[data-floor-stack]"),
    routePath: root.querySelector("[data-route-path]"),
    routeGlow: root.querySelector("[data-route-glow]"),
    routeStart: root.querySelector("[data-route-start]"),
    routeNode: root.querySelector("[data-route-node]"),
    routeEnd: root.querySelector("[data-route-end]"),
    routeAgent: root.querySelector("[data-route-agent]"),
    summaryBuilding: root.querySelector("[data-summary-building]"),
    summaryArea: root.querySelector("[data-summary-area]"),
    summaryFloors: root.querySelector("[data-summary-floors]"),
    summaryFlooring: root.querySelector("[data-summary-flooring]"),
    analysis: root.querySelector("[data-analysis]"),
    analysisItems: Array.from(root.querySelectorAll(".ulx-analysis-list li")),
    result: root.querySelector("[data-result]"),
    reset: root.querySelector("[data-reset]"),
    resultModelCode: root.querySelector("[data-result-model-code]"),
    resultModel: root.querySelector("[data-result-model]"),
    resultImage: root.querySelector("[data-result-image]"),
    resultSummary: root.querySelector("[data-result-summary]"),
    resultReasons: root.querySelector("[data-result-reasons]"),
    resultSpecs: root.querySelector("[data-result-specs]"),
    resultNote: root.querySelector("[data-result-note]"),
    alternativeNote: root.querySelector("[data-alternative-note]"),
    fitBar: root.querySelector("[data-fit-bar]"),
    fitLabel: root.querySelector("[data-fit-label]"),
    productLink: root.querySelector("[data-product-link]"),
    assessmentLink: root.querySelector("[data-assessment-link]"),
    shutters: Array.from(root.querySelectorAll(".ulx-result-media__shutter")),
    tiltCard: root.querySelector("[data-tilt-card]"),
    pointerGlow: root.querySelector("[data-pointer-glow]")
  };

  let motionAnimate = null;
  let motionStagger = null;
  let routeFrame = 0;
  let routeStartTime = 0;
  let currentAnimatedArea = state.area;

  function sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async function loadMotion() {
    if (reducedMotion) return;
    try {
      const moduleRequest = import("https://cdn.jsdelivr.net/npm/motion@12.42.2/+esm").catch(() => null);
      const motion = await Promise.race([moduleRequest, sleep(1400).then(() => null)]);
      if (motion) {
        motionAnimate = motion.animate || null;
        motionStagger = motion.stagger || null;
      } else {
        root.dataset.animationFallback = "native";
      }
    } catch (error) {
      root.dataset.animationFallback = "native";
    }
  }

  function finalFrame(keyframes) {
    if (Array.isArray(keyframes)) return keyframes[keyframes.length - 1] || {};
    const frame = {};
    Object.keys(keyframes || {}).forEach((key) => {
      const value = keyframes[key];
      frame[key] = Array.isArray(value) ? value[value.length - 1] : value;
    });
    return frame;
  }

  function applyFrame(element, frame) {
    if (!element || !frame) return;
    Object.entries(frame).forEach(([property, value]) => {
      if (property === "offset" || property === "easing" || property === "composite") return;
      try {
        element.style[property] = String(value);
      } catch (_) {
        // Ignore unsupported properties in fallback mode.
      }
    });
  }

  function motionKeyframesFor(element, keyframes) {
    if (!Array.isArray(keyframes)) return keyframes;

    const properties = new Set();
    keyframes.forEach((frame) => {
      Object.keys(frame || {}).forEach((property) => {
        if (!["offset", "easing", "composite"].includes(property)) properties.add(property);
      });
    });

    const computed = window.getComputedStyle(element);
    const normalized = {};

    properties.forEach((property) => {
      let previous = element.style[property] || computed[property] || "";
      normalized[property] = keyframes.map((frame) => {
        if (frame && frame[property] !== undefined) previous = frame[property];
        return previous;
      });
    });

    return normalized;
  }

  async function waitForAnimationControls(controls, timeoutMs) {
    const waits = [sleep(timeoutMs)];

    if (controls && controls.finished && typeof controls.finished.then === "function") {
      waits.push(controls.finished.catch(() => undefined));
    } else if (controls && typeof controls.then === "function") {
      waits.push(Promise.resolve(controls).catch(() => undefined));
    }

    await Promise.race(waits);
  }

  async function play(element, keyframes, options = {}) {
    if (!element) return;

    const endFrame = finalFrame(keyframes);
    if (reducedMotion) {
      applyFrame(element, endFrame);
      return;
    }

    const durationSeconds = Number(options.duration || 0.45);
    const delaySeconds = Number(options.delay || 0);
    const timeoutMs = Math.max(120, Math.round((durationSeconds + delaySeconds) * 1000) + 180);

    if (motionAnimate) {
      try {
        const controls = motionAnimate(element, motionKeyframesFor(element, keyframes), options);
        await waitForAnimationControls(controls, timeoutMs);
        applyFrame(element, endFrame);
        return;
      } catch (_) {
        // Native fallback below.
      }
    }

    if (typeof element.animate === "function") {
      const nativeOptions = {
        duration: Math.max(1, Math.round(durationSeconds * 1000)),
        delay: Math.max(0, Math.round(delaySeconds * 1000)),
        easing: options.ease || "cubic-bezier(.22,1,.36,1)",
        fill: options.fill || "both"
      };
      try {
        const animation = element.animate(keyframes, nativeOptions);
        await Promise.race([
          animation.finished.catch(() => undefined),
          sleep(timeoutMs)
        ]);
      } catch (_) {
        // Applying the final frame below keeps navigation functional.
      }
      applyFrame(element, endFrame);
      return;
    }

    applyFrame(element, endFrame);
  }

  async function playMany(nodes, keyframes, options = {}) {
    const list = Array.from(nodes || []);
    if (!list.length) return;
    const baseDelay = Number(options.delay || 0);
    const staggerSeconds = Number(options.stagger || 0.055);
    await Promise.all(list.map((node, index) => play(node, keyframes, {
      ...options,
      delay: baseDelay + index * staggerSeconds
    })));
  }

  function setActiveOption(group, value) {
    const options = Array.from(root.querySelectorAll(`[data-option-group="${group}"]`));
    options.forEach((option) => {
      const selected = option.dataset.value === value;
      option.classList.toggle("is-selected", selected);
      option.setAttribute("aria-checked", String(selected));
    });
  }

  function updateSliderFill() {
    const min = Number(elements.areaInput.min);
    const max = Number(elements.areaInput.max);
    const fill = ((state.area - min) / (max - min)) * 100;
    elements.areaInput.style.setProperty("--fill", `${fill}%`);
  }

  function classifyArea(area) {
    if (area < 500) return "BELOW STANDARD RANGE · REVIEW";
    if (area < 3000) return "SMALL–MEDIUM FACILITY";
    if (area <= 4500) return "OVERLAP RANGE · CONTEXT MATTERS";
    if (area <= 9000) return "MEDIUM–LARGE FACILITY";
    return "LARGE MULTI-ZONE FACILITY";
  }

  function animateNumber(element, from, to, duration = 320) {
    if (!element || reducedMotion) {
      if (element) element.textContent = numberFormat.format(to);
      currentAnimatedArea = to;
      return;
    }
    const start = performance.now();
    const delta = to - from;
    function frame(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round((from + delta * eased) / 10) * 10;
      element.textContent = numberFormat.format(value);
      if (progress < 1) requestAnimationFrame(frame);
      else currentAnimatedArea = to;
    }
    requestAnimationFrame(frame);
  }

  function updateAreaUI(animateValue = false) {
    if (animateValue) animateNumber(elements.areaOutput, currentAnimatedArea, state.area);
    else {
      elements.areaOutput.textContent = numberFormat.format(state.area);
      currentAnimatedArea = state.area;
    }
    elements.areaClass.textContent = classifyArea(state.area);
    elements.summaryArea.textContent = `${numberFormat.format(state.area)} m²`;
    updateSliderFill();
    elements.areaPresets.forEach((button) => {
      button.classList.toggle("is-active", Number(button.dataset.areaPreset) === state.area);
    });
    updateFloorUI();
    updateTwin();
  }

  function updateFloorUI() {
    const average = Math.round(state.area / state.floors / 10) * 10;
    elements.floorOutput.textContent = String(state.floors);
    const floorLabel = elements.floorOutput.nextElementSibling;
    if (floorLabel) floorLabel.textContent = state.floors === 1 ? "FLOOR" : "FLOORS";
    elements.areaPerFloor.textContent = `${numberFormat.format(average)} m²`;
    elements.deploymentMode.textContent = state.floors === 1 ? "SINGLE MAP" : `${state.floors} LEVEL MAP SET`;
    if (state.floors === 1) elements.floorNote.textContent = "DIRECT ROUTE SETUP";
    else if (state.floors <= 3) elements.floorNote.textContent = "MULTI-LEVEL PLANNING";
    else elements.floorNote.textContent = "ELEVATOR / MAP REVIEW";
    elements.summaryFloors.textContent = String(state.floors).padStart(2, "0");
  }

  function updateNavigation() {
    elements.currentStep.textContent = String(state.step + 1).padStart(2, "0");
    elements.progressFill.style.width = `${(state.step / 3) * 100}%`;
    elements.progressNodes.forEach((node, index) => {
      node.classList.toggle("is-active", index === state.step);
      node.classList.toggle("is-complete", index < state.step);
    });
    elements.back.disabled = state.step === 0;

    let ready = true;
    let statusText = "INPUT CAPTURED · READY TO CONTINUE";
    if (state.step === 0 && !state.building) {
      ready = false;
      statusText = "SELECT ONE OPTION TO CONTINUE";
    } else if (state.step === 1) {
      statusText = "AREA CAPTURED · ADJUST AS NEEDED";
    } else if (state.step === 2) {
      statusText = "FLOOR DISTRIBUTION CAPTURED";
    } else if (state.step === 3 && !state.flooring) {
      ready = false;
      statusText = "SELECT THE PRIMARY SURFACE";
    } else if (state.step === 3) {
      statusText = "PROFILE COMPLETE · READY TO ANALYZE";
    }

    elements.next.disabled = !ready;
    elements.nextLabel.textContent = state.step === 3 ? "Analyze Facility" : "Continue";
    elements.status.textContent = statusText;
    elements.status.classList.toggle("is-ready", ready);
  }

  async function showStep(nextStep) {
    if (nextStep < 0 || nextStep > 3 || nextStep === state.step) return;
    const outgoing = elements.steps[state.step];
    const incoming = elements.steps[nextStep];
    const direction = nextStep > state.step ? 1 : -1;

    await play(outgoing, [
      { opacity: 1, transform: "translateX(0) scale(1)", clipPath: "inset(0 0 0 0)" },
      { opacity: 0, transform: `translateX(${-32 * direction}px) scale(.985)`, clipPath: direction > 0 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)" }
    ], { duration: 0.34, ease: "cubic-bezier(.55,0,.1,1)" });

    outgoing.hidden = true;
    outgoing.classList.remove("is-active");
    incoming.hidden = false;
    incoming.classList.add("is-active");
    incoming.style.opacity = "0";
    incoming.style.transform = `translateX(${36 * direction}px) scale(.985)`;
    incoming.style.clipPath = direction > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";

    state.step = nextStep;
    updateNavigation();
    updateTwin();

    await play(incoming, [
      { opacity: 0, transform: `translateX(${36 * direction}px) scale(.985)`, clipPath: direction > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" },
      { opacity: 1, transform: "translateX(0) scale(1)", clipPath: "inset(0 0 0 0)" }
    ], { duration: 0.58, ease: "cubic-bezier(.22,1,.36,1)" });

    const revealNodes = incoming.querySelectorAll(".ulx-option-card, .ulx-area-control, .ulx-floor-control, .ulx-floor-summary > div");
    await playMany(revealNodes, [
      { opacity: 0, transform: "translateY(18px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], { duration: 0.42, stagger: 0.045, ease: "cubic-bezier(.22,1,.36,1)" });

    incoming.querySelector("button, input")?.focus({ preventScroll: true });
  }

  function updateTwin() {
    const building = state.building ? BUILDINGS[state.building] : null;
    const flooring = state.flooring ? FLOORING[state.flooring] : null;

    elements.summaryBuilding.textContent = building ? building.short : "UNSET";
    elements.summaryFlooring.textContent = flooring ? flooring.short : "UNSET";
    elements.twinStatus.textContent = [state.building, state.flooring].filter(Boolean).length === 2
      ? "PROFILE SYNCHRONIZED"
      : state.building || state.flooring
        ? "PROFILE UPDATING"
        : "AWAITING INPUT";

    renderFloorStack(building);
    updateRoute(building);
  }

  function renderFloorStack(building) {
    const visibleFloors = Math.min(6, state.floors);
    const widthFactor = building ? building.width : 1;
    const halfWidth = 178 * widthFactor;
    const halfDepth = 94;
    const centerX = 360;
    const baseY = 470;
    const rise = 34;
    const groups = [];

    for (let index = 0; index < visibleFloors; index += 1) {
      const y = baseY - index * rise;
      const leftX = centerX - halfWidth;
      const rightX = centerX + halfWidth;
      const topY = y - halfDepth;
      const bottomY = y + halfDepth;
      const active = index === visibleFloors - 1;
      const fill = active ? "url(#floorActive)" : "url(#floorFill)";
      const opacity = 0.58 + index * 0.065;
      groups.push(`
        <g class="ulx-floor-layer" data-level="${index + 1}" opacity="${Math.min(1, opacity)}">
          <path d="M${leftX} ${y} L${centerX} ${topY} L${rightX} ${y} L${centerX} ${bottomY} Z" fill="${fill}" stroke="${active ? "#00A3FF" : "#2B4057"}" stroke-width="${active ? 2 : 1}"/>
          <path d="M${leftX} ${y} L${centerX} ${bottomY} L${centerX} ${bottomY + 15} L${leftX} ${y + 15} Z" fill="#07101B" stroke="#24384D"/>
          <path d="M${rightX} ${y} L${centerX} ${bottomY} L${centerX} ${bottomY + 15} L${rightX} ${y + 15} Z" fill="#0A1624" stroke="#24384D"/>
          ${active ? `<path d="M${leftX + 35} ${y} L${centerX} ${topY + 18} L${rightX - 35} ${y} L${centerX} ${bottomY - 18} Z" fill="url(#surfaceGrid)" opacity=".58"/>` : ""}
        </g>`);
    }

    if (state.floors > visibleFloors) {
      groups.push(`<text x="360" y="${baseY - visibleFloors * rise - halfDepth - 16}" text-anchor="middle" fill="#B8ECFF" font-family="IBM Plex Mono, monospace" font-size="12" letter-spacing="2">+${state.floors - visibleFloors} LEVELS</text>`);
    }

    elements.floorStack.innerHTML = groups.join("");
  }

  function updateRoute(building) {
    const patterns = {
      mall: "M178 493 L258 448 L336 488 L420 444 L548 506",
      office: "M210 500 L275 462 L336 496 L398 460 L506 512",
      school: "M188 501 L260 456 L326 490 L402 452 L530 505",
      hospital: "M184 493 L246 457 L318 494 L394 452 L536 505",
      warehouse: "M160 506 L250 454 L340 500 L434 446 L570 510",
      hotel: "M202 503 L270 462 L340 496 L408 458 L516 508",
      default: "M196 477 L268 437 L342 478 L418 436 L510 486"
    };
    const route = patterns[state.building] || patterns.default;
    elements.routePath.setAttribute("d", route);
    elements.routeGlow.setAttribute("d", route);

    try {
      const length = elements.routePath.getTotalLength();
      const start = elements.routePath.getPointAtLength(0);
      const middle = elements.routePath.getPointAtLength(length * 0.5);
      const end = elements.routePath.getPointAtLength(length);
      setCirclePosition(elements.routeStart, start);
      setCirclePosition(elements.routeNode, middle);
      setCirclePosition(elements.routeEnd, end);
      setCirclePosition(elements.routeAgent, start);
    } catch (_) {
      // SVG geometry may not be ready during initial parse; animation loop retries.
    }
  }

  function setCirclePosition(circle, point) {
    if (!circle || !point) return;
    circle.setAttribute("cx", String(point.x));
    circle.setAttribute("cy", String(point.y));
  }

  function animateRoute(timestamp) {
    if (!routeStartTime) routeStartTime = timestamp;
    if (!document.hidden && elements.routePath && elements.routeAgent && !reducedMotion) {
      try {
        const length = elements.routePath.getTotalLength();
        const cycle = 7200;
        const progress = ((timestamp - routeStartTime) % cycle) / cycle;
        const eased = progress < 0.5
          ? 2 * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 2) / 2;
        const point = elements.routePath.getPointAtLength(length * eased);
        setCirclePosition(elements.routeAgent, point);
        elements.routeAgent.style.opacity = String(0.62 + Math.sin(progress * Math.PI) * 0.38);
      } catch (_) { /* no-op */ }
    }
    routeFrame = requestAnimationFrame(animateRoute);
  }

  function recommendModel() {
    let c40 = 0;
    let c55 = 0;
    const avgPerFloor = state.area / state.floors;
    const conflicts = [];

    if (state.area < 500) {
      c40 += 4;
      conflicts.push("The selected area is below C40's published 500 m² lower positioning point.");
    } else if (state.area < 2500) {
      c40 += 5;
    } else if (state.area < 3000) {
      c40 += 4;
      c55 += 1;
    } else if (state.area <= 4500) {
      c40 += 3;
      c55 += 3;
    } else if (state.area <= 8000) {
      c40 += 1;
      c55 += 6;
    } else {
      c55 += 8;
    }

    if (avgPerFloor < 1800) c40 += 3;
    else if (avgPerFloor <= 3000) { c40 += 1; c55 += 1; }
    else c55 += 3;

    if (state.floors >= 4 && avgPerFloor < 2500) c40 += 2;
    if (state.floors >= 6) conflicts.push("Multi-floor operation requires confirmation of elevator access, map management and charging strategy.");

    const building = BUILDINGS[state.building];
    if (building?.bias === "c40") c40 += 2;
    if (building?.bias === "c55") c55 += 2;

    const flooring = FLOORING[state.flooring];
    if (flooring?.bias === "c40") c40 += 6;
    if (flooring?.bias === "c55") c55 += 2;
    if (flooring?.bias === "both") { c40 += 1; c55 += 1; }

    // Surface compatibility is a hard practical correction: C40 explicitly supports
    // short-pile carpet plus hard floors, while C55 is primarily positioned for hard-floor work.
    let modelKey = c55 > c40 ? "c55" : "c40";
    if (state.flooring === "carpet-mix") modelKey = "c40";

    if (modelKey === "c40" && state.area > 4500) {
      conflicts.push("The total area exceeds C40's published 4,500 m² positioning range; multiple units or an adjusted cleaning plan may be required.");
    }
    if (modelKey === "c55" && state.area < 3000) {
      conflicts.push("The total area is below C55's typical 3,000+ m² positioning range.");
    }

    const difference = Math.abs(c40 - c55);
    let fitLabel = "REVIEW";
    let fitPercent = 66;
    if (conflicts.length === 0 && difference >= 5) {
      fitLabel = "STRONG";
      fitPercent = 90;
    } else if (conflicts.length <= 1 && difference >= 3) {
      fitLabel = "BALANCED";
      fitPercent = 79;
    }

    return buildRecommendation(modelKey, { c40, c55, avgPerFloor, conflicts, fitLabel, fitPercent });
  }

  function buildRecommendation(modelKey, scoring) {
    const model = MODELS[modelKey];
    const building = BUILDINGS[state.building];
    const flooring = FLOORING[state.flooring];
    const areaText = `${numberFormat.format(state.area)} m²`;
    const avgText = `${numberFormat.format(Math.round(scoring.avgPerFloor / 10) * 10)} m²`;
    const reasons = [];

    if (modelKey === "c40") {
      if (state.flooring === "carpet-mix") {
        reasons.push("C40 is the stronger surface match because its published floor compatibility includes short-pile carpet as well as marble, wood, tile, vinyl, epoxy, granite and artificial stone.");
      } else if (state.area >= 500 && state.area <= 4500) {
        reasons.push(`Your ${areaText} total area falls inside C40's published 500–4,500 m² small-to-medium facility range.`);
      } else {
        reasons.push("The compact C40 platform is the closer operational starting point, but the selected area requires a site review before final sizing.");
      }

      if (state.floors > 1) {
        reasons.push(`Across ${state.floors} floors, the average selected area is about ${avgText} per floor, which favours a compact platform and separate route planning for each level.`);
      } else {
        reasons.push("Its compact 70 kg platform and published 65 cm minimum passage width are useful where corridors, entrances and service routes are tighter.");
      }

      reasons.push("C40 combines sweeping, vacuuming and scrubbing, with published efficiency up to 1,100 m²/h and up to 5 hours of scrubbing runtime.");
      reasons.push(`${building.label.toLowerCase()} workflows often benefit from repeatable daily routes without the tank and footprint requirements of a larger-area platform.`);
    } else {
      reasons.push(`Your ${areaText} total area and approximately ${avgText} per floor favour C55's medium-to-large facility positioning.`);
      reasons.push("C55's published maximum theoretical efficiency is up to 2,376 m²/h with a 550 mm scrubbing width, supporting longer open-area routes.");
      reasons.push("Its 60 L clean-water and 47 L wastewater tanks can reduce refill and drain interruptions compared with a compact platform.");
      if (["mall", "warehouse", "hospital"].includes(state.building)) {
        reasons.push(`${building.label.toLowerCase()} environments can benefit from C55's 360° perception system, large-area workflow and optional automated workstation functions.`);
      } else {
        reasons.push("C55 can be considered when a facility has wide hard-floor circulation zones, long routes and sufficient docking, water and service space.");
      }
    }

    const summary = modelKey === "c40"
      ? `The profile points to C40 as the more practical starting platform for a ${building.label.toLowerCase()} with ${areaText} of cleanable area, ${state.floors} ${state.floors === 1 ? "floor" : "floors"}, and ${flooring.label.toLowerCase()}.`
      : `The profile points to C55 as the more practical starting platform for a ${building.label.toLowerCase()} with ${areaText} of cleanable area, ${state.floors} ${state.floors === 1 ? "floor" : "floors"}, and ${flooring.label.toLowerCase()}.`;

    const alternative = modelKey === "c40"
      ? "C55 remains worth evaluating when most of the route is wide hard flooring, the daily cleaning window is short, or fewer refill stops are a priority."
      : "C40 remains worth evaluating for narrower routes, smaller zones on each floor, or any meaningful short-pile carpet component.";

    const noteParts = [
      "This is a preliminary rule-based match, not a purchase or deployment decision.",
      "Passage widths, elevators, traffic, slopes, thresholds, docking, water access, routes and cleaning objectives must be confirmed during a site assessment."
    ];
    if (scoring.conflicts.length) noteParts.push(scoring.conflicts.join(" "));

    return {
      modelKey,
      model,
      summary,
      reasons: reasons.slice(0, 4),
      alternative,
      note: noteParts.join(" "),
      fitLabel: scoring.fitLabel,
      fitPercent: scoring.fitPercent
    };
  }

  function renderRecommendation(recommendation) {
    const { model, modelKey } = recommendation;
    elements.resultModelCode.textContent = model.code;
    elements.resultModel.textContent = model.code;
    elements.resultImage.src = model.image;
    elements.resultImage.width = model.imageWidth;
    elements.resultImage.height = model.imageHeight;
    elements.resultImage.alt = model.alt;
    elements.resultSummary.textContent = recommendation.summary;
    elements.resultReasons.innerHTML = recommendation.reasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("");
    elements.resultSpecs.innerHTML = [
      ["PUBLISHED POSITIONING", model.officialArea],
      ["MAX. THEORETICAL EFFICIENCY", model.efficiency],
      ["CLEAN / WASTE TANKS", model.tanks],
      [modelKey === "c40" ? "MIN. PASSAGE" : "SCRUB WIDTH", model.fourthSpec]
    ].map(([label, value]) => `<div class="ulx-spec"><span>${label}</span><strong>${value}</strong></div>`).join("");
    elements.resultNote.textContent = recommendation.note;
    elements.alternativeNote.textContent = recommendation.alternative;
    elements.fitLabel.textContent = recommendation.fitLabel;
    elements.fitBar.style.width = "0%";
    elements.productLink.href = model.plannedRoute;
    elements.productLink.textContent = `View ${model.code} Product`;
    elements.productLink.dataset.routeTitle = `KLEENBOT ${model.code}`;
    elements.productLink.dataset.routeCode = `PRODUCT SYSTEM · ${model.code}`;
    elements.productLink.removeAttribute("aria-disabled");
    elements.productLink.classList.remove("is-placeholder");
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  async function runAnalysis() {
    const recommendation = recommendModel();
    renderRecommendation(recommendation);

    await play(elements.app, [
      { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
      { opacity: 0, transform: "scale(.985)", filter: "blur(8px)" }
    ], { duration: 0.42, ease: "cubic-bezier(.55,0,.1,1)" });
    elements.app.hidden = true;
    elements.analysis.hidden = false;

    await play(elements.analysis, [
      { opacity: 0, transform: "translateY(20px) scale(.985)", clipPath: "inset(0 0 100% 0 round 18px)" },
      { opacity: 1, transform: "translateY(0) scale(1)", clipPath: "inset(0 0 0 0 round 18px)" }
    ], { duration: 0.72, ease: "cubic-bezier(.22,1,.36,1)" });

    for (let index = 0; index < elements.analysisItems.length; index += 1) {
      const item = elements.analysisItems[index];
      const status = item.querySelector("strong");
      item.classList.remove("is-complete");
      item.classList.add("is-running");
      status.textContent = "ANALYZING";
      await play(item, [
        { opacity: 0.62, transform: "translateX(-10px)" },
        { opacity: 1, transform: "translateX(0)" }
      ], { duration: 0.32, ease: "cubic-bezier(.22,1,.36,1)" });
      await sleep(reducedMotion ? 20 : 360 + index * 45);
      item.classList.remove("is-running");
      item.classList.add("is-complete");
      status.textContent = "COMPLETE";
    }

    await sleep(reducedMotion ? 20 : 260);
    await play(elements.analysis, [
      { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
      { opacity: 0, transform: "scale(1.015)", filter: "blur(8px)" }
    ], { duration: 0.44, ease: "cubic-bezier(.55,0,.1,1)" });
    elements.analysis.hidden = true;
    elements.result.hidden = false;

    elements.shutters[0].style.transform = "translateX(0)";
    elements.shutters[1].style.transform = "translateX(0)";

    await play(elements.result, [
      { opacity: 0, transform: "translateY(22px)", clipPath: "inset(0 0 100% 0 round 18px)" },
      { opacity: 1, transform: "translateY(0)", clipPath: "inset(0 0 0 0 round 18px)" }
    ], { duration: 0.78, ease: "cubic-bezier(.22,1,.36,1)" });

    await Promise.all([
      play(elements.shutters[0], [{ transform: "translateX(0)" }, { transform: "translateX(-103%)" }], { duration: 0.9, delay: 0.08, ease: "cubic-bezier(.77,0,.18,1)" }),
      play(elements.shutters[1], [{ transform: "translateX(0)" }, { transform: "translateX(103%)" }], { duration: 0.9, delay: 0.08, ease: "cubic-bezier(.77,0,.18,1)" })
    ]);

    const resultNodes = elements.result.querySelectorAll(".ulx-result-copy > *, .ulx-result__alternative");
    await playMany(resultNodes, [
      { opacity: 0, transform: "translateY(18px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], { duration: 0.5, stagger: 0.055, ease: "cubic-bezier(.22,1,.36,1)" });

    await play(elements.fitBar, [
      { width: "0%" },
      { width: `${recommendation.fitPercent}%` }
    ], { duration: 0.95, ease: "cubic-bezier(.22,1,.36,1)" });

    elements.result.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }

  async function resetExperience() {
    await play(elements.result, [
      { opacity: 1, transform: "translateY(0)" },
      { opacity: 0, transform: "translateY(18px)" }
    ], { duration: 0.32 });

    state.step = 0;
    state.building = null;
    state.area = 2500;
    state.floors = 1;
    state.flooring = null;
    currentAnimatedArea = state.area;
    elements.areaInput.value = String(state.area);
    root.querySelectorAll("[data-option-group]").forEach((option) => {
      option.classList.remove("is-selected");
      option.setAttribute("aria-checked", "false");
    });
    elements.steps.forEach((step, index) => {
      step.hidden = index !== 0;
      step.classList.toggle("is-active", index === 0);
      step.style.opacity = "";
      step.style.transform = "";
      step.style.clipPath = "";
    });
    updateAreaUI(false);
    updateFloorUI();
    updateTwin();
    updateNavigation();

    elements.result.hidden = true;
    elements.app.hidden = false;
    elements.app.style.filter = "none";
    await play(elements.app, [
      { opacity: 0, transform: "scale(.99)" },
      { opacity: 1, transform: "scale(1)" }
    ], { duration: 0.55, ease: "cubic-bezier(.22,1,.36,1)" });
    elements.analysisItems.forEach((item) => {
      item.classList.remove("is-running", "is-complete");
      const status = item.querySelector("strong");
      if (status) status.textContent = "QUEUED";
    });
    elements.fitBar.style.width = "0%";
    elements.shutters.forEach((shutter) => { shutter.style.transform = "translateX(0)"; });
    root.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }

  function bindOptionCards() {
    const cards = Array.from(root.querySelectorAll("[data-option-group]"));
    cards.forEach((card) => {
      card.addEventListener("click", async () => {
        const group = card.dataset.optionGroup;
        const value = card.dataset.value;
        state[group] = value;
        setActiveOption(group, value);
        updateNavigation();
        updateTwin();
        await play(card, [
          { transform: "scale(1)" },
          { transform: "scale(.965)" },
          { transform: "scale(1.015)" },
          { transform: "scale(1)" }
        ], { duration: 0.44, ease: "cubic-bezier(.22,1,.36,1)" });
      });

      card.addEventListener("pointermove", (event) => {
        if (!finePointer) return;
        const bounds = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - bounds.left}px`);
        card.style.setProperty("--my", `${event.clientY - bounds.top}px`);
      });

      card.addEventListener("keydown", (event) => {
        if (!["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)) return;
        event.preventDefault();
        const groupCards = cards.filter((item) => item.dataset.optionGroup === card.dataset.optionGroup);
        const index = groupCards.indexOf(card);
        const direction = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : -1;
        groupCards[(index + direction + groupCards.length) % groupCards.length].focus();
      });
    });
  }

  function bindAreaControls() {
    elements.areaInput.addEventListener("input", () => {
      state.area = Number(elements.areaInput.value);
      updateAreaUI(false);
      updateNavigation();
    });

    elements.areaPresets.forEach((button) => {
      button.addEventListener("click", async () => {
        const value = Number(button.dataset.areaPreset);
        state.area = value;
        elements.areaInput.value = String(value);
        updateAreaUI(true);
        updateNavigation();
        await play(button, [
          { transform: "scale(1)" },
          { transform: "scale(.94)" },
          { transform: "scale(1)" }
        ], { duration: 0.28 });
      });
    });
  }

  function bindFloorControls() {
    root.querySelectorAll("[data-floor-action]").forEach((button) => {
      button.addEventListener("click", async () => {
        const delta = button.dataset.floorAction === "increase" ? 1 : -1;
        state.floors = Math.min(12, Math.max(1, state.floors + delta));
        updateFloorUI();
        updateTwin();
        updateNavigation();
        await play(elements.floorOutput, [
          { opacity: 0.35, transform: `translateY(${delta > 0 ? 18 : -18}px) scale(.94)` },
          { opacity: 1, transform: "translateY(0) scale(1)" }
        ], { duration: 0.38, ease: "cubic-bezier(.22,1,.36,1)" });
      });
    });
  }

  function bindPointerEffects() {
    if (!finePointer || reducedMotion) return;

    window.addEventListener("pointermove", (event) => {
      root.style.setProperty("--px", `${event.clientX}px`);
      root.style.setProperty("--py", `${event.clientY}px`);
    }, { passive: true });

    elements.twinCanvas.addEventListener("pointermove", (event) => {
      const rect = elements.twinCanvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      elements.twinSvg.style.transform = `perspective(1100px) rotateX(${(-y * 3.2).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg) translate3d(${(x * 3).toFixed(1)}px, ${(y * 3).toFixed(1)}px, 0)`;
    });
    elements.twinCanvas.addEventListener("pointerleave", () => {
      elements.twinSvg.style.transform = "perspective(1100px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0)";
    });

    elements.tiltCard.addEventListener("pointermove", (event) => {
      const rect = elements.tiltCard.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      elements.tiltCard.style.setProperty("--ry", `${(x * 5.5).toFixed(2)}deg`);
      elements.tiltCard.style.setProperty("--rx", `${(-y * 4.2).toFixed(2)}deg`);
    });
    elements.tiltCard.addEventListener("pointerleave", () => {
      elements.tiltCard.style.setProperty("--ry", "0deg");
      elements.tiltCard.style.setProperty("--rx", "0deg");
    });
  }

  function bindNavigation() {
    elements.next.addEventListener("click", () => {
      if (elements.next.disabled) return;
      if (state.step < 3) showStep(state.step + 1);
      else runAnalysis();
    });
    elements.back.addEventListener("click", () => showStep(state.step - 1));
    elements.reset.addEventListener("click", resetExperience);

  }

  async function entranceAnimation() {
    const topbar = root.querySelector(".ulx-topbar");
    const shell = elements.app;
    await Promise.all([
      play(topbar, [
        { opacity: 0, transform: "translateY(-18px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 0.65, ease: "cubic-bezier(.22,1,.36,1)" }),
      play(shell, [
        { opacity: 0, transform: "translateY(24px) scale(.985)", clipPath: "inset(0 0 100% 0 round 18px)" },
        { opacity: 1, transform: "translateY(0) scale(1)", clipPath: "inset(0 0 0 0 round 18px)" }
      ], { duration: 0.9, delay: 0.08, ease: "cubic-bezier(.22,1,.36,1)" })
    ]);

    const firstCards = elements.steps[0].querySelectorAll(".ulx-option-card");
    await playMany(firstCards, [
      { opacity: 0, transform: "translateY(20px)", clipPath: "inset(100% 0 0 0 round 12px)" },
      { opacity: 1, transform: "translateY(0)", clipPath: "inset(0 0 0 0 round 12px)" }
    ], { duration: 0.55, stagger: 0.06, delay: 0.12, ease: "cubic-bezier(.22,1,.36,1)" });
  }

  async function init() {
    bindOptionCards();
    bindAreaControls();
    bindFloorControls();
    bindPointerEffects();
    bindNavigation();
    updateAreaUI(false);
    updateFloorUI();
    updateTwin();
    updateNavigation();
    routeFrame = requestAnimationFrame(animateRoute);

    // Do not make controls wait for an external animation library.
    loadMotion();
    entranceAnimation();
  }

  window.addEventListener("beforeunload", () => cancelAnimationFrame(routeFrame));
  init();
})();

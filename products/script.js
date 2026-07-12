(() => {
  "use strict";

  const root = document.getElementById("ulx-products-page-v1");
  if (!root || root.dataset.initialized === "true") return;
  root.dataset.initialized = "true";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const requestedModel = new URLSearchParams(window.location.search).get("model");
  const initialModel = requestedModel === "c55" ? "c55" : "c40";

  const productData = {
    c40: {
      efficiency: "Up to 1,100 m²/h",
      runtime: "Up to 5h scrub / 12h sweep",
      water: "16 L"
    },
    c55: {
      efficiency: "Up to 2,376 m²/h",
      runtime: "Up to 5h",
      water: "60 L"
    }
  };

  const header = root.querySelector("[data-ulx-header]");
  const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 18);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // Product hero model switch. All product content remains in HTML for backend editability.
  const modelButtons = [...root.querySelectorAll("[data-model]")];
  const panels = [...root.querySelectorAll("[data-product-panel]")];
  const liveSpecs = [...root.querySelectorAll("[data-live-spec]")];

  function setHeroModel(model, updateUrl = false) {
    modelButtons.forEach((button) => {
      const active = button.dataset.model === model;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });

    panels.forEach((panel) => {
      const active = panel.dataset.productPanel === model;
      if (active) panel.hidden = false;
      requestAnimationFrame(() => panel.classList.toggle("is-active", active));
      if (!active) window.setTimeout(() => { panel.hidden = true; }, 850);
    });

    liveSpecs.forEach((node) => {
      const key = node.dataset.liveSpec;
      if (!productData[model]?.[key]) return;
      if (reduceMotion) {
        node.textContent = productData[model][key];
        return;
      }
      node.animate([
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-7px)" },
        { opacity: 0, transform: "translateY(7px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 520, easing: "cubic-bezier(.22,.75,.22,1)" });
      window.setTimeout(() => { node.textContent = productData[model][key]; }, 240);
    });

    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("model", model);
      try { history.replaceState({ model }, "", `${url.pathname}${url.search}${url.hash}`); } catch (_) {}
    }
  }

  modelButtons.forEach((button) => button.addEventListener("click", () => {
    const model = button.dataset.model;
    setHeroModel(model, true);
    setStoryProduct(model);
    setSpecProduct(model);
  }));

  // Pointer-follow fields: dark and light backgrounds use different CSS treatments.
  if (finePointer && !reduceMotion) {
    root.querySelectorAll("[data-ulx-pointer-field]").forEach((field) => {
      field.addEventListener("pointermove", (event) => {
        const rect = field.getBoundingClientRect();
        field.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`);
        field.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`);
      }, { passive: true });
    });

    root.querySelectorAll("[data-ulx-shine]").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--card-x", `${event.clientX - rect.left}px`);
        card.style.setProperty("--card-y", `${event.clientY - rect.top}px`);
      }, { passive: true });
    });

    const tilt = root.querySelector("[data-ulx-tilt]");
    tilt?.addEventListener("pointermove", (event) => {
      const rect = tilt.getBoundingClientRect();
      const rx = ((event.clientY - rect.top) / rect.height - .5) * -2.2;
      const ry = ((event.clientX - rect.left) / rect.width - .5) * 2.8;
      tilt.style.transform = `perspective(1100px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    }, { passive: true });
    tilt?.addEventListener("pointerleave", () => { tilt.style.transform = ""; });
  }

  // Product story switcher and sticky step-driven image replacement.
  const storyButtons = [...root.querySelectorAll("[data-story-switch]")];
  const storyLayouts = [...root.querySelectorAll("[data-story-product]")];

  function initializeStoryLayout(layout) {
    if (layout.dataset.storyInitialized === "true") return;
    layout.dataset.storyInitialized = "true";
    const steps = [...layout.querySelectorAll("[data-story-step]")];
    const image = layout.querySelector("[data-story-image]");
    const source = layout.querySelector("[data-story-image-wrap] source");
    const wrap = layout.querySelector("[data-story-image-wrap]");
    const counter = layout.querySelector("[data-story-counter]");
    const line = layout.querySelector(".ulx-story-visual__line");

    function activateStep(step, index) {
      steps.forEach((item) => item.classList.toggle("is-active", item === step));
      if (counter) counter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(steps.length).padStart(2, "0")}`;
      if (line) line.style.height = `${((index + 1) / steps.length) * 100}%`;
      if (!image || image.getAttribute("src") === step.dataset.image) return;

      const update = () => {
        image.src = step.dataset.image;
        image.alt = step.dataset.alt || "";
        if (source && step.dataset.imageWebp) source.srcset = step.dataset.imageWebp;
      };

      if (reduceMotion) {
        update();
      } else {
        wrap?.classList.add("is-changing");
        window.setTimeout(() => {
          update();
          wrap?.classList.remove("is-changing");
        }, 300);
      }
    }

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => Math.abs(a.boundingClientRect.top - innerHeight * .45) - Math.abs(b.boundingClientRect.top - innerHeight * .45));
      if (!visible.length) return;
      const step = visible[0].target;
      activateStep(step, steps.indexOf(step));
    }, { rootMargin: "-34% 0px -42% 0px", threshold: .01 });

    steps.forEach((step) => observer.observe(step));
    if (steps[0]) activateStep(steps[0], 0);
  }

  function setStoryProduct(model) {
    storyButtons.forEach((button) => {
      const active = button.dataset.storySwitch === model;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });
    storyLayouts.forEach((layout) => {
      const active = layout.dataset.storyProduct === model;
      layout.hidden = !active;
      layout.classList.toggle("is-active", active);
      if (active) initializeStoryLayout(layout);
    });
  }

  storyButtons.forEach((button) => button.addEventListener("click", () => setStoryProduct(button.dataset.storySwitch)));

  root.querySelectorAll("[data-jump-product]").forEach((button) => {
    button.addEventListener("click", () => {
      const model = button.dataset.jumpProduct;
      setHeroModel(model, true);
      setStoryProduct(model);
      setSpecProduct(model);
      root.querySelector("#ulx-features")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });

  // Specification tabs.
  const specTabs = [...root.querySelectorAll("[data-spec-tab]")];
  const specPanels = [...root.querySelectorAll("[data-spec-panel]")];
  function setSpecProduct(model) {
    specTabs.forEach((item) => {
      const active = item.dataset.specTab === model;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    specPanels.forEach((panel) => {
      const active = panel.dataset.specPanel === model;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
  }

  specTabs.forEach((tab) => tab.addEventListener("click", () => {
    const model = tab.dataset.specTab;
    setSpecProduct(model);
    setHeroModel(model, true);
    setStoryProduct(model);
  }));

  // Apply deep-linked model after all switchers are ready.
  setHeroModel(initialModel, false);
  setStoryProduct(initialModel);
  setSpecProduct(initialModel);

  // Initial hero entrance inspired by controlled product reveal patterns.
  if (!reduceMotion) {
    const heroCopy = root.querySelector(".ulx-product-hero__copy");
    const stage = root.querySelector(".ulx-product-stage");
    heroCopy?.animate([
      { opacity: 0, transform: "translateY(24px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], { duration: 900, easing: "cubic-bezier(.22,.75,.22,1)", fill: "both" });
    stage?.animate([
      { opacity: 0, transform: "translateX(28px) scale(.985)" },
      { opacity: 1, transform: "translateX(0) scale(1)" }
    ], { duration: 1050, delay: 120, easing: "cubic-bezier(.22,.75,.22,1)", fill: "both" });
  }
})();

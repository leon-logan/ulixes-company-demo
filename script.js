(() => {
  "use strict";

  const root = document.getElementById("ulx-homepage-v25");
  if (!root || root.dataset.ulxInitialized === "true") return;
  root.dataset.ulxInitialized = "true";

  const header = root.querySelector("[data-ulx-header]");
  const nav = root.querySelector(".ulx-nav");
  const navToggle = root.querySelector(".ulx-nav-toggle");
  const year = root.querySelector("[data-ulx-year]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const setHeaderState = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  if (nav && navToggle) {
    navToggle.addEventListener("click", () => {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      navToggle.setAttribute("aria-label", open ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !open);
    });

    nav.addEventListener("click", (event) => {
      if (!(event.target instanceof HTMLAnchorElement)) return;
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation");
      nav.classList.remove("is-open");
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1180) {
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open navigation");
        nav.classList.remove("is-open");
      }
    });
  }

  root.querySelectorAll(".ulx-accordion__trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? root.querySelector(`#${CSS.escape(panelId)}`) : null;
      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  if (year) year.textContent = String(new Date().getFullYear());

  const initHeroMotion = () => {
    const media = root.querySelector("[data-ulx-hero-media]");
    const picture = media?.querySelector(".ulx-hero-media__picture img");
    const leftVeil = media?.querySelector(".ulx-hero-media__veil--left");
    const rightVeil = media?.querySelector(".ulx-hero-media__veil--right");
    const lineSpans = root.querySelectorAll(".ulx-hero__line > span");
    const lead = root.querySelector(".ulx-hero__lead");
    const actions = root.querySelector(".ulx-hero__actions");
    const assurances = root.querySelector(".ulx-hero__assurances");
    const eyebrow = root.querySelector(".ulx-hero .ulx-eyebrow");
    const route = root.querySelector("[data-ulx-route]");
    const status = root.querySelector("[data-ulx-system-status]");

    if (status && reducedMotion) status.textContent = "OPERATIONAL";
    if (!media || reducedMotion) return;

    let routeLength = 0;
    if (route && typeof route.getTotalLength === "function") {
      routeLength = route.getTotalLength();
      route.style.strokeDasharray = `${routeLength}`;
      route.style.strokeDashoffset = `${routeLength}`;
    }

    root.classList.add("ulx-motion-active");

    if (window.gsap) {
      const ctx = window.gsap.context(() => {
        window.gsap.set(leftVeil, { xPercent: 0 });
        window.gsap.set(rightVeil, { xPercent: 0 });
        window.gsap.set(picture, { scale: 1.075 });
        window.gsap.set(lineSpans, { yPercent: 112 });
        window.gsap.set([eyebrow, lead, actions, assurances], { opacity: 0, y: 14 });

        const timeline = window.gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => {
            if (status) status.textContent = "OPERATIONAL";
            root.classList.remove("ulx-motion-active");
          }
        });

        timeline
          .to(leftVeil, { xPercent: -102, duration: 1.35, ease: "power4.inOut" }, 0)
          .to(rightVeil, { xPercent: 102, duration: 1.35, ease: "power4.inOut" }, 0)
          .to(picture, { scale: 1, duration: 1.8, ease: "power2.out" }, 0)
          .to(eyebrow, { opacity: 1, y: 0, duration: .6 }, .22)
          .to(lineSpans, { yPercent: 0, duration: .9, stagger: .11, ease: "power4.out" }, .3)
          .to(lead, { opacity: 1, y: 0, duration: .65 }, .62)
          .to(actions, { opacity: 1, y: 0, duration: .65 }, .72)
          .to(assurances, { opacity: 1, y: 0, duration: .65 }, .82);

        if (route && routeLength) {
          timeline.to(route, { strokeDashoffset: 0, duration: 1.55, ease: "power2.inOut" }, .38);
        }
      }, root);

      window.addEventListener("pagehide", () => ctx.revert(), { once: true });
    } else {
      // Native fallback keeps the same restrained mask-reveal language if GSAP is unavailable.
      const animate = (element, keyframes, options) => element?.animate(keyframes, { fill: "forwards", ...options });
      lineSpans.forEach((line) => { line.style.transform = "translateY(112%)"; });
      [eyebrow, lead, actions, assurances].forEach((item) => {
        if (!item) return;
        item.style.opacity = "0";
        item.style.transform = "translateY(14px)";
      });
      if (picture) picture.style.transform = "scale(1.075)";

      requestAnimationFrame(() => {
        animate(leftVeil, [{ transform: "translateX(0)" }, { transform: "translateX(-102%)" }], { duration: 1350, easing: "cubic-bezier(.77,0,.18,1)" });
        animate(rightVeil, [{ transform: "translateX(0)" }, { transform: "translateX(102%)" }], { duration: 1350, easing: "cubic-bezier(.77,0,.18,1)" });
        animate(picture, [{ transform: "scale(1.075)" }, { transform: "scale(1)" }], { duration: 1800, easing: "cubic-bezier(.2,.7,.2,1)" });
        lineSpans.forEach((line, index) => animate(line, [{ transform: "translateY(112%)" }, { transform: "translateY(0)" }], { duration: 900, delay: 300 + index * 110, easing: "cubic-bezier(.16,1,.3,1)" }));
        [eyebrow, lead, actions, assurances].forEach((item, index) => animate(item, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "translateY(0)" }], { duration: 650, delay: 220 + index * 140, easing: "ease-out" }));
        if (route && routeLength) animate(route, [{ strokeDashoffset: routeLength }, { strokeDashoffset: 0 }], { duration: 1550, delay: 380, easing: "ease-in-out" });
        window.setTimeout(() => {
          if (status) status.textContent = "OPERATIONAL";
          root.classList.remove("ulx-motion-active");
        }, 1900);
      });
    }

    if (finePointer && picture) {
      let frame = 0;
      media.addEventListener("pointermove", (event) => {
        const bounds = media.getBoundingClientRect();
        const localX = event.clientX - bounds.left;
        const localY = event.clientY - bounds.top;
        const x = (localX / bounds.width - .5) * 12;
        const y = (localY / bounds.height - .5) * 8;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          media.style.setProperty("--ulx-media-x", `${localX}px`);
          media.style.setProperty("--ulx-media-y", `${localY}px`);
          if (window.gsap) window.gsap.to(picture, { x, y, duration: .8, ease: "power2.out", overwrite: true });
          else picture.style.transform = `translate(${x}px, ${y}px) scale(1.01)`;
        });
      }, { passive: true });
      media.addEventListener("pointerleave", () => {
        media.style.setProperty("--ulx-media-x", "50%");
        media.style.setProperty("--ulx-media-y", "50%");
        if (window.gsap) window.gsap.to(picture, { x: 0, y: 0, duration: .9, ease: "power2.out" });
        else picture.style.transform = "translate(0, 0) scale(1)";
      }, { passive: true });
    }
  };

  const initSectionReveals = () => {
    const items = [...root.querySelectorAll("[data-ulx-reveal]")];
    if (reducedMotion || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("ulx-reveal-visible");
        entry.target.classList.remove("ulx-reveal-pending");
        observer.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: "0px 0px -42px" });

    items.forEach((item) => {
      if (item.getBoundingClientRect().top < window.innerHeight * .92) return;
      item.classList.add("ulx-reveal-pending");
      observer.observe(item);
    });

    window.setTimeout(() => {
      items.forEach((item) => {
        item.classList.add("ulx-reveal-visible");
        item.classList.remove("ulx-reveal-pending");
      });
    }, 4500);
  };

  const initProcessTimeline = () => {
    const timeline = root.querySelector("[data-ulx-process-timeline]");
    if (!timeline || timeline.dataset.ulxProcessInitialized === "true") return;
    timeline.dataset.ulxProcessInitialized = "true";

    if (reducedMotion || !("IntersectionObserver" in window)) {
      timeline.classList.add("ulx-process-active");
      return;
    }

    let active = false;
    const restart = () => {
      timeline.classList.remove("ulx-process-active");
      // Force one layout read so the CSS sequence restarts on every re-entry.
      void timeline.offsetWidth;
      timeline.classList.add("ulx-process-active");
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= .14 && !active) {
          active = true;
          restart();
        } else if (!entry.isIntersecting && active) {
          active = false;
          timeline.classList.remove("ulx-process-active");
        }
      });
    }, { threshold: [0, .14], rootMargin: "0px 0px -8%" });

    observer.observe(timeline);
  };


  const initPointerAtmosphere = () => {
    const darkSurfaces = [
      root.querySelector(".ulx-hero"),
      root.querySelector(".ulx-process"),
      root.querySelector(".ulx-cta")
    ].filter(Boolean);

    const lightSurfaces = [
      root.querySelector(".ulx-capability-bar"),
      ...root.querySelectorAll(".ulx-section:not(.ulx-section-dark)")
    ].filter(Boolean);

    const bindSurface = (surface, light = false) => {
      if (surface.dataset.ulxPointerBound === "true") return;
      surface.dataset.ulxPointerBound = "true";
      surface.classList.add("ulx-pointer-surface");
      if (light) surface.classList.add("ulx-pointer-surface--light");
      if (!finePointer || reducedMotion) return;

      let frame = 0;
      surface.addEventListener("pointermove", (event) => {
        const rect = surface.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          surface.style.setProperty("--ulx-pointer-x", `${x.toFixed(2)}%`);
          surface.style.setProperty("--ulx-pointer-y", `${y.toFixed(2)}%`);
        });
      }, { passive: true });

      surface.addEventListener("pointerleave", () => {
        surface.style.setProperty("--ulx-pointer-x", light ? "45%" : "68%");
        surface.style.setProperty("--ulx-pointer-y", light ? "42%" : "40%");
      }, { passive: true });
    };

    darkSurfaces.forEach((surface) => bindSurface(surface, false));
    lightSurfaces.forEach((surface) => bindSurface(surface, true));
  };

  const initCardLight = () => {
    const cards = root.querySelectorAll([
      ".ulx-capability-item",
      ".ulx-product-card",
      ".ulx-solution-card",
      ".ulx-technology-card",
      ".ulx-future-card",
      ".ulx-insight-card",
      ".ulx-tool-launch",
      ".ulx-project-tool-card"
    ].join(","));

    cards.forEach((card) => {
      if (card.dataset.ulxCardLight === "true") return;
      card.dataset.ulxCardLight = "true";
      card.classList.add("ulx-hover-reactive");
      if (card.closest(".ulx-section-dark") || card.classList.contains("ulx-technology-card")) {
        card.classList.add("ulx-hover-reactive--dark");
      }

      const sheen = document.createElement("span");
      sheen.className = "ulx-card-sheen";
      sheen.setAttribute("aria-hidden", "true");
      card.appendChild(sheen);

      if (!finePointer || reducedMotion) return;
      let frame = 0;
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          card.style.setProperty("--ulx-card-x", `${event.clientX - rect.left}px`);
          card.style.setProperty("--ulx-card-y", `${event.clientY - rect.top}px`);
        });
      }, { passive: true });
    });
  };

  const form = root.querySelector(".ulx-demo-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const submit = form.querySelector('button[type="submit"]');
      if (!submit) return;
      const original = submit.textContent;
      submit.textContent = "Request Received";
      submit.disabled = true;
      window.setTimeout(() => {
        submit.textContent = original;
        submit.disabled = false;
      }, 2600);
    });
  }

  // Wait for layout and the Hero image before starting the one-time sequence.
  const heroImage = root.querySelector(".ulx-hero-media__picture img");
  let hasStarted = false;
  const start = () => {
    if (hasStarted) return;
    hasStarted = true;
    requestAnimationFrame(() => {
      initPointerAtmosphere();
      initCardLight();
      initHeroMotion();
      initSectionReveals();
      initProcessTimeline();
    });
  };

  if (heroImage && !heroImage.complete) {
    heroImage.addEventListener("load", start, { once: true });
    window.setTimeout(start, 1800);
  } else {
    start();
  }
})();

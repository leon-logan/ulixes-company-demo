document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const header = document.querySelector("[data-site-header]");
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.querySelector(".primary-nav");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      primaryNav.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("nav-open", !isOpen);
    });

    primaryNav.addEventListener("click", (event) => {
      if (!(event.target instanceof HTMLAnchorElement)) return;
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation");
      primaryNav.classList.remove("is-open");
      document.body.classList.remove("nav-open");
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1120) {
        navToggle.setAttribute("aria-expanded", "false");
        primaryNav.classList.remove("is-open");
        document.body.classList.remove("nav-open");
      }
    });
  }

  const pathData = {
    inventory: {
      title: "20% Deposit + 80% After Acceptance",
      code: "PATH / 02A",
      copy: "Best suited to equipment already available in Canada. The project is secured with a deposit, followed by delivery, deployment, acceptance, and final payment.",
      best: "In-stock or Canadian inventory",
      checkpoint: "Before ownership transfer",
      milestones: [
        { value: "20%", label: "Order confirmation" },
        { value: "80%", label: "Deployment acceptance" }
      ]
    },
    imported: {
      title: "25% Deposit + 50% Arrival + 25% Acceptance",
      code: "PATH / 02B",
      copy: "Designed for imported or special-order equipment. Payments follow the actual supply-chain milestones, protecting both the client and the vendor through the transaction.",
      best: "Imported or special-order equipment",
      checkpoint: "Arrival and deployment milestones",
      milestones: [
        { value: "25%", label: "Supplier order" },
        { value: "50%", label: "Arrival in Canada" },
        { value: "25%", label: "Deployment acceptance" }
      ]
    },
    monthly: {
      title: "Third-Party Equipment Financing",
      code: "PATH / 03",
      copy: "The client applies through an independent bank, leasing company, or equipment financing provider. Once approved funding conditions are met, the equipment order and deployment proceed.",
      best: "Cash-flow and monthly-payment planning",
      checkpoint: "Formal funding confirmation",
      milestones: [
        { value: "01", label: "Application" },
        { value: "02", label: "Credit approval" },
        { value: "03", label: "Funding & deployment" }
      ]
    },
    validate: {
      title: "Paid Pilot → Purchase or Financing",
      code: "PATH / 04",
      copy: "Run the robot in a controlled real-world pilot before making the final commercial commitment. The pilot can lead into a direct purchase or financing application.",
      best: "New sites or first-time automation buyers",
      checkpoint: "Performance review after 2–4 weeks",
      milestones: [
        { value: "01", label: "Pilot setup" },
        { value: "2–4W", label: "Live operation" },
        { value: "03", label: "Purchase decision" }
      ]
    },
    full: {
      title: "Full Payment and Direct Deployment",
      code: "PATH / 01",
      copy: "The quotation is confirmed, full payment is completed, and the equipment is reserved or ordered before delivery, deployment, training, and acceptance.",
      best: "Approved capital budgets and fast execution",
      checkpoint: "Full payment before procurement",
      milestones: [
        { value: "100%", label: "Payment confirmation" },
        { value: "GO", label: "Deployment scheduled" }
      ]
    },
    staged: null,
    financing: null,
    pilot: null
  };
  pathData.staged = pathData.imported;
  pathData.financing = pathData.monthly;
  pathData.pilot = pathData.validate;

  const recommendationTitle = document.querySelector("[data-recommendation-title]");
  const recommendationCode = document.querySelector("[data-recommendation-code]");
  const recommendationCopy = document.querySelector("[data-recommendation-copy]");
  const recommendationBest = document.querySelector("[data-recommendation-best]");
  const recommendationCheckpoint = document.querySelector("[data-recommendation-checkpoint]");
  const milestoneTrack = document.querySelector("[data-milestone-track]");

  const renderPath = (key) => {
    const data = pathData[key];
    if (!data || !milestoneTrack) return;

    recommendationTitle.textContent = data.title;
    recommendationCode.textContent = data.code;
    recommendationCopy.textContent = data.copy;
    recommendationBest.textContent = data.best;
    recommendationCheckpoint.textContent = data.checkpoint;

    milestoneTrack.replaceChildren();
    data.milestones.forEach((milestone, index) => {
      const item = document.createElement("div");
      item.className = `milestone${index === 0 ? " is-complete" : ""}`;
      const value = document.createElement("span");
      value.textContent = milestone.value;
      const label = document.createElement("small");
      label.textContent = milestone.label;
      item.append(value, label);
      milestoneTrack.append(item);
      if (index < data.milestones.length - 1) milestoneTrack.append(document.createElement("i"));
    });
  };

  document.querySelectorAll("[data-scenario]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-scenario]").forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      renderPath(button.dataset.scenario);
    });
  });

  document.querySelectorAll("[data-path-button]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.pathButton;
      const scenarioKey = key === "staged" ? "imported" : key === "financing" ? "monthly" : key === "pilot" ? "validate" : key;
      renderPath(scenarioKey);
      document.querySelectorAll("[data-scenario]").forEach((item) => {
        const active = item.dataset.scenario === scenarioKey;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
      });
      document.querySelector("#navigator")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    });
  });

  document.querySelectorAll(".accordion__trigger").forEach((button) => {
    button.addEventListener("click", () => {
      const expanded = button.getAttribute("aria-expanded") === "true";
      const panelId = button.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      button.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  const currentYear = document.querySelector("[data-current-year]");
  if (currentYear) currentYear.textContent = String(new Date().getFullYear());

  const revealItems = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        instance.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -45px" });
    revealItems.forEach((item) => observer.observe(item));
  }

  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    const consolePanel = document.querySelector(".hero-console");
    const hero = document.querySelector(".hero");
    hero?.addEventListener("pointermove", (event) => {
      if (!consolePanel) return;
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      consolePanel.style.transform = `perspective(1100px) rotateY(${x * 2.4}deg) rotateX(${y * -2.2}deg)`;
    });
    hero?.addEventListener("pointerleave", () => {
      if (consolePanel) consolePanel.style.transform = "";
    });
  }
});

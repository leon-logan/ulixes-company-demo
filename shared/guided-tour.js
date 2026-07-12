/* ULIXES V2.5.5 consent-first two-step homepage tour */
(() => {
  "use strict";
  const root = document.getElementById("ulx-homepage-v25");
  if (!root || window.__ulxGuidedTourInitialized) return;
  window.__ulxGuidedTourInitialized = true;

  const heroTools = root.querySelector("[data-ulx-tour-hero-tools]");
  const productTools = root.querySelector("[data-ulx-tour-product-tools]");
  if (!heroTools || !productTools) return;

  const key = "ulx-quick-tour-v255";
  const safeLocal = {
    get() { try { return localStorage.getItem(key); } catch (_) { return null; } },
    set(v) { try { localStorage.setItem(key, v); } catch (_) {} }
  };

  const invite = document.createElement("aside");
  invite.className = "ulx-tour-invite";
  invite.setAttribute("role", "dialog");
  invite.setAttribute("aria-label", "Optional website tour");
  invite.innerHTML = `
    <span class="ulx-tour-invite__kicker"><i></i>Optional quick tour</span>
    <strong>Would you like a 20-second introduction?</strong>
    <p>We’ll point out the robot matching and payment-planning tools. Nothing else changes.</p>
    <div class="ulx-tour-invite__actions">
      <button type="button" data-ulx-tour-start>Show me</button>
      <button type="button" data-ulx-tour-skip>Skip</button>
    </div>`;
  document.body.appendChild(invite);

  let visible = false;
  let repositionFrame = 0;
  const positionInvite = () => {
    if (!visible) return;
    const target = heroTools.getBoundingClientRect();
    const box = invite.getBoundingClientRect();
    const gap = 14;
    const margin = 10;
    const roomBelow = window.innerHeight - target.bottom;
    const side = roomBelow >= box.height + gap ? "bottom" : "top";
    let top = side === "bottom" ? target.bottom + gap : target.top - box.height - gap;
    let left = target.left + target.width / 2 - box.width / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - box.width - margin));
    top = Math.max(margin, Math.min(top, window.innerHeight - box.height - margin));
    invite.dataset.side = side;
    invite.style.left = `${Math.round(left)}px`;
    invite.style.top = `${Math.round(top)}px`;
    const arrow = Math.max(18, Math.min(target.left + target.width / 2 - left, box.width - 18));
    invite.style.setProperty("--ulx-arrow-x", `${Math.round(arrow)}px`);
  };
  const requestPosition = () => {
    cancelAnimationFrame(repositionFrame);
    repositionFrame = requestAnimationFrame(positionInvite);
  };
  const showInvite = () => {
    if (visible) return;
    visible = true;
    invite.classList.add("is-visible");
    requestPosition();
  };
  const hideInvite = () => {
    visible = false;
    invite.classList.remove("is-visible");
  };

  window.addEventListener("resize", requestPosition, { passive: true });
  window.addEventListener("scroll", requestPosition, { passive: true });

  const startTour = () => {
    const mobileNav = root.querySelector(".ulx-nav");
    const navToggle = root.querySelector(".ulx-nav-toggle");
    mobileNav?.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
    hideInvite();
    const factory = window.driver && window.driver.js && window.driver.js.driver;
    if (typeof factory !== "function") {
      heroTools.scrollIntoView({ behavior: "smooth", block: "center" });
      safeLocal.set("completed");
      return;
    }
    const tour = factory({
      animate: true,
      smoothScroll: true,
      allowClose: true,
      showProgress: true,
      stagePadding: 12,
      stageRadius: 14,
      overlayColor: "#020509",
      overlayOpacity: .76,
      popoverClass: "ulx-driver-popover",
      nextBtnText: "Next",
      prevBtnText: "Back",
      doneBtnText: "Done",
      progressText: "{{current}} of {{total}}",
      steps: [
        {
          element: heroTools,
          popover: {
            title: "Two planning tools",
            description: "Use Facility Match to narrow the robot choice, or open Payment Options to compare acquisition paths before speaking with the team.",
            side: "bottom",
            align: "start"
          }
        },
        {
          element: productTools,
          popover: {
            title: "Available beside the products",
            description: "The same tools remain available while you compare C40 and C55, so visitors do not need to return to the top of the page.",
            side: "top",
            align: "center"
          }
        }
      ],
      onDestroyed: () => safeLocal.set("completed")
    });
    tour.drive();
  };

  invite.querySelector("[data-ulx-tour-start]")?.addEventListener("click", startTour);
  invite.querySelector("[data-ulx-tour-skip]")?.addEventListener("click", () => {
    hideInvite();
    safeLocal.set("skipped");
  });
  root.querySelectorAll("[data-ulx-tour-replay]").forEach((button) => { button.__ulxTourBound = true; button.addEventListener("click", startTour); });
  document.addEventListener("click", (event) => {
    const replay = event.target instanceof Element ? event.target.closest("[data-ulx-tour-replay]") : null;
    if (!replay || root.contains(replay) === false) return;
    if (!replay.__ulxTourBound) {
      event.preventDefault();
      startTour();
    }
  });
  window.ULX_START_TOUR = startTour;

  if (!safeLocal.get()) {
    let invitationReady = false;
    const tryInvite = () => {
      if (!invitationReady || visible || safeLocal.get()) return;
      const bounds = heroTools.getBoundingClientRect();
      const visibleEnough = bounds.bottom > 70 && bounds.top < window.innerHeight - 70;
      if (visibleEnough) showInvite();
    };
    window.setTimeout(() => {
      invitationReady = true;
      tryInvite();
    }, 4600);
    window.addEventListener("scroll", tryInvite, { passive: true });
    window.addEventListener("resize", tryInvite, { passive: true });
  }
})();

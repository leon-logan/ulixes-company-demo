/* ULIXES V2.5.3 shared route transition */
(() => {
  "use strict";
  if (window.__ulxRouteTransitionInitialized) return;
  window.__ulxRouteTransitionInitialized = true;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let navigating = false;
  const storageKey = "ulx-route-transition-v255";

  const safeStorage = {
    get() { try { return sessionStorage.getItem(storageKey); } catch (_) { return null; } },
    set(value) { try { sessionStorage.setItem(storageKey, value); } catch (_) {} },
    remove() { try { sessionStorage.removeItem(storageKey); } catch (_) {} }
  };

  const overlay = document.createElement("div");
  overlay.className = "ulx-route-transition";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = `
    <div class="ulx-route-transition__panels" aria-hidden="true">
      <i class="ulx-route-transition__panel"></i><i class="ulx-route-transition__panel"></i>
      <i class="ulx-route-transition__panel"></i><i class="ulx-route-transition__panel"></i>
      <i class="ulx-route-transition__panel"></i><i class="ulx-route-transition__panel"></i>
    </div>
    <div class="ulx-route-transition__content" role="status" aria-live="polite">
      <span class="ulx-route-transition__eyebrow"><i class="ulx-route-transition__dot"></i><span data-ulx-route-code>ULIXES SYSTEM ROUTE</span></span>
      <strong data-ulx-route-title>Connecting module</strong>
      <div class="ulx-route-transition__track"></div>
      <div class="ulx-route-transition__meta"><span>Secure navigation</span><span>Route confirmed</span></div>
    </div>`;
  document.body.appendChild(overlay);

  const title = overlay.querySelector("[data-ulx-route-title]");
  const code = overlay.querySelector("[data-ulx-route-code]");

  const query = new URLSearchParams(location.search);
  const localEnter = query.get("ulx-transition") === "1";
  const storedEnter = safeStorage.get();
  if (localEnter) {
    query.delete("ulx-transition");
    const clean = `${location.pathname}${query.toString() ? `?${query}` : ""}${location.hash}`;
    try { history.replaceState(null, "", clean); } catch (_) {}
  }

  if (storedEnter || localEnter) {
    if (storedEnter) {
      try {
        const meta = JSON.parse(storedEnter);
        if (meta.title && title) title.textContent = meta.title;
        if (meta.code && code) code.textContent = meta.code;
      } catch (_) {}
    }
    safeStorage.remove();
    overlay.classList.add("is-entering");
    document.documentElement.classList.add("ulx-transition-lock");
    requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add("is-revealing")));
    window.setTimeout(() => {
      overlay.classList.remove("is-entering", "is-revealing");
      document.documentElement.classList.remove("ulx-transition-lock");
    }, reducedMotion ? 120 : 920);
  }

  window.addEventListener("pageshow", () => {
    navigating = false;
    overlay.classList.remove("is-leaving", "is-entering", "is-revealing");
    document.documentElement.classList.remove("ulx-transition-lock");
    document.querySelectorAll("[data-ulx-route].is-routing").forEach((link) => {
      link.classList.remove("is-routing");
      link.removeAttribute("aria-busy");
    });
  });

  // Opportunistically prefetch internal modules on real web origins only.
  if (/^https?:$/.test(location.protocol)) {
    const prefetched = new Set();
    const prefetch = (link) => {
      try {
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin || prefetched.has(url.href)) return;
        prefetched.add(url.href);
        const hint = document.createElement("link");
        hint.rel = "prefetch";
        hint.href = url.href;
        document.head.appendChild(hint);
      } catch (_) {}
    };
    document.addEventListener("pointerover", (event) => {
      const link = event.target instanceof Element ? event.target.closest("a[data-ulx-route]") : null;
      if (link) prefetch(link);
    }, { passive: true });
    document.addEventListener("focusin", (event) => {
      const link = event.target instanceof Element ? event.target.closest("a[data-ulx-route]") : null;
      if (link) prefetch(link);
    });
  }

  const shouldIntercept = (event, link) => {
    if (event.defaultPrevented || event.button !== 0) return false;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
    if (link.target && link.target !== "_self") return false;
    if (link.hasAttribute("download")) return false;
    if (!link.hasAttribute("data-ulx-route")) return false;
    const href = link.getAttribute("href");
    return Boolean(href && href !== "#");
  };

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target.closest("a[data-ulx-route]") : null;
    if (!(target instanceof HTMLAnchorElement) || !shouldIntercept(event, target) || navigating) return;

    event.preventDefault();
    navigating = true;
    const routeTitle = target.dataset.routeTitle || "ULIXES MODULE";
    const routeCode = target.dataset.routeCode || "ULIXES SYSTEM ROUTE";
    if (title) title.textContent = routeTitle;
    if (code) code.textContent = routeCode;
    target.classList.add("is-routing");
    target.setAttribute("aria-busy", "true");
    const state = target.querySelector("[data-route-state]");
    if (state) state.textContent = "ROUTE CONFIRMED";

    let destination;
    try { destination = new URL(target.href, location.href); }
    catch (_) { location.href = target.href; return; }

    safeStorage.set(JSON.stringify({ title: routeTitle, code: routeCode }));
    const activeLanguage = window.ULXI18N?.lang || document.documentElement.dataset.ulxLang;
    if (activeLanguage === "fr" && !destination.searchParams.has("lang")) destination.searchParams.set("lang", "fr");
    if (activeLanguage === "en" && destination.searchParams.get("lang") === "fr") destination.searchParams.set("lang", "en");
    if (location.protocol === "file:") destination.searchParams.set("ulx-transition", "1");

    overlay.classList.add("is-leaving");
    document.documentElement.classList.add("ulx-transition-lock");
    window.setTimeout(() => { location.href = destination.href; }, reducedMotion ? 100 : 760);
  });
})();

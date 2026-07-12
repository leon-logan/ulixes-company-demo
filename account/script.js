(() => {
  "use strict";

  const root = document.getElementById("ulx-register-v1");
  if (!root || root.dataset.initialized === "true") return;
  root.dataset.initialized = "true";

  const config = window.ULIXES_AUTH_CONFIG || {};
  const mode = config.mode === "production" ? "production" : "demo";
  root.dataset.authMode = mode;
  const query = new URLSearchParams(window.location.search);
  let accountView = query.get("mode") === "signin" ? "signin" : "register";
  root.dataset.accountView = accountView;

  const form = root.querySelector("#ulx-register-form");
  const panel = root.querySelector(".ulx-auth-panel");
  const coreWrap = root.querySelector(".ulx-core-wrap");
  const coreStatus = root.querySelector("[data-core-status]");
  const modeLabel = root.querySelector("[data-mode-label]");
  const dialog = root.querySelector("#ulx-provider-dialog");
  const dialogTitle = root.querySelector("[data-dialog-title]");
  const dialogMessage = root.querySelector("[data-dialog-message]");
  const dialogProvider = root.querySelector("[data-dialog-provider]");
  const successLayer = root.querySelector(".ulx-success");
  const successMessage = root.querySelector("[data-success-message]");
  const submitButton = root.querySelector(".ulx-submit");
  const submitCopy = root.querySelector(".ulx-submit__copy");
  const submitStatus = root.querySelector(".ulx-submit__status");
  const passwordInput = form?.elements.password;
  const strength = root.querySelector(".ulx-strength");
  const stageTitle = root.querySelector("[data-auth-stage-title]");
  const stageCopy = root.querySelector("[data-auth-stage-copy]");
  const panelKicker = root.querySelector("[data-auth-kicker]");
  const panelTitle = root.querySelector("[data-auth-panel-title]");
  const panelCopy = root.querySelector("[data-auth-panel-copy]");
  const separatorCopy = root.querySelector("[data-auth-separator]");
  const switchCopy = root.querySelector("[data-auth-switch-copy]");
  const switchLink = root.querySelector("[data-auth-switch]");
  const coreLabel = root.querySelector("[data-core-label]");
  const successKicker = root.querySelector("[data-success-kicker]");
  const successTitle = root.querySelector("[data-success-title]");
  const successReset = root.querySelector("[data-success-reset]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (modeLabel) modeLabel.textContent = mode.toUpperCase();

  function animate(target, keyframes, options) {
    if (!target || reduceMotion || typeof target.animate !== "function") return null;
    try { return target.animate(keyframes, options); } catch (_) { return null; }
  }

  function applyAccountView(view, updateUrl = false) {
    accountView = view === "signin" ? "signin" : "register";
    root.dataset.accountView = accountView;
    const signingIn = accountView === "signin";

    root.querySelectorAll("[data-register-only]").forEach((node) => {
      node.classList.toggle("is-auth-hidden", signingIn);
      node.querySelectorAll("input").forEach((input) => {
        input.disabled = signingIn;
      });
    });

    if (stageTitle) stageTitle.textContent = signingIn ? "Access your robotics workspace." : "Create access to your robotics workspace.";
    if (stageCopy) stageCopy.textContent = signingIn ? "Review saved facility assessments, product configurations, demonstration requests, and support activity." : "Save facility assessments, compare robot configurations, request demonstrations, and coordinate support from one secure account.";
    if (panelKicker) panelKicker.textContent = signingIn ? "SECURE ACCESS" : "NEW ACCOUNT";
    if (panelTitle) panelTitle.textContent = signingIn ? "Sign in to your workspace" : "Create your workspace";
    if (panelCopy) panelCopy.textContent = signingIn ? "Use your work account to continue into the ULIXES account environment." : "Use a work account for product evaluations and service coordination.";
    if (separatorCopy) separatorCopy.textContent = signingIn ? "or sign in with email" : "or register with email";
    if (switchCopy) switchCopy.textContent = signingIn ? "Need an account?" : "Already have an account?";
    if (switchLink) {
      switchLink.textContent = signingIn ? "Register" : "Sign in";
      switchLink.href = signingIn ? "?mode=register" : "?mode=signin";
    }
    if (coreLabel) coreLabel.textContent = signingIn ? "ACCESS CORE" : "IDENTITY CORE";
    if (submitCopy) submitCopy.textContent = signingIn ? "Sign in securely" : "Create ULIXES account";
    if (submitStatus) submitStatus.textContent = signingIn ? "IN" : "01";
    if (passwordInput) passwordInput.autocomplete = signingIn ? "current-password" : "new-password";
    if (successKicker) successKicker.textContent = signingIn ? "ACCESS CONFIRMED" : "IDENTITY CREATED";
    if (successTitle) successTitle.textContent = signingIn ? "Workspace session is ready." : "Workspace access is ready.";
    if (successReset) successReset.textContent = signingIn ? "Return to sign in" : "Create another test account";
    const dialogAction = root.querySelector(".ulx-dialog__action");
    if (dialogAction) dialogAction.textContent = signingIn ? "Return to sign in" : "Return to registration";

    document.title = signingIn ? "Sign in to your ULIXES account" : "Create your ULIXES account";
    if (updateUrl) {
      const url = new URL(window.location.href);
      url.searchParams.set("mode", accountView);
      try { history.replaceState({ mode: accountView }, "", `${url.pathname}${url.search}${url.hash}`); } catch (_) {}
    }
  }

  applyAccountView(accountView, false);

  function intro() {
    const targets = [
      root.querySelector(".ulx-topbar"),
      root.querySelector(".ulx-stage-copy"),
      root.querySelector(".ulx-core-wrap"),
      root.querySelector(".ulx-auth-panel")
    ].filter(Boolean);

    targets.forEach((target, index) => {
      animate(target,
        [{ opacity: 0, transform: index === 2 ? "scale(.9) translateY(18px)" : "translateY(24px)" }, { opacity: 1, transform: "none" }],
        { duration: 780, delay: 90 + index * 115, easing: "cubic-bezier(.2,.75,.2,1)", fill: "both" }
      );
    });
  }

  intro();

  if (window.matchMedia("(pointer:fine)").matches) {
    let raf = 0;
    root.addEventListener("pointermove", (event) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        root.style.setProperty("--pointer-x", `${event.clientX}px`);
        root.style.setProperty("--pointer-y", `${event.clientY}px`);
      });
    }, { passive: true });

    panel?.addEventListener("pointermove", (event) => {
      const rect = panel.getBoundingClientRect();
      panel.style.setProperty("--panel-x", `${event.clientX - rect.left}px`);
      panel.style.setProperty("--panel-y", `${event.clientY - rect.top}px`);
    }, { passive: true });

    root.querySelectorAll(".ulx-provider").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        const rect = button.getBoundingClientRect();
        button.style.setProperty("--provider-x", `${event.clientX - rect.left}px`);
        button.style.setProperty("--provider-y", `${event.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  root.querySelectorAll("input").forEach((input) => {
    input.addEventListener("focus", () => {
      coreWrap?.setAttribute("data-state", "focus");
      if (coreStatus) coreStatus.textContent = input.name === "password" ? "SECURING" : "READING";
    });
    input.addEventListener("blur", () => {
      coreWrap?.removeAttribute("data-state");
      if (coreStatus) coreStatus.textContent = "READY";
    });
    input.addEventListener("input", () => {
      const field = input.closest(".ulx-field");
      field?.classList.remove("is-invalid");
    });
  });

  function passwordScore(value) {
    let score = 0;
    if (value.length >= 10) score += 1;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
    if (/\d/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;
    return Math.min(score, 4);
  }

  passwordInput?.addEventListener("input", () => {
    strength?.setAttribute("data-score", String(passwordScore(passwordInput.value)));
  });

  root.querySelector(".ulx-password-toggle")?.addEventListener("click", (event) => {
    const button = event.currentTarget;
    const showing = passwordInput.type === "text";
    passwordInput.type = showing ? "password" : "text";
    button.setAttribute("aria-pressed", String(!showing));
    button.setAttribute("aria-label", showing ? "Show password" : "Hide password");
  });

  function providerEndpoint(provider) {
    return config?.endpoints?.[provider] || "";
  }

  function openProviderDialog(provider) {
    if (!dialog) return;
    dialogProvider.textContent = provider.toUpperCase();
    dialogTitle.textContent = `${provider[0].toUpperCase()}${provider.slice(1)} ${accountView === "signin" ? "sign-in" : "registration"} is ready to connect`;
    dialogMessage.textContent = "The interface and integration hook are complete. Add the provider client configuration and a secure backend callback before enabling production sign-up.";
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  root.querySelectorAll("[data-provider]").forEach((button) => {
    button.addEventListener("click", () => {
      const provider = button.dataset.provider;
      const endpoint = providerEndpoint(provider);

      button.classList.add("is-routing");
      if (coreStatus) coreStatus.textContent = "ROUTING";

      animate(button,
        [{ transform: "translateY(-2px) scale(1)" }, { transform: "translateY(-2px) scale(.985)" }, { transform: "translateY(-2px) scale(1)" }],
        { duration: 380, easing: "ease-out" }
      );

      window.setTimeout(() => {
        button.classList.remove("is-routing");
        if (endpoint) {
          window.location.assign(endpoint);
          return;
        }
        if (coreStatus) coreStatus.textContent = "READY";
        openProviderDialog(provider);
      }, reduceMotion ? 0 : 360);
    });
  });

  function setInvalid(input, message) {
    const field = input.closest(".ulx-field");
    field?.classList.add("is-invalid");
    const messageNode = field?.querySelector(".ulx-field__message");
    if (messageNode && message) messageNode.textContent = message;
  }

  function validate() {
    let valid = true;
    const fullName = form.elements.fullName;
    const company = form.elements.company;
    const email = form.elements.email;
    const password = form.elements.password;
    const terms = form.elements.terms;

    if (accountView === "register" && fullName.value.trim().length < 2) { setInvalid(fullName, "Enter your full name."); valid = false; }
    if (accountView === "register" && company.value.trim().length < 2) { setInvalid(company, "Enter your company or organization."); valid = false; }
    if (!email.validity.valid) { setInvalid(email, "Enter a valid email address."); valid = false; }
    if (accountView === "register" && (password.value.length < 10 || passwordScore(password.value) < 3)) {
      setInvalid(password, "Use 10+ characters with upper/lowercase, a number, and a symbol.");
      valid = false;
    }
    if (accountView === "signin" && password.value.length < 1) {
      setInvalid(password, "Enter your password.");
      valid = false;
    }
    if (accountView === "register" && !terms.checked) {
      terms.closest(".ulx-consent")?.animate?.([
        { transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }
      ], { duration: 320 });
      valid = false;
    }

    if (!valid) {
      coreWrap?.setAttribute("data-state", "error");
      if (coreStatus) coreStatus.textContent = "REVIEW";
      root.querySelector(".is-invalid input")?.focus();
    }
    return valid;
  }

  function setLoading(loading) {
    submitButton?.classList.toggle("is-loading", loading);
    submitButton.disabled = loading;
    submitCopy.textContent = loading ? (accountView === "signin" ? "Opening secure session…" : "Creating secure identity…") : (accountView === "signin" ? "Sign in securely" : "Create ULIXES account");
    submitStatus.textContent = loading ? "••" : (accountView === "signin" ? "IN" : "01");
    if (coreStatus) coreStatus.textContent = loading ? "ENROLLING" : "READY";
  }

  function showSuccess(message) {
    if (successMessage && message) successMessage.textContent = message;
    successLayer?.classList.add("is-active");
    successLayer?.setAttribute("aria-hidden", "false");
  }

  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    root.querySelectorAll(".ulx-field.is-invalid").forEach((field) => field.classList.remove("is-invalid"));
    if (!validate()) return;

    const payload = {
      fullName: form.elements.fullName.disabled ? "" : form.elements.fullName.value.trim(),
      company: form.elements.company.disabled ? "" : form.elements.company.value.trim(),
      email: form.elements.email.value.trim(),
      password: form.elements.password.value,
      marketingConsent: form.elements.updates.disabled ? false : form.elements.updates.checked
    };

    setLoading(true);

    try {
      const endpoint = accountView === "signin" ? (config?.endpoints?.login || "") : (config?.endpoints?.register || "");
      if (mode === "production" && endpoint) {
        const response = await fetch(endpoint, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json", "Accept": "application/json" },
          body: JSON.stringify(accountView === "signin" ? { email: payload.email, password: payload.password } : payload)
        });
        if (!response.ok) throw new Error(`Registration failed (${response.status})`);
        const result = await response.json().catch(() => ({}));
        showSuccess(result.message || (accountView === "signin" ? "You are signed in successfully." : "Your ULIXES account has been created successfully."));
        const redirectTarget = accountView === "signin" ? config.redirectAfterLogin : config.redirectAfterRegistration;
        if (redirectTarget) {
          window.setTimeout(() => window.location.assign(redirectTarget), 1100);
        }
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, reduceMotion ? 50 : 1150));
        showSuccess(accountView === "signin" ? "Demo sign-in completed successfully. No credentials were transmitted or stored." : "Demo mode completed successfully. No account data was transmitted or stored.");
      }
    } catch (error) {
      openProviderDialog("email");
      dialogTitle.textContent = "Account creation could not be completed";
      dialogMessage.textContent = error?.message || "Please verify the registration endpoint and try again.";
    } finally {
      setLoading(false);
    }
  });

  switchLink?.addEventListener("click", (event) => {
    event.preventDefault();
    applyAccountView(accountView === "signin" ? "register" : "signin", true);
    form?.reset();
    strength?.setAttribute("data-score", "0");
    form?.elements.email?.focus();
  });

  root.querySelector(".ulx-success__reset")?.addEventListener("click", () => {
    successLayer?.classList.remove("is-active");
    successLayer?.setAttribute("aria-hidden", "true");
    form?.reset();
    strength?.setAttribute("data-score", "0");
    (accountView === "signin" ? form?.elements.email : form?.elements.fullName)?.focus();
  });
})();

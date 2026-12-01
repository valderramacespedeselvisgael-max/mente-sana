(() => {
  "use strict";

  const body = document.body;
  if (!body) return;

  const STORAGE_KEY = "menteSanaAccessibility";
  const defaults = {
    largeText: false,
    highContrast: false,
    extraSpacing: false,
    reduceMotion: false,
    focusMode: false
  };

  let settings = { ...defaults };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    settings = { ...defaults, ...saved };
  } catch (_) {}

  const apply = () => {
    body.classList.toggle("a11y-large-text", settings.largeText);
    body.classList.toggle("a11y-high-contrast", settings.highContrast);
    body.classList.toggle("a11y-extra-spacing", settings.extraSpacing);
    body.classList.toggle("a11y-reduce-motion", settings.reduceMotion);
    body.classList.toggle("a11y-focus-mode", settings.focusMode);
  };

  const save = () => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (_) {}
  };

  const panel = document.getElementById("accessibilityPanel");
  const toggle = document.getElementById("accessibilityToggle");
  const close = document.getElementById("accessibilityClose");
  const live = document.getElementById("accessibilityStatus");

  if (!panel || !toggle) return;

  const announce = (message) => {
    if (!live) return;
    live.textContent = "";
    window.setTimeout(() => { live.textContent = message; }, 30);
  };

  const setOpen = (open) => {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) {
      const first = panel.querySelector("button, input, [tabindex]:not([tabindex='-1'])");
      if (first) first.focus();
    } else {
      toggle.focus();
    }
  };

  const controls = {
    largeText: document.getElementById("a11yLargeText"),
    highContrast: document.getElementById("a11yHighContrast"),
    extraSpacing: document.getElementById("a11ySpacing"),
    reduceMotion: document.getElementById("a11yMotion"),
    focusMode: document.getElementById("a11yFocus")
  };

  Object.entries(controls).forEach(([key, control]) => {
    if (!control) return;
    control.checked = Boolean(settings[key]);
    control.addEventListener("change", () => {
      settings[key] = control.checked;
      apply();
      save();
      const labels = {
        largeText: "Texto grande",
        highContrast: "Alto contraste",
        extraSpacing: "Mayor espaciado",
        reduceMotion: "Reducir movimiento",
        focusMode: "Enfoque visible"
      };
      announce(`${labels[key]} ${control.checked ? "activado" : "desactivado"}.`);
    });
  });

  toggle.addEventListener("click", () => setOpen(panel.hidden));
  if (close) close.addEventListener("click", () => setOpen(false));

  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });

  const reset = document.getElementById("a11yReset");
  if (reset) {
    reset.addEventListener("click", () => {
      settings = { ...defaults };
      Object.entries(controls).forEach(([key, control]) => {
        if (control) control.checked = false;
      });
      apply();
      save();
      announce("Las opciones de accesibilidad volvieron a su configuración inicial.");
    });
  }

  const media = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (media && media.matches && !settings.reduceMotion) {
    body.classList.add("a11y-system-reduced-motion");
  }
  if (media && media.addEventListener) {
    media.addEventListener("change", (event) => {
      body.classList.toggle("a11y-system-reduced-motion", event.matches);
    });
  }

  apply();
  panel.hidden = true;
})();

// El service worker solo se registra cuando el sitio está servido por HTTP/HTTPS.
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

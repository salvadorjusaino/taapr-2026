/**
 * Two-step scaling navigation + Lenis init.
 *
 * Reverse engineered from `assets/js/61833.js`.
 */

// Matches the bundle's module-scope state.
let lenis = null;

const hasLenis = typeof window !== "undefined" && typeof window.Lenis !== "undefined";
const hasScrollTrigger = typeof window !== "undefined" && typeof window.ScrollTrigger !== "undefined";

/**
 * Initializes Lenis smooth scrolling (if available).
 *
 * Equivalent behavior to `initLenis()` in `assets/js/61833.js`.
 */
function initLenis() {
    if (lenis || !hasLenis) return;

    lenis = new Lenis({ lerp: 0.05, wheelMultiplier: 1 });

    if (hasScrollTrigger) {
        lenis.on("scroll", ScrollTrigger.update);
    }

    if (window.gsap && gsap.ticker) {
        gsap.ticker.add((t) => lenis.raf(1000 * t));
        gsap.ticker.lagSmoothing(0);
    }
}

/**
 * Markup expectations:
 * - A navigation root element: `[data-twostep-nav]`
 * - A status element: `[data-nav-status]` (this file toggles its `data-nav-status`)
 * - Toggle buttons: `[data-nav-toggle="toggle"]`
 * - Close buttons: `[data-nav-toggle="close"]`
 */
function initTwostepScalingNavigation() {
    const navRoot = document.querySelector("[data-twostep-nav]");
    const statusEl = document.querySelector("[data-nav-status]");

    if (!navRoot || !statusEl) return;
    if (navRoot.__navInit) return;

    navRoot.__navInit = true;

    const setStatus = (value) => statusEl.setAttribute("data-nav-status", value);
    const isActive = () => statusEl.getAttribute("data-nav-status") === "active";

    const open = () => setStatus("active");
    const close = () => setStatus("not-active");
    const toggle = () => (isActive() ? close() : open());

    document
        .querySelectorAll('[data-nav-toggle="toggle"]')
        .forEach((el) => el.addEventListener("click", toggle));

    document
        .querySelectorAll('[data-nav-toggle="close"]')
        .forEach((el) => el.addEventListener("click", close));

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isActive()) close();
    });
}

// Optional convenience: auto-init when loaded in the browser.
const initGlobalOnce = () => {
    initLenis();
    initTwostepScalingNavigation();
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGlobalOnce);
} else {
    initGlobalOnce();
}


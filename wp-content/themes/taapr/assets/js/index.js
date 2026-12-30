gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Observer);

CustomEase.create("osmo-ease", "0.625, 0.05, 0, 1");
CustomEase.create('smooth', '0.38, 0.005, 0.215, 1');
CustomEase.create('osmo', 'M0,0 C0.625,0.05 0,1 1,1');

const splitConfig = {
    lines: { duration: 0.8, stagger: 0.08 },
    words: { duration: 0.6, stagger: 0.06 },
    chars: { duration: 0.4, stagger: 0.01 }
};

gsap.defaults({
    ease: "osmo-ease",
    duration: 0.8,
});


// Matches the bundle's module-scope state.
const TIME_ZONE = "America/New_York"; // Washington DC
let lenis = null;
let scrollTopInitDone = false;
const hasLenis = typeof window !== "undefined" && typeof window.Lenis !== "undefined";
const hasScrollTrigger = typeof window !== "undefined" && typeof window.ScrollTrigger !== "undefined";

// Cleanup registry: components push teardown fns here.
const disposables = [];
function addDisposable(fn) {
    if (typeof fn === "function") disposables.push(fn);
};

function disposeAll() {
    while (disposables.length) {
        try { disposables.pop()(); } catch (e) { console.warn(e); }
    }
};

window.disposeAll = disposeAll;

/**
 * Returns the first element matching the selector, or null if none is found.
 * @param {string} selector - e.g. '.header', '[data-login-hero]'
 * @param {Element|Document} container - Where to search (defaults to the whole document)
 */
function $(selector, container = document) {
    return container.querySelector(selector);
};

/**
 * Returns ALL matching elements as a regular array.
 */
function $$(selector, container = document) {
    const nodeList = container.querySelectorAll(selector);
    return Array.from(nodeList);
};

/**
 * Returns true if at least one element matches the selector, false otherwise.
 */
function has(selector, container = document) {
    const element = $(selector, container);
    return element !== null;
};

/**
 * Initializes Lenis smooth scrolling (if available).
 */
function initLenis() {

    if (lenis || !hasLenis) return;

    lenis = new Lenis({
        autoRaf: false,
        lerp: 0.1, // 0.05 = más suave / lento, 0.2 = más directo
        smoothWheel: true,
    });

    if (hasScrollTrigger) {
        lenis.on("scroll", ScrollTrigger.update);
    }

    if (window.gsap && gsap.ticker) {
        gsap.ticker.add((t) => lenis.raf(1000 * t));
        gsap.ticker.lagSmoothing(0);
    }
};

/**
 * Scroll to top on reload.
 */
function initScrollTopOnReload() {

    if (window.__scrollTopOnReloadReady) return;
    window.__scrollTopOnReloadReady = true;

    // 1. Disable the browser's native scroll restoration.
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }

    // 2. Only act on reloads.
    if (!isReload()) return;

    const toTop = () => {
        // Real Lenis instance only (window.lenis can be something else, e.g. an element with id="lenis").
        const lenis = (window.lenis && typeof window.lenis.scrollTo === 'function') ? window.lenis : null;
        if (lenis) lenis.scrollTo(0, { immediate: true, force: true });

        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body && (document.body.scrollTop = 0);

        // ScrollTrigger keeps its own scroll memory and may restore it on refresh.
        if (window.ScrollTrigger && typeof ScrollTrigger.clearScrollMemory === 'function') {
            ScrollTrigger.clearScrollMemory('manual');
        }
    };

    toTop();

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', toTop, { once: true });
    }

    if (document.readyState !== 'complete') {
        window.addEventListener('load', () => {
            toTop();
            // One more frame: some browsers apply the hash jump/restore after load.
            requestAnimationFrame(toTop);
        }, { once: true });
    } else {
        requestAnimationFrame(toTop);
    }

    function isReload() {
        const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
        if (nav) return nav.type === 'reload';
        // Fallback for old browsers (deprecated API).
        return !!(performance.navigation && performance.navigation.type === 1);
    }
};

/**
 * Updates the current time for elements with the `data-current-time` attribute.
 */
function updateCurrentTime() {
    const elements = document.querySelectorAll("[data-current-time]");
    if (!elements.length) return;

    const now = new Date();

    const weekday = now.toLocaleDateString("en-US", {
        weekday: "long",
        timeZone: TIME_ZONE
    });

    // Hora en formato 24 h, por ejemplo "14:25:09"
    const time = now.toLocaleTimeString("en-US", {
        hourCycle: "h23",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        timeZone: TIME_ZONE
    });

    //const text = `${weekday} ${time}`;
    const text = `${time}`;

    elements.forEach((el) => {
        /*el.textContent = text;*/
        el.setAttribute("data-current-time", text);
    });
};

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
};

/**
 * Initializes E-Mail Copy & Paste
 */
function initCopyEmailClipboard() {
    const triggers = document.querySelectorAll("[data-copy-clipboard]");
    if (!triggers.length) return;

    const RESET_DELAY = 2000; // ms que se muestra el estado "copied" o "error"

    triggers.forEach((trigger) => {

        // 1. QuÃ© texto se copia
        //    - Si el atributo data-copy-clipboard tiene valor, se copia ese valor.
        //    - Si estÃ¡ vacÃ­o, se copia el texto de un hijo con [data-copy-clipboard-value].
        const getValue = () => {
            const attrValue = trigger.getAttribute("data-copy-clipboard");
            if (attrValue) return attrValue;

            const child = trigger.querySelector("[data-copy-clipboard-value]");
            return child ? child.textContent.trim() : "";
        };

        // 2. RegiÃ³n "aria-live" oculta visualmente, para anunciar el resultado
        //    a lectores de pantalla. Si no existe en el HTML, se crea.
        let status = trigger.querySelector("[data-copy-clipboard-status]");

        if (!status) {
            status = document.createElement("span");
            status.setAttribute("data-copy-clipboard-status", "");
            status.setAttribute("aria-live", "polite");
            status.setAttribute("aria-atomic", "true");
            status.style.cssText = [
                "position:absolute",
                "width:1px",
                "height:1px",
                "padding:0",
                "margin:-1px",
                "overflow:hidden",
                "clip:rect(0,0,0,0)",
                "white-space:nowrap",
                "border:0"
            ].join(";");
            trigger.appendChild(status);
        }

        let resetTimer = null;

        // 3. Estado visual: data-copy-clipboard-state="copied" | "error" | (ninguno)
        const setState = (state) => {
            if (state) {
                trigger.setAttribute("data-copy-clipboard-state", state);
            } else {
                trigger.removeAttribute("data-copy-clipboard-state");
            }
        };

        // 4. Mensaje para lectores de pantalla
        const setMessage = (message) => {
            status.textContent = message;
        };

        // 5. Vuelve al estado inicial
        const reset = () => {
            window.clearTimeout(resetTimer);
            resetTimer = null;
            setState(null);
            setMessage("");
        };

        // 6. Copia al portapapeles
        const copy = async () => {
            const value = getValue();
            if (!value) return; // nada que copiar

            // Navegador sin API de portapapeles (o pÃ¡gina sin HTTPS)
            if (!navigator.clipboard?.writeText) {
                setState("error");
                setMessage("Could not copy to clipboard");
                return;
            }

            try {
                await navigator.clipboard.writeText(value);
                setState("copied");
                setMessage("Copied to clipboard");
                setTimeout(() => { document.querySelector('[data-nav-toggle="toggle"]').click(); }, 1500);
            } catch (error) {
                setState("error");
                setMessage("Could not copy to clipboard");
            }

            // Tras 2 segundos, vuelve al estado normal
            window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(reset, RESET_DELAY);
        };

        // 7. Eventos
        const onClick = (event) => {
            event.preventDefault();
            copy();
        };

        // Si no es un <button>, hay que simular el teclado: Enter y espacio
        const isButton = trigger.tagName === "BUTTON";

        const onKeydown = (event) => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                copy();
            }
        };

        // Al sacar el ratÃ³n, quita el foco si no hay estado activo
        // (evita que quede el anillo de foco tras hacer clic)
        const onMouseLeave = () => {
            if (!trigger.getAttribute("data-copy-clipboard-state")) {
                trigger.blur();
            }
        };

        trigger.addEventListener("click", onClick);
        if (!isButton) trigger.addEventListener("keydown", onKeydown);
        trigger.addEventListener("mouseleave", onMouseLeave);
    });

};

/**
 * Initializes the button character stagger animation.
 */
function initButtonCharacterStagger() {
    const offsetIncrement = 0.01; // Transition offset increment in seconds
    const buttons = document.querySelectorAll('[data-button-animate-chars]');

    buttons.forEach(button => {
        const text = button.textContent; // Get the button's text content
        button.innerHTML = ''; // Clear the original content

        [...text].forEach((char, index) => {
            const span = document.createElement('span');
            span.textContent = char;
            span.style.transitionDelay = `${index * offsetIncrement}s`;

            // Handle spaces explicitly
            if (char === ' ') {
                span.style.whiteSpace = 'pre'; // Preserve space width
            }

            button.appendChild(span);
        });
    });
};

/**
 * Initializes the reveal heading text animation.
 */
function initRevealHeadingText() {

    // Same times as the --reveal-heading-text-* variables in the block's style.css (ms).
    const OUT = 600;
    const IN = 900;
    const STAGGER = 60;

    $$('[data-reveal-heading-text]').forEach((root) => {

        const phrases = Array.from($$('.reveal-heading-text__phrase', root));
        if (phrases.length < 2 || root.__revealHeadingInit) return;

        root.__revealHeadingInit = true;

        const interval = parseInt(root.dataset.interval, 10) || 3000;
        const loop = root.dataset.loop !== '0';
        const events = new AbortController();
        const signal = events.signal;

        let current = Math.max(0, phrases.findIndex((phrase) => phrase.classList.contains('is-active')));
        let onScreen = false;
        let timer = null;

        // Time until the last word of a phrase starts to move.
        const lastWord = (phrase) => ($$('.reveal-heading-text__word', phrase).length - 1) * STAGGER;

        // "interval" is reading time: it counts once the phrase is fully in.
        // Paused while the block is off screen or the tab is in the background.
        const schedule = (motion = 0) => {
            clearTimeout(timer);
            if (!onScreen || document.hidden || (!loop && current === phrases.length - 1)) return;
            timer = setTimeout(next, interval + motion);
        };

        // Only swaps classes, the motion lives in style.css. The new phrase waits until the old one
        // is nearly out, so they never overlap, however many lines they take.
        const next = () => {
            const from = phrases[current];
            current = (current + 1) % phrases.length;
            const to = phrases[current];
            const wait = OUT - 150 + lastWord(from);

            // Clear older states first, so the phrase coming in always starts below its mask.
            phrases.forEach((phrase) => phrase.classList.remove('is-leaving'));
            void root.offsetWidth;

            to.style.setProperty('--reveal-heading-text-wait', `${wait}ms`);
            from.classList.replace('is-active', 'is-leaving');
            to.classList.add('is-active');

            schedule(wait + IN + lastWord(to));
        };

        const observer = new IntersectionObserver((entries) => {
            onScreen = entries[entries.length - 1].isIntersecting;
            schedule();
        });
        observer.observe(root);

        document.addEventListener('visibilitychange', () => schedule(), { signal });

        addDisposable(() => {
            events.abort();
            observer.disconnect();
            clearTimeout(timer);
            root.__revealHeadingInit = false;
        });
    });
};

/**
 * Initializes the tab footer system.
 */
function initTabFooterSystem() {

    if (!document.querySelector(".site-footer [data-bouncy-tabs]")) return;
    if (typeof Swiper === "undefined" || typeof SplitText === "undefined") return;

    var e = window.matchMedia("(hover: hover) and (pointer: fine)").matches,
        t = {
            desktop: {
                speed: 1200,
                easing: "cubic-bezier(0.16, 1, 0.3, 1)",
                touchRatio: .8,
                resistanceRatio: .65,
                longSwipesRatio: .1,
                longSwipesMs: 120
            },
            touch: {
                speed: 300,
                touchRatio: 1,
                resistanceRatio: .85,
                longSwipesRatio: .5,
                longSwipesMs: 300
            },
            reset: {
                onlyUpward: !0,
                offset: "bottom top"
            }
        }
        , i = e ? t.desktop : t.touch;

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var damp = 0.6; // menor = mÃ¡s rebote

    // true  = tras un resize se vuelve a animar el texto del slide activo.
    // false = tras un resize solo se reajustan las lÃ­neas, sin animaciÃ³n.
    var REPLAY_ON_RESIZE = true;

    document.querySelectorAll(".site-footer [data-bouncy-tabs]").forEach(function (root) {

        const swiperTabs = root.querySelector(".swiper-tabs-footer");
        const headingSplits = [];

        /**
         * Divide los headings en lÃ­neas/palabras/letras.
         * animateIn = true  -> hace la animaciÃ³n de entrada (carga inicial)
         * animateIn = false -> solo divide, sin animar (resize / fuentes)
         */
        function splitHeadings(animateIn) {

            root.querySelectorAll('[data-split="heading"]').forEach(function (heading) {

                // Find the split type, the default is 'lines'
                const type = heading.dataset.splitReveal || 'lines';
                const typesToSplit =
                    type === 'lines' ? ['lines'] :
                        type === 'words' ? ['lines', 'words'] :
                            ['lines', 'words', 'chars'];

                // Reset CSS visibility here:
                gsap.set(heading, { autoAlpha: 1 });

                headingSplits.push(SplitText.create(heading, {
                    type: typesToSplit.join(', '), // split into required elements
                    mask: 'lines', // wrap each line in an overflow:hidden div
                    linesClass: 'line',
                    wordsClass: 'word',
                    charsClass: 'letter',
                    onSplit: function (instance) {
                        if (!animateIn) return;

                        const targets = instance[type]; // Register animation targets
                        const config = splitConfig[type]; // Find matching duration and stagger from our splitConfig

                        return gsap.from(targets, {
                            yPercent: 110,
                            duration: config.duration,
                            stagger: config.stagger,
                            ease: 'expo.out',
                        });
                    }
                }));
            });
        }

        // Se divide ANTES de crear Swiper para que autoHeight mida el texto ya dividido.
        splitHeadings(true);

        var tabsSwiper = new Swiper(swiperTabs, {
            effect: 'fade',
            centeredSlides: true,
            autoHeight: true,
            slideActiveClass: "is-active",
            slideDuplicateActiveClass: "is-active",
            draggable: false,
            simulateTouch: false,
            allowTouchMove: false,
            updateOnWindowResize: true,
            pagination: {
                el: '.swiper-pagination',
            }
        });

        var tabs = Array.from(root.querySelectorAll("[data-bct-tab]"));
        var indicator = root.querySelector("[data-bct-indicator]");
        var current = 0;
        var busy = false;
        var currentTween = null;
        var currentTargets = null;

        function moveIndicator(tab, immediate) {

            // Default props if no span is found
            var props = { x: tab.offsetLeft, y: tab.offsetTop, width: tab.offsetWidth };
            var span = tab.querySelector("span"); // Get the inner span for the indicator position

            if (tab.querySelector("span")) {
                var props = { x: (tab.offsetLeft + span.offsetLeft), y: tab.offsetTop + span.offsetTop, width: span.offsetWidth };
            }

            if (immediate || reduce) {
                gsap.set(indicator, props);
            } else {
                props.duration = 0.8;
                props.ease = "elastic.out(1," + damp + ")";
                props.overwrite = true;
                gsap.to(indicator, props);
            }
        };

        function animate(type) {
            if (currentTween) {
                currentTween.kill();
                gsap.set(currentTargets, { yPercent: 0 });
            }

            const className = type === 'lines'
                ? 'line'
                : type === 'words'
                    ? 'word'
                    : 'letter';

            const heading = root.querySelector(".section-content-tabs .swiper-slide.is-active .bct__text");
            if (!heading) return;

            const targets = heading.querySelectorAll(`.${className}`);
            currentTargets = targets;

            currentTween = gsap.fromTo(
                targets,
                { yPercent: 110 },
                { yPercent: 0, duration: 0.8, stagger: 0.08, ease: 'expo.out' }
            );
        };

        /**
         * Resetea el SplitText: revierte el HTML original, vuelve a dividir,
         * recalcula la altura de Swiper (autoHeight) y reposiciona el indicador.
         */
        function resplit(replay) {
            if (currentTween) {
                currentTween.kill();
                currentTween = null;
                currentTargets = null;
            }

            headingSplits.forEach(function (split) { split.revert(); });
            headingSplits.length = 0;

            splitHeadings(false);

            tabsSwiper.update();                 // recalcula autoHeight con las nuevas lÃ­neas
            moveIndicator(tabs[current], true);

            if (replay) animate('lines');
        };

        function show(index) {
            if (index === current) return;
            busy = true;

            tabs.forEach(function (tab, i) {
                var active = i === index;
                tab.classList.toggle("is-active", active);
                tab.setAttribute("aria-selected", active ? "true" : "false");
                tab.setAttribute("tabindex", active ? "0" : "-1");
            });

            moveIndicator(tabs[index]);
            current = index;
            tabsSwiper.slideTo(index);
            animate('lines');
        };

        tabs.forEach(function (tab, i) {
            tab.addEventListener("click", function () { show(i); });
            tab.addEventListener('mouseenter', function () { show(i); });
            tab.addEventListener('mouseleave', function () { show(i); });
        });

        moveIndicator(tabs[0], true);

        // Reset en resize (con debounce y solo si cambia el ancho).
        // Evita disparos en mÃ³vil cuando la barra del navegador aparece/desaparece
        // al hacer scroll, que cambia el alto pero no el ancho.
        var lastWidth = window.innerWidth;
        var resizeTimer = null;

        window.addEventListener("resize", function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                if (window.innerWidth === lastWidth) return;
                lastWidth = window.innerWidth;
                resplit(REPLAY_ON_RESIZE);
            }, 250);
        });

        // Si las fuentes terminan de cargar, las lÃ­neas cambian: se vuelve a dividir.
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () { resplit(false); });
        }

    });

};

/**
 * Initializes the tab system.
 */
function initTabSystem() {

    if (typeof Swiper === 'undefined' || typeof SplitText === 'undefined') return;

    const DAMP = 0.6; // indicator: lower = more bounce
    const NAMES_GAP = 89; // px between the names on phones
    const FADE = 250; // ms the old text takes to leave
    const REPLAY_ON_RESIZE = true; // false = after a resize the lines are only adjusted, not animated

    const isPhone = window.matchMedia('(max-width: 767.98px)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    $$('[data-bouncy-tabs]').forEach((root) => {

        const textEl = $('.swiper-tabs', root);
        const nav = $('[data-bct-nav]', root);
        const indicator = $('[data-bct-indicator]', root);
        const tabs = Array.from($$('[data-bct-tab]', root));
        const panels = Array.from($$('[data-bct-panel]', root));
        if (!textEl || !nav || !indicator || !tabs.length || tabs.length !== panels.length || root.__tabsInit) return;

        root.__tabsInit = true;

        const headings = panels.map((panel) => $('[data-split="heading"]', panel));
        const type = headings[0].dataset.splitReveal || 'lines';
        const types = { lines: 'lines', words: 'lines, words', chars: 'lines, words, chars' }[type];
        const list = tabs[0].parentElement;
        const slides = panels[0].parentElement;
        const natural = tabs.map((tab, i) => i);
        const events = new AbortController();
        const signal = events.signal;

        let order = natural; // order[position on screen] = index of the tab
        let current = 0;
        let splits = [];
        let tween = null;
        let texts = null;
        let names = null;
        let hasPlayed = false;
        let isAlive = true;
        let lastWidth = window.innerWidth;
        let resizeTimer = null;

        const targets = (index) => (splits[index] ? splits[index][type] : []);

        // The other texts wait below their masks, so they don't show while the finger drags.
        const park = () => {
            if (reduceMotion.matches) return;
            splits.forEach((split, i) => {
                if (i !== current || !hasPlayed) gsap.set(targets(i), { yPercent: 110 });
            });
        };

        const play = (delay = 0) => {
            if (tween) tween.kill();
            if (!hasPlayed) return;
            if (reduceMotion.matches) {
                gsap.set(targets(current), { yPercent: 0 });
                return;
            }
            const config = splitConfig[type];
            tween = gsap.fromTo(targets(current), { yPercent: 110 }, {
                yPercent: 0,
                duration: config.duration,
                stagger: config.stagger,
                delay,
                ease: 'expo.out',
            });
        };

        const split = () => {
            if (tween) tween.kill();
            splits.forEach((item) => item.revert());
            splits = headings.map((heading) => {
                gsap.set(heading, { autoAlpha: 1 });
                return SplitText.create(heading, {
                    type: types,
                    mask: 'lines',
                    linesClass: 'line',
                    wordsClass: 'word',
                    charsClass: 'letter',
                    // Letters need a label to be read as words. A text with links has to stay reachable.
                    aria: type === 'chars' && !heading.querySelector('a') ? 'auto' : 'none',
                });
            });
            park();
        };

        const moveIndicator = (immediate) => {
            const tab = tabs[current];
            const span = tab.firstElementChild;
            const props = { x: tab.offsetLeft + span.offsetLeft, y: tab.offsetTop + span.offsetTop, width: span.offsetWidth };
            if (immediate || reduceMotion.matches) {
                gsap.killTweensOf(indicator);
                gsap.set(indicator, props);
            } else {
                gsap.to(indicator, { ...props, duration: 0.8, ease: `elastic.out(1,${DAMP})`, overwrite: true });
            }
        };

        const setActive = () => {
            tabs.forEach((tab, i) => {
                const isActive = i === current;
                tab.classList.toggle('is-active', isActive);
                tab.setAttribute('aria-selected', String(isActive));
                tab.tabIndex = isActive ? 0 : -1;
                panels[i].inert = !isActive;
            });
        };

        // Every way of changing tab ends here: click, keyboard, dots and swipe.
        const show = (index) => {
            if (index === current) return;
            current = index;
            hasPlayed = true;
            setActive();
            const position = order.indexOf(index);
            texts.slideTo(position);
            if (names) names.slideTo(position);
            moveIndicator();
            play(FADE / 1000);
        };

        const destroySwipers = () => {
            [texts, names].forEach((swiper) => swiper && swiper.destroy(true, true));
            texts = names = null;
        };

        const build = () => {
            destroySwipers();

            // On phones the first tab goes in the middle, with a name on each side, as in the design.
            const middle = Math.floor((tabs.length - 1) / 2);
            order = isPhone.matches ? [...natural.slice(1, middle + 1), 0, ...natural.slice(middle + 1)] : natural;
            order.forEach((index) => {
                slides.append(panels[index]);
                list.insertBefore(tabs[index], indicator);
            });

            const shared = {
                initialSlide: order.indexOf(current),
                simulateTouch: false,
                threshold: 10,
                longSwipesRatio: 0.2,
                a11y: { enabled: false }, // the roles are already in the markup
                on: { transitionStart: (swiper) => show(order[swiper.activeIndex]) },
            };

            split();

            texts = new Swiper(textEl, {
                ...shared,
                on: { ...shared.on, transitionEnd: park },
                effect: 'fade',
                fadeEffect: { crossFade: true },
                speed: reduceMotion.matches ? 0 : FADE,
                autoHeight: true,
                slideActiveClass: 'is-active',
                pagination: { el: $('.swiper-pagination', textEl), clickable: true },
            });

            /*if (isPhone.matches) {
                names = new Swiper(nav, {
                    ...shared,
                    wrapperClass: 'bct__list',
                    slideClass: 'bct__tab',
                    slideActiveClass: 'is-centered',
                    slidesPerView: 'auto',
                    centeredSlides: true,
                    spaceBetween: NAMES_GAP,
                    speed: reduceMotion.matches ? 0 : 600,
                });
            }*/

            moveIndicator(true);
        };

        // New line breaks: split again, and let Swiper measure the new height.
        const refresh = (replay) => {
            split();
            texts.update();
            if (names) names.update();
            moveIndicator(true);
            if (replay) play();
        };

        tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i), { signal }));

        list.addEventListener('keydown', (event) => {
            const last = order.length - 1;
            const position = order.indexOf(current);
            const next = {
                ArrowRight: position === last ? 0 : position + 1,
                ArrowLeft: position === 0 ? last : position - 1,
                Home: 0,
                End: last,
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            show(order[next]);
            tabs[current].focus({ preventScroll: true });
        }, { signal });

        isPhone.addEventListener('change', () => {
            lastWidth = window.innerWidth;
            build();
            play();
        }, { signal });

        // Only the width: on phones the height changes when the browser bar hides.
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                if (window.innerWidth === lastWidth) return;
                lastWidth = window.innerWidth;
                refresh(REPLAY_ON_RESIZE);
            }, 250);
        }, { signal });

        setActive();
        build();
        root.classList.add('is-ready');

        // The first text comes in when the block is on screen.
        const observer = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            observer.disconnect();
            if (hasPlayed) return;
            hasPlayed = true;
            play();
        }, { threshold: 0.3 });
        observer.observe(textEl);

        if (document.fonts && document.fonts.status !== 'loaded') {
            document.fonts.ready.then(() => { if (isAlive) refresh(true); });
        }

        addDisposable(() => {
            isAlive = false;
            events.abort();
            observer.disconnect();
            clearTimeout(resizeTimer);
            if (tween) tween.kill();
            gsap.killTweensOf(indicator);
            destroySwipers();
            splits.forEach((item) => item.revert());
            natural.forEach((index) => {
                slides.append(panels[index]);
                list.insertBefore(tabs[index], indicator);
                panels[index].inert = false;
            });
            root.classList.remove('is-ready');
            root.__tabsInit = false;
        });
    });
};

/**
 * Initializes snap panels.
 */
function initSnapPanels() {

    const roots = Array.from($$('[data-snap-panels]')).filter((root) => !root.__snapPanelsInit && $('[data-snap-panel]', root));
    if (!roots.length || !lenis) return;
    // Reduced motion: plain sections, one after another.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const MAX_BLUR = 105; // px
    const PEAK = 0.4; // point between two panels where the blur is strongest

    // Same times as the motion variables in each block's style.css (ms).
    const OUT = 350;
    const STAGGER = 30;
    const DURATION = 1.1; // seconds from one panel to the next
    const EASING = (t) => 1 - Math.pow(1 - t, 4); // easeOutQuart
    const START = 0.15; // part of the screen the next panel covers when its title comes in
    const LAYER = 300; // px of blur layer above and below the screen, on touch screens
    const FADE = 0.35; // part of the screen the blur reaches over the sections before and after
    const ENTRY = 0.95; // after normal content, the scroll stops on a panel once its top is above this part of the screen

    const isTouch = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const events = new AbortController();
    const signal = events.signal;
    const cleanups = [];

    // The section before or after a block, skipping what takes no space (styles, scripts).
    const getSibling = (el, side) => {
        let sibling = el[side];
        while (sibling && !sibling.offsetHeight) sibling = sibling[side];
        return sibling;
    };

    // Blocks right after one another work as one: same blur layer, and titles that follow each other.
    const chains = [];
    roots.forEach((root) => {
        const chain = chains[chains.length - 1];
        if (chain && getSibling(root, 'previousElementSibling') === chain[chain.length - 1]) chain.push(root);
        else chains.push([root]);
    });

    const createGroup = (blocks) => {

        const root = blocks[0];
        const panels = blocks.flatMap((block) => Array.from($$('[data-snap-panel]', block)));
        const overlay = $('[data-snap-overlay]', root);
        const before = getSibling(root, 'previousElementSibling');
        const after = getSibling(blocks[blocks.length - 1], 'nextElementSibling');

        // Turns on the fixed titles and the blur layer (style.css).
        blocks.forEach((block, index) => {
            block.__snapPanelsInit = true;
            block.classList.add('is-ready');
            block.classList.toggle('is-touch', isTouch);
            block.classList.toggle('is-joined', index > 0);
            if (index) $('[data-snap-overlay]', block).style.visibility = 'hidden';
        });

        // iPhone and iPad: the panels go on behind Safari's bars (--snap-panels-bleed-top in style.css).
        const bleed = Math.max(0, -parseFloat(getComputedStyle(panels[0]).scrollMarginTop) || 0);
        const content = $('[data-snap-content], .snap-panels__content', panels[0]);

        const group = { panels, bleed, content, before, lead: null };

        // A section before of about one screen (the hero) is a stop too. A longer or shorter one is
        // normal content: it scrolls freely and the panel catches the scroll once it is in sight.
        group.setLead = () => {
            const ratio = before ? before.offsetHeight / Math.max(content.offsetHeight, getPanelHeight()) : 0;
            group.lead = ratio > 0.6 && ratio < 1.1 ? before : null;
            root.classList.toggle('is-free', !group.lead);
        };
        const getPanelHeight = () => {
            const bottom = parseFloat(getComputedStyle(root).getPropertyValue('--snap-panels-bleed-bottom')) || 0;
            return panels[0].offsetHeight - bleed - bottom;
        };
        group.setLead();

        // Touch screens: puts the blur layer over the screen. It is larger, so it can arrive a little late
        // without showing, and it ends under the last panel so it does not make the page longer.
        const moveLayer = (first, last, height) => {
            const top = before && !group.lead ? Math.max(-LAYER, first.top - height * FADE) : -LAYER;
            const bottom = Math.min(Math.max(window.screen.height, height) + LAYER, last.bottom + Math.min(height * FADE, after ? after.offsetHeight : 0));
            overlay.style.setProperty('--snap-panels-layer', `${Math.max(0, Math.round(bottom - top))}px`);
            overlay.style.transform = `translate3d(0, ${Math.round(top - root.getBoundingClientRect().top)}px, 0)`;
        };

        // The sections before and after: their background stays under the blur and their content goes above.
        // If a wrapper inside has the background, its own content is what goes above.
        const above = [];
        const liftContent = (el) => {
            Array.from(el.children).forEach((child) => {
                const style = getComputedStyle(child);
                const hasBackground = style.backgroundImage !== 'none' || !/^(transparent|rgba\(.*, 0\))$/.test(style.backgroundColor);
                if (hasBackground && child.children.length && child.offsetHeight > el.offsetHeight / 2) liftContent(child);
                else above.push(child);
            });
        };
        if (before) liftContent(before);
        if (after) liftContent(after);
        above.forEach((el) => el.classList.add('is-above-snap'));

        // Blur, from 0 to 1: full over the section before, none on each panel, up and down again in
        // between, and up once more while the last panel leaves.
        const getBlur = (rects) => {
            const next = rects.findIndex((rect) => rect.top + bleed > 1);
            if (next === -1) {
                const last = rects[rects.length - 1];
                return Math.min(1, Math.max(0, -(last.top + bleed) / last.height));
            }
            const progress = 1 - Math.min(1, (rects[next].top + bleed) / rects[next].height);
            if (next === 0) return before ? 1 - progress : 0;
            return progress < PEAK ? progress / PEAK : (1 - progress) / (1 - PEAK);
        };

        // Changes the title: the old one leaves through its mask and the next one follows it, word by
        // word. Upwards when scrolling down, downwards when scrolling up. The motion is in style.css.
        let active = -1;
        let lastShown = -1;
        const setActive = (index) => {
            if (index === active) return;

            const from = panels[active];
            const to = panels[index];
            const goesUp = index === -1 ? panels[0].getBoundingClientRect().top > 0 : index < lastShown;
            const dir = goesUp ? -1 : 1;

            // Older titles go back to waiting, so only one is ever leaving.
            panels.forEach((panel) => panel.classList.remove('is-leaving', 'is-last-out'));
            if (to) to.style.setProperty('--dir', dir);
            void root.offsetWidth;

            if (from) {
                from.style.setProperty('--dir', dir);
                from.classList.remove('is-active');
                from.classList.add('is-leaving');
                from.classList.toggle('is-last-out', !to);
            }
            if (to) {
                const words = from ? $$('[data-snap-word], .snap-panels__word', from).length : 0;
                const wait = from ? OUT - 150 + Math.max(0, words - 1) * STAGGER : 0;
                to.style.setProperty('--snap-panels-wait', `${wait}ms`);
                to.classList.add('is-active');
                lastShown = index;
            }
            active = index;
        };

        group.update = () => {
            const rects = panels.map((panel) => panel.getBoundingClientRect());
            const last = rects[rects.length - 1];
            const height = isTouch ? content.offsetHeight : window.innerHeight; // on touch, without the bars
            const isNear = rects[0].top < height + bleed * 2 && last.bottom + bleed > 1;

            const blur = isNear ? getBlur(rects) * MAX_BLUR : 0;
            overlay.style.visibility = blur > 0.5 ? 'visible' : 'hidden'; // off when the panel is still
            if (isNear) {
                overlay.style.setProperty('--snap-panels-blur', `${blur.toFixed(1)}px`);
                if (isTouch) moveLayer(rects[0], last, height);
            }

            // The title changes as soon as the next panel starts to come in, from below or from above. The
            // last one goes when its panel starts to leave, so it never sits over the next section.
            const isUp = lenis.direction < 0;
            const isLeaving = last.top + bleed < -2;
            root.classList.toggle('is-ending', isLeaving);
            if (isLeaving) overlay.style.setProperty('--snap-panels-end', `${Math.round(last.bottom + height * FADE)}px`);

            // After normal content, the blur starts a little above the first panel.
            const isStarting = Boolean(before) && !group.lead && rects[0].top > 0;
            root.classList.toggle('is-starting', isStarting);
            if (isStarting) overlay.style.setProperty('--snap-panels-start', `${Math.round(rects[0].top - height * FADE)}px`);

            const edge = height * (isUp ? START : 1 - START);
            // After normal content, it waits until the image is behind it, or it would sit over the text.
            const isEarly = isStarting && rects[0].top > height * 0.35;
            setActive(isLeaving || isEarly ? -1 : rects.findIndex((rect) => rect.top <= edge && rect.bottom > edge));
        };

        group.destroy = () => {
            blocks.forEach((block) => {
                block.classList.remove('is-ready', 'is-ending', 'is-touch', 'is-joined', 'is-free', 'is-starting');
                $('[data-snap-overlay]', block).removeAttribute('style');
                block.__snapPanelsInit = false;
            });
            above.forEach((el) => el.classList.remove('is-above-snap'));
            panels.forEach((panel) => panel.classList.remove('is-active', 'is-leaving', 'is-last-out'));
        };

        return group;
    };

    const groups = chains.map(createGroup);

    const update = () => groups.forEach((group) => group.update());
    update();
    lenis.on('scroll', update);
    window.addEventListener('resize', update, { passive: true, signal });

    // Keyboard: the titles are fixed, so the page has to follow the focused link.
    roots.forEach((root) => root.addEventListener('focusin', (event) => {
        const panel = event.target.closest('[data-snap-panel]');
        if (panel && !panel.classList.contains('is-active')) lenis.scrollTo(panel, { force: true });
    }, { signal }));

    // The section before can change its height (images that load late, another screen size).
    let onLeadChange = () => { };
    const sizes = new ResizeObserver(() => {
        const old = groups.map((group) => group.lead);
        groups.forEach((group) => group.setLead());
        if (groups.some((group, index) => group.lead !== old[index])) onLeadChange();
        update();
    });
    groups.forEach((group) => group.before && sizes.observe(group.before));

    addDisposable(() => {
        events.abort();
        sizes.disconnect();
        lenis.off('scroll', update);
        cleanups.forEach((cleanup) => cleanup());
        groups.forEach((group) => group.destroy());
    });

    // Touch screens: Snap does not work with the finger, so here each swipe moves one panel with Lenis.
    // The browser does not scroll at all between the hero and the last panel: if it also moved the
    // page, or hid its bars half way, the two would fight. Below the panels the scroll is the normal one.
    if (isTouch) {
        const MIN_SWIPE = 20; // px
        const NEXT_AFTER = 450; // ms before another swipe can change the destination

        let start = null; // where the finger went down
        let mode = ''; // '' not decided yet, 'free' normal scroll, 'panels' this swipe is ours, 'done'
        let goal = null; // where the page is going
        let startedAt = 0;
        let timer = null;

        const getStops = ({ panels, bleed, lead }) => {
            const tops = panels.map((panel) => panel.getBoundingClientRect().top + window.scrollY + bleed);
            if (lead) tops.unshift(lead.getBoundingClientRect().top + window.scrollY);
            return tops.map(Math.round);
        };

        // Next stop in that direction, or null when the scroll there is the normal one.
        const getStopIn = (group, dir) => {
            const { panels, bleed, content, lead } = group;
            const stops = getStops(group);
            const y = goal === null ? window.scrollY : goal;
            const lastStop = stops[stops.length - 1];

            if (y < stops[0] - 2) {
                // Normal content before: the panel only takes the swipe once it is in sight.
                const isInSight = panels[0].getBoundingClientRect().top < content.offsetHeight * ENTRY;
                return !lead && dir > 0 && isInSight ? stops[0] : null;
            }
            if (dir > 0) return stops.find((stop) => stop > y + 2) ?? null;
            // Coming back from below: only once the last panel is in sight.
            if (y > lastStop + 2 && panels[panels.length - 1].getBoundingClientRect().bottom + bleed <= 0) return null;
            return stops.filter((stop) => stop < y - 2).pop() ?? null;
        };
        const getStop = (dir) => groups.map((group) => getStopIn(group, dir)).find((stop) => stop !== null) ?? null;

        const goTo = (stop, duration = DURATION) => {
            clearTimeout(timer);
            goal = stop;
            startedAt = performance.now();
            lenis.scrollTo(stop, {
                duration,
                easing: EASING,
                lock: true,
                force: true,
                onComplete: () => { goal = null; },
            });
        };

        // If the normal scroll ends between two panels (a long swipe from below), go to the nearest.
        const settle = () => {
            if (start || goal !== null || lenis.isStopped) return;
            const y = window.scrollY;
            groups.forEach((group) => {
                const stops = getStops(group);
                // After normal content, only going down and with the panel filling half the screen.
                const isEntering = !group.lead && lenis.direction > 0;
                const from = stops[0] - (isEntering ? group.content.offsetHeight / 2 : 0);
                if (y < from || y > stops[stops.length - 1]) return;
                const nearest = stops.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a));
                if (Math.abs(nearest - y) > 2) goTo(nearest, 0.6);
            });
        };
        const settleLater = () => {
            clearTimeout(timer);
            timer = setTimeout(settle, 150);
        };

        window.addEventListener('touchstart', (event) => {
            const isZoomed = window.visualViewport && window.visualViewport.scale > 1.01;
            const isOther = event.touches.length > 1 || isZoomed || lenis.isStopped || event.target.closest('[data-lenis-prevent]');
            start = { x: event.touches[0].clientX, y: event.touches[0].clientY };
            mode = isOther ? 'free' : '';
        }, { capture: true, passive: true, signal });

        window.addEventListener('touchmove', (event) => {
            if (!start || mode === 'free') return;

            const x = start.x - event.touches[0].clientX;
            const y = start.y - event.touches[0].clientY;
            const isMoving = goal !== null;

            if (mode === '') {
                if (!x && !y) return;
                if (!isMoving && (Math.abs(x) > Math.abs(y) || getStop(y) === null)) {
                    mode = 'free';
                    return;
                }
                mode = 'panels';
            }

            if (event.cancelable) event.preventDefault();
            event.stopPropagation(); // Lenis would stop the movement

            if (mode !== 'panels' || Math.abs(y) < MIN_SWIPE) return;
            if (isMoving && performance.now() - startedAt < NEXT_AFTER) return;
            mode = 'done';
            const stop = getStop(y);
            if (stop !== null) goTo(stop);
        }, { capture: true, passive: false, signal });

        ['touchend', 'touchcancel'].forEach((type) => {
            window.addEventListener(type, (event) => {
                if (event.touches.length) return;
                start = null;
                settleLater();
            }, { capture: true, passive: true, signal });
        });
        window.addEventListener('scroll', settleLater, { passive: true, signal });

        cleanups.push(() => clearTimeout(timer));
        return;
    }

    if (typeof Snap === 'undefined') {
        console.warn('initSnapPanels: lenis-snap.min.js is missing');
        return;
    }

    let landedAt = 0;

    const snap = new Snap(lenis, {
        type: 'lock',
        distanceThreshold: '100%',
        debounce: 0,
        duration: DURATION,
        easing: EASING,
        onSnapComplete: () => { landedAt = performance.now(); },
    });

    // Stops: the section before (the hero), each panel and the footer. After the last panel the
    // scroll is free until the next stop is less than a screen away.
    let removeStops = () => { };
    const addStops = () => {
        removeStops();
        const stops = groups.flatMap(({ lead, panels }) => [lead, ...panels]).concat($('.site-footer'));
        removeStops = snap.addElements(new Set(stops.filter(Boolean)), { align: 'start' });
    };
    addStops();
    onLeadChange = addStops;
    cleanups.push(() => {
        removeStops();
        snap.destroy();
    });

    // Trackpads keep sending scroll after the fingers are up. That tail is dropped, or it would
    // skip a panel. New gestures: after a pause, a stronger push, or a wheel that keeps turning
    // 0.7s after landing (the tail is already weak by then).
    let tail = false;
    let lastTime = 0;
    let lastSize = 0;
    window.addEventListener('wheel', (event) => {
        // Pinch zoom and sideways gestures never change panel.
        const isOther = event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);
        // The hero and the panels have a minimum height, so they can be taller than the screen: there
        // the reach is longer. From the last panel down it is one screen.
        const getTop = (el) => el.getBoundingClientRect().top;
        const getLast = ({ panels }) => panels[panels.length - 1];
        const isPast = (top) => top < -2 || (top <= 2 && event.deltaY > 0);
        const group = groups.find((item) => !isPast(getTop(getLast(item)))); // the one on screen, or the next
        let reach = window.innerHeight;
        if (group) {
            const { lead, panels } = group;
            if (isPast(getTop(lead || panels[0]))) reach = Math.max(window.innerHeight * 1.5, panels[0].offsetHeight);
            else if (!lead && event.deltaY > 0) reach = window.innerHeight * ENTRY;
        }
        snap.options.distanceThreshold = isOther ? -1 : reach;
        if (isOther) return;

        // Just below the last panel, a scroll up always goes back to it. Snap would skip it when the
        // step is longer than what is left.
        const left = groups.map(getLast).filter((panel) => getTop(panel) < -2).pop();
        if (left && event.deltaY < 0 && getTop(left) - event.deltaY >= -2 && !lenis.isStopped && !lenis.isLocked) {
            event.preventDefault();
            event.stopPropagation();
            const position = Math.ceil(getTop(left) + window.scrollY);
            const index = snap.computeSnaps().findIndex(({ value }) => Math.abs(value - position) < 3);
            if (index > -1) snap.goTo(index);
            tail = true;
            lastTime = event.timeStamp;
            lastSize = Math.abs(event.deltaY);
            return;
        }

        const now = event.timeStamp;
        const size = Math.abs(event.deltaY);
        const isNew = now - lastTime > 150 || size > lastSize * 2 + 10 || (size >= 50 && now - landedAt > 700);
        lastTime = now;
        lastSize = size;

        const isSnapping = lenis.isLocked && lenis.userData && lenis.userData.initiator === 'snap';
        if (isSnapping) tail = true;
        else if (isNew) tail = false;

        if (!tail) return;
        event.preventDefault();
        event.stopPropagation();
    }, { capture: true, passive: false, signal });
};

/*
 * Background Videos initialization
 */
function initBackgroundVideos() {

    const videos = Array.from($$('[data-background-video]')).filter((video) => !video.__backgroundVideoInit);
    if (!videos.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const events = new AbortController();
    const visible = new Set();

    const play = (video) => {
        video.muted = true; // browsers only allow muted videos to start by themselves
        const played = video.play();
        // Blocked (iPhone in Low Power Mode): the cover stays, and the next touch tries again.
        if (played) played.catch(() => { });
    };

    // Starts loading a video when it is less than one screen away.
    const loader = new IntersectionObserver((entries) => {
        entries.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting) return;
            target.preload = 'auto';
            loader.unobserve(target);
        });
    }, { rootMargin: '100% 0px' });

    const player = new IntersectionObserver((entries) => {
        entries.forEach(({ intersectionRatio, target }) => {
            if (intersectionRatio >= 0.01) {
                visible.add(target);
                play(target);
            } else {
                visible.delete(target);
                target.pause();
            }
        });
    }, { threshold: [0, 0.01] });

    videos.forEach((video) => {
        video.__backgroundVideoInit = true;
        loader.observe(video);
        player.observe(video);
    });

    const retry = () => visible.forEach((video) => video.paused && play(video));
    ['touchend', 'click'].forEach((type) => {
        window.addEventListener(type, retry, { passive: true, signal: events.signal });
    });
    // Back to the tab, or to the page with the browser's back button.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) retry(); }, { signal: events.signal });
    window.addEventListener('pageshow', retry, { signal: events.signal });

    addDisposable(() => {
        events.abort();
        loader.disconnect();
        player.disconnect();
        videos.forEach((video) => {
            video.pause();
            delete video.__backgroundVideoInit;
        });
    });
};

/*
 * Preview Follower initialization
 */
function initPreviewFollower() {

    const wraps = Array.from($$('[data-follower-wrap]')).filter((wrap) => !wrap.__followerInit);
    const desktop = window.matchMedia('(min-width: 768px)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    wraps.forEach((wrap) => {
        const collection = $('[data-follower-collection]', wrap);
        const cursor = $('[data-follower-cursor]', wrap);
        const inner = $('[data-follower-cursor-inner]', wrap);
        if (!collection || !cursor || !inner) return;

        wrap.__followerInit = true;

        const events = new AbortController();
        const signal = events.signal;
        const layers = new Map(); // position in the list: its image or video
        const follow = { duration: 0.6, ease: 'power3' };

        let active = null; // { index, item }
        let anchored = false; // over its name (tap, keyboard) instead of on the cursor
        let pointerType = 'mouse';
        let pointerStart = 0;

        gsap.set(cursor, { xPercent: -50, yPercent: -50 });
        const moveX = gsap.quickTo(cursor, 'x', follow);
        const moveY = gsap.quickTo(cursor, 'y', follow);

        // One layer per name, made when the section is near, so the images are ready on hover.
        const prepare = () => {
            if (layers.size || !desktop.matches) return;
            Array.from($$('[data-follower-item]', collection)).forEach((item, index) => {
                const visual = $('[data-follower-visual]', item);
                if (!visual) return;
                const layer = visual.cloneNode(true);
                layer.removeAttribute('data-follower-visual');
                $$('img', layer).forEach((img) => { img.loading = 'eager'; });
                $$('video', layer).forEach((video) => {
                    video.removeAttribute('data-background-video');
                    video.muted = true;
                    video.preload = 'metadata';
                });
                inner.appendChild(layer);
                layers.set(index, layer);
            });
        };

        const itemFrom = (target) => (target instanceof Element ? target.closest('[data-follower-item]') : null);
        // The copies of the marquee are lists too: the same place in each one is the same name.
        const indexOf = (item) => {
            const list = item.closest('[data-follower-collection]');
            return list ? Array.from($$('[data-follower-item]', list)).indexOf(item) : -1;
        };
        const centerOf = (item) => {
            const rect = item.getBoundingClientRect();
            return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        };

        // The follower is fixed on the screen. The second value is where the movement starts from.
        const place = ({ x, y }, instant) => {
            if (reduceMotion.matches) {
                gsap.set(cursor, { x, y });
                return;
            }
            moveX(...(instant ? [x, x] : [x]));
            moveY(...(instant ? [y, y] : [y]));
        };

        const enterLayer = (layer, from) => {
            const video = $('video', layer);
            const played = video && !reduceMotion.matches && video.play();
            if (played) played.catch(() => { });
            gsap.killTweensOf(layer);
            if (reduceMotion.matches) {
                gsap.set(layer, { autoAlpha: 1, zIndex: 1 });
                return;
            }
            gsap.set(layer, { zIndex: 1 });
            // The first one is already in place while the box opens. The others slide in.
            if (!from) {
                gsap.set(layer, { yPercent: 0, autoAlpha: 1 });
                return;
            }
            // A layer that was still leaving comes back from where it is.
            if (gsap.getProperty(layer, 'visibility') === 'hidden') gsap.set(layer, { yPercent: from });
            gsap.to(layer, { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'power2.inOut' });
        };

        const leaveLayer = (layer, to) => {
            const rest = () => {
                gsap.set(layer, { autoAlpha: 0 });
                const video = $('video', layer);
                if (video) video.pause();
            };
            gsap.killTweensOf(layer);
            if (reduceMotion.matches) {
                rest();
                return;
            }
            gsap.set(layer, { zIndex: 0 });
            gsap.to(layer, { yPercent: to, autoAlpha: 0, duration: 0.5, ease: 'power2.inOut', onComplete: rest });
        };

        const track = () => { if (active) place(centerOf(active.item)); };

        const setAnchored = (value) => {
            if (value === anchored) return;
            anchored = value;
            if (value) gsap.ticker.add(track);
            else gsap.ticker.remove(track);
        };

        const hide = () => {
            setAnchored(false);
            if (!active) return;
            leaveLayer(layers.get(active.index), -100);
            active = null;
            wrap.setAttribute('data-follower-status', 'not-active');
        };

        // From one name to another the images slide up or down, by their order in the list.
        const show = (item, point) => {
            prepare();
            const index = indexOf(item);
            const layer = layers.get(index);
            if (!layer) {
                hide();
                return;
            }
            setAnchored(!point);
            place(point || centerOf(item), !active);
            if (active && active.index === index) {
                active.item = item;
                return;
            }
            if (active) {
                const forward = index > active.index;
                leaveLayer(layers.get(active.index), forward ? -100 : 100);
                enterLayer(layer, forward ? 100 : -100);
            } else {
                enterLayer(layer);
            }
            active = { index, item };
            wrap.setAttribute('data-follower-status', 'active');
        };

        const onMouse = (event) => {
            if (event.pointerType !== 'mouse' || !desktop.matches) return;
            const item = itemFrom(event.target);
            if (item) show(item, { x: event.clientX, y: event.clientY });
            else hide();
        };
        wrap.addEventListener('pointerover', onMouse, { signal });
        wrap.addEventListener('pointermove', onMouse, { signal });
        wrap.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') hide(); }, { signal });

        // Touch: a tap shows the image, a swipe or a tap outside hides it.
        document.addEventListener('pointerdown', (event) => {
            pointerType = event.pointerType;
            pointerStart = event.clientX;
            if (pointerType !== 'mouse' && !wrap.contains(event.target)) hide();
        }, { signal });
        wrap.addEventListener('pointermove', (event) => {
            if (event.pointerType !== 'mouse' && Math.abs(event.clientX - pointerStart) > 10) hide();
        }, { signal });
        wrap.addEventListener('click', (event) => {
            const item = itemFrom(event.target);
            if (pointerType === 'mouse' || !event.detail || !desktop.matches || !item) return;
            if (active && active.item === item) {
                if (!event.target.closest('a')) hide();
                return;
            }
            show(item);
            if (active) event.preventDefault();
        }, { signal });

        // Keyboard
        wrap.addEventListener('focusin', (event) => {
            const item = itemFrom(event.target);
            if (item && desktop.matches && event.target.matches(':focus-visible')) show(item);
        }, { signal });
        wrap.addEventListener('focusout', hide, { signal });

        desktop.addEventListener('change', hide, { signal });

        const near = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) prepare(); }, { rootMargin: '50% 0px' });
        near.observe(wrap);

        addDisposable(() => {
            events.abort();
            near.disconnect();
            setAnchored(false);
            layers.forEach((layer) => {
                gsap.killTweensOf(layer);
                layer.remove();
            });
            gsap.killTweensOf(cursor);
            gsap.set(cursor, { clearProps: 'transform' });
            wrap.removeAttribute('data-follower-status');
            wrap.__followerInit = false;
        });
    });
};

/*
 * Marquee scroll direction initialization.
 */
function initMarqueeScrollDirection() {

    // With reduced motion the row stays still and scrolls sideways.
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const marquees = Array.from($$('[data-marquee-scroll-direction-target]')).filter((marquee) => {
        const disabled = marquee.hasAttribute('data-marquee-disable-desktop') && window.innerWidth >= 992;
        return marquee.hasAttribute('data-marquee-play') && !marquee.__marqueeInit && !disabled && !reduceMotion;
    });

    marquees.forEach((marquee) => {
        const track = $('[data-marquee-scroll-target]', marquee);
        const collection = $('[data-marquee-collection-target]', marquee);
        if (!track || !collection || !collection.children.length) return;

        marquee.__marqueeInit = true;

        const { marqueeSpeed, marqueeDuplicate, marqueeDirection } = marquee.dataset;
        const seconds = parseFloat(marqueeSpeed) || 30; // time to cross a desktop screen
        const minCopies = parseInt(marqueeDuplicate, 10) || 1;
        const direction = marqueeDirection === 'right' ? -1 : 1;
        const pauseOnHover = marquee.hasAttribute('data-marquee-pause-on-hover');
        const followerWrap = marquee.closest('[data-follower-wrap]');
        const events = new AbortController();
        const signal = events.signal;
        const state = { position: 0 }; // px moved to the left

        let copies = [];
        let width = 0;
        let viewport = 0;
        let velocity = 0;
        let speed = 0;
        let hovered = false;
        let focused = false;
        let drag = null;
        let swiped = false;
        let running = false;
        let seek = null;

        const wrapPosition = () => { state.position = gsap.utils.wrap(0, width, state.position); };
        const render = () => gsap.set(track, { x: -gsap.utils.wrap(0, width, state.position) });

        // The copies are only for the eye: out of screen readers and of the tab order.
        const addCopy = () => {
            const copy = collection.cloneNode(true);
            copy.setAttribute('aria-hidden', 'true');
            $$('[id]', copy).forEach((el) => el.removeAttribute('id'));
            $$('a, button', copy).forEach((el) => el.setAttribute('tabindex', '-1'));
            track.appendChild(copy);
            copies.push(copy);
        };

        const measure = () => {
            const newWidth = collection.getBoundingClientRect().width;
            const newViewport = marquee.clientWidth;
            if (!newWidth || !newViewport) return;
            if (width) state.position *= newWidth / width;
            width = newWidth;
            viewport = newViewport;
            const factor = window.innerWidth < 479 ? 0.25 : window.innerWidth < 991 ? 0.5 : 1;
            speed = window.innerWidth / (seconds * factor); // px per second

            const needed = Math.max(minCopies, Math.ceil(viewport / width));
            const before = copies.length;
            while (copies.length < needed) addCopy();
            if (copies.length > before && $('[data-background-video]', collection) && typeof initBackgroundVideos === 'function') {
                initBackgroundVideos();
            }
            render();
        };

        const isHeld = () => (hovered && pauseOnHover) || focused || drag
            || (followerWrap && followerWrap.getAttribute('data-follower-status') === 'active');

        const tick = (time, deltaTime) => {
            if (!width) return;
            const delta = Math.min(deltaTime, 100) / 1000;
            const target = isHeld() ? 0 : speed * direction;
            velocity += (target - velocity) * (1 - Math.exp(-delta * 5));
            if (drag || seek) return;
            state.position += velocity * delta;
            wrapPosition();
            render();
        };

        const setRunning = (value) => {
            if (value === running) return;
            running = value;
            if (value) gsap.ticker.add(tick);
            else gsap.ticker.remove(tick);
        };

        marquee.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') hovered = true; }, { signal });
        marquee.addEventListener('pointerleave', () => { hovered = false; }, { signal });

        // Swipe. The vertical scroll of the page stays with the browser (touch-action: pan-y).
        marquee.addEventListener('pointerdown', (event) => {
            if (event.pointerType === 'mouse' || !event.isPrimary) return;
            swiped = false;
            velocity = 0;
            drag = { id: event.pointerId, start: event.clientX, x: event.clientX, time: event.timeStamp, speed: 0 };
        }, { signal });

        marquee.addEventListener('pointermove', (event) => {
            if (!drag || event.pointerId !== drag.id) return;
            if (!swiped) {
                if (Math.abs(event.clientX - drag.start) < 6) return;
                swiped = true;
                drag.x = event.clientX;
                marquee.setPointerCapture(drag.id);
            }
            const moved = drag.x - event.clientX;
            const elapsed = Math.max(event.timeStamp - drag.time, 1) / 1000;
            drag.speed = drag.speed * 0.6 + (moved / elapsed) * 0.4;
            drag.x = event.clientX;
            drag.time = event.timeStamp;
            state.position += moved;
            render();
        }, { signal });

        const endDrag = (event) => {
            if (!drag || event.pointerId !== drag.id) return;
            const stopped = event.timeStamp - drag.time > 100; // the finger rested before leaving
            velocity = swiped && !stopped ? gsap.utils.clamp(-2500, 2500, drag.speed) : 0;
            drag = null;
        };
        marquee.addEventListener('pointerup', endDrag, { signal });
        marquee.addEventListener('pointercancel', endDrag, { signal });

        // A swipe that ends on a link does not open it.
        marquee.addEventListener('click', (event) => {
            if (swiped && event.detail) event.preventDefault();
            swiped = false;
        }, { capture: true, signal });

        // Keyboard: the row stops and brings the focused name into view.
        marquee.addEventListener('focusin', (event) => {
            if (!event.target.matches(':focus-visible')) return;
            focused = true;
            wrapPosition();
            const item = event.target.getBoundingClientRect();
            const center = item.left + item.width / 2 - collection.getBoundingClientRect().left;
            if (seek) seek.kill();
            seek = gsap.to(state, {
                position: gsap.utils.clamp(0, width - 1, center - viewport / 2),
                duration: 0.5,
                ease: 'power3.out',
                onUpdate: render,
                onComplete: () => { seek = null; }
            });
        }, { signal });
        marquee.addEventListener('focusout', () => { focused = false; }, { signal });

        const visibility = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) $$('img[loading="lazy"]', marquee).forEach((img) => { img.loading = 'eager'; });
            setRunning(entry.isIntersecting);
        }, { rootMargin: '50% 0px' });

        const sizes = new ResizeObserver(measure);

        marquee.classList.add('is-ready');
        marquee.style.touchAction = 'pan-y';
        collection.style.flexShrink = '0';
        marquee.scrollLeft = 0;
        measure();
        visibility.observe(marquee);
        sizes.observe(marquee);
        sizes.observe(collection);

        addDisposable(() => {
            events.abort();
            visibility.disconnect();
            sizes.disconnect();
            setRunning(false);
            if (seek) seek.kill();
            copies.forEach((copy) => copy.remove());
            copies = [];
            gsap.set(track, { clearProps: 'transform' });
            marquee.classList.remove('is-ready');
            marquee.style.touchAction = '';
            collection.style.flexShrink = '';
            marquee.__marqueeInit = false;
        });
    });

    initPreviewFollower();
};

/*
 * Expertise List initialization
 */
function initExpertiseList() {

    const LINE = 0.5; // height of the screen where the titles stop: 0.5 = the middle

    const roots = Array.from($$('[data-expertise-list]')).filter((root) => !root.__expertiseInit);
    const items = roots.flatMap((root) => Array.from($$('[data-expertise-item]', root)));
    const rows = roots.flatMap((root) => Array.from($$('[data-expertise-row]', root)));
    if (!items.length) return;

    const events = new AbortController();
    const signal = events.signal;

    let line = 0;
    let active = null;
    let frame = null;

    const middle = (el) => {
        const rect = el.getBoundingClientRect();
        return rect.top + rect.height / 2;
    };

    const setActive = (item) => {
        if (item === active) return;
        active = item;
        items.forEach((el) => el.classList.toggle('is-active', el === item));
        rows.forEach((row) => row.classList.toggle('is-active', row.contains(item)));
    };

    // The line rests at LINE. If the page starts or ends too close to the lists, it moves during
    // the first or the last stretch of scroll, so the first and the last item also reach it.
    const placeLine = () => {
        const rest = window.innerHeight * LINE;
        const scroll = window.scrollY;
        const left = document.documentElement.scrollHeight - window.innerHeight - scroll;
        const before = Math.max(0, rest - (middle(items[0]) + scroll) - scroll);
        const after = Math.max(0, middle(items[items.length - 1]) - left - rest - left);
        const next = Math.round(rest - before + after);
        if (next === line) return;
        line = next;
        roots.forEach((root) => root.style.setProperty('--expertise-line', `${line}px`));
    };

    // The item closest to the line, which is where the title rests.
    const update = () => {
        frame = null;
        placeLine();
        let closest = items[0];
        let distance = Infinity;
        items.forEach((item) => {
            const gap = Math.abs(middle(item) - line);
            if (gap < distance) {
                distance = gap;
                closest = item;
            }
        });
        setActive(closest);
    };

    const requestUpdate = () => {
        if (!frame) frame = requestAnimationFrame(update);
    };

    roots.forEach((root) => { root.__expertiseInit = true; });
    update();
    roots.forEach((root) => root.classList.add('is-ready'));

    window.addEventListener('scroll', requestUpdate, { passive: true, signal });
    window.addEventListener('resize', requestUpdate, { signal });

    // Images or fonts that load later change the height of the page.
    const sizes = new ResizeObserver(requestUpdate);
    sizes.observe(document.body);

    addDisposable(() => {
        events.abort();
        sizes.disconnect();
        cancelAnimationFrame(frame);
        items.forEach((item) => item.classList.remove('is-active'));
        rows.forEach((row) => row.classList.remove('is-active'));
        roots.forEach((root) => {
            root.classList.remove('is-ready');
            root.style.removeProperty('--expertise-line');
            root.__expertiseInit = false;
        });
    });
};

/**
 * Parallax Slider, for main.js: has("[data-parallax]") && initParallaxSlider();
 * Infinite drag slider with per-item parallax, scroll entry and custom cursor.
 * Used by the "taapr/selected-work" and "taapr/project-gallery" blocks, but works with any matching markup.
 * The items can have different widths.
 *
 * Settings (data-* on [data-parallax]):
 *   data-parallax-amount      Parallax shift of each visual, in % (default 10, max 20).
 *                             The images need twice this bleed per side, up to 20% (--selected-work-bleed, --project-gallery-bleed).
 *   data-parallax-lerp        Smoothing while gliding, 0-1 (default 0.14).
 *   data-parallax-drag-lerp   Smoothing while dragging, 0-1 (default 0.5).
 *   data-parallax-friction    Inertia friction per frame, 0-1 (default 0.93).
 *   data-parallax-entry       "false" disables the scroll entry animation.
 *   data-cursor-label         Custom cursor text (default "Drag").
 *   data-cursor-label-drag    Cursor text while dragging (default: keeps data-cursor-label).
 *   data-cursor-lag           Seconds the cursor takes to catch the pointer (default 0.4, 0.05-1).
 *   data-cursor-stretch       Stretch amount from horizontal speed (default 1, 0 = off, max 2).
 *   data-cursor-hide          On any element inside an item: native cursor there (buttons,
 *                             inputs and video controls already get it).
 *   data-parallax-hide-edge   "false" keeps the looped item on the left visible from the start.
 *                             Default: that item (the last one of the list, wrapped in front of
 *                             the first) starts hidden and fades in on the first drag / step.
 *
 * Requires GSAP (ScrollTrigger optional, only for the entry animation) and window.addDisposable().
 * Works with initBackgroundVideos() before or after it: the copies of a video are added to it.
 */
function initParallaxSlider(scope) {

    if (typeof gsap === 'undefined') {
        console.warn('[ParallaxSlider] GSAP not loaded');
        return;
    }

    const addDisposable = window.addDisposable || (() => { });
    const hasST = typeof ScrollTrigger !== 'undefined';
    if (hasST) gsap.registerPlugin(ScrollTrigger);

    const HOOK = '[data-parallax]';
    const DONE = 'data-parallax-init';

    // Pixels the pointer must travel before a press counts as a drag (not a click).
    const DRAG_THRESHOLD = 5;

    const root = scope && scope.querySelectorAll ? scope : document;
    root.querySelectorAll(HOOK + ':not([' + DONE + '])').forEach((el) => initSlider(el));

    function initSlider(slider) {
        const list = slider.querySelector('[data-parallax-list]');
        if (!list) return;
        const originals = Array.from(list.children);
        if (!originals.length) return;

        slider.setAttribute(DONE, 'true');

        let items = originals.slice();
        let inners = [];
        let visuals = [];
        let setItemX = [];
        let setVisX = [];
        const clones = [];

        const mask = list.parentElement || slider;
        const cursor = slider.querySelector('[data-parallax-cursor]');
        const prevBtn = slider.querySelector('[data-parallax-prev]');
        const nextBtn = slider.querySelector('[data-parallax-next]');

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const offs = [];
        const on = (target, type, fn, opt) => {
            target.addEventListener(type, fn, opt);
            offs.push(() => target.removeEventListener(type, fn, opt));
        };

        /* --- Config --------------------------------------------------- */
        const numAttr = (name, def, min, max) => {
            const v = parseFloat(slider.getAttribute(name));
            return Number.isFinite(v) ? gsap.utils.clamp(min, max, v) : def;
        };
        const amount = numAttr('data-parallax-amount', 10, 0, 20);
        const lerp = numAttr('data-parallax-lerp', 0.14, 0.01, 1);
        const dragLerp = numAttr('data-parallax-drag-lerp', 0.5, 0.01, 1);
        // The images overflow their box by this much per side, so the shift never shows an empty edge.
        const maxOff = Math.min(20, amount * 2);
        const useEntry = slider.getAttribute('data-parallax-entry') !== 'false';
        const hideEdge = slider.getAttribute('data-parallax-hide-edge') !== 'false';

        /* --- Inertia tuning (values per 60 Hz frame) ------------------ */
        const friction = numAttr('data-parallax-friction', 0.93, 0, 0.99);
        const boost = 1;
        const maxVel = 60;

        /* --- Item arrays (originals + clones) ------------------------- */
        function collect() {
            items = Array.from(list.children);
            inners = items.map((el) => el.querySelector('[data-parallax-inner]') || el);
            visuals = items.map((el) => el.querySelector('[data-parallax-visual]'));
            setItemX = items.map((el) => gsap.quickSetter(el, 'x', 'px'));
            setVisX = visuals.map((el) => (el ? gsap.quickSetter(el, 'x', '%') : null));
        }

        // Clones are decorative: hidden from AT and keyboard.
        function cloneSet() {
            originals.forEach((el) => {
                const copy = el.cloneNode(true);
                copy.setAttribute('aria-hidden', 'true');
                copy.setAttribute('data-parallax-clone', '');
                copy.querySelectorAll('a, button, video[controls], [tabindex]').forEach((n) => n.setAttribute('tabindex', '-1'));
                list.appendChild(copy);
                clones.push(copy);
            });
        }

        /* --- Geometry ------------------------------------------------- */
        // Per item: where it starts in the row, and its step (own width + gap).
        let starts = [], steps = [];
        let total = 0, vw = 0, padL = 0;

        // Rects are fractional (offsetLeft / offsetWidth are rounded, and that error adds up item after
        // item). The x the slider set on each item is subtracted, so this is the untransformed layout.
        function readRow() {
            const boxes = Array.from(list.children).map((el) => {
                const rect = el.getBoundingClientRect();
                return { left: rect.left - (parseFloat(gsap.getProperty(el, 'x')) || 0), width: rect.width };
            });
            const gap = boxes.length > 1 ? boxes[1].left - boxes[0].left - boxes[0].width : 0;
            starts = boxes.map((box) => box.left - boxes[0].left);
            steps = boxes.map((box, i) => (i < boxes.length - 1 ? starts[i + 1] - starts[i] : box.width + gap));
            total = starts[starts.length - 1] + steps[steps.length - 1];
        }

        function measure() {
            vw = mask.clientWidth;
            padL = parseFloat(getComputedStyle(list).paddingLeft) || 0;
            readRow();
            if (total <= 0) return false;

            // Infinite loop needs the row to be wider than the viewport plus a spare item.
            // Add whole copies of the original set until it is (max 10 copies).
            let guard = 0;
            while (total < vw + Math.max(...steps) * 2 && guard < 10) {
                cloneSet();
                readRow();
                guard++;
            }
            collect();
            // The copied videos have to play too. It skips the ones it already has.
            if (guard && typeof initBackgroundVideos === 'function') initBackgroundVideos();
            return true;
        }

        // Index of the item that sits at the start of the row when the slider is at x.
        function itemAt(x) {
            const at = gsap.utils.wrap(0, total, x);
            let i = starts.length - 1;
            while (i > 0 && starts[i] > at) i--;
            return i;
        }

        /* --- Edge item: hidden until the user moves the slider --------- */
        // At rest the last item of the list wraps to the slot before the first one (left edge).
        // It starts hidden (opacity only, so it stays focusable) and fades in on the first
        // drag, prev/next step or keyboard focus. Clones added on resize change which item is last.
        let edgeItem = null;
        let edgeShown = !hideEdge;
        function syncEdge() {
            if (edgeShown) return;
            const last = items[items.length - 1] || null;
            if (last === edgeItem) return;
            if (edgeItem) gsap.set(edgeItem, { opacity: 1 });
            edgeItem = last;
            if (edgeItem) gsap.set(edgeItem, { opacity: 0 });
        }
        function showEdge() {
            if (edgeShown) return;
            edgeShown = true;
            if (!edgeItem) return;
            gsap.to(edgeItem, {
                opacity: 1,
                duration: reduced ? 0 : 0.6,
                ease: 'power2.out',
                overwrite: 'auto',
                clearProps: 'opacity'
            });
        }

        collect();
        measure();
        syncEdge();
        let settled = false;
        function remeasure() { measure(); syncEdge(); settled = false; }

        let ro = null;
        if (typeof ResizeObserver !== 'undefined') {
            ro = new ResizeObserver(remeasure);
            ro.observe(list);
        }
        on(window, 'load', remeasure);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);

        let rt;
        on(window, 'resize', () => {
            clearTimeout(rt);
            rt = setTimeout(remeasure, 200);
        });
        offs.push(() => clearTimeout(rt));

        /* --- State ---------------------------------------------------- */
        let pos = 0, target = 0, velocity = 0;
        let dragging = false, lastX = 0, lastT = 0, velTrack = 0;
        let pointerId = null, startX = 0, moved = false, suppressClick = false;
        // Set by the custom cursor block: { down(), up() } hooks for the press feedback.
        let cursorFx = null;

        /* --- Render Loop (single rAF via gsap.ticker) ----------------- */
        let inView = true;
        if (typeof IntersectionObserver !== 'undefined') {
            const io = new IntersectionObserver((en) => { inView = en[0].isIntersecting; });
            io.observe(slider);
            offs.push(() => io.disconnect());
        }

        function render() {
            if (total <= 0) return;
            const moving = dragging || Math.abs(velocity) > 0.1 || Math.abs(target - pos) > 0.05;
            if (!moving && settled) return;
            if (!inView && !dragging) return;

            const dr = gsap.ticker.deltaRatio(60);
            if (!dragging && Math.abs(velocity) > 0.1) {
                target += velocity * dr;
                velocity *= Math.pow(friction, dr);
            }
            const k = 1 - Math.pow(1 - (dragging ? dragLerp : lerp), dr);
            pos += (target - pos) * k;
            settled = !moving;

            for (let i = 0; i < items.length; i++) {
                // Range shifted by the list's left padding (gutter) so no item pops in visibly.
                const step = steps[i];
                const rel = gsap.utils.wrap(-step - padL, total - step - padL, starts[i] - pos);
                setItemX[i](rel - starts[i]);

                if (setVisX[i] && !reduced) {
                    const center = padL + rel + step / 2;
                    const norm = (center - vw / 2) / step;
                    setVisX[i](gsap.utils.clamp(-maxOff, maxOff, norm * amount));
                }
            }
        }
        gsap.ticker.add(render);

        /* --- Drag (pointer events + timestamp-based inertia) ---------- */
        function onDown(e) {
            if (e.button > 0) return;
            // Leave native video controls usable.
            if (e.target.closest && e.target.closest('video[controls]')) return;
            dragging = true;
            pointerId = e.pointerId;
            moved = false;
            suppressClick = false;
            velocity = 0;
            velTrack = 0;
            startX = e.clientX;
            lastX = e.clientX;
            lastT = e.timeStamp || performance.now();
            slider.classList.add('is--dragging');
            if (cursorFx) cursorFx.down();
        }
        function onMove(e) {
            if (!dragging || e.pointerId !== pointerId) return;
            // Capture only once it is a real drag, so plain clicks still reach links.
            if (!moved && Math.abs(e.clientX - startX) > DRAG_THRESHOLD) {
                moved = true;
                showEdge();
                if (list.setPointerCapture) { try { list.setPointerCapture(pointerId); } catch (err) { } }
            }
            const now = e.timeStamp || performance.now();
            const dx = e.clientX - lastX;
            const dt = Math.max(now - lastT, 8);
            target -= dx;
            velTrack = velTrack * 0.7 + (dx / dt) * 0.3;
            lastX = e.clientX;
            lastT = now;
        }
        function onUp(e) {
            if (!dragging || (e && e.pointerId !== undefined && e.pointerId !== pointerId)) return;
            dragging = false;
            if (list.hasPointerCapture && pointerId !== null && list.hasPointerCapture(pointerId)) {
                try { list.releasePointerCapture(pointerId); } catch (err) { }
            }
            pointerId = null;
            suppressClick = moved;
            velocity = reduced ? 0 : gsap.utils.clamp(-maxVel, maxVel, -velTrack * 16.67 * boost);
            slider.classList.remove('is--dragging');
            if (cursorFx) cursorFx.up();
        }
        // A drag must not open the link under the pointer.
        function onClick(e) {
            if (!suppressClick) return;
            suppressClick = false;
            e.preventDefault();
            e.stopPropagation();
        }
        on(list, 'pointerdown', onDown);
        on(list, 'dragstart', (e) => e.preventDefault());
        on(list, 'click', onClick, true);
        on(window, 'pointermove', onMove, { passive: true });
        on(window, 'pointerup', onUp);
        on(window, 'pointercancel', onUp);

        /* --- Mouse focus: never focus hidden links ---------------------- */
        // A mouse press on a clone (aria-hidden) or on the aria-hidden media link would focus it and
        // trigger Chrome's "Blocked aria-hidden" warning. Preventing mousedown's default skips that focus;
        // pointer drag and the click itself still work.
        on(list, 'mousedown', (e) => {
            if (!e.target.closest || e.target.closest('video[controls]')) return;
            const t = e.target.closest('[data-parallax-clone], [aria-hidden="true"]');
            if (t && list.contains(t)) e.preventDefault();
        });

        /* --- Keyboard focus: bring the focused item into place -------- */
        // overflow: hidden lists still get scrolled by the browser on focus; undo that.
        on(list, 'scroll', () => { list.scrollLeft = 0; });
        on(list, 'focusin', (e) => {
            const i = items.findIndex((el) => el.contains(e.target));
            if (i < 0) return;
            showEdge();
            velocity = 0;
            target = starts[i] + Math.round((pos - starts[i]) / total) * total;
        });

        /* --- A11y Step Buttons ---------------------------------------- */
        if (prevBtn) on(prevBtn, 'click', () => { showEdge(); velocity = 0; target -= steps[itemAt(target - 1)]; });
        if (nextBtn) on(nextBtn, 'click', () => { showEdge(); velocity = 0; target += steps[itemAt(target + 1)]; });

        /* --- Custom Cursor + Directional Arrows ----------------------- */
        if (cursor && !reduced) {
            gsap.set(cursor, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });

            const label = slider.getAttribute('data-cursor-label') || 'Drag';
            const dragLabel = slider.getAttribute('data-cursor-label-drag') || '';
            const labelEl = cursor.querySelector('.parallax_cursor-label');
            if (labelEl) labelEl.textContent = label;

            const lag = numAttr('data-cursor-lag', 0.4, 0.05, 1);
            const stretch = numAttr('data-cursor-stretch', 1, 0, 2);

            const qx = gsap.quickTo(cursor, 'x', { duration: lag, ease: 'power3.out' });
            const qy = gsap.quickTo(cursor, 'y', { duration: lag, ease: 'power3.out' });

            // The cursor's scale lives on a proxy (show/hide/press tweens) and the ticker
            // composes the speed stretch on top of it, so neither overwrites the other.
            const sc = { v: 0 };
            const setSX = gsap.quickSetter(cursor, 'scaleX');
            const setSY = gsap.quickSetter(cursor, 'scaleY');
            const scaleTo = (v, vars) => gsap.to(sc, Object.assign({ v: v, overwrite: true }, vars));
            let st = 0, lastCX = 0;

            const arrowL = cursor.querySelector('[data-cursor-arrow="left"]');
            const arrowR = cursor.querySelector('[data-cursor-arrow="right"]');
            if (arrowL) gsap.set(arrowL, { scale: 0, autoAlpha: 0, yPercent: -50 });
            if (arrowR) gsap.set(arrowR, { scale: 0, autoAlpha: 0, yPercent: -50 });

            let cx = -1, cy = -1, lx = 0, dir = null, idle;
            let cursorVisible = false;
            offs.push(() => clearTimeout(idle));

            const showArrow = (d) => {
                if (dir === d) return;
                dir = d;
                if (arrowL) gsap.to(arrowL, { scale: d === 'left' ? 1 : 0, autoAlpha: d === 'left' ? 1 : 0, duration: 0.3, ease: 'back.out(2)', overwrite: true });
                if (arrowR) gsap.to(arrowR, { scale: d === 'right' ? 1 : 0, autoAlpha: d === 'right' ? 1 : 0, duration: 0.3, ease: 'back.out(2)', overwrite: true });
            };
            // Arrows fade out (instead of snapping) once the movement stops.
            const hideArrows = (instant) => {
                if (dir === null && !instant) return;
                dir = null;
                const vars = { scale: 0, autoAlpha: 0, overwrite: true };
                [arrowL, arrowR].forEach((a) => {
                    if (!a) return;
                    if (instant) gsap.set(a, vars);
                    else gsap.to(a, Object.assign({ duration: 0.2, ease: 'power2.in' }, vars));
                });
            };
            // Keeps an arrow alive while something is moving, hides it 150ms after.
            const pulseArrow = (d) => {
                showArrow(d);
                clearTimeout(idle);
                idle = setTimeout(() => hideArrows(false), 150);
            };

            const showCursor = () => {
                if (cursorVisible) return;
                cursorVisible = true;
                slider.classList.add('is--cursor-on');
                // Appear exactly at the pointer, no slide in from the last spot.
                gsap.set(cursor, { x: cx, y: cy });
                qx(cx, cx); qy(cy, cy);
                lx = cx; lastCX = cx; st = 0;
                gsap.to(cursor, { autoAlpha: 1, duration: 0.2, ease: 'power1.out', overwrite: 'auto' });
                scaleTo(dragging ? 0.85 : 1, { duration: 0.5, ease: 'elastic.out(1, 0.5)' });
            };
            const hideCursor = () => {
                if (!cursorVisible) return;
                cursorVisible = false;
                slider.classList.remove('is--cursor-on');
                clearTimeout(idle);
                hideArrows(true);
                gsap.to(cursor, { autoAlpha: 0, duration: 0.25, ease: 'power2.in', overwrite: 'auto' });
                scaleTo(0, { duration: 0.25, ease: 'power2.in' });
            };

            const follow = () => {
                qx(cx); qy(cy);
                const d = cx - lx;
                if (Math.abs(d) > 2) pulseArrow(d > 0 ? 'right' : 'left');
                lx = cx;
            };

            // Press feedback + optional drag label (called from onDown / onUp).
            cursorFx = {
                down() {
                    scaleTo(0.85, { duration: 0.25, ease: 'power2.out' });
                    if (dragLabel && labelEl) labelEl.textContent = dragLabel;
                },
                up() {
                    if (cursorVisible) scaleTo(1, { duration: 0.35, ease: 'back.out(2)' });
                    if (dragLabel && labelEl) labelEl.textContent = label;
                }
            };

            // Per-frame: stretch from the cursor's horizontal speed, arrows during inertia.
            const cursorTick = () => {
                if (!cursorVisible && sc.v <= 0) return;
                const dr = gsap.ticker.deltaRatio(60);
                const x = gsap.getProperty(cursor, 'x');
                const speed = (x - lastCX) / dr;
                lastCX = x;
                const goal = stretch ? gsap.utils.clamp(0, 0.22, Math.abs(speed) * 0.006 * stretch) : 0;
                st += (goal - st) * (1 - Math.pow(0.8, dr));
                setSX(sc.v * (1 + st));
                setSY(sc.v * (1 - st * 0.5));

                // After release the slider keeps gliding: point the arrow where it goes.
                // velocity > 0 means content moves left (same as dragging left).
                if (cursorVisible && !dragging && Math.abs(velocity) > 1.5) {
                    pulseArrow(velocity > 0 ? 'left' : 'right');
                }
            };
            gsap.ticker.add(cursorTick);
            offs.push(() => gsap.ticker.remove(cursorTick));

            // Cursor lives over the images only ([data-parallax-inner]), not over titles,
            // the heading or "View All", and steps aside over real controls inside an item.
            // The gaps between images count as image area (same horizontal band), so
            // crossing from one card to the next does not hide and re-show the cursor.
            const MEDIA = '[data-parallax-inner]';
            const NATIVE = 'button, input, select, textarea, video[controls], [data-cursor-hide]';
            const overMedia = () => {
                if (cx < 0) return false;
                const el = document.elementFromPoint(cx, cy);
                if (!el || !el.closest || el.closest(NATIVE)) return false;
                const media = el.closest(MEDIA);
                if (media) return list.contains(media);
                if (!list.contains(el)) return false;
                // Pointer is in the list but not on an image: inside the image band = gap.
                const lr = list.getBoundingClientRect();
                if (cx < lr.left || cx > lr.right) return false;
                const ref = inners[0];
                if (!ref) return false;
                const r = ref.getBoundingClientRect();
                return cy >= r.top && cy <= r.bottom;
            };
            // While dragging the cursor stays visible, even if the pointer crosses a title.
            const syncVisibility = () => {
                if (dragging || overMedia()) showCursor();
                else hideCursor();
            };

            let syncTick = false;
            const requestSync = () => {
                if (syncTick) return;
                syncTick = true;
                requestAnimationFrame(() => {
                    syncTick = false;
                    syncVisibility();
                    if (cursorVisible) follow();
                });
            };

            on(document, 'mousemove', (e) => {
                cx = e.clientX; cy = e.clientY;
                requestSync();
            }, { passive: true });
            on(document.documentElement, 'mouseleave', () => { if (!dragging) hideCursor(); });
            on(window, 'blur', () => { if (!dragging) hideCursor(); });

            // Re-check after a drag ends (the pointer may be over a title now).
            on(window, 'pointerup', requestSync);
            on(window, 'pointercancel', requestSync);

            // Scrolling moves content under a still pointer.
            on(window, 'scroll', requestSync, { passive: true });

            offs.push(() => { cursorFx = null; gsap.killTweensOf([sc, arrowL, arrowR].filter(Boolean)); });

            slider.classList.add('is--custom-cursor');
        }

        /* --- Scroll Entry Animation ----------------------------------- */
        let entryST = null;
        let tl = null;

        if (hasST && !reduced && useEntry) {
            const n = inners.length;
            const mid = (n - 1) / 2;
            const minDur = 0.2;
            const maxDur = 1.0;

            gsap.set(inners, {
                transformPerspective: 800,
                transformOrigin: '50% 100%',
                rotationX: 80,
                yPercent: 30,
                autoAlpha: 0
            });

            tl = gsap.timeline({ paused: true });
            inners.forEach((el, i) => {
                const dist = mid === 0 ? 0 : Math.abs(i - mid) / mid;
                const dur = maxDur - (maxDur - minDur) * dist;
                tl.to(el, {
                    rotationX: 0,
                    yPercent: 0,
                    autoAlpha: 1,
                    duration: dur,
                    ease: 'power3.out'
                }, 0);
            });

            entryST = ScrollTrigger.create({
                trigger: slider,
                start: 'top 75%',
                end: 'bottom 25%',
                onEnter: () => tl.timeScale(1).play(),
                onEnterBack: () => tl.timeScale(1).play(),
                onLeave: () => tl.timeScale(0.5).reverse(),
                onLeaveBack: () => tl.timeScale(0.5).reverse()
            });
        }

        /* --- Teardown ------------------------------------------------- */
        addDisposable(() => {
            gsap.ticker.remove(render);
            offs.forEach((off) => off());
            offs.length = 0;
            if (ro) ro.disconnect();
            if (entryST) entryST.kill();
            if (tl) tl.kill();
            gsap.killTweensOf([cursor].concat(items, inners, visuals).filter(Boolean));
            clones.forEach((el) => el.remove());
            gsap.set(originals, { clearProps: 'transform,opacity' });
            originals.forEach((el) => {
                const inner = el.querySelector('[data-parallax-inner]');
                const visual = el.querySelector('[data-parallax-visual]');
                if (inner) gsap.set(inner, { clearProps: 'all' });
                if (visual) gsap.set(visual, { clearProps: 'transform' });
            });
            if (cursor) {
                gsap.set(cursor, { clearProps: 'all' });
                cursor.querySelectorAll('[data-cursor-arrow]').forEach((a) => gsap.set(a, { clearProps: 'all' }));
            }
            slider.classList.remove('is--dragging', 'is--custom-cursor', 'is--cursor-on');
            slider.removeAttribute(DONE);
        });
    }
};

/**
 * Initiates video playback only when the videos are visible on screen.
 */
function initLazyVideos(contenedor = document) {
    const videos = contenedor.querySelectorAll('video.rsfv-video');

    if (!videos.length) {
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                const video = entry.target;

                if (entry.isIntersecting) {
                    // Asigna el src real solo la primera vez.
                    if (!video.src && video.dataset.src) {
                        video.src = video.dataset.src;
                    }

                    // play() puede fallar si el navegador bloquea el autoplay.
                    video.play().then(() => {
                        video.classList.remove('is-paused');
                        video.classList.add('is-playing');
                    }).catch(() => { });
                } else {
                    video.pause();
                    video.classList.remove('is-playing');
                    video.classList.add('is-paused');
                }
            });
        },
        {
            threshold: 0.1, // Se activa cuando el 10% del video es visible.
        }
    );

    videos.forEach((video) => observer.observe(video));
};



// Optional convenience: auto-init when loaded in the browser.
const initGlobalOnce = () => {

    initScrollTopOnReload();
    initLenis();
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);

    has("[data-twostep-nav]") && initTwostepScalingNavigation();
    has("[data-copy-clipboard]") && initCopyEmailClipboard();
    has("[data-bouncy-tabs]") && initTabFooterSystem();
    has("[data-reveal-heading-text]") && initRevealHeadingText();
    has("[data-background-video]") && initBackgroundVideos();
    has("[data-button-animate-chars]") && initButtonCharacterStagger();
    has("[data-snap-panels]") && initSnapPanels();
    has("[data-bouncy-tabs]") && initTabSystem();
    has("[data-marquee-scroll-direction-target]") && initMarqueeScrollDirection();
    has("[data-expertise-list]") && initExpertiseList();
    has("[data-parallax]") && initParallaxSlider();
    has("video.rsfv-video") && initLazyVideos();

};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGlobalOnce);
} else {
    initGlobalOnce();
}

window.addEventListener("load", () => ScrollTrigger.refresh());
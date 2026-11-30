gsap.registerPlugin(ScrollTrigger, SplitText, Observer);

/**
 * Navigation + Lenis init.
 */

const splitConfig = {
    lines: { duration: 0.8, stagger: 0.08 },
    words: { duration: 0.6, stagger: 0.06 },
    chars: { duration: 0.4, stagger: 0.01 }
};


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

    lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1 });

    if (hasScrollTrigger) {
        lenis.on("scroll", ScrollTrigger.update);
    }

    if (window.gsap && gsap.ticker) {
        gsap.ticker.add((t) => lenis.raf(1000 * t));
        gsap.ticker.lagSmoothing(0);
    }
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
}

let scrollTopInitDone = false;

/**
 * Forces scroll to start at the top on page load.
 *
 * This intentionally overrides browser scroll restoration.
 */
function initScrollToTopOnLoad(onComplete) {
    if (scrollTopInitDone) return;
    scrollTopInitDone = true;

    try {
        if ("scrollRestoration" in history) {
            history.scrollRestoration = "manual";
        }
    } catch (e) {
        // Ignore.
    }

    const forceTop = () => {
        window.scrollTo(0, 0);

        if (lenis && typeof lenis.scrollTo === "function") {
            lenis.scrollTo(0, { immediate: true, force: true });
        }
    };

    // Run immediately and also after resources/bfcache.
    forceTop();
    window.addEventListener("load", () => {
        forceTop();
        if (typeof onComplete === "function") onComplete();
    }, { once: true });
    window.addEventListener("pageshow", forceTop);
}

/**
 * Initializes the hero reveal animation.
 */
function initHeroReveal() {
    const headlines = document.querySelectorAll('[data-hero-headline], .snap-block .wp-block-heading');
    const sublines = document.querySelectorAll('[data-hero-subline], .snap-block .wp-block-list');
    if (!headlines.length && !sublines.length) return;

    const tl = gsap.timeline();

    headlines.forEach((headline) => {
        const split = new SplitText(headline, {
            type: 'chars,words,lines',
            mask: 'lines'
        });

        gsap.set(split.chars, { yPercent: 110, autoAlpha: 0 });
        gsap.set(headline, { autoAlpha: 1 });

        tl.to(split.chars, {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.8,
            ease: 'power3.out',
            stagger: { each: 0.03 }
        }, 0);
    });

    sublines.forEach((subline) => {
        gsap.set(subline, { autoAlpha: 0 });

        tl.to(subline, {
            autoAlpha: 1,
            duration: 0.8,
            ease: 'power3.out'
        }, '>-0.2');
    });
};

/**
 * Initializes button character stagger animation.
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
 * Initializes basic Bunny Player functionality.
 */
function initBunnyPlayerBasic() {

    document.querySelectorAll('[data-bunny-player-init]').forEach(function (player) {
        var src = player.getAttribute('data-player-src');
        if (!src) return;

        var video = player.querySelector('video');
        if (!video) return;

        try { video.pause(); } catch (_) { }
        try { video.removeAttribute('src'); video.load(); } catch (_) { }

        // Attribute helpers
        function setStatus(s) {
            if (player.getAttribute('data-player-status') !== s) {
                player.setAttribute('data-player-status', s);
            }
        }
        function setActivated(v) { player.setAttribute('data-player-activated', v ? 'true' : 'false'); }
        if (!player.hasAttribute('data-player-activated')) setActivated(false);

        // Flags
        var updateSize = player.getAttribute('data-player-update-size'); // "true" | "cover" | null
        var lazyMode = player.getAttribute('data-player-lazy');        // "true" | "meta" | null
        var isLazyTrue = lazyMode === 'true';
        var isLazyMeta = lazyMode === 'meta';
        var autoplay = player.getAttribute('data-player-autoplay') === 'true';

        // Used to suppress 'ready' flicker when user just pressed play in lazy modes
        var pendingPlay = false;

        // Autoplay forces muted + loop; IO will drive play/pause
        video.muted = !!autoplay;
        if (autoplay) video.loop = true;

        video.setAttribute('muted', '');
        video.setAttribute('playsinline', '');
        video.setAttribute('webkit-playsinline', '');
        video.playsInline = true;
        if (typeof video.disableRemotePlayback !== 'undefined') video.disableRemotePlayback = true;
        if (autoplay) video.autoplay = false;

        var isSafariNative = !!video.canPlayType('application/vnd.apple.mpegurl');
        var canUseHlsJs = !!(window.Hls && Hls.isSupported()) && !isSafariNative;

        // Minimal ratio fetch when requested (and not already handled by lazy meta)
        if (updateSize === 'true' && !isLazyMeta) {
            if (isLazyTrue) {
                // Do nothing: no fetch, no <video> touch when lazy=true
            } else {
                var prev = video.preload;
                video.preload = 'metadata';
                var onMeta2 = function () {
                    setBeforeRatio(player, updateSize, video.videoWidth, video.videoHeight);
                    video.removeEventListener('loadedmetadata', onMeta2);
                    video.preload = prev || '';
                };
                video.addEventListener('loadedmetadata', onMeta2, { once: true });
                video.src = src;
            }
        }

        //  Lazy meta fetch (duration + aspect) without attaching playback
        function fetchMetaOnce() {
            getSourceMeta(src, canUseHlsJs).then(function (meta) {
                if (meta.width && meta.height) setBeforeRatio(player, updateSize, meta.width, meta.height);
                readyIfIdle(player, pendingPlay);
            });
        }

        // Attach media only once (for actual playback)
        var isAttached = false;
        var userInteracted = false;
        var lastPauseBy = ''; // 'io' | 'manual' | ''
        function attachMediaOnce() {
            if (isAttached) return;
            isAttached = true;

            if (player._hls) { try { player._hls.destroy(); } catch (_) { } player._hls = null; }

            if (isSafariNative) {
                video.preload = (isLazyTrue || isLazyMeta) ? 'auto' : video.preload;
                video.src = src;
                video.addEventListener('loadedmetadata', function () {
                    readyIfIdle(player, pendingPlay);
                    if (updateSize === 'true') setBeforeRatio(player, updateSize, video.videoWidth, video.videoHeight);
                }, { once: true });
            } else if (canUseHlsJs) {
                var hls = new Hls({ maxBufferLength: 10 });
                hls.attachMedia(video);
                hls.on(Hls.Events.MEDIA_ATTACHED, function () { hls.loadSource(src); });
                hls.on(Hls.Events.MANIFEST_PARSED, function () {
                    readyIfIdle(player, pendingPlay);
                    if (updateSize === 'true') {
                        var lvls = hls.levels || [];
                        var best = bestLevel(lvls);
                        if (best && best.width && best.height) setBeforeRatio(player, updateSize, best.width, best.height);
                    }
                });
                player._hls = hls;
            } else {
                // Fallback if not HLS
                video.src = src;
            }
        }

        // Initialize based on lazy mode
        if (isLazyMeta) {
            if (updateSize === 'true') fetchMetaOnce();
            video.preload = 'none';
        } else if (isLazyTrue) {
            video.preload = 'none';
        } else {
            attachMediaOnce();
        }

        // Toggle play/pause
        function togglePlay() {
            userInteracted = true;
            if (video.paused || video.ended) {
                if ((isLazyTrue || isLazyMeta) && !isAttached) attachMediaOnce();
                pendingPlay = true;
                lastPauseBy = '';
                setStatus('loading');
                safePlay(video);
            } else {
                lastPauseBy = 'manual';
                video.pause();
            }
        }

        // Toggle mute
        function toggleMute() {
            video.muted = !video.muted;
            player.setAttribute('data-player-muted', video.muted ? 'true' : 'false');
        }

        // Controls (delegated)
        player.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-player-control]');
            if (!btn || !player.contains(btn)) return;
            var type = btn.getAttribute('data-player-control');
            if (type === 'play' || type === 'pause' || type === 'playpause') togglePlay();
            else if (type === 'mute') toggleMute();
        });

        // Media event wiring
        video.addEventListener('play', function () { setActivated(true); setStatus('playing'); });
        video.addEventListener('playing', function () { pendingPlay = false; setStatus('playing'); });
        video.addEventListener('pause', function () { pendingPlay = false; setStatus('paused'); });
        video.addEventListener('waiting', function () { setStatus('loading'); });
        video.addEventListener('canplay', function () { readyIfIdle(player, pendingPlay); });
        video.addEventListener('ended', function () { pendingPlay = false; setStatus('paused'); setActivated(false); });

        // Ensure aspect ratio updates as soon as real dimensions exist (lazy=true path included)
        var ratioSet = false;
        function maybeSetRatioOnce() {
            if (ratioSet || updateSize !== 'true') return;
            var before = player.querySelector('[data-player-before]');
            if (!before) return;
            if (video.videoWidth && video.videoHeight) {
                before.style.paddingTop = (video.videoHeight / video.videoWidth * 100) + '%';
                ratioSet = true;
            }
        }
        video.addEventListener('loadedmetadata', function () { maybeSetRatioOnce(); });
        video.addEventListener('loadeddata', function () { maybeSetRatioOnce(); });
        video.addEventListener('playing', function () { maybeSetRatioOnce(); });

        // Hover (basic: active on enter, idle on leave)
        function setHover(state) {
            if (player.getAttribute('data-player-hover') !== state) {
                player.setAttribute('data-player-hover', state);
            }
        }
        player.addEventListener('pointerenter', function () { setHover('active'); });
        player.addEventListener('pointerleave', function () { setHover('idle'); });

        // In-view auto play/pause (only when autoplay is true)
        if (autoplay) {
            var io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    var inView = entry.isIntersecting && entry.intersectionRatio > 0;
                    if (inView) {
                        if ((isLazyTrue || isLazyMeta) && !isAttached) attachMediaOnce();
                        if ((lastPauseBy === 'io') || (video.paused && lastPauseBy !== 'manual')) {
                            setStatus('loading');
                            if (video.paused) togglePlay();
                            lastPauseBy = '';
                        }
                    } else {
                        if (!video.paused && !video.ended) {
                            lastPauseBy = 'io';
                            video.pause();
                        }
                    }
                });
            }, { threshold: 0.1 });
            io.observe(player);
        }
    });

    // Helper: Ready status guard
    function readyIfIdle(player, pendingPlay) {
        if (!pendingPlay &&
            player.getAttribute('data-player-activated') !== 'true' &&
            player.getAttribute('data-player-status') === 'idle') {
            player.setAttribute('data-player-status', 'ready');
        }
    }

    // Helper: Ratio setter
    function setBeforeRatio(player, updateSize, w, h) {
        if (updateSize !== 'true' || !w || !h) return;
        var before = player.querySelector('[data-player-before]');
        if (!before) return;
        before.style.paddingTop = (h / w * 100) + '%';
    }
    function maybeSetRatioFromVideo(player, updateSize, video) {
        if (updateSize !== 'true') return;
        var before = player.querySelector('[data-player-before]');
        if (!before) return;
        var hasPad = before.style.paddingTop && before.style.paddingTop !== '0%';
        if (!hasPad && video.videoWidth && video.videoHeight) {
            setBeforeRatio(player, updateSize, video.videoWidth, video.videoHeight);
        }
    }

    // Helper: best HLS level by resolution
    function bestLevel(levels) {
        if (!levels || !levels.length) return null;
        return levels.reduce(function (a, b) { return ((b.width || 0) > (a.width || 0)) ? b : a; }, levels[0]);
    }

    // Helper: safe programmatic play
    function safePlay(video) {
        var p = video.play();
        if (p && typeof p.then === 'function') p.catch(function () { });
    }

    // Helper: simple URL resolver
    function resolveUrl(base, rel) { try { return new URL(rel, base).toString(); } catch (_) { return rel; } }

    // Helper: unified meta fetch (hls.js or native fetch)
    function getSourceMeta(src, useHlsJs) {
        return new Promise(function (resolve) {
            if (useHlsJs && window.Hls && Hls.isSupported()) {
                try {
                    var tmp = new Hls();
                    var out = { width: 0, height: 0, duration: NaN };

                    tmp.on(Hls.Events.MANIFEST_PARSED, function (e, data) {
                        var lvls = (data && data.levels) || tmp.levels || [];
                        var best = bestLevel(lvls);
                        if (best && best.width && best.height) { out.width = best.width; out.height = best.height; }
                    });
                    tmp.on(Hls.Events.LEVEL_LOADED, function (e, data) {
                        if (data && data.details && isFinite(data.details.totalduration)) { out.duration = data.details.totalduration; }
                    });
                    tmp.on(Hls.Events.ERROR, function () { try { tmp.destroy(); } catch (_) { } resolve(out); });
                    tmp.on(Hls.Events.LEVEL_LOADED, function () { try { tmp.destroy(); } catch (_) { } resolve(out); });

                    tmp.loadSource(src);
                    return;
                } catch (_) { resolve({ width: 0, height: 0, duration: NaN }); return; }
            }

            function parseMaster(masterText) {
                var lines = masterText.split(/\r?\n/);
                var bestW = 0, bestH = 0, firstMedia = null, lastInf = null;
                for (var i = 0; i < lines.length; i++) {
                    var line = lines[i];
                    if (line.indexOf('#EXT-X-STREAM-INF:') === 0) {
                        lastInf = line;
                    } else if (lastInf && line && line[0] !== '#') {
                        if (!firstMedia) firstMedia = line.trim();
                        var m = /RESOLUTION=(\d+)x(\d+)/.exec(lastInf);
                        if (m) {
                            var w = parseInt(m[1], 10), h = parseInt(m[2], 10);
                            if (w > bestW) { bestW = w; bestH = h; }
                        }
                        lastInf = null;
                    }
                }
                return { bestW: bestW, bestH: bestH, media: firstMedia };
            }
            function sumDuration(mediaText) {
                var dur = 0, re = /#EXTINF:([\d.]+)/g, m;
                while ((m = re.exec(mediaText))) dur += parseFloat(m[1]);
                return dur;
            }

            fetch(src, { credentials: 'omit', cache: 'no-store' }).then(function (r) {
                if (!r.ok) throw new Error('master');
                return r.text();
            }).then(function (master) {
                var info = parseMaster(master);
                if (!info.media) { resolve({ width: info.bestW || 0, height: info.bestH || 0, duration: NaN }); return; }
                var mediaUrl = resolveUrl(src, info.media);
                return fetch(mediaUrl, { credentials: 'omit', cache: 'no-store' }).then(function (r) {
                    if (!r.ok) throw new Error('media');
                    return r.text();
                }).then(function (mediaText) {
                    resolve({ width: info.bestW || 0, height: info.bestH || 0, duration: sumDuration(mediaText) });
                });
            }).catch(function () { resolve({ width: 0, height: 0, duration: NaN }); });
        });
    }
};

/**
 * Initialize Bouncy Content Tabs
 */
function initBouncyContentTabs() {
    const config = {
        travel: 0.35,
        settle: 0.25,
        squashDown: 0.15,
        squashBack: 0.35,
        overshoot: 16,
        cardSquash: 0,
        cardInflate: 0,
    };

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let instanceCount = 0;

    document.querySelectorAll("[data-bouncy-tabs-init]").forEach((root) => {
        const nav = root.querySelector("[data-bouncy-tabs-nav]");
        const indicator = root.querySelector("[data-bouncy-tabs-indicator]");
        const ghost = root.querySelector("[data-bouncy-tabs-ghost]");
        const buttons = nav ? Array.from(nav.querySelectorAll("[data-bouncy-tabs-button]")) : [];
        if (!nav || !indicator || buttons.length < 2) return;

        const card = root.querySelector("[data-bouncy-tabs-card]");
        const panelsWrap = root.querySelector("[data-bouncy-tabs-panels]");
        const panels = panelsWrap
            ? Array.from(panelsWrap.querySelectorAll("[data-bouncy-tabs-panel]"))
            : [];
        const hasCard = Boolean(card && panelsWrap && panels.length);

        instanceCount += 1;
        buttons.forEach((button, i) => {
            const panel = panels[i];
            if (!panel) return;
            if (!button.id) button.id = "bouncy-tabs-" + instanceCount + "-tab-" + (i + 1);
            if (!panel.id) panel.id = "bouncy-tabs-" + instanceCount + "-panel-" + (i + 1);
            button.setAttribute("aria-controls", panel.id);
            panel.setAttribute("aria-labelledby", button.id);
        });

        let activeIndex = Math.max(0, buttons.findIndex((b) => b.hasAttribute("data-active")));
        const pos = { left: 0, right: 0 };
        let ghostVisible = false;
        const dur = (d) => (reduceMotion.matches ? 0 : d);

        function syncButtonState() {
            buttons.forEach((b, i) => {
                b.toggleAttribute("data-active", i === activeIndex);
                b.setAttribute("aria-selected", i === activeIndex ? "true" : "false");
                b.tabIndex = i === activeIndex ? 0 : -1;
            });
        }

        function rectFor(button) {
            return {
                left: button.offsetLeft,
                right: button.offsetLeft + button.offsetWidth,
                top: button.offsetTop,
                height: button.offsetHeight,
            };
        }

        function render() {
            gsap.set(indicator, { x: pos.left, width: pos.right - pos.left });
        }

        function place(index) {
            const target = rectFor(buttons[index]);
            pos.left = target.left;
            pos.right = target.right;
            gsap.killTweensOf(pos);
            gsap.killTweensOf(indicator);
            gsap.set(indicator, { scaleY: 1, y: target.top, height: target.height });
            render();
        }

        function setPanelsHeight() {
            if (hasCard) gsap.set(panelsWrap, { height: panels[activeIndex].offsetHeight });
        }

        function swapPanelsInstant() {
            if (!hasCard) return;
            panels.forEach((p, i) => {
                gsap.killTweensOf(p);
                gsap.set(p, { autoAlpha: i === activeIndex ? 1 : 0, x: 0 });
                p.toggleAttribute("data-active", i === activeIndex);
            });
            gsap.set(card, { scaleX: 1, scaleY: 1, x: 0 });
            setPanelsHeight();
        }

        function transitionCard(prevIndex, movingRight) {
            if (!hasCard) return;
            const direction = movingRight ? 1 : -1;
            const incoming = panels[activeIndex];
            const outgoing = panels[prevIndex];
            if (!incoming || !outgoing) return;

            panels.forEach((p) => {
                if (p !== incoming && p !== outgoing) {
                    gsap.killTweensOf(p);
                    gsap.set(p, { autoAlpha: 0, x: 0 });
                    p.removeAttribute("data-active");
                }
            });
            incoming.setAttribute("data-active", "");
            outgoing.removeAttribute("data-active");

            gsap.killTweensOf([card, panelsWrap, incoming, outgoing]);
            gsap.set(card, { transformOrigin: "50% 50%" });
            const targetHeight = incoming.offsetHeight;

            gsap.timeline()
                .to(card, {
                    scaleX: 0.96,
                    scaleY: 1.02,
                    x: direction * 10,
                    duration: config.cardSquash,
                    ease: "power2.out",
                }, 0)
                .to(outgoing, { x: direction * -35, autoAlpha: 0, duration: 0.2, ease: "power2.out" }, 0)
                .to(panelsWrap, { height: targetHeight, duration: 0.3, ease: "power2.inOut" }, 0.1)
                .fromTo(
                    incoming,
                    { x: direction * 35, autoAlpha: 0 },
                    { x: 0, autoAlpha: 1, duration: 0.3, ease: "power2.out" },
                    config.cardSquash
                )
                .to(card, {
                    scaleX: 1,
                    scaleY: 1,
                    x: 0,
                    duration: config.cardInflate,
                    ease: "back.out(2)",
                }, config.cardSquash)
                .set(outgoing, { x: 0 });
        }

        function goTo(index) {
            if (index === activeIndex) return;
            const prevIndex = activeIndex;
            const movingRight = index > activeIndex;
            activeIndex = index;
            syncButtonState();

            if (reduceMotion.matches) {
                place(index);
                swapPanelsInstant();
                return;
            }

            transitionCard(prevIndex, movingRight);

            const target = rectFor(buttons[index]);
            gsap.killTweensOf(pos);
            gsap.killTweensOf(indicator);

            const hDir = target.left === pos.left ? (movingRight ? 1 : -1) : (target.left > pos.left ? 1 : -1);
            const distance = Math.abs(target.left - pos.left);
            const maxOvershoot = Math.max(6, config.overshoot);
            let overshoot = gsap.utils.clamp(6, maxOvershoot, distance * 0.08) * hDir;
            if (hDir > 0) {
                overshoot = Math.min(overshoot, nav.clientWidth - target.right);
            } else {
                overshoot = Math.max(overshoot, -target.left);
            }

            gsap.set(indicator, { transformOrigin: "50% 50%" });
            gsap.to(indicator, {
                y: target.top,
                height: target.height,
                duration: config.travel,
                ease: "power3.out",
            });
            gsap.timeline()
                .to(pos, {
                    left: target.left + overshoot,
                    right: target.right + overshoot,
                    duration: config.travel,
                    ease: "power3.out",
                    onUpdate: render,
                })
                .to(pos, {
                    left: target.left,
                    right: target.right,
                    duration: config.settle,
                    ease: "power2.inOut",
                    onUpdate: render,
                });
            gsap.timeline()
                .to(indicator, { scaleY: 0.78, duration: config.squashDown, ease: "power2.out" })
                .to(indicator, { scaleY: 1, duration: config.squashBack, ease: "back.out(2.5)" });
        }

        function moveGhost(button) {
            if (!ghost) return;
            const target = rectFor(button);
            if (!ghostVisible) {
                ghostVisible = true;
                gsap.killTweensOf(ghost);
                gsap.set(ghost, {
                    x: target.left,
                    y: target.top,
                    width: target.right - target.left,
                    height: target.height,
                });
                gsap.to(ghost, { autoAlpha: 1, duration: dur(0.25), ease: "power2.out" });
            } else {
                gsap.to(ghost, {
                    x: target.left,
                    y: target.top,
                    width: target.right - target.left,
                    height: target.height,
                    autoAlpha: 1,
                    duration: dur(0.3),
                    ease: "power3.out",
                });
            }
        }

        function hideGhost() {
            if (!ghost) return;
            ghostVisible = false;
            gsap.to(ghost, { autoAlpha: 0, duration: dur(0.2), ease: "power1.out" });
        }

        function refreshLayout() {
            const rows = new Set(buttons.map((b) => b.offsetTop));
            nav.toggleAttribute("data-wrapped", rows.size > 1);
            place(activeIndex);
            setPanelsHeight();
        }

        buttons.forEach((button, index) => {
            button.addEventListener("click", () => goTo(index));
            button.addEventListener("mouseenter", () => moveGhost(button));
        });

        nav.addEventListener("mouseleave", hideGhost);
        nav.addEventListener("keydown", (event) => {
            let next = null;
            if (event.key === "ArrowRight") next = Math.min(buttons.length - 1, activeIndex + 1);
            if (event.key === "ArrowLeft") next = Math.max(0, activeIndex - 1);
            if (event.key === "Home") next = 0;
            if (event.key === "End") next = buttons.length - 1;
            if (next === null) return;
            event.preventDefault();
            if (next !== activeIndex) {
                goTo(next);
                buttons[next].focus();
            }
        });

        window.addEventListener("resize", refreshLayout);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshLayout);

        if (ghost) gsap.set(ghost, { autoAlpha: 0 });
        panels.forEach((p, i) => gsap.set(p, { autoAlpha: i === activeIndex ? 1 : 0 }));

        syncButtonState();
        refreshLayout();
    });
}

/**
 * Initialize Bouncy Tabs
 */
function initBouncyTabs() {

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const damp = 0.6; // menor = más rebote

    const heading = document.querySelector('[data-split="heading"]')
    let currentTween, currentTargets

    // split your demo heading once
    SplitText.create(heading, {
        type: 'lines, words, chars',
        mask: 'lines',
        autoSplit: true,
        linesClass: 'line',
        wordsClass: 'word',
        charsClass: 'letter'
    });

    function animate(type, element) {
        if (currentTween) {
            currentTween.kill()
            gsap.set(currentTargets, { yPercent: 0 })
        }

        const cfg = {
            lines: { duration: 0.8, stagger: 0.08 },
            words: { duration: 0.6, stagger: 0.06 },
            letters: { duration: 0.4, stagger: 0.008 }
        }[type]

        const className = type === 'lines'
            ? 'line'
            : type === 'words'
                ? 'word'
                : 'letter'

        const targets = element.querySelectorAll(`.${className}`)
        currentTargets = targets

        currentTween = gsap.fromTo(
            targets,
            { autoAlpha: 0, yPercent: 110 },
            { autoAlpha: 1, yPercent: 0, duration: cfg.duration, stagger: cfg.stagger, ease: 'expo.out' }
        );
    }

    document.querySelectorAll("[data-bouncy-tabs]").forEach((root) => {
        if (root.__bctInit) return;
        root.__bctInit = true;

        const tabs = Array.from(root.querySelectorAll("[data-bct-tab]"));
        const panels = Array.from(root.querySelectorAll("[data-bct-panel]"));
        const indicator = root.querySelector("[data-bct-indicator]");
        let current = 0;
        let busy = false;

        function moveIndicator(tab, immediate) {
            const props = {
                x: tab.offsetLeft,
                y: tab.offsetTop,
                width: tab.offsetWidth,
                height: 1
                /*height: tab.offsetHeight*/
            };

            const index = tabs.indexOf(tab);
            indicator.setAttribute("data-bct-index", index);

            if (immediate || reduce) {
                gsap.set(indicator, props);
            } else {
                gsap.to(indicator, { ...props, duration: 0.8, ease: `elastic.out(1, ${damp})`, overwrite: true });
            }
        }

        function show(index) {
            if (index === current || busy) return;
            busy = true;

            const out = panels[current];
            const next = panels[index];

            tabs.forEach((tab, i) => {
                const active = i === index;
                tab.classList.toggle("is-active", active);
                tab.setAttribute("aria-selected", active);
                tab.setAttribute("tabindex", active ? "0" : "-1");
            });
            moveIndicator(tabs[index]);

            const items = next.querySelectorAll("[data-bct-item]");
            console.log("🔥 ~ show ~ items:", items)



            const tl = gsap.timeline({ onComplete: () => { busy = false; } });

            if (reduce) {
                tl.set(out, { autoAlpha: 0 }).set(next, { autoAlpha: 1 });
            } else {
                tl.to(out, { autoAlpha: 0, scale: 1, y: 10, duration: 0.25, ease: "power2.in" });

                tl.fromTo(next,
                    { autoAlpha: 0, scale: 0.8, y: 40 },
                    { autoAlpha: 1, scale: 1, y: 0, duration: 0.8, ease: `elastic.out(1, ${damp})` },
                    "-=0.05");

                tl.from(items, { y: 30, autoAlpha: 0, duration: 0.5, stagger: 0.08, ease: "back.out(2)" }, "<0.1");
            }

            out.classList.remove("is-active");
            next.classList.add("is-active");
            current = index;
        }

        tabs.forEach((tab, i) => {
            tab.addEventListener("click", () => show(i));

            // Teclado: flechas, Inicio y Fin
            tab.addEventListener("keydown", (e) => {
                let target = null;
                if (e.key === "ArrowRight" || e.key === "ArrowDown") target = (i + 1) % tabs.length;
                if (e.key === "ArrowLeft" || e.key === "ArrowUp") target = (i - 1 + tabs.length) % tabs.length;
                if (e.key === "Home") target = 0;
                if (e.key === "End") target = tabs.length - 1;
                if (target === null) return;
                e.preventDefault();
                tabs[target].focus();
                show(target);
            });
        });

        gsap.set(panels[0], { autoAlpha: 1 });
        moveIndicator(tabs[0], true);
        window.addEventListener("resize", () => moveIndicator(tabs[current], true));
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => moveIndicator(tabs[current], true));
        }
    });
};

function initMaskTextScrollReveal() {

    document.querySelectorAll('[data-split="heading"]').forEach(heading => {
        if (!heading.closest('[data-bct-panel]')) return;

        const type = heading.dataset.splitReveal || 'lines'
        const typesToSplit =
            type === 'lines' ? ['lines'] :
                type === 'words' ? ['lines', 'words'] :
                    ['lines', 'words', 'chars']

        SplitText.create(heading, {
            type: typesToSplit.join(', '),
            mask: 'lines',
            autoSplit: true,
            linesClass: 'line',
            wordsClass: 'word',
            charsClass: 'letter',
            onSplit: function (instance) {
                animate(instance, heading, type)
            }
        })
    })

    function animate(instance, heading, type) {
        const targets = instance[type]
        const config = splitConfig[type]

        gsap.from(targets, {
            yPercent: 110,
            duration: config.duration,
            stagger: config.stagger,
            ease: 'expo.out',
            scrollTrigger: {
                trigger: heading,
                start: 'top 80%',
                once: true
            }
        })

    }

};


/**
 * Initializes snap blocks.
 */
function initSnapBlocks() {

    const mandatory = document.querySelector(".wp-block-group.snap-mandatory .wp-block-group__inner-container");
    if (!mandatory) return;

    const snapBlurEl = document.createElement("div");
    snapBlurEl.className = "snap-blur";
    const snapBlurBackground = document.createElement("div");
    snapBlurBackground.className = "snap-blur__background";
    snapBlurEl.appendChild(snapBlurBackground);
    mandatory.appendChild(snapBlurEl);

    const blocks = gsap.utils.toArray(".snap-block");
    const snapBlur = document.querySelector(".snap-blur");
    if (blocks.length < 2 || !lenis) return;

    const last = blocks.length - 1;
    let current = 0;
    let animating = false;
    let snapActive = true;   // true = el snap controla el scroll

    // Marca el bloque activo y desmarca el resto
    function setActive(index) {
        blocks.forEach((block, i) => {
            const activo = i === index;
            block.classList.toggle("is-active", i === index);
        });
    }

    // Suelta el control: el scroll vuelve a ser normal
    function releaseScroll() {
        snapActive = false;
        observer.disable();
        lenis.start();
    }

    // Recupera el control al volver al Ãºltimo bloque
    function engageSnap() {
        snapActive = true;
        current = last;
        setActive(last);
        lenis.scrollTo(blocks[last], { immediate: true, force: true });
        lenis.stop();
        observer.enable();
    }

    function goTo(index) {

        if (animating || index < 0 || index > last) return;

        animating = true;
        current = index;
        setActive(index);

        lenis.scrollTo(blocks[index], {
            duration: 0.8,
            easing: (t) => 1 - Math.pow(1 - t, 3),
            force: true,
            lock: true,
            onComplete: () => {
                setTimeout(() => { animating = false; }, 150);
            }
        });
    }

    const observer = Observer.create({
        target: window,
        type: "wheel,touch",
        wheelSpeed: -1,
        tolerance: 10,
        preventDefault: true,
        onUp: () => {
            if (animating) return;
            if (current === last) {
                releaseScroll();      // Ãºltimo bloque: scroll normal hacia abajo
            } else {
                goTo(current + 1);
            }
        },
        onDown: () => goTo(current - 1)
    });

    // Con el scroll liberado, detecta cuando se vuelve a subir al Ãºltimo bloque
    lenis.on("scroll", ({ direction }) => {
        if (snapActive || direction !== -1) return;

        const top = blocks[last].getBoundingClientRect().top;
        if (top >= -5) engageSnap();
    });

    function showFirstBlock() {
        snapActive = true;
        current = 0;
        setActive(0);
        lenis.scrollTo(blocks[0], { immediate: true, force: true });
        lenis.stop();
        observer.enable();
    }

    showFirstBlock();
    window.addEventListener("pageshow", showFirstBlock);
}

// Optional convenience: auto-init when loaded in the browser.
const initGlobalOnce = () => {
    initLenis();
    initScrollToTopOnLoad(initHeroReveal);
    initTwostepScalingNavigation();
    // Initialize global scripts.
    initSnapBlocks();
    initButtonCharacterStagger();
    initBunnyPlayerBasic();
    initMaskTextScrollReveal();
    initBouncyTabs();
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGlobalOnce);
} else {
    initGlobalOnce();
}

window.addEventListener("load", () => ScrollTrigger.refresh());




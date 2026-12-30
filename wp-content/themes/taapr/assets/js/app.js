gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Observer);

CustomEase.create("osmo-ease", "0.625, 0.05, 0, 1");

gsap.defaults({
    ease: "osmo-ease",
    duration: 0.8,
});

function AdjustableHeight(Splide, Components, options) {
    const track = Components.Elements.track;
    const settings = { whileSliding: true, speed: '0.4s', ...(options.adjustableHeight || {}) };

    function mount() {
        const eventType = settings.whileSliding ? 'move active resize' : 'active resized';
        Splide.on(eventType, adjustHeight);
    }

    function adjustHeight() {
        const activeSlide = Components.Elements.slides[Splide.index].querySelector(".bct__text");
        if (activeSlide) {
            track.style.height = activeSlide.offsetHeight + 'px';
        }
    }

    return { mount };
};

/**
 * Navigation + Lenis init.
 */
const TIME_ZONE = "America/New_York"; // Washington DC

const splitConfig = {
    lines: { duration: 0.8, stagger: 0.08 },
    words: { duration: 0.6, stagger: 0.06 },
    chars: { duration: 0.4, stagger: 0.01 }
};


// Matches the bundle's module-scope state.
let lenis = null;
let scrollTopInitDone = false;
const hasLenis = typeof window !== "undefined" && typeof window.Lenis !== "undefined";
const hasScrollTrigger = typeof window !== "undefined" && typeof window.ScrollTrigger !== "undefined";

/**
 * Initializes Lenis smooth scrolling (if available).
 */
function initLenis() {

    if (lenis || !hasLenis) return;

    /*lenis = new Lenis({
        lerp: 0.12,
        wheelMultiplier: 1,
        smooth: true,
    });*/

    lenis = new Lenis({
        autoRaf: true,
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


function initPerPage() {
    // Add your per-page initialization logic here.

    gsap.fromTo(".twostep-nav__bar", {
        y: 10
    }, {
        yPercent: 0,
        y: 0,
        duration: .8,
        ease: "power4.inOut",
        delay: .1,
        onComplete: () => {
            gsap.set(".twostep-nav__bar", {
                clearProps: "all"
            })
        }
    });
};

/**
 * Updates the current time for elements with the `data-current-time` attribute.
 */
function updateCurrentTime () {
    const elements = document.querySelectorAll("[data-current-time]");
    if (!elements.length) return;

    const now = new Date();

    // DÃ­a de la semana, por ejemplo "Tuesday"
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
};

/**
 * Page transition
 */
function pageTransition() {

    const transition = document.querySelector(".page-transition");
    if (!transition) return;

    // Entry
    gsap.to(transition, {
        y: "-100%",
        duration: 0.7,
        ease: "power2.out"
    });

    // Exit
    document.querySelectorAll('a[href]:not([target="_blank"])').forEach(link => {
        const href = link.getAttribute("href");

        if (!href || href.startsWith("#") || href.startsWith("mailto") ) return;

        link.addEventListener("click", (e) => {
            e.preventDefault();
            const targetUrl = link.href;

            gsap.set(transition, { y: "100%" });
            gsap.to(transition, {
                y: "0%",
                duration: 0.7,
                ease: "power2.inOut",
                onComplete: () => {
                    window.location.href = targetUrl;
                }
            });
        });
    });

    // Fix page transition on browser back/forward navigation
    window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
            const transition = document.querySelector(".page-transition");
            if (!transition) return;

            gsap.set(transition, { y: "100%" });
            gsap.to(transition, {
                y: "-100%",
                duration: 0.7,
                ease: "power2.out"
            });
        }
    });
};

/**
 * Logo reveal loader
 */
function initLogoRevealLoader(onComplete) {

    gsap.registerPlugin(CustomEase, SplitText);
    CustomEase.create("loader", "0.65, 0.01, 0.05, 0.99");
    
    const wrap = document.querySelector("[data-load-wrap]");
    if (!wrap) {
        if (onComplete) onComplete();
        return;
    }

    document.body.classList.add("no-scroll");
        
    const container = wrap.querySelector("[data-load-container]");
    const bg = wrap.querySelector("[data-load-bg]");
    const progressBar = wrap.querySelector("[data-load-progress]");
    const logo = wrap.querySelector("[data-load-logo]");
    const textElements = Array.from(wrap.querySelectorAll("[data-load-text]"));
    const resetTargets = Array.from(
        wrap.querySelectorAll('[data-load-reset]:not([data-load-text])')
    );

    const loadTimeline = gsap.timeline({
        defaults: {
            ease: "loader",
            duration: 3
        },
        onComplete: () => {
            if (onComplete) onComplete();
        }
    })
        .set(wrap, { display: "block" })
        .to(progressBar, { scaleX: 1 })
        .to(logo, { clipPath: "inset(0% 0% 0% 0%)" }, "<")
        .to(container, { autoAlpha: 0, duration: 0.5, onComplete: () => {
            document.body.classList.remove("no-scroll");
            initPerPage();
        }})
        .to(progressBar, {scaleX: 0, transformOrigin: "right center", duration: 0.5}, "<")
        .add("hideContent", "<")
        .to(bg, { yPercent: -101, duration: 1 }, "hideContent")
        .set(wrap, { display: "none" });

    if (resetTargets.length) {
        loadTimeline.set(resetTargets, { autoAlpha: 1 }, 0);
    }

    if (textElements.length >= 2) {
        const firstWord = new SplitText(textElements[0], { type: "lines,chars", mask: "lines" });
        const secondWord = new SplitText(textElements[1], { type: "lines,chars", mask: "lines" });

        gsap.set([firstWord.chars, secondWord.chars], { autoAlpha: 0, yPercent: 125 });
        gsap.set(textElements, { autoAlpha: 1 });

        loadTimeline.to(firstWord.chars, {
            autoAlpha: 1,
            yPercent: 0,
            duration: 0.6,
            stagger: { each: 0.02 }
        }, 0);

        loadTimeline.to(firstWord.chars, {
            autoAlpha: 0,
            yPercent: -125,
            duration: 0.4,
            stagger: { each: 0.02 }
        }, ">+=0.4");

        loadTimeline.to(secondWord.chars, {
            autoAlpha: 1,
            yPercent: 0,
            duration: 0.6,
            stagger: { each: 0.02 }
        }, "<");

        loadTimeline.to(secondWord.chars, {
            autoAlpha: 0,
            yPercent: -125,
            duration: 0.4,
            stagger: { each: 0.02 }
        }, "hideContent-=0.5");
    }
};

/**
 * Initializes the hero reveal animation.
 */
function initHeroReveal() {
    
    showFirstBlock();

    const headlines = document.querySelectorAll('[data-hero-headline], .reveal__content .wp-block-heading'); // , .snap-block .wp-block-heading
    const sublines = document.querySelectorAll('[data-hero-subline]'); // , .snap-block .wp-block-list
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
function initButtonCharacterStagger () {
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
function initBunnyPlayerBasic () {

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
 * Reproduce los videos solo cuando son visibles en pantalla.
 * Carga el video desde data-src la primera vez que aparece (lazy load).
 *
 * @param {ParentNode} contenedor Elemento donde buscar los videos.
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
}

/**
 * Initialize the preview follower functionality
 */
function initPreviewFollower() {

    const wrappers = document.querySelectorAll("[data-follower-wrap]");
    if (!wrappers.length) return;

    wrappers.forEach((wrap) => {

        const collection = wrap.querySelector("[data-follower-collection]");
        const items = wrap.querySelectorAll("[data-follower-item]");
        const follower = wrap.querySelector("[data-follower-cursor]");
        const followerInner = wrap.querySelector("[data-follower-cursor-inner]");
        let prevIndex = null;
        let firstEntry = true;
        const offset = 100;
        const duration = 0.5;
        const ease = "power2.inOut";
        const visuals = Array.from(items).map((item) => {
            const source = item.querySelector("[data-follower-visual]");
            if (!source) return null;
            const clone = source.cloneNode(true);
            gsap.set(clone, { yPercent: offset, autoAlpha: 0 });
            followerInner.appendChild(clone);
            return clone;
        });

        gsap.set(follower, { xPercent: -50, yPercent: -50 });
        const xTo = gsap.quickTo(follower, "x", { duration: 0.6, ease: "power3" });
        const yTo = gsap.quickTo(follower, "y", { duration: 0.6, ease: "power3" });

        xTo(window.innerWidth * 0.6);
        yTo(window.innerHeight * 0.35);

        window.addEventListener("mousemove", (e) => {
            xTo(e.clientX);
            yTo(e.clientY);
        });

        items.forEach((item, index) => {
            item.addEventListener("mouseenter", () => {
                const forward = prevIndex === null || index > prevIndex;
                const incoming = visuals[index];
                if (!incoming) return;
                if (prevIndex !== null && prevIndex !== index) {
                    const outgoing = visuals[prevIndex];
                    if (outgoing) {
                        gsap.killTweensOf(outgoing);
                        gsap.to(outgoing, {
                            yPercent: forward ? -offset : offset,
                            autoAlpha: 0,
                            duration,
                            ease,
                            overwrite: "auto"
                        });
                    }
                }
                prevIndex = index;
                gsap.killTweensOf(incoming);
                if (firstEntry) {
                    gsap.set(incoming, { yPercent: 0, autoAlpha: 1 });
                    firstEntry = false;
                } else {
                    gsap.fromTo(
                        incoming,
                        { yPercent: forward ? offset : -offset, autoAlpha: 0 },
                        { yPercent: 0, autoAlpha: 1, duration, ease, overwrite: "auto" }
                    );
                }
            });
        });
        collection.addEventListener("mouseleave", () => {
            if (prevIndex !== null && visuals[prevIndex]) {
                const el = visuals[prevIndex];
                gsap.killTweensOf(el);
                gsap.to(el, { yPercent: -offset, autoAlpha: 0, duration, ease, overwrite: "auto" });
            }
            firstEntry = true;
            prevIndex = null;
        });
    });
};

/**
 * Initialize marquee scroll direction
 */
function initMarqueeScrollDirection() {
    const targets = document.querySelectorAll(
        "[data-marquee-scroll-direction-target]"
    );

    targets.forEach((target) => {
        const isActive = target.hasAttribute("data-marquee-play");
        if (!isActive) return;

        const pauseOnHover = target.hasAttribute("data-marquee-pause-on-hover");
        const disableDesktop = target.hasAttribute("data-marquee-disable-desktop");
        const isDesktop = window.innerWidth >= 992;
        if (disableDesktop && isDesktop) return;

        const collectionEl = target.querySelector(
            "[data-marquee-collection-target]"
        );
        const scrollEl = target.querySelector("[data-marquee-scroll-target]");
        if (!collectionEl || !scrollEl) return;

        const {
            marqueeSpeed,
            marqueeDirection,
            marqueeDuplicate,
            marqueeScrollSpeed,
        } = target.dataset;

        const baseDuration = parseFloat(marqueeSpeed);
        const directionMultiplier = marqueeDirection === "right" ? 1 : -1;
        const duplicateCount = parseInt(marqueeDuplicate || 0);
        const scrollSpeed = parseFloat(marqueeScrollSpeed);

        const responsiveFactor =
            window.innerWidth < 479 ? 0.25 : window.innerWidth < 991 ? 0.5 : 1;

        const duration =
            baseDuration *
            (collectionEl.offsetWidth / window.innerWidth) *
            responsiveFactor;

        scrollEl.style.marginLeft = -1 * scrollSpeed + "%";
        scrollEl.style.width = 2 * scrollSpeed + 100 + "%";

        if (duplicateCount > 0) {
            const fragment = document.createDocumentFragment();

            for (let index = 0; index < duplicateCount; index++) {
                const clone = collectionEl.cloneNode(true);
                clone.setAttribute("aria-hidden", "true");
                clone
                    .querySelectorAll("[id]")
                    .forEach((node) => node.removeAttribute("id"));

                fragment.appendChild(clone);
            }

            scrollEl.appendChild(fragment);
        }

        const collections = target.querySelectorAll(
            "[data-marquee-collection-target]"
        );

        const tween = gsap
            .to(collections, {
                xPercent: -100,
                repeat: -1,
                duration: duration,
                ease: "linear",
            })
            .totalProgress(0.5);

        gsap.set(collections, {
            xPercent: directionMultiplier === 1 ? 100 : -100,
        });

        tween.timeScale(directionMultiplier);
        tween.play();
        target.setAttribute("data-marquee-status", "normal");

        if (pauseOnHover) {
            scrollEl.addEventListener("mouseenter", () =>
                gsap.to(tween, { timeScale: 0, overwrite: true })
            );
            scrollEl.addEventListener("mouseleave", () =>
                gsap.to(tween, { timeScale: 1, overwrite: true })
            );
        }
    });

    initPreviewFollower();
};

/**
 * Initialize text reveal on scroll
 */
function initTextRevealOnScroll () {

    // Headlines â€“ Buchstabe fÃ¼r Buchstabe mit Maske
    document.querySelectorAll('[split-text]').forEach((headline) => {
        const split = new SplitText(headline, {
            type: 'chars,words,lines',
            mask: 'lines'
        });

        gsap.set(split.chars, { yPercent: 110, autoAlpha: 0 });
        gsap.set(headline, { autoAlpha: 1 });

        gsap.to(split.chars, {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.8,
            ease: 'power3.out',
            stagger: { each: 0.03 },
            scrollTrigger: {
                trigger: headline,
                start: 'clamp(top 85%)',
                toggleActions: 'play none none none',
                once: true
            }
        });
    });

    // Fade-Text â€“ neues Setup mit SplitText.create + onSplit
    const fadeTextTimelines = new Map();

    document.querySelectorAll('[fade-text]').forEach((subline) => {
        const delay = parseFloat(subline.getAttribute('fade-delay')) || 0;
        const type = subline.dataset.splitReveal || 'lines';
        const typesToSplit =
            type === 'lines' ? ['lines'] :
                type === 'words' ? ['lines', 'words'] :
                    ['lines', 'words', 'chars'];
        const config = splitConfig[type];

        SplitText.create(subline, {
            type: typesToSplit.join(', '),
            mask: 'lines',
            autoSplit: true,
            linesClass: 'line',
            wordsClass: 'word',
            charsClass: 'letter',
            onSplit: function (instance) {
                const targets = instance[type];
                const totalTime = Math.max(0.4, targets.length * 0.2);

                const tl = gsap.timeline({
                    delay: delay,
                    scrollTrigger: {
                        trigger: subline,
                        start: 'clamp(top 85%)',
                        once: true
                    }
                });

                tl.from(targets, {
                    yPercent: 110,
                    duration: config.duration,
                    stagger: config.stagger,
                    ease: 'expo.out'
                });

                const id = subline.getAttribute('fade-text-id');
                if (id) fadeTextTimelines.set(id, { tl, totalTime: totalTime + config.duration });

                return tl;
            }
        });
    });

    // Blocks â€“ Div Elemente einblenden
    document.querySelectorAll('[fade-block]').forEach((block) => {
        const delay = parseFloat(block.getAttribute('fade-delay')) || 0;
        const afterId = block.getAttribute('fade-after');

        gsap.set(block, { autoAlpha: 0 });

        if (afterId && fadeTextTimelines.has(afterId)) {
            const { tl, totalTime } = fadeTextTimelines.get(afterId);
            tl.to(block, {
                autoAlpha: 1,
                duration: 0.6,
                ease: 'power3.out',
                delay: delay
            }, totalTime);
        } else {
            gsap.to(block, {
                autoAlpha: 1,
                duration: 0.6,
                ease: 'power3.out',
                delay: delay,
                scrollTrigger: {
                    trigger: block,
                    start: 'clamp(top 85%)',
                    toggleActions: 'play none none none',
                    once: true
                }
            });
        }
    });
};

/**
 * Initializes mask text scroll reveal.
 */
function initMaskTextScrollReveal () {

    document.querySelectorAll('[data-split="heading"]').forEach(heading => {

        // Find the split type, the default is 'lines'
        const type = heading.dataset.splitReveal || 'lines'
        const typesToSplit =
            type === 'lines' ? ['lines'] :
                type === 'words' ? ['lines', 'words'] :
                    ['lines', 'words', 'chars'];
        
        // Reset CSS visibility here:
        gsap.set(heading, { autoAlpha: 1 })

        // Split the text
        SplitText.create(heading, {
            type: typesToSplit.join(', '), // split into required elements
            mask: 'lines', // wrap each line in an overflow:hidden div
            autoSplit: true,
            linesClass: 'line',
            wordsClass: 'word',
            charsClass: 'letter',
            onSplit: function (instance) {
                const targets = instance[type] // Register animation targets
                const config = splitConfig[type] // Find matching duration and stagger from our splitConfig

                return gsap.from(targets, {
                    yPercent: 110,
                    duration: config.duration,
                    stagger: config.stagger,
                    ease: 'expo.out',
                });
            }
        });
    });
};

/**
 * Initializes the custom cursor.
 */
function initCustomCursor() {

    const cursor = document.querySelector('[data-cursor]');
    const cursorText = document.querySelector('[data-cursor-text-target]'); // opcional

    // Solo funciona si existe el cursor y el dispositivo tiene ratón (no táctil)
    const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!cursor || !hasMouse) return;

    let mouseX = 0;
    let mouseY = 0;
    let hasMoved = false; // true cuando el ratón ya se movió al menos una vez

    // Mueven el cursor con una animación suave (0.4s) hacia la posición del ratón
    const moveX = gsap.quickTo(cursor, 'x', { duration: 0.4, ease: 'power3.out' });
    const moveY = gsap.quickTo(cursor, 'y', { duration: 0.4, ease: 'power3.out' });

    // Revisa qué hay bajo el ratón y actualiza el estado visual del cursor
    function updateCursorState() {
        const hoverTarget = document
            .elementFromPoint(mouseX, mouseY)
            ?.closest('[data-cursor-hover]');

        const isHovering = Boolean(hoverTarget);
        const touchesRightEdge = cursor.getBoundingClientRect().right >= window.innerWidth;

        // Estado: "active-edge" (activo y pegado al borde derecho), "active" o vacío
        let state = '';
        if (isHovering) state = touchesRightEdge ? 'active-edge' : 'active';
        cursor.setAttribute('data-cursor', state);

        // Si hay elemento bajo el ratón y existe el contenedor de texto, mostrar su texto
        if (hoverTarget && cursorText) {
            const label = hoverTarget.getAttribute('data-cursor-text');
            if (label) cursorText.textContent = label;
        }
    }

    // Al mover el ratón: guardar posición, mover el cursor y revisar el estado
    window.addEventListener('mousemove', (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        hasMoved = true;

        moveX(mouseX);
        moveY(mouseY);
        requestAnimationFrame(updateCursorState);
    });

    // Al hacer scroll el ratón no se mueve pero el contenido sí: hay que revisar de nuevo
    window.addEventListener(
        'scroll',
        () => {
            if (hasMoved) requestAnimationFrame(updateCursorState);
        },
        { passive: true }
    );
};

/**
 * Initializes snap blocks.
 */

function showFirstBlock() {

    const blockHeading = gsap.utils.toArray(".wp-block-cover.snap-block-heading");
    if (!blockHeading.length) return;

    blockHeading.forEach((block, index) => {
        const container = block.querySelector('.wp-block-cover__inner-container');
        const headline = block.querySelector('[split-text], .wp-block-heading');

        gsap.set(headline, { autoAlpha: 1 });

        SplitText.create(headline, {
            type: 'chars,words,lines',
            mask: 'lines',
            linesClass: 'line',
            wordsClass: 'word',
            charsClass: 'letter',
            onSplit(instance) {
                return gsap.from(instance.chars, {
                    yPercent: 110,
                    autoAlpha: 0,
                    duration: 0.8,
                    ease: 'power3.out',
                    stagger: { each: 0.03 },
                    onComplete: () => {
                        headline.setAttribute('data-split-initialized', true);
                    }
                });
            }
        });

        // Blocks â€“ Div Elemente einblenden
        block.querySelectorAll('.wp-block-paragraph, .wp-block-list').forEach((children) => {
            const delay = parseFloat(block.getAttribute('fade-delay')) || 0;
            const afterId = block.getAttribute('fade-after');
            gsap.set(children, { autoAlpha: 0 });
            gsap.to(children, {
                autoAlpha: 1,
                duration: 0.6,
                ease: 'power3.out',
                delay: delay
            });
        });
    });
};

/**
 * Resets snap blocks.
 */
function resetBlocks() {
    const blocks = gsap.utils.toArray(".wp-block-group");
    blocks.forEach((block) => {
        if (!block) return;

        const containers = block.querySelector('.wp-block-group__inner-container');

        if (containers) {
            containers.classList.remove('is-layout-constrained', 'wp-block-group-is-layout-constrained');
        }

        if (block.classList.contains("wp-block-group-tabs") || block.classList.contains("wp-block-group-sticky-steps") || block.classList.contains("wp-block-group-industries")) {
            block.querySelector(".wp-block-image").remove();
        }
    });
};

/**
 * Initializes snap blocks.
 */
function initSnapBlocks () {

    const blocks = gsap.utils.toArray(".wp-block-cover.snap-block");
    if (!blocks.length) return;

    const blockBlur = gsap.utils.toArray(".wp-block-cover.snap-block-ghost");
    blockBlur.forEach(element => {
        element.classList.remove("wp-block-cover-");
    });

    function animateText(target, index) {

        if (!index) return;

        target.querySelectorAll('[split-text], .wp-block-heading').forEach((headline) => {
            gsap.set(headline, { autoAlpha: 1 });
            if (headline.getAttribute('data-split-initialized') === 'true') return;
            SplitText.create(headline, {
                type: 'chars,words,lines',
                mask: 'lines',
                onSplit(instance) {
                    return gsap.from(instance.chars, {
                        yPercent: 110,
                        autoAlpha: 0,
                        duration: 0.8,
                        ease: 'power3.out',
                        stagger: { each: 0.03 },
                        onComplete: () => {
                            headline.setAttribute('data-split-initialized', index > 0 ? 'true' : 'false');
                        }
                    });
                }
            }); 
        });
        
    };

    const timers = new WeakMap();
    const blockIndex = new WeakMap();
    const threshold = 0.75;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, intersectionRatio }) => {
            clearTimeout(timers.get(target));   // cancela un retiro pendiente
            if (intersectionRatio >= threshold) {
                const index = blockIndex.get(target);
                target.classList.add("is-visible");
                target.querySelectorAll('img').forEach((image) => {
                    image.classList.add("loaded");
                });
                // animateText(target, index);
                target.dispatchEvent(new CustomEvent("snapblock:active", { bubbles: true, detail: { index, target } }));
            } else {
                target.classList.remove("is-visible");
            }
        });
    }, { rootMargin: "0px", threshold: threshold });

    blocks.forEach((block, index) => {
        const img = block.querySelector("img");
        img.classList.add("lazy");
        if (img) {
            [...img.parentElement.children].forEach((el, i) => {
                /* el.style.setProperty("--delay", `${i * 250}ms`); */
            });
        }
        blockIndex.set(block, index);
        observer.observe(block);
    });

    document.addEventListener("snapblock:active", (e) => {
        animateText(e.target, e.detail.index);
    });
};


function revealSnapBlocks() {
    
    const reveals = [...document.querySelectorAll("[data-reveal]")];
    if (reveals.length === 0) return;

    const REVEAL_AT = 0.4; // fracción visible de la sección para disparar el efecto
    const REPLAY = true; // true: vuelve a desenfocar al salir; false: se revela una sola vez

    // Un solo observer para todos los componentes [data-reveal] de la página
    const io = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                const el = entry.target;
                if (entry.intersectionRatio >= REVEAL_AT) {
                    el.classList.add("is-revealed");

                    gsap.delayedCall(0.5, function () {
                        el.dispatchEvent(new CustomEvent("revealed:active", { bubbles: true, detail: { index: reveals.indexOf(el), target: el } }));
                    });

                    if (!REPLAY) io.unobserve(el);
                } else if (REPLAY && !entry.isIntersecting) {
                    el.classList.remove("is-revealed");
                }
            });
        },
        { threshold: [0, REVEAL_AT] }
    );

    reveals.forEach((el) => io.observe(el));

    /*
      Scroll snap solo dentro del grupo de .reveal.
      En cuanto el scroll pasa del punto de snap del ÚLTIMO .reveal (el inicio de su banda nítida),
      se desactiva el snap (clase .snap-off) y lo que venga después hace scroll normal.
      Al volver hacia arriba, se reactiva.
    */
    const root = document.documentElement;
    const last = reveals[reveals.length - 1];
    let releaseY = Infinity;
    let ticking = false;

    const measure = () => {
        if (!last) return;
        // El punto de snap para el último .reveal es el inicio de su banda nítida.
        // Evitamos depender de scroll-margin-top (no siempre está definido y/o puede no ser negativo).
        const band = last.querySelector(".reveal__band") || last;
        releaseY = band.getBoundingClientRect().top + window.scrollY;
    };

    const updateSnap = () => {
        ticking = false;
        root.classList.toggle("snap-off", window.scrollY > releaseY + 2);
    };

    const onScroll = () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateSnap);
        }
    };

    function animate(target, index) {
        // if (!index) return;

        target.querySelectorAll('[split-text], .wp-block-heading').forEach((headline) => {
            gsap.set(headline, { autoAlpha: 1 });
            // if (headline.getAttribute('data-split-initialized') === 'true') return;
            SplitText.create(headline, {
                type: 'chars,words,lines',
                mask: 'lines',
                onSplit(instance) {
                    return gsap.from(instance.chars, {
                        yPercent: 110,
                        autoAlpha: 0,
                        duration: 0.8,
                        ease: 'power3.out',
                        stagger: { each: 0.03 },
                        onComplete: () => {
                            headline.setAttribute('data-split-initialized', index > 0 ? 'true' : 'false');
                        }
                    });
                }
            });
        });

    };

    document.addEventListener("revealed:active", (e) => {
        animate(e.target, e.detail.index);
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", () => { measure(); onScroll(); }, { passive: true });
    window.addEventListener("load", () => { measure(); updateSnap(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); updateSnap(); });
    measure();
    updateSnap();

};

function revealSnapBlocksOnScroll() { 

    // Solo con ratón/trackpad: Lenis no suaviza el scroll táctil ni hace snap con el dedo,
    // así que en móvil/tablet se queda el scroll-snap nativo de CSS.
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduceMotion || typeof Lenis === "undefined" || typeof Snap === "undefined") return;

    document.documentElement.classList.add("js-lenis");

    /*lenis = new Lenis({
        autoRaf: true,
        lerp: 0.1, // 0.05 = más suave / lento, 0.2 = más directo
        smoothWheel: true,
    });*/

    /*
      type: "lock" = efecto slide: cada gesto de scroll lleva al siguiente / anterior punto de snap
      y se ignora el scroll hasta que termina la animación.
      Después del último punto no hay siguiente snap, así que el scroll vuelve a ser libre.
    */

    const snap = new Snap(lenis, {
        type: "lock",
        distanceThreshold: "100%",
        debounce: 0,
        duration: 1.1,
        easing: (t) => 1 - Math.pow(1 - t, 4), // easeOutQuart
    });

    // Puntos de snap: el spacer previo al primer .reveal y el INICIO DE LA BANDA NÍTIDA de cada .reveal
    // (en CSS lo hacía scroll-margin-top negativo: aquí se suma esa misma zona).
    const targets = document.querySelectorAll(".spacer:has(+ .reveal), .reveal, .site-footer");
    let removers = [];

    const buildSnaps = () => {
        removers.forEach((remove) => remove());
        removers = [...targets].map((el) => {
            // Para los .reveal, el punto de snap correcto es el inicio de la banda nítida,
            // no el inicio de la sección completa (que incluye la zona borrosa superior).
            // Leer scrollMarginTop aquí no funciona si no hay scroll-margin-top definido
            // (o si el valor pretendía ser negativo).
            const snapTarget = el.classList?.contains("reveal") ? (el.querySelector(".reveal__band") || el) : el;
            const y = snapTarget.getBoundingClientRect().top + window.scrollY;
            return snap.add(Math.round(y));
        });
    };

    buildSnaps();
    window.addEventListener("resize", buildSnaps, { passive: true });
    window.addEventListener("load", buildSnaps);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildSnaps);
    if ("ResizeObserver" in window) new ResizeObserver(buildSnaps).observe(document.body);
};


/**
 * Initializes the flip button animations.
 */
function initFlipButtons () {
    let wrappers = document.querySelectorAll('[data-flip-button="wrap"]');

    wrappers.forEach((wrapper) => {
        let buttons = wrapper.querySelectorAll('[data-flip-button="button"]');
        let bg = wrapper.querySelector('[data-flip-button="bg"]');

        buttons.forEach(function (button) {
            // Handle mouse enter
            button.addEventListener("mouseenter", function () {
                const state = Flip.getState(bg);
                this.appendChild(bg);
                Flip.from(state, {
                    duration: 0.4,
                });
            });

            // Handle focus for keyboard navigation
            button.addEventListener("focus", function () {
                const state = Flip.getState(bg);
                this.appendChild(bg);
                Flip.from(state, {
                    duration: 0.4,
                });
            });

            // Handle mouse leave
            button.addEventListener("mouseleave", function () {
                const state = Flip.getState(bg);
                const activeLink = wrapper.querySelector(".active");
                activeLink.appendChild(bg);
                Flip.from(state, {
                    duration: 0.4,
                });
            });

            // Handle blur to reset background for keyboard navigation
            button.addEventListener("blur", function () {
                const state = Flip.getState(bg);
                const activeLink = wrapper.querySelector(".active");
                activeLink.appendChild(bg);
                Flip.from(state, {
                    duration: 0.4,
                });
            });
        });
    });
};

/**
 * Initializes E-Mail Copy & Paste
 */
function initCopyEmailClipboard () {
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
                setTimeout(() => { document.querySelector('[data-nav-toggle="toggle"]').click();  }, 1500);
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
 * Initializes the tab system.
 */
function initRelatedPosts() {

    if (!document.querySelector('.wp-block-group-related-posts') && !document.querySelector('.project-gallery-swiper')) return;
    if (typeof Swiper === 'undefined') return;

    var e = window.matchMedia('(hover: hover) and (pointer: fine)').matches,
        t = {
            desktop: {
                speed: 1200,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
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
                offset: 'bottom top'
            }
        }
        , i = e ? t.desktop : t.touch;

    document.querySelectorAll('.wp-block-group-related-posts, .project-gallery__track').forEach(function (root) {

        const swiperPosts = root.querySelector('.swiper');
        if (!swiperPosts) return;

        const header = root.querySelector('.work__header') || root;

        function getGutterLeft() {
            const rect = header.getBoundingClientRect();
            return rect.left ? Math.round(rect.left + 2) : 15;
        };

        // document.documentElement.style.setProperty('--work__swiper-spacing', `${getGutterLeft()}px`);
        
        const swiper = new Swiper(swiperPosts, {
            slidesPerView: 'auto',
            spaceBetween: 10,
            slidesOffsetBefore: getGutterLeft(),
            slidesOffsetAfter: 15,
            freeMode: true,
            grabCursor: true,
            resistanceRatio: 0.6,
            breakpoints: {
                576: {
                    spaceBetween: 10,
                    slidesOffsetAfter: 15,
                },
                768: {
                    spaceBetween: 15,
                    slidesOffsetAfter: 40,
                },
                992: {
                    spaceBetween: 15,
                    slidesOffsetAfter: 40,
                },
            }
        });

        // Mantener el offset correcto al redimensionar
        window.addEventListener('resize', () => {
            swiper.params.slidesOffsetBefore = getGutterLeft();
            // swiper.params.slidesOffsetAfter = 15;
            gsap.delayedCall(125, function () { 
                swiper.update();
            });
            // document.documentElement.style.setProperty('--work__swiper-spacing', `${getGutterLeft()}px`);
        });

    });

};

/**
 * Initializes the tab system.
 */
function initTabSystem() {

    if (!document.querySelector('.wp-block-group-tabs [data-bouncy-tabs]')) return;
    if (typeof Swiper === 'undefined' || typeof SplitText === 'undefined') return;

    var e = window.matchMedia('(hover: hover) and (pointer: fine)').matches,
        t = {
            desktop: {
                speed: 1200,
                easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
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
                offset: 'bottom top'
            }
        }
        , i = e ? t.desktop : t.touch;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var damp = 0.6; // menor = mÃ¡s rebote

    // true  = tras un resize se vuelve a animar el texto del slide activo.
    // false = tras un resize solo se reajustan las lÃ­neas, sin animaciÃ³n.
    var REPLAY_ON_RESIZE = true;

    document.querySelectorAll('.wp-block-taapr-tabs [data-bouncy-tabs]').forEach(function (root) {

        const swiperTabs = root.querySelector('.owl-carousel-block, .swiper-tabs');
        if (!swiperTabs) return;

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

        // MigraciÃ³n runtime: si el markup viene como Owl (.owl-carousel-block + .item),
        // se normaliza a estructura Swiper (.swiper-wrapper + .swiper-slide + .swiper-pagination)
        // para mantener el mismo comportamiento sin depender de OwlCarousel.
        if (!swiperTabs.querySelector('.swiper-wrapper')) {

            swiperTabs.classList.add('swiper', 'swiper-tabs');
            swiperTabs.classList.remove('owl-carousel', 'owl-theme');

            const items = Array.from(swiperTabs.children).filter(function (child) {
                return child.nodeType === 1;
            });

            const wrapper = document.createElement('div');
            wrapper.className = 'swiper-wrapper';

            items.forEach(function (item) {
                item.classList.remove('item');
                item.classList.add('swiper-slide');
                wrapper.appendChild(item);
            });

            swiperTabs.innerHTML = '';
            swiperTabs.appendChild(wrapper);

            const pagination = document.createElement('div');
            pagination.className = 'swiper-pagination';
            swiperTabs.appendChild(pagination);
        }

        var paginationEl = swiperTabs.querySelector('.swiper-pagination');
        if (!paginationEl) {
            paginationEl = document.createElement('div');
            paginationEl.className = 'swiper-pagination';
            swiperTabs.appendChild(paginationEl);
        }

        var tabsSwiper = new Swiper(swiperTabs, {
            effect: 'fade',
            slidesPerView: 1,
            spaceBetween: 0,
            centeredSlides: true,
            autoHeight: true,
            slideActiveClass: 'is-active',
            slideDuplicateActiveClass: 'is-active',
            draggable: false,
            simulateTouch: false,
            allowTouchMove: false,
            updateOnWindowResize: true,
            pagination: {
                el: paginationEl,
                clickable: true,
            }
        });

        var tabs = Array.from(root.querySelectorAll('[data-bct-tab]'));
        var indicator = root.querySelector('[data-bct-indicator]');
        var current = 0;
        var busy = false;
        var currentTween = null;
        var currentTargets = null;

        function moveIndicator(tab, immediate) {

            // Default props if no span is found
            var props = { x: tab.offsetLeft, y: tab.offsetTop, width: tab.offsetWidth };
            var span = tab.querySelector('span'); // Get the inner span for the indicator position

            if (tab.querySelector('span')) {
                var props = { x: (tab.offsetLeft + span.offsetLeft), y: tab.offsetTop + span.offsetTop, width: span.offsetWidth };
            }

            if (immediate || reduce) {
                gsap.set(indicator, props);
            } else {
                props.duration = 0.8;
                props.ease = 'elastic.out(1,' + damp + ')';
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

            const heading = root.querySelector('.section-content-tabs .swiper-slide.is-active .bct__text');
            if (!heading) return;

            const targets = heading.querySelectorAll('.' + className);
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

            tabsSwiper.update(); // recalcula autoHeight con las nuevas lÃ­neas
            moveIndicator(tabs[current], true);

            if (replay) animate('lines');
        };

        function setActiveTab(index) {
            tabs.forEach(function (tab, i) {
                var active = i === index;
                tab.classList.toggle('is-active', active);
                tab.setAttribute('aria-selected', active ? 'true' : 'false');
                tab.setAttribute('tabindex', active ? '0' : '-1');
            });
        }

        function show(index) {
            if (index === current) return;
            busy = true;

            setActiveTab(index);
            tabsSwiper.slideTo(index);

            moveIndicator(tabs[index]);
            current = index;
            animate('lines');
        };

        tabs.forEach(function (tab, i) {
            tab.addEventListener('click', function () { show(i); });
        });

        moveIndicator(tabs[0], true);

        // Si se cambia el slide desde paginaciÃ³n (dots), sincroniza tabs/indicador.
        tabsSwiper.on('slideChange', function () {
            var index = tabsSwiper.activeIndex;
            if (index === current) return;

            setActiveTab(index);
            moveIndicator(tabs[index]);
            current = index;

            gsap.delayedCall(0, function () { animate('lines'); });
        });

        // Reset en resize (con debounce y solo si cambia el ancho).
        // Evita disparos en mÃ³vil cuando la barra del navegador aparece/desaparece
        // al hacer scroll, que cambia el alto pero no el ancho.
        var lastWidth = window.innerWidth;
        var resizeTimer = null;

        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                if (window.innerWidth === lastWidth) return;
                lastWidth = window.innerWidth;

                var index = tabsSwiper.activeIndex;

                gsap.delayedCall(0.1, function () { // gsap.delayedCall usa SEGUNDOS
                    resplit(REPLAY_ON_RESIZE && index === current);
                    if (index !== current) {
                        setActiveTab(index);
                        moveIndicator(tabs[index], true);
                        current = index;
                        if (REPLAY_ON_RESIZE) animate('lines');
                    }
                });
            }, 250);
        });

        // Si las fuentes terminan de cargar, las lÃ­neas cambian: se vuelve a dividir.
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () { resplit(false); });
        }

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




function initStickyStepsBasic () {

    const desktop = window.matchMedia("(min-width: 768px)");
    const expertise = document.querySelector(".expertise");
    
    document.querySelectorAll("[data-sticky-steps-init]").forEach((container) => {
        const steps = container.closest(".steps");
        const items = [...container.querySelectorAll("[data-sticky-steps-item]")];
        const anchors = items.map((item) => item.querySelector("[data-sticky-steps-anchor]"));
        const media = container.querySelector(".steps__media");
        const panel = container.querySelector(".steps__sticky");

        // Línea (en px desde arriba del viewport) donde la lista queda fija
        // y donde un label "se activa". Normalmente es el centro de la pantalla.
        let activeLine = window.innerHeight / 2;
        let current = -1;
        let ticking = false;

        /*
          Punto donde se pega la lista = el centro de la pantalla...
          salvo que su posición natural (intro + --intro-gap) quede MÁS ARRIBA:
          position: sticky nunca puede empujar un elemento hacia abajo, así que en ese
          caso el punto de pegado es la posición natural. Así la lista y su label
          siempre están alineados y el espacio con el intro es exactamente --intro-gap.
        */
        const measure = () => {
            if (!desktop.matches) {
                steps.style.removeProperty("--stick-top");
                activeLine = window.innerHeight / 2;
                return;
            }
            const panelH = panel.offsetHeight;
            const gap = parseFloat(getComputedStyle(media).paddingTop) || 0;
            const naturalTop = container.getBoundingClientRect().top + window.scrollY + gap;
            const centeredTop = window.innerHeight / 2 - panelH / 2;
            const stickTop = Math.max(0, Math.min(naturalTop, centeredTop));

            steps.style.setProperty("--stick-top", stickTop + "px");
            activeLine = stickTop + panelH / 2;
        };

        const setActive = (activeIndex) => {
            if (activeIndex === current) return;
            current = activeIndex;
            items.forEach((item, index) => {
                const status = index < activeIndex ? "before" : index > activeIndex ? "after" : "active";
                item.setAttribute("data-sticky-steps-item-status", status);
            });
        };

        // Activo = el label cuyo centro está más cerca de la línea donde se fija la lista
        const update = () => {
            ticking = false;
            let closestIndex = 0;
            let closestDistance = Infinity;

            anchors.forEach((anchor, index) => {
                const rect = anchor.getBoundingClientRect();
                const distance = Math.abs(activeLine - (rect.top + rect.height / 2));
                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            setActive(closestIndex);
        };

        const refresh = () => {
            measure();
            update();
        };

        const onScroll = () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", refresh, { passive: true });
        window.addEventListener("load", refresh);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
        if ("ResizeObserver" in window && expertise) new ResizeObserver(refresh).observe(expertise);

        refresh();
    });
};

/**
 * Sticky steps initializer.
 *
 * For each `[data-sticky-steps-init]` container it:
 * - Watches scroll/resize.
 * - Finds the step whose anchor (or the step itself) is closest to viewport center.
 * - Sets `data-sticky-steps-item-status` to `before|active|after` on both the step item
 *   and its matching visual.
 *
 * Returns a cleanup function that removes all listeners and clears attributes.
 */
function Xe () {
    const root = document;
    const containers = Array.from(root.querySelectorAll("[data-sticky-steps-init]"));

    if (containers.length === 0) {
        return () => { };
    }

    const cleanupCallbacks = [];

    containers.forEach((containerEl) => {
        const stepItems = Array.from(
            containerEl.querySelectorAll("[data-sticky-steps-item]")
        );
        const stepVisuals = Array.from(
            containerEl.querySelectorAll("[data-sticky-steps-visual]")
        );

        if (stepItems.length === 0) {
            return;
        }

        let activeIndex = -1;
        let isTicking = false;

        const updateActiveStep = () => {
            isTicking = false;

            const viewportCenterY = window.innerHeight / 2;
            let closestIndex = 0;
            let closestDistance = Infinity;

            stepItems.forEach((stepEl, index) => {
                const anchorEl = stepEl.querySelector("[data-sticky-steps-anchor]") || stepEl;
                const rect = anchorEl.getBoundingClientRect();
                const stepCenterY = rect.top + rect.height / 2;
                const distance = Math.abs(viewportCenterY - stepCenterY);

                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            if (closestIndex === activeIndex) {
                return;
            }

            activeIndex = closestIndex;
            stepItems.forEach((stepEl, index) => {
                const status = index < activeIndex ? "before" : index > activeIndex ? "after" : "active";

                stepEl.setAttribute("data-sticky-steps-item-status", status);
                stepVisuals[index]?.setAttribute("data-sticky-steps-item-status", status);
            });
        };

        const scheduleUpdate = () => {
            if (isTicking) {
                return;
            }
            isTicking = true;
            requestAnimationFrame(updateActiveStep);
        };

        const resetAndUpdate = () => {
            activeIndex = -1;
            scheduleUpdate();
        };

        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", resetAndUpdate, { passive: true });
        document.fonts?.ready.then(resetAndUpdate).catch(() => { });

        updateActiveStep();

        cleanupCallbacks.push(() => {
            window.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", resetAndUpdate);
            stepItems.forEach((el) => el.removeAttribute("data-sticky-steps-item-status"));
            stepVisuals.forEach((el) => el.removeAttribute("data-sticky-steps-item-status"));
        });
    });

    return () => cleanupCallbacks.forEach((fn) => fn());
};

// Optional convenience: auto-init when loaded in the browser.
const initGlobalOnce = () => {

    initLenis(); // ::white_check_mark:
    revealSnapBlocksOnScroll();

    // initHeroReveal(); // ::white_check_mark:
    //initLogoRevealLoader(); // ::white_check_mark:
    // pageTransition(); // ::white_check_mark:
    initTwostepScalingNavigation();  // ::white_check_mark:
    initCopyEmailClipboard();  // ::white_check_mark:

    //initScrollToTopOnLoad(initHeroReveal);

    initTextRevealOnScroll();

    has("[data-reveal-heading-text]") && initRevealHeadingText();

    // Initialize global scripts.
    // resetBlocks();
    revealSnapBlocks();

    // initSnapBlocks();
    initButtonCharacterStagger();
    initBunnyPlayerBasic();
    initLazyVideos();
    initRelatedPosts();
    initMarqueeScrollDirection();
    initStickyStepsBasic();

    // Xe();
    // initMaskTextScrollReveal();

    initTabSystem();
    initTabFooterSystem();
    initCustomCursor();
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
};

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGlobalOnce);
} else {
    initGlobalOnce();
}

window.addEventListener("load", () => ScrollTrigger.refresh());

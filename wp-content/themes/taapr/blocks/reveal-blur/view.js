/**
 * Reveal (front-end): al llegar el scroll, la banda nítida hace fade-in sobre la imagen borrosa.
 * Se carga solo en las páginas que usan el bloque (viewScript de block.json).
 */
(function () {
    'use strict';

    const REVEAL_AT = 0.4; // fracción visible de la sección para disparar el efecto
    const REPLAY = true; // true: vuelve a desenfocar al salir; false: se revela una sola vez

    const sections = document.querySelectorAll('.wp-block-taapr-reveal-blur');
    if (!sections.length || !('IntersectionObserver' in window)) {
        // Sin IntersectionObserver: mostrar todo ya revelado
        sections.forEach(function (el) {
            el.classList.add('is-revealed');
        });
        return;
    }

    const io = new IntersectionObserver(
        function (entries) {
            entries.forEach(function (entry) {
                const el = entry.target;
                if (entry.intersectionRatio >= REVEAL_AT) {
                    el.classList.add('is-revealed');
                    if (!REPLAY) io.unobserve(el);
                } else if (REPLAY && !entry.isIntersecting) {
                    el.classList.remove('is-revealed');
                }
            });
        },
        { threshold: [0, REVEAL_AT] }
    );

    sections.forEach(function (el) {
        io.observe(el);
    });
})();

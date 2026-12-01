/*
 * Justin Oliver — portfolio motion system
 * GSAP + ScrollTrigger, loaded from the pinned CDN version in each HTML page.
 * All content remains visible when JavaScript, the CDN, or motion preferences
 * prevent animations from running.
 */
(() => {
    'use strict';

    // PAGE-TO-PAGE TRANSITIONS — deliberately independent of GSAP/CDN loading.
    // This keeps navigation transitions working even if the animation library is unavailable.
    const transitionOverlay = document.querySelector('.page-transition-overlay');
    const transitionCurtain = transitionOverlay?.querySelector('.transition-panel');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const knownPagePattern = /\/(?:index|gallery|services|about|contact)\.html$/i;
    const pageLabels = {
        index: 'HOME',
        gallery: 'GALLERY',
        services: 'COMMISSIONS',
        about: 'ABOUT',
        contact: 'CONTACT'
    };
    let isNavigating = false;

    function setTransitionLabel(pathname) {
        if (!transitionOverlay) return;
        const filename = pathname.split('/').filter(Boolean).pop() || 'index.html';
        const pageKey = filename.replace(/\.html$/i, '').toLowerCase();
        const label = pageLabels[pageKey] || 'HOME';
        transitionOverlay.querySelectorAll('.transition-indicator').forEach((element) => {
            element.textContent = `— ${label} —`;
        });
    }

    function isLocalPageLink(anchor, destination) {
        if (destination.origin !== window.location.origin) return false;
        if (anchor.target && anchor.target.toLowerCase() !== '_self') return false;
        if (anchor.hasAttribute('download')) return false;
        if (!(knownPagePattern.test(destination.pathname) || destination.pathname.endsWith('/'))) return false;
        if (destination.pathname === window.location.pathname) return false;
        return true;
    }

    if (transitionOverlay) {
        setTransitionLabel(window.location.pathname);

        document.addEventListener('click', (event) => {
            if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            if (reducedMotionQuery.matches) return;

            const anchor = event.target.closest('a[href]');
            if (!anchor) return;

            let destination;
            try {
                destination = new URL(anchor.href, window.location.href);
            } catch (_) {
                return;
            }

            if (!isLocalPageLink(anchor, destination)) return;

            if (isNavigating) {
                event.preventDefault();
                return;
            }

            event.preventDefault();
            isNavigating = true;
            setTransitionLabel(destination.pathname);
            document.documentElement.classList.add('page-is-leaving');

            let navigated = false;
            const navigate = () => {
                if (navigated) return;
                navigated = true;
                window.location.assign(destination.href);
            };
            const onCoverFinished = (animationEvent) => {
                if (animationEvent.animationName !== 'portfolioCurtainCover') return;
                if (animationEvent.target !== transitionCurtain) return;
                transitionOverlay.removeEventListener('animationend', onCoverFinished);
                navigate();
            };

            transitionOverlay.addEventListener('animationend', onCoverFinished);
            // One continuous curtain covers the page in 340ms; this fallback
            // protects navigation if a browser throttles or omits animationend.
            window.setTimeout(navigate, 430);
        });

        // Clear the exit state if this document is restored from the back/forward cache.
        window.addEventListener('pageshow', (event) => {
            if (event.persisted) {
                isNavigating = false;
                document.documentElement.classList.remove('page-is-leaving');
            }
        });
    }

    const { gsap, ScrollTrigger } = window;

    // Progressive enhancement: never hide portfolio content if GSAP fails to load.
    // The CSS page transition above remains active without GSAP.
    if (!gsap || !ScrollTrigger) {
        document.documentElement.classList.add('motion-fallback');
        return;
    }

    if (reducedMotionQuery.matches) return;

    gsap.registerPlugin(ScrollTrigger);

    // Keep incoming-page animations from running invisibly under the curtain.
    // The curtain reveal lasts 500ms; resume the GSAP root when it has cleared.
    const shouldWaitForCurtain = Boolean(transitionCurtain) && !reducedMotionQuery.matches;
    if (shouldWaitForCurtain) gsap.globalTimeline.pause();

    const ease = 'power3.out';

    // A shared page entrance gives every page the same calm, intentional rhythm.
    const intro = gsap.timeline({ defaults: { ease } });

    if (document.querySelector('.sidebar')) {
        intro.from('.sidebar', {
            x: -32,
            autoAlpha: 0,
            duration: 0.85
        });

        intro.from('.brand', {
            y: 12,
            autoAlpha: 0,
            duration: 0.55
        }, '-=0.45');

        intro.from('.site-nav a', {
            x: -16,
            autoAlpha: 0,
            duration: 0.48,
            stagger: 0.075
        }, '-=0.36');

        intro.from('.sidebar-bottom', {
            y: 12,
            autoAlpha: 0,
            duration: 0.45
        }, '-=0.28');
    }

    intro.from('.main-panel .eyebrow', {
        y: 18,
        autoAlpha: 0,
        duration: 0.58
    }, 0.12);

    intro.from('.main-panel .page-heading', {
        y: 46,
        autoAlpha: 0,
        rotateX: -3,
        transformOrigin: '50% 100%',
        duration: 0.95
    }, '-=0.3');

    intro.from('.main-panel .page-lead', {
        y: 22,
        autoAlpha: 0,
        duration: 0.72
    }, '-=0.42');

    intro.from('.home-hero .hero-actions .button-link', {
        y: 14,
        autoAlpha: 0,
        duration: 0.55,
        stagger: 0.12
    }, '-=0.28');

    // Shared one-time reveal used for long-form sections and cards.
    function revealEach(selector, options = {}) {
        gsap.utils.toArray(selector).forEach((element, index) => {
            gsap.fromTo(element,
                {
                    autoAlpha: 0,
                    y: options.y ?? 42,
                    scale: options.scale ?? 0.97
                },
                {
                    autoAlpha: 1,
                    y: 0,
                    scale: 1,
                    duration: options.duration ?? 0.88,
                    delay: options.stagger ? (index % options.staggerColumns) * options.stagger : 0,
                    ease: options.ease ?? ease,
                    clearProps: 'transform,opacity,visibility',
                    scrollTrigger: {
                        trigger: element,
                        start: options.start ?? 'top 89%',
                        once: true
                    }
                }
            );
        });
    }

    // HOME — layered artwork entrance and a very restrained floating detail.
    if (document.querySelector('.home-visual')) {
        intro.from('.home-visual .main-art', {
            clipPath: 'inset(12% 8% 12% 8%)',
            scale: 1.08,
            autoAlpha: 0,
            duration: 1.25,
            ease: 'power2.out'
        }, '-=0.55');

        intro.from('.home-visual .art-inset', {
            y: 54,
            x: -12,
            rotation: 4,
            scale: 0.92,
            autoAlpha: 0,
            duration: 0.95
        }, '-=0.72');

        intro.from('.home-visual .art-note, .home-caption', {
            y: 12,
            autoAlpha: 0,
            duration: 0.55
        }, '-=0.42');

        gsap.to('.home-visual .art-inset', {
            y: -7,
            duration: 3.2,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            delay: 1.5
        });

        gsap.to('.home-visual .art-note', {
            y: -4,
            duration: 2.8,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            delay: 1.8
        });
    }

    // GALLERY — section headings and each artwork reveal only as it enters view.
    if (document.querySelector('.gallery-section')) {
        revealEach('.gallery-section-heading', { y: 24, scale: 1, duration: 0.72 });
        revealEach('.gallery-card', {
            y: 48,
            scale: 0.95,
            duration: 0.82,
            stagger: 0.075,
            staggerColumns: 3
        });

        document.querySelectorAll('.gallery-card img').forEach((image) => {
            const card = image.closest('.gallery-card');
            if (!card) return;

            card.addEventListener('mouseenter', () => {
                gsap.to(image, { scale: 1.045, duration: 0.65, ease: 'power2.out', overwrite: true });
            });
            card.addEventListener('mouseleave', () => {
                gsap.to(image, { scale: 1, duration: 0.7, ease: 'power2.out', overwrite: true });
            });
        });
    }

    // ABOUT — paragraphs arrive in sequence while the artist note enters from the side.
    if (document.querySelector('.about-layout')) {
        gsap.fromTo('.about-copy > p, .about-copy > .hero-actions',
            { autoAlpha: 0, y: 26 },
            {
                autoAlpha: 1,
                y: 0,
                duration: 0.78,
                stagger: 0.16,
                ease,
                clearProps: 'transform,opacity,visibility',
                scrollTrigger: { trigger: '.about-layout', start: 'top 82%', once: true }
            }
        );

        gsap.fromTo('.about-card',
            { autoAlpha: 0, x: 42, rotate: 1.5 },
            {
                autoAlpha: 1,
                x: 0,
                rotate: 0,
                duration: 1,
                ease,
                clearProps: 'transform,opacity,visibility',
                scrollTrigger: { trigger: '.about-layout', start: 'top 82%', once: true }
            }
        );

        gsap.from('.about-art', {
            clipPath: 'inset(10% 8% 10% 8%)',
            scale: 1.06,
            duration: 1.1,
            ease: 'power2.out',
            scrollTrigger: { trigger: '.about-art', start: 'top 88%', once: true }
        });
    }

    // COMMISSIONS — reveal the rate panel, sample portrait, policy cards and add-ons.
    if (document.querySelector('.commission-hero')) {
        gsap.fromTo('.price-panel',
            { autoAlpha: 0, x: -38 },
            {
                autoAlpha: 1,
                x: 0,
                duration: 0.95,
                ease,
                clearProps: 'transform,opacity,visibility',
                scrollTrigger: { trigger: '.commission-hero', start: 'top 84%', once: true }
            }
        );

        gsap.from('.commission-art', {
            autoAlpha: 0,
            y: 38,
            rotate: 1.5,
            duration: 1,
            ease,
            clearProps: 'transform,opacity,visibility',
            scrollTrigger: { trigger: '.commission-hero', start: 'top 84%', once: true }
        });

        revealEach('.payment-step', { y: 18, scale: 0.98, duration: 0.68, stagger: 0.12, staggerColumns: 2, start: 'top 94%' });
        revealEach('.detail-card', { y: 34, scale: 0.98, duration: 0.78, stagger: 0.08, staggerColumns: 2 });
        revealEach('.addon-card', { y: 28, scale: 0.97, duration: 0.78, stagger: 0.12, staggerColumns: 3 });
        revealEach('.commission-cta', { y: 34, scale: 0.99, duration: 0.88 });

        gsap.to('.commission-art img', {
            scale: 1.035,
            duration: 5,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            delay: 1.3
        });
    }

    // CONTACT — the message panel and inquiry note enter from opposite directions.
    if (document.querySelector('.contact-layout')) {
        gsap.fromTo('.contact-copy',
            { autoAlpha: 0, x: -34, y: 18 },
            {
                autoAlpha: 1,
                x: 0,
                y: 0,
                duration: 0.95,
                ease,
                clearProps: 'transform,opacity,visibility',
                scrollTrigger: { trigger: '.contact-layout', start: 'top 84%', once: true }
            }
        );

        gsap.fromTo('.contact-note',
            { autoAlpha: 0, x: 34, y: 18 },
            {
                autoAlpha: 1,
                x: 0,
                y: 0,
                duration: 0.95,
                delay: 0.12,
                ease,
                clearProps: 'transform,opacity,visibility',
                scrollTrigger: { trigger: '.contact-layout', start: 'top 84%', once: true }
            }
        );
    }

    // Footer fades in near the end of each page rather than appearing abruptly.
    revealEach('.site-footer', { y: 16, scale: 1, duration: 0.7, start: 'top 96%' });

    // Keep ScrollTrigger measurements accurate after image assets finish loading.
    window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });

    if (shouldWaitForCurtain) {
        let animationsResumed = false;
        const resumePageAnimations = () => {
            if (animationsResumed) return;
            animationsResumed = true;
            gsap.globalTimeline.resume();
        };
        transitionCurtain.addEventListener('animationend', (event) => {
            if (event.animationName === 'portfolioCurtainReveal') resumePageAnimations();
        }, { once: true });
        // Fallback if animationend is missed (e.g. a background tab is throttled).
        window.setTimeout(resumePageAnimations, 560);
    }
})();

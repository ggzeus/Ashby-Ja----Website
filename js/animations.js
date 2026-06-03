(function() {
    'use strict';

    function initScrollReveal() {
        const items = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
        if (!items.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.16,
            rootMargin: '0px 0px -60px 0px'
        });

        items.forEach((item) => observer.observe(item));
    }

    function initHeroTextReveal() {
        const title = document.getElementById('heroTitle');
        if (!title) return;

        const text = title.textContent.trim();
        title.textContent = '';

        text.split(' ').forEach((word, wordIndex, words) => {
            const wordSpan = document.createElement('span');
            wordSpan.style.display = 'inline-block';
            wordSpan.style.whiteSpace = 'nowrap';

            Array.from(word).forEach((char, charIndex) => {
                const span = document.createElement('span');
                span.className = 'char';
                span.textContent = char;
                span.style.transitionDelay = `${0.16 + ((wordIndex * 6) + charIndex) * 0.035}s`;
                wordSpan.appendChild(span);
            });

            title.appendChild(wordSpan);

            if (wordIndex < words.length - 1) {
                const space = document.createElement('span');
                space.className = 'char-space';
                title.appendChild(space);
            }
        });

        requestAnimationFrame(() => {
            title.querySelectorAll('.char').forEach((char) => char.classList.add('visible'));
        });
    }

    function initHeroParticles() {
        const container = document.getElementById('heroParticles');
        if (!container) return;

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) return;

        function spawnParticle() {
            const particle = document.createElement('span');
            const size = Math.random() * 8 + 4;

            particle.className = 'particle';
            particle.style.width = `${size}px`;
            particle.style.height = `${size}px`;
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.animationDuration = `${Math.random() * 4 + 5}s`;
            particle.style.animationDelay = `${Math.random() * 0.8}s`;

            container.appendChild(particle);
            particle.addEventListener('animationend', () => particle.remove());
        }

        for (let index = 0; index < 10; index += 1) {
            setTimeout(spawnParticle, index * 240);
        }

        window.setInterval(spawnParticle, 1200);
    }

    function initNavbarScroll() {
        const navbar = document.getElementById('navbar');
        if (!navbar) return;

        const updateState = () => navbar.classList.toggle('scrolled', window.scrollY > 32);
        updateState();
        window.addEventListener('scroll', updateState, { passive: true });
    }

    function closeMobileMenu() {
        const mobileMenu = document.getElementById('navMobile');
        const hamburger = document.getElementById('navHamburger');

        if (!mobileMenu?.classList.contains('open')) return;

        mobileMenu.classList.remove('open');
        hamburger?.classList.remove('active');
        document.body.classList.remove('no-scroll');
    }

    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach((link) => {
            link.addEventListener('click', (event) => {
                const hash = link.getAttribute('href');
                const target = document.querySelector(hash);
                if (!target) return;

                const controller = window.AshbyTransitionControls;
                const state = controller?.getState?.() || 'hero';

                if (state === 'playing' || state === 'returning') {
                    event.preventDefault();
                    return;
                }

                if (controller && state === 'hero' && hash !== '#hero') {
                    event.preventDefault();
                    closeMobileMenu();
                    controller.play(hash);
                    return;
                }

                if (controller && state === 'featured' && hash === '#hero') {
                    event.preventDefault();
                    closeMobileMenu();
                    controller.back();
                    return;
                }

                event.preventDefault();

                const offset = 88;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
                closeMobileMenu();
            });
        });
    }

    function initMobileMenu() {
        const hamburger = document.getElementById('navHamburger');
        const mobileMenu = document.getElementById('navMobile');
        if (!hamburger || !mobileMenu) return;

        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mobileMenu.classList.toggle('open');
            document.body.classList.toggle('no-scroll');
        });
    }

    function initPreloader() {
        const preloader = document.getElementById('preloader');
        if (!preloader) return;

        window.addEventListener('load', () => {
            window.setTimeout(() => {
                preloader.classList.add('hidden');
                window.setTimeout(() => preloader.remove(), 600);
            }, 700);
        });
    }

    function initParallax() {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) return;

        const nodes = document.querySelectorAll('[data-parallax]');
        if (!nodes.length) return;

        let latestY = window.scrollY;
        let ticking = false;

        const applyParallax = () => {
            ticking = false;
            nodes.forEach((node) => {
                const speed = Number(node.dataset.parallax || 0);
                node.style.transform = `translate3d(0, ${latestY * speed}px, 0)`;
            });
        };

        applyParallax();
        window.addEventListener('scroll', () => {
            latestY = window.scrollY;
            if (ticking) return;

            ticking = true;
            window.requestAnimationFrame(applyParallax);
        }, { passive: true });
    }

    function initTimelineLine() {
        const section = document.getElementById('historia');
        const line = document.getElementById('timelineLine');
        if (!section || !line) return;

        let ticking = false;

        const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

        const updateTimeline = () => {
            ticking = false;

            if (document.body.dataset.page === 'hero') {
                line.style.transform = 'translateX(-50%) scaleY(0)';
                return;
            }

            const rect = section.getBoundingClientRect();
            const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
            const start = viewportHeight * 0.84;
            const end = viewportHeight * 0.18;
            const distance = rect.height + start - end;
            const progress = distance > 0 ? clamp((start - rect.top) / distance, 0, 1) : 0;

            line.style.transform = `translateX(-50%) scaleY(${progress})`;
        };

        const requestUpdate = () => {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(updateTimeline);
        };

        updateTimeline();
        window.addEventListener('scroll', requestUpdate, { passive: true });
        window.addEventListener('resize', requestUpdate, { passive: true });
        window.addEventListener('hashchange', requestUpdate);
    }

    function initBeerTransitionVideo() {
        const hero = document.getElementById('hero');
        const heroPage = document.getElementById('heroPage');
        const contentPage = document.getElementById('contentPage');
        const featured = document.getElementById('cervejas');
        const section = document.getElementById('beerTransition');
        const video = document.getElementById('beerTransitionVideo');
        const trigger = document.getElementById('heroTransitionTrigger');
        const backButton = document.getElementById('featuredReturnButton');
        if (!hero || !heroPage || !contentPage || !featured || !section || !video || !trigger || !backButton) return;

        const navOffset = 88;
        const playbackRate = 3;
        const fadeDuration = 260;
        const redirectDelay = 2500;
        const contentSectionTargets = new Set(['#cervejas', '#experiencia', '#historia', '#cardapio', '#avaliacoes', '#localizacao', '#reserva']);

        let mode = 'hero';
        let duration = 0;
        let hasLoadedVideo = false;
        let pendingTarget = '#cervejas';
        let touchStartY = 0;
        let redirectTimeoutId = 0;
        let cleanupTimeoutId = 0;
        let transitionToken = 0;

        const setMode = (nextMode) => {
            mode = nextMode;
            document.body.dataset.gatewayState = nextMode;
        };

        const setPage = (page) => {
            document.body.dataset.page = page;
            setMode(page === 'content' ? 'featured' : 'hero');
        };

        const activatePreload = () => {
            if (hasLoadedVideo) return;

            hasLoadedVideo = true;
            video.preload = 'auto';
            video.load();
        };

        const syncDuration = () => {
            duration = Number.isFinite(video.duration) ? video.duration : 0;
            video.pause();
            video.currentTime = 0;
            video.playbackRate = playbackRate;
            video.defaultPlaybackRate = playbackRate;
        };

        if (video.readyState >= 1) {
            syncDuration();
        } else {
            video.addEventListener('loadedmetadata', syncDuration, { once: true });
        }

        const setHashForTarget = (selector) => {
            if (selector === '#hero') {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
                return;
            }

            window.history.replaceState(null, '', selector);
        };

        const cleanupTransitionVisual = (token) => {
            if (token !== transitionToken) return;

            section.style.setProperty('--beer-transition-opacity', '0');
            window.setTimeout(() => {
                if (token !== transitionToken) return;
                section.classList.remove('is-visible');
                video.pause();
                video.currentTime = 0;
            }, fadeDuration);
        };

        const completeTransition = (token) => {
            if (token !== transitionToken) return;

            const target = document.querySelector(pendingTarget) || featured;
            window.clearTimeout(redirectTimeoutId);
            document.body.classList.remove('no-scroll');
            setPage(pendingTarget === '#hero' ? 'hero' : 'content');
            setHashForTarget(pendingTarget);

            if (pendingTarget === '#hero') {
                window.scrollTo({ top: 0, behavior: 'auto' });
                return;
            }

            const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
            window.scrollTo({ top: Math.max(top, 0), behavior: 'auto' });
        };

        const play = (targetSelector = '#cervejas') => {
            if (mode === 'playing') return;

            pendingTarget = targetSelector;
            activatePreload();
            transitionToken += 1;
            const currentToken = transitionToken;

            const startPlayback = () => {
                if (currentToken !== transitionToken) return;

                video.pause();
                video.currentTime = 0;
                video.playbackRate = playbackRate;
                video.defaultPlaybackRate = playbackRate;
                video.loop = false;
                section.classList.add('is-visible');
                section.style.setProperty('--beer-transition-opacity', '1');
                document.body.classList.add('no-scroll');
                setMode('playing');
                window.clearTimeout(redirectTimeoutId);
                window.clearTimeout(cleanupTimeoutId);

                const playPromise = video.play();
                if (playPromise?.catch) {
                    playPromise.catch(() => {
                        if (currentToken !== transitionToken) return;
                        window.clearTimeout(redirectTimeoutId);
                        window.clearTimeout(cleanupTimeoutId);
                        section.classList.remove('is-visible');
                        section.style.setProperty('--beer-transition-opacity', '0');
                        document.body.classList.remove('no-scroll');
                        setPage(pendingTarget === '#hero' ? 'hero' : 'content');
                        setHashForTarget(pendingTarget);

                        if (pendingTarget === '#hero') {
                            window.scrollTo({ top: 0, behavior: 'auto' });
                            return;
                        }

                        const fallbackTarget = document.querySelector(pendingTarget) || featured;
                        const top = fallbackTarget.getBoundingClientRect().top + window.scrollY - navOffset;
                        window.scrollTo({ top: Math.max(top, 0), behavior: 'auto' });
                    });
                }

                redirectTimeoutId = window.setTimeout(() => {
                    completeTransition(currentToken);
                }, redirectDelay);

                if (duration) {
                    cleanupTimeoutId = window.setTimeout(() => {
                        cleanupTransitionVisual(currentToken);
                    }, Math.max(redirectDelay + 200, ((duration / playbackRate) * 1000) + 180));
                }
            };

            if (duration && video.readyState >= 2) {
                startPlayback();
                return;
            }

            video.addEventListener('loadeddata', startPlayback, { once: true });
        };

        const back = () => {
            if (mode === 'playing') return;
            play('#hero');
        };

        const shouldBlockDirection = (direction) => {
            if (mode === 'playing') return true;
            if (document.body.dataset.page === 'content' && direction < 0 && window.scrollY <= 2) return true;
            return false;
        };

        const onWheel = (event) => {
            if (!shouldBlockDirection(event.deltaY)) return;
            event.preventDefault();
        };

        const onTouchStart = (event) => {
            touchStartY = event.touches[0]?.clientY || 0;
        };

        const onTouchMove = (event) => {
            const currentY = event.touches[0]?.clientY || 0;
            const direction = touchStartY - currentY;

            if (shouldBlockDirection(direction)) {
                event.preventDefault();
            }

            touchStartY = currentY;
        };

        const onKeyDown = (event) => {
            const downKeys = ['ArrowDown', 'PageDown', 'End', ' '];
            const upKeys = ['ArrowUp', 'PageUp', 'Home'];
            const direction = downKeys.includes(event.key)
                ? 1
                : upKeys.includes(event.key)
                    ? -1
                    : 0;

            if (!direction || !shouldBlockDirection(direction)) return;
            event.preventDefault();
        };

        trigger.addEventListener('mouseenter', activatePreload, { passive: true });
        trigger.addEventListener('focus', activatePreload, { passive: true });
        trigger.addEventListener('click', () => play('#cervejas'));
        backButton.addEventListener('click', back);
        video.addEventListener('ended', () => cleanupTransitionVisual(transitionToken));

        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('touchstart', onTouchStart, { passive: true });
        window.addEventListener('touchmove', onTouchMove, { passive: false });
        window.addEventListener('keydown', onKeyDown);

        const syncPageFromLocation = () => {
            const hash = window.location.hash;
            if (!hash || hash === '#hero') {
                setPage('hero');
                window.scrollTo({ top: 0, behavior: 'auto' });
                return;
            }

            setPage('content');
            const target = document.querySelector(hash);
            if (!target) {
                window.scrollTo({ top: 0, behavior: 'auto' });
                return;
            }

            const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
            window.scrollTo({ top: Math.max(top, 0), behavior: 'auto' });
        };

        window.addEventListener('hashchange', syncPageFromLocation);
        window.addEventListener('resize', () => {
            if (document.body.dataset.page === 'hero') {
                window.scrollTo({ top: 0, behavior: 'auto' });
            }
        }, { passive: true });

        syncPageFromLocation();

        window.AshbyTransitionControls = {
            back,
            getState: () => mode,
            play,
            showContent: (selector = '#cervejas') => play(contentSectionTargets.has(selector) ? selector : '#cervejas')
        };
    }

    window.AshbyAnimations = {
        init() {
            initPreloader();
            initScrollReveal();
            initHeroTextReveal();
            initHeroParticles();
            initNavbarScroll();
            initMobileMenu();
            initParallax();
            initBeerTransitionVideo();
            initTimelineLine();
            initSmoothScroll();
        }
    };
})();

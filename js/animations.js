/* ============================================
   ASHBY EXPRESS JAÚ — Animation Engine
   ============================================ */

(function() {
    'use strict';

    // === Scroll Reveal (IntersectionObserver) ===
    function initScrollReveal() {
        const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
        if (!els.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    // Keep observing for stagger parent re-triggers if needed
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

        els.forEach(el => observer.observe(el));
    }

    // === Hero Text Split Animation ===
    function initHeroTextReveal() {
        const title = document.getElementById('heroTitle');
        if (!title) return;

        const text = title.textContent;
        title.textContent = '';
        title.style.opacity = '1';

        const words = text.split(' ');
        words.forEach((word, wi) => {
            const wordSpan = document.createElement('span');
            wordSpan.style.display = 'inline-block';
            wordSpan.style.whiteSpace = 'nowrap';

            word.split('').forEach((char, ci) => {
                const span = document.createElement('span');
                span.className = 'char';
                span.textContent = char;
                span.style.transitionDelay = `${(wi * 5 + ci) * 50 + 400}ms`;
                wordSpan.appendChild(span);
            });

            title.appendChild(wordSpan);
            if (wi < words.length - 1) {
                const space = document.createElement('span');
                space.className = 'char-space';
                title.appendChild(space);
            }
        });

        // Trigger after a short delay
        requestAnimationFrame(() => {
            setTimeout(() => {
                title.querySelectorAll('.char').forEach(c => c.classList.add('visible'));
            }, 200);
        });
    }

    // === Parallax on Hero Background ===
    function initParallax() {
        const bgImg = document.getElementById('heroBgImg');
        if (!bgImg) return;

        let ticking = false;
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    const scrollY = window.scrollY;
                    const heroH = window.innerHeight;
                    if (scrollY < heroH) {
                        bgImg.style.transform = `scale(1.1) translateY(${scrollY * 0.3}px)`;
                    }
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });
    }

    // === Hero Bubble Particles ===
    function initParticles() {
        const container = document.getElementById('heroParticles');
        if (!container) return;

        function createParticle() {
            const p = document.createElement('div');
            p.className = 'particle';
            const size = Math.random() * 8 + 3;
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            p.style.left = Math.random() * 100 + '%';
            p.style.animationDuration = (Math.random() * 8 + 6) + 's';
            p.style.animationDelay = Math.random() * 2 + 's';
            container.appendChild(p);

            p.addEventListener('animationend', () => p.remove());
        }

        // Initial burst
        for (let i = 0; i < 12; i++) {
            setTimeout(() => createParticle(), i * 300);
        }
        // Continuous
        setInterval(createParticle, 1500);
    }

    // === Navbar Scroll Effect ===
    function initNavbarScroll() {
        const navbar = document.getElementById('navbar');
        if (!navbar) return;

        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 60);
        }, { passive: true });
    }

    // === Timeline Line Growth ===
    function initTimelineLine() {
        const timeline = document.getElementById('timeline');
        const line = document.getElementById('timelineLine');
        if (!timeline || !line) return;

        window.addEventListener('scroll', () => {
            const rect = timeline.getBoundingClientRect();
            const timelineTop = rect.top;
            const timelineH = rect.height;
            const windowH = window.innerHeight;

            if (timelineTop < windowH && timelineTop + timelineH > 0) {
                const progress = Math.min(1, Math.max(0, (windowH - timelineTop) / (timelineH + windowH * 0.5)));
                line.style.height = (progress * 100) + '%';
            }
        }, { passive: true });
    }

    // === Smooth Scroll for Anchor Links ===
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(a => {
            a.addEventListener('click', (e) => {
                const target = document.querySelector(a.getAttribute('href'));
                if (target) {
                    e.preventDefault();
                    const offset = 80;
                    const y = target.getBoundingClientRect().top + window.scrollY - offset;
                    window.scrollTo({ top: y, behavior: 'smooth' });

                    // Close mobile menu if open
                    const mobile = document.getElementById('navMobile');
                    const hamburger = document.getElementById('navHamburger');
                    if (mobile && mobile.classList.contains('open')) {
                        mobile.classList.remove('open');
                        hamburger.classList.remove('active');
                        document.body.classList.remove('no-scroll');
                    }
                }
            });
        });
    }

    // === Mobile Menu Toggle ===
    function initMobileMenu() {
        const hamburger = document.getElementById('navHamburger');
        const mobile = document.getElementById('navMobile');
        if (!hamburger || !mobile) return;

        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            mobile.classList.toggle('open');
            document.body.classList.toggle('no-scroll');
        });
    }

    // === Preloader ===
    function initPreloader() {
        const preloader = document.getElementById('preloader');
        if (!preloader) return;

        window.addEventListener('load', () => {
            setTimeout(() => {
                preloader.classList.add('hidden');
                setTimeout(() => preloader.remove(), 600);
            }, 800);
        });
    }

    // === Initialize All Animations ===
    window.AshbyAnimations = {
        init() {
            initPreloader();
            initNavbarScroll();
            initHeroTextReveal();
            initParallax();
            initParticles();
            initScrollReveal();
            initTimelineLine();
            initSmoothScroll();
            initMobileMenu();
        }
    };
})();

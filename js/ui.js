/**
 * ============================================================================
 * AURORA PORTFOLIO — UI & INTERACTIONS MODULE (js/ui.js)
 * ============================================================================
 * Handles theme switching, mobile navigation drawer, active scroll spy,
 * reveal animations, cursor-following glow, subtle parallax, and particles.
 * ============================================================================
 */

(function (global) {
    "use strict";

    const THEME_STORAGE_KEY = "aurora-portfolio-theme";
    const THEMES = [
        { id: "light", label: "Light", icon: "☀", color: "#f5f7fb" },
        { id: "dark", label: "Dark", icon: "☾", color: "#06080f" },
        { id: "ocean", label: "Ocean", icon: "◈", color: "#04151f" },
        { id: "sunset", label: "Sunset", icon: "✦", color: "#140b18" }
    ];
    const prefersReducedMotion = () =>
        Boolean(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);

    /* ------------------------------------------------------------------------
       0. SMOOTH INTRO PRELOADER (< 3s)
       ------------------------------------------------------------------------ */
    function initPreloader() {
        const preloader = document.getElementById("site-preloader");
        if (!preloader) return;

        const introKey = "aurora-portfolio-intro-seen";
        let alreadySeen = false;
        try {
            alreadySeen = global.localStorage.getItem(introKey) === "1";
        } catch (error) {}

        if (alreadySeen) {
            preloader.classList.add("hidden");
            observeReveals(document);
            return;
        }

        try {
            global.localStorage.setItem(introKey, "1");
        } catch (error) {}

        // Start the intro only after the document and its assets have loaded.
        // Keep the page covered during the animation, then reveal it smoothly.
        const startIntro = () => {
            preloader.classList.add("intro-playing");
            const delay = prefersReducedMotion() ? 0 : 2100;
            global.setTimeout(() => {
                preloader.classList.add("hidden");
                observeReveals(document);
            }, delay);
        };

        if (document.readyState === "complete") {
            startIntro();
        } else {
            global.addEventListener("load", startIntro, { once: true });
        }
    }

    /* ------------------------------------------------------------------------
       1. THEME SWITCHER (LIGHT / DARK / OCEAN / SUNSET)
       ------------------------------------------------------------------------ */
    function applyTheme(themeId) {
        const themeObj = THEMES.find((t) => t.id === themeId) || THEMES[0];
        document.documentElement.setAttribute("data-theme", themeObj.id);

        const themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (themeColorMeta) {
            themeColorMeta.setAttribute("content", themeObj.color);
        }

        const iconEl = document.getElementById("theme-icon");
        const labelEl = document.getElementById("theme-label");
        if (iconEl) iconEl.textContent = themeObj.icon;
        if (labelEl) labelEl.textContent = themeObj.label;

        const toggleBtn = document.getElementById("theme-toggle");
        if (toggleBtn) {
            toggleBtn.setAttribute("aria-label", `Current theme: ${themeObj.label}. Click to switch theme.`);
        }

        // Do not reload the embedded PDF on every theme switch.
        // Reassigning the PDF object can steal focus and jump the page to #cv.
    }

    function initThemeToggle() {
        let savedTheme = "light";
        try {
            const stored = global.localStorage.getItem(THEME_STORAGE_KEY);
            if (THEMES.some((t) => t.id === stored)) {
                savedTheme = stored;
            }
        } catch {
            savedTheme = "light";
        }

        applyTheme(savedTheme);

        const toggleBtn = document.getElementById("theme-toggle");
        if (!toggleBtn) return;

        toggleBtn.addEventListener("click", () => {
            const current = document.documentElement.getAttribute("data-theme") || "light";
            const idx = THEMES.findIndex((t) => t.id === current);
            const next = THEMES[(idx + 1) % THEMES.length].id;
            applyTheme(next);
            try {
                global.localStorage.setItem(THEME_STORAGE_KEY, next);
            } catch {
                // Ignore storage restrictions
            }
        });
    }

    /* ------------------------------------------------------------------------
       2. MOBILE NAVIGATION DRAWER
       ------------------------------------------------------------------------ */
    function initMobileNav() {
        const toggleBtn = document.getElementById("mobile-menu-toggle");
        const drawer = document.getElementById("mobile-drawer");
        if (!toggleBtn || !drawer) return;

        function setDrawerState(isOpen) {
            drawer.classList.toggle("open", isOpen);
            drawer.setAttribute("aria-hidden", isOpen ? "false" : "true");
            toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
            toggleBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
        }

        toggleBtn.addEventListener("click", () => {
            const isOpen = !drawer.classList.contains("open");
            setDrawerState(isOpen);
        });

        drawer.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => setDrawerState(false));
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && drawer.classList.contains("open")) {
                setDrawerState(false);
                toggleBtn.focus();
            }
        });

        global.addEventListener("resize", () => {
            if (global.innerWidth > 900 && drawer.classList.contains("open")) {
                setDrawerState(false);
            }
        });
    }

    /* ------------------------------------------------------------------------
       3. ACTIVE NAVIGATION SCROLL SPY & BACK TO TOP
       ------------------------------------------------------------------------ */
    function initNavigationSpy() {
        const navLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));
        const sections = navLinks
            .map((link) => {
                const targetId = link.getAttribute("href");
                return targetId && targetId.startsWith("#") ? document.querySelector(targetId) : null;
            })
            .filter(Boolean);

        if (sections.length > 0 && "IntersectionObserver" in global) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        const id = `#${entry.target.id}`;
                        navLinks.forEach((link) => {
                            link.classList.toggle("active", link.getAttribute("href") === id);
                        });
                    });
                },
                {
                    rootMargin: "-35% 0px -55% 0px",
                    threshold: 0
                }
            );

            sections.forEach((section) => observer.observe(section));
        }

        const backToTopBtn = document.getElementById("back-to-top");
        const floatingTopBtn = document.getElementById("floating-top-btn");
        const scrollTopHandler = () => {
            global.scrollTo({
                top: 0,
                behavior: prefersReducedMotion() ? "auto" : "smooth"
            });
        };
        if (backToTopBtn) backToTopBtn.addEventListener("click", scrollTopHandler);
        if (floatingTopBtn) {
            floatingTopBtn.addEventListener("click", scrollTopHandler);
            const toggleFloating = () => {
                floatingTopBtn.classList.toggle("visible", (global.scrollY || 0) > 320);
            };
            toggleFloating();
            global.addEventListener("scroll", toggleFloating, { passive: true });
        }

        document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
            anchor.addEventListener("click", (event) => {
                const targetId = anchor.getAttribute("href");
                if (!targetId || targetId === "#") return;
                const targetEl = document.querySelector(targetId);
                if (!targetEl) return;
                event.preventDefault();
                targetEl.scrollIntoView({
                    behavior: prefersReducedMotion() ? "auto" : "smooth",
                    block: "start"
                });
            });
        });
    }

    /* ------------------------------------------------------------------------
       3B. SMOOTH SCROLL PROGRESS BAR
       ------------------------------------------------------------------------ */
    function initScrollProgress() {
        const progressEl = document.getElementById("scroll-progress");
        if (!progressEl) return;

        let ticking = false;

        function updateProgress() {
            const docHeight = document.documentElement.scrollHeight - global.innerHeight;
            const ratio = docHeight > 0 ? Math.min(Math.max((global.scrollY || 0) / docHeight, 0), 1) : 0;
            progressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
            ticking = false;
        }

        updateProgress();
        global.addEventListener(
            "scroll",
            () => {
                if (!ticking) {
                    global.requestAnimationFrame(updateProgress);
                    ticking = true;
                }
            },
            { passive: true }
        );
    }

    /* ------------------------------------------------------------------------
       4. SCROLL-TRIGGERED REVEALS (STATIC & DYNAMIC STAGGER)
       ------------------------------------------------------------------------ */
    let revealObserver = null;

    function observeReveals(root = document) {
        const targets = root.querySelectorAll(".reveal, .reveal-item, .reveal-pill");
        if (targets.length === 0) return;

        if (prefersReducedMotion()) {
            targets.forEach((el) => el.classList.add("is-visible"));
            return;
        }

        if ("IntersectionObserver" in global && !revealObserver) {
            revealObserver = new IntersectionObserver(
                (entries, obs) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add("is-visible");
                            obs.unobserve(entry.target);
                        }
                    });
                },
                {
                    threshold: 0.05,
                    rootMargin: "0px 0px -20px 0px"
                }
            );
        }

        let staggerIndex = 0;
        targets.forEach((el) => {
            if (el.classList.contains("is-visible")) return;
            const rect = el.getBoundingClientRect();
            if (rect.top < global.innerHeight * 0.86 && rect.bottom > 0) {
                el.classList.add("is-visible");
                return;
            }
            if (el.classList.contains("reveal-item") && !el.style.getPropertyValue("--reveal-delay")) {
                el.style.setProperty("--reveal-delay", `${Math.min((staggerIndex % 6) * 85, 425)}ms`);
                staggerIndex += 1;
            }
            if (revealObserver) {
                revealObserver.observe(el);
            }
        });
    }

    function initScrollReveals() {
        observeReveals(document);

        // Scroll fallback so elements always reveal smoothly on every mobile & PC browser
        let scrollCheckTicking = false;
        global.addEventListener(
            "scroll",
            () => {
                if (scrollCheckTicking) return;
                scrollCheckTicking = true;
                global.requestAnimationFrame(() => {
                    document.querySelectorAll(".reveal:not(.is-visible), .reveal-item:not(.is-visible), .reveal-pill:not(.is-visible)").forEach((el) => {
                        const rect = el.getBoundingClientRect();
                        if (rect.top < global.innerHeight * 0.94 && rect.bottom > 0) {
                            el.classList.add("is-visible");
                        }
                    });
                    scrollCheckTicking = false;
                });
            },
            { passive: true }
        );
    }

    /* ------------------------------------------------------------------------
       5. DESKTOP CURSOR-FOLLOWING AMBIENT GLOW
       ------------------------------------------------------------------------ */
    function initCursorGlow() {
        const glowEl = document.getElementById("cursor-glow");
        if (!glowEl || prefersReducedMotion()) return;
        if (global.matchMedia && !global.matchMedia("(pointer: fine)").matches) return;

        let targetX = 0;
        let targetY = 0;
        let rafId = null;

        function updatePosition() {
            glowEl.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
            rafId = null;
        }

        document.addEventListener(
            "pointermove",
            (event) => {
                targetX = event.clientX;
                targetY = event.clientY;
                if (!glowEl.classList.contains("active")) {
                    glowEl.classList.add("active");
                }
                if (!rafId) {
                    rafId = global.requestAnimationFrame(updatePosition);
                }
            },
            { passive: true }
        );

        document.addEventListener("pointerleave", () => {
            glowEl.classList.remove("active");
        });
    }

    /* ------------------------------------------------------------------------
       6. SUBTLE SCROLL PARALLAX
       ------------------------------------------------------------------------ */
    function initParallax() {
        const targets = Array.from(document.querySelectorAll("[data-parallax]"));
        if (targets.length === 0 || prefersReducedMotion()) return;

        let ticking = false;

        function update() {
            const scrollY = global.scrollY || 0;
            targets.forEach((el) => {
                const factor = parseFloat(el.getAttribute("data-parallax")) || 0.05;
                const offset = Math.min(scrollY * factor, 42);
                el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
            });
            ticking = false;
        }

        global.addEventListener(
            "scroll",
            () => {
                if (!ticking) {
                    global.requestAnimationFrame(update);
                    ticking = true;
                }
            },
            { passive: true }
        );
    }

    /* ------------------------------------------------------------------------
       7. TWINKLING AURORA PARTICLES CANVAS (PC & MOBILE)
       ------------------------------------------------------------------------ */
    function initAuroraParticles() {
        const canvas = document.getElementById("aurora-particles");
        if (!canvas || prefersReducedMotion()) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const particleCount = global.innerWidth < 640 ? 28 : 48;
        let width = 0;
        let height = 0;
        let rafId = null;

        const particles = Array.from({ length: particleCount }, () => ({
            x: Math.random(),
            y: Math.random(),
            r: 1.2 + Math.random() * 2.1,
            vx: (Math.random() - 0.5) * 0.00026,
            vy: (Math.random() - 0.5) * 0.00026,
            hue: Math.random() > 0.5 ? "34, 211, 238" : "139, 92, 246",
            phase: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.028 + Math.random() * 0.045
        }));

        function resize() {
            const rect = canvas.parentElement.getBoundingClientRect();
            const dpr = Math.min(global.devicePixelRatio || 1, 2);
            width = rect.width;
            height = rect.height;
            canvas.width = Math.max(1, Math.floor(width * dpr));
            canvas.height = Math.max(1, Math.floor(height * dpr));
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function draw() {
            ctx.clearRect(0, 0, width, height);
            for (const p of particles) {
                p.x += p.vx;
                p.y += p.vy;
                p.phase += p.twinkleSpeed;
                if (p.x < 0) p.x = 1;
                if (p.x > 1) p.x = 0;
                if (p.y < 0) p.y = 1;
                if (p.y > 1) p.y = 0;

                const twinkleAlpha = 0.14 + 0.76 * (0.5 + 0.5 * Math.sin(p.phase));
                const px = p.x * width;
                const py = p.y * height;

                ctx.beginPath();
                ctx.arc(px, py, p.r * 2.1, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.hue}, ${(twinkleAlpha * 0.22).toFixed(3)})`;
                ctx.fill();

                ctx.beginPath();
                ctx.arc(px, py, p.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${p.hue}, ${twinkleAlpha.toFixed(3)})`;
                ctx.fill();
            }
            rafId = global.requestAnimationFrame(draw);
        }

        resize();
        draw();

        global.addEventListener("resize", resize, { passive: true });
        document.addEventListener("visibilitychange", () => {
            if (document.hidden && rafId) {
                global.cancelAnimationFrame(rafId);
                rafId = null;
            } else if (!document.hidden && !rafId) {
                draw();
            }
        });
    }

    function initUI() {
        initThemeToggle();
        initPreloader();
        initMobileNav();
        initNavigationSpy();
        initScrollProgress();
        initScrollReveals();
        initCursorGlow();
        initParallax();
        initAuroraParticles();
    }

    global.AuroraUI = {
        init: initUI,
        observeReveals
    };
})(window);

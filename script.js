// ---------------------------script for light mode toggle---------------------------
document.addEventListener("DOMContentLoaded", () => {
    window.scrollTo(0, 0);


    // --------------------------- Theme Toggle (Light / Dark Mode) ---------------------------
    const themeToggleBtn = document.getElementById("theme-toggle") || document.querySelector(".mode-change a");
    const modeToggleIcon = document.querySelector(".mode-change i");
    const modeTooltip = document.querySelector(".mode-change .tooltip");

    function applyTheme(theme) {
        const isLight = theme === "light";
        if (isLight) {
            document.body.classList.add("light-mode");
            document.documentElement.classList.add("light-mode");
            if (modeToggleIcon) {
                modeToggleIcon.classList.remove("fa-sun");
                modeToggleIcon.classList.add("fa-moon");
            }
            if (modeTooltip) {
                modeTooltip.textContent = "Switch to Dark Mode";
            }
        } else {
            document.body.classList.remove("light-mode");
            document.documentElement.classList.remove("light-mode");
            if (modeToggleIcon) {
                modeToggleIcon.classList.remove("fa-moon");
                modeToggleIcon.classList.add("fa-sun");
            }
            if (modeTooltip) {
                modeTooltip.textContent = "Switch to Light Mode";
            }
        }

        // In light mode, the workstation desk lamp is turned off by default
        const heroVisual = document.getElementById("hero-visual");
        if (heroVisual) {
            if (isLight) {
                heroVisual.classList.add("lamp-off");
                heroVisual.classList.remove("lamp-on");
            } else {
                heroVisual.classList.remove("lamp-off");
                heroVisual.classList.remove("lamp-on");
            }
        }
    }

    // Determine initial theme (default to light mode unless dark is explicitly saved)
    const savedTheme = localStorage.getItem("theme");
    const initialTheme = savedTheme === "dark" ? "dark" : "light";
    applyTheme(initialTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const currentIsLight = document.body.classList.contains("light-mode") || document.documentElement.classList.contains("light-mode");
            const newTheme = currentIsLight ? "dark" : "light";
            applyTheme(newTheme);
            localStorage.setItem("theme", newTheme);
        });
    }

    if (window.matchMedia) {
        window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", (e) => {
            if (!localStorage.getItem("theme")) {
                applyTheme(e.matches ? "light" : "dark");
            }
        });
    }
});


// --------------------------go to top ----------------------------
document.addEventListener("DOMContentLoaded", () => {
    const goToTopButton = document.getElementById("go-to-top");
    const footer = document.querySelector("footer");

    if (goToTopButton && footer) {
        // Detect when the footer is visible in the viewport
        window.onscroll = function () {
            const footerPosition = footer.getBoundingClientRect();
            const isFooterVisible = footerPosition.top <= window.innerHeight && footerPosition.bottom >= 0;

            if (isFooterVisible) {
                goToTopButton.style.display = "flex";
            } else {
                goToTopButton.style.display = "none";
            }
        };

        // Scroll to Top Functionality
        goToTopButton.onclick = function () {
            window.scrollTo({ top: 0, behavior: "smooth" });
        };
    } else {
        console.error("Go to Top button or footer not found in the DOM.");
    }
});


// ------------------------------ dynamic navbar color and scroll indicator in home page ---------------------------------

document.addEventListener('DOMContentLoaded', () => {
    // Get all sections and nav links
    const header = document.querySelector('.header');
    const sections = document.querySelectorAll('section, footer#contact');
    const navLinks = document.querySelectorAll('.nav-link');

    let isHeaderScrolled = false;

    // Check and toggle header .scrolled state on scroll
    function checkHeaderScroll() {
        if (!header) return;
        const scrolled = window.scrollY > 30;
        if (scrolled !== isHeaderScrolled) {
            isHeaderScrolled = scrolled;
            header.classList.toggle('scrolled', scrolled);
        }
    }

    // --------------------------- Mobile Navigation Drawer ---------------------------
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navbar = document.querySelector('.navbar');

    function closeMobileMenu() {
        if (!navbar || !mobileMenuToggle) return;
        navbar.classList.remove('active');
        mobileMenuToggle.setAttribute('aria-expanded', 'false');
        mobileMenuToggle.setAttribute('aria-label', 'Open navigation menu');
        const icon = mobileMenuToggle.querySelector('i');
        if (icon) {
            icon.classList.remove('fa-xmark');
            icon.classList.add('fa-bars');
        }
    }

    function toggleMobileMenu() {
        if (!navbar || !mobileMenuToggle) return;
        const isActive = navbar.classList.toggle('active');
        mobileMenuToggle.setAttribute('aria-expanded', String(isActive));
        mobileMenuToggle.setAttribute('aria-label', isActive ? 'Close navigation menu' : 'Open navigation menu');
        const icon = mobileMenuToggle.querySelector('i');
        if (icon) {
            if (isActive) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-xmark');
            } else {
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            }
        }
    }

    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMobileMenu();
        });
    }

    // Close when clicking outside header/navbar
    document.addEventListener('click', (e) => {
        if (navbar && navbar.classList.contains('active')) {
            if (!navbar.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                closeMobileMenu();
            }
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && navbar && navbar.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    // Close on viewport resize to desktop
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && navbar && navbar.classList.contains('active')) {
            closeMobileMenu();
        }
    });

    // Function to update active nav link
    const updateActiveLink = (id) => {
        navLinks.forEach(link => {
            const matches = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('active', matches);
        });
    };

    // Function to check which section is in view
    const handleScroll = () => {
        checkHeaderScroll();

        let currentSection = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            const scrollPosition = window.scrollY;
            
            // Add some offset for better UX
            if (scrollPosition >= (sectionTop - sectionHeight/3)) {
                currentSection = section.getAttribute('id');
            }
        });
        
        if (currentSection) {
            updateActiveLink(currentSection);
        }
    };

    // Handle click events for smooth scrolling & auto-close mobile drawer
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            closeMobileMenu();
            const href = link.getAttribute('href');
            if (!href || !href.startsWith('#')) return; // Allow normal navigation for external or file links (e.g. resume)
            e.preventDefault();
            
            const targetId = href.substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth'
                });
                
                // Update active state
                updateActiveLink(targetId);
            }
        });
    });

    // Add scroll event listener
    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Call handleScroll initially to set active state on page load
    checkHeaderScroll();
    handleScroll();

    // Intersection observer for section tracking
    const observerOptions = {
        threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                updateActiveLink(entry.target.id);
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        observer.observe(section);
    });
});



// ---------------------------------- for about me tabs --------------------------------------
document.addEventListener('DOMContentLoaded', function() {
    const tabs = document.querySelectorAll('.tab');
    
    const experienceContent = `
        <div class="experience-content active">
            <div class="timeline-item">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                    <div class="timeline-header">
                        <span class="experience-title">Software Engineer Fellowship</span>
                        <span class="experience-date">Apr 2026 – Jul 2026</span>
                    </div>
                    <div class="experience-company"><i class="fa-solid fa-building-columns"></i> Nepal Clearing House Limited</div>
                </div>
            </div>

            <div class="timeline-item">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                    <div class="timeline-header">
                        <span class="experience-title">Machine Learning Engineer</span>
                        <span class="experience-date">Jul 2025 – Sep 2025</span>
                    </div>
                    <div class="experience-company"><i class="fa-solid fa-building"></i> NextWave AI</div>
                </div>
            </div>

            <div class="timeline-item">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                    <div class="timeline-header">
                        <span class="experience-title">ML Intern (Team Lead)</span>
                        <span class="experience-date">May 2025 – Jun 2025</span>
                    </div>
                    <div class="experience-company"><i class="fa-solid fa-people-group"></i> NextWave AI</div>
                </div>
            </div>

            <div class="timeline-item">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                    <div class="timeline-header">
                        <span class="experience-title">Machine Learning Developer</span>
                        <span class="experience-date">Jun 2024 – Dec 2024</span>
                    </div>
                    <div class="experience-company"><i class="fa-solid fa-laptop-code"></i> Freelance</div>
                </div>
            </div>

            <div class="timeline-item">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                    <div class="timeline-header">
                        <span class="experience-title">Technical Lead</span>
                        <span class="experience-date">Dec 2023 – Feb 2024</span>
                    </div>
                    <div class="experience-company"><i class="fa-solid fa-award"></i> Hult Prize at KhCE</div>
                </div>
            </div> 
        </div>
    `;
    
    const educationContent = `
        <div class="education-content">
            <div class="timeline-item">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                    <div class="timeline-header">
                        <span class="experience-title">Bachelor of Computer Engineering</span>
                        <span class="experience-date">2021 – 2025</span>
                    </div>
                    <div class="experience-company"><i class="fa-solid fa-graduation-cap"></i> Institute of Engineering (IOE), Tribhuvan University</div>
                    <p class="experience-desc">Specialized in Machine Learning, Deep Learning Architectures, Neural Networks, Computer Vision, and Distributed Systems.</p>
                </div>
            </div>

            <div class="timeline-item">
                <div class="timeline-marker"></div>
                <div class="timeline-content">
                    <div class="timeline-header">
                        <span class="experience-title">Higher Secondary (+2 Science)</span>
                        <span class="experience-date">2018 – 2020</span>
                    </div>
                    <div class="experience-company"><i class="fa-solid fa-school"></i> National Examination Board (NEB)</div>
                    <p class="experience-desc">Graduated with a focus on Mathematics, Physics, and Foundations of Computer Science.</p>
                </div>
            </div>
        </div>
    `;

    // Function to update content based on selected tab
    function updateContent(selectedTab) {
        const contentContainer = document.querySelector('.tab-content');
        if (!contentContainer) return;
        
        const currentActive = contentContainer.querySelector('.active');
        if (currentActive) {
            currentActive.classList.remove('active');
        }
        
        if (selectedTab.includes('Education')) {
            contentContainer.innerHTML = educationContent;
            const ed = contentContainer.querySelector('.education-content');
            if (ed) ed.classList.add('active');
        } else {
            contentContainer.innerHTML = experienceContent;
            const exp = contentContainer.querySelector('.experience-content');
            if (exp) exp.classList.add('active');
        }

        if (window.refreshTimelineReveals) {
            window.refreshTimelineReveals();
        }
    }

    // Add click event listeners to tabs
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            
            // Add active class to clicked tab
            tab.classList.add('active');
            
            // Update content based on selected tab
            const tabName = tab.getAttribute('data-tab') || tab.textContent.trim();
            updateContent(tabName);
        });
    });

    // Set initial content (Experience tab)
    updateContent('Experience');
});


// ==========================================================================
// DYNAMIC HERO ROLE ROTATOR (Typing & Deleting Effect)
// ==========================================================================
function initRoleRotator() {
    const roleElem = document.getElementById("role-text");
    if (!roleElem) return;

    const roles = [
        "ML Developer",
        "Computer Engineer",
        "Deep Learning Enthusiast",
        "Full-Stack Builder"
    ];

    // Accessibility check: don't rapidly type/delete if reduced motion is requested
    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
        let roleIndex = 0;
        setInterval(() => {
            roleIndex = (roleIndex + 1) % roles.length;
            roleElem.textContent = roles[roleIndex];
        }, 3500);
        return;
    }

    let roleIdx = 0;
    let charIdx = roles[0].length;
    let isDeleting = true;

    function typeLoop() {
        const currentRole = roles[roleIdx];

        if (isDeleting) {
            if (charIdx > 0) {
                charIdx--;
                roleElem.textContent = currentRole.substring(0, charIdx);
                setTimeout(typeLoop, 45);
            } else {
                isDeleting = false;
                roleIdx = (roleIdx + 1) % roles.length;
                setTimeout(typeLoop, 350);
            }
        } else {
            if (charIdx < currentRole.length) {
                charIdx++;
                roleElem.textContent = currentRole.substring(0, charIdx);
                setTimeout(typeLoop, 80);
            } else {
                isDeleting = true;
                setTimeout(typeLoop, 2200);
            }
        }
    }

    setTimeout(typeLoop, 2200);
}

// ==========================================================================
// COZY DEVELOPER WORKSTATION INTERACTIVE SCENE
// ==========================================================================
function initCozyScene() {
    const heroVisual = document.getElementById('hero-visual');
    const sceneSvg = document.querySelector('.cozy-desk-scene');
    if (!heroVisual || !sceneSvg) return;

    // 1. Interactive Desk Lamp Light Toggle (Off by default in light mode, on by default in dark mode)
    const deskLamp = document.getElementById('interactive-lamp');
    if (deskLamp) {
        // Ensure initial lamp state respects current theme
        const isCurrentLight = document.body.classList.contains("light-mode") || document.documentElement.classList.contains("light-mode");
        if (isCurrentLight) {
            heroVisual.classList.add("lamp-off");
            heroVisual.classList.remove("lamp-on");
        }

        const toggleLamp = (e) => {
            if (e) e.stopPropagation();

            const isLightMode = document.body.classList.contains("light-mode") || document.documentElement.classList.contains("light-mode");
            if (isLightMode) {
                // In light mode, lamp is off by default; clicking allows temporarily toggling on or back off
                if (heroVisual.classList.contains("lamp-on")) {
                    heroVisual.classList.remove("lamp-on");
                    heroVisual.classList.add("lamp-off");
                } else {
                    heroVisual.classList.add("lamp-on");
                    heroVisual.classList.remove("lamp-off");
                }
            } else {
                // In dark mode, lamp is on by default; toggles between on and off
                heroVisual.classList.remove("lamp-on");
                heroVisual.classList.toggle("lamp-off");
            }

            // Subtle click animation on lamp head
            const lampHead = deskLamp.querySelector('.lamp-head');
            if (lampHead) {
                lampHead.style.transition = 'transform 0.15s ease';
                lampHead.style.transform = 'translate(124px, 198px) rotate(28deg) scale(0.95)';
                setTimeout(() => {
                    lampHead.style.transform = 'translate(124px, 198px) rotate(32deg) scale(1)';
                }, 150);
            }
        };

        deskLamp.addEventListener('click', toggleLamp);
        deskLamp.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleLamp(e);
            }
        });
    }

    // 2. Interactive Cat (Tap / Click to toggle wake up and loaf)
    const catGroup = document.getElementById('interactive-cat');
    if (catGroup) {
        catGroup.style.cursor = 'pointer';

        const toggleCat = (e) => {
            if (e) e.stopPropagation();
            const awake = catGroup.classList.toggle('is-awake');
            catGroup.setAttribute('aria-pressed', awake ? 'true' : 'false');
            catGroup.setAttribute('title', awake ? 'Tap to put cat back to sleep' : 'Tap to wake the cat!');

            // Re-trigger meow animation cleanly when waking up
            const meowBubble = catGroup.querySelector('.cat-wake-bubble');
            if (meowBubble) {
                meowBubble.style.animation = 'none';
                if (awake) {
                    void meowBubble.offsetWidth;
                    meowBubble.style.animation = 'meow 2.6s ease forwards';
                }
            }
        };

        catGroup.addEventListener('click', toggleCat);
        catGroup.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleCat(e);
            }
        });
    }

    // 3. Interactive Coffee Mug (Click to boost steam)
    const coffeeMug = document.getElementById('interactive-mug');
    if (coffeeMug) {
        coffeeMug.style.cursor = 'pointer';
        coffeeMug.addEventListener('click', (e) => {
            e.stopPropagation();
            const steamPaths = coffeeMug.querySelectorAll('.steam-path');
            steamPaths.forEach(path => {
                path.style.animation = 'steamRise 1.2s ease-out 3';
            });
            setTimeout(() => {
                steamPaths.forEach((path, i) => {
                    path.style.animation = 'steamRise 3.2s ease-out infinite ' + (i * 1.1) + 's';
                });
            }, 3600);
        });
    }

    // 4. Subtle 3D Parallax Tilt on Mouse Movement
    const heroSection = document.getElementById('home');
    let currentTiltX = 0;
    let currentTiltY = 0;
    let targetTiltX = 0;
    let targetTiltY = 0;
    let animFrameId = null;

    function handleMouseMove(e) {
        if (!heroVisual || heroVisual.offsetWidth === 0) return;
        const rect = heroVisual.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        // Normalized delta relative to screen bounds, clamped between -1 and 1
        const deltaX = Math.max(-1, Math.min(1, (e.clientX - centerX) / (window.innerWidth * 0.45)));
        const deltaY = Math.max(-1, Math.min(1, (e.clientY - centerY) / (window.innerHeight * 0.45)));

        // Gentle, subtle micro-tilt (max 2.8deg yaw, 2.0deg pitch)
        targetTiltY = deltaX * 4;
        targetTiltX = -deltaY * 4;
    }

    function handleMouseLeave() {
        targetTiltX = 0;
        targetTiltY = 0;
    }

    function updateParallax() {
        currentTiltX += (targetTiltX - currentTiltX) * 0.06;
        currentTiltY += (targetTiltY - currentTiltY) * 0.06;

        if (sceneSvg) {
            sceneSvg.style.transform = 'perspective(1400px) rotateX(' + currentTiltX.toFixed(2) + 'deg) rotateY(' + currentTiltY.toFixed(2) + 'deg)';
        }

        animFrameId = requestAnimationFrame(updateParallax);
    }

    if (heroSection) {
        heroSection.addEventListener('mousemove', handleMouseMove);
        heroSection.addEventListener('mouseleave', handleMouseLeave);
        animFrameId = requestAnimationFrame(updateParallax);
    }
}

// ==========================================================================
// MINIMAL COSMIC PARALLAX SCROLL ENGINE
// Subtle, lightweight depth parallax for stars and planets
// ==========================================================================
function initCosmicScrollEngine() {
    const bgCosmos = document.getElementById('page-bg-cosmos');
    if (!bgCosmos) return;

    let currentProgress = 0;
    let targetProgress = 0;
    let currentScrollY = 0;
    let targetScrollY = 0;
    let isRunning = false;
    let rafId = null;

    function clamp(val, min = 0, max = 1) {
        return Math.max(min, Math.min(max, val));
    }

    function getScrollMetrics() {
        const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? clamp(scrollY / docHeight) : 0;
        return { scrollY, progress };
    }

    function update() {
        const deltaP = targetProgress - currentProgress;
        const deltaY = targetScrollY - currentScrollY;

        // Smooth lerp damping
        currentProgress += deltaP * 0.10;
        currentScrollY += deltaY * 0.10;

        // Apply CSS custom properties for subtle multi-layer parallax
        bgCosmos.style.setProperty('--scroll-progress', currentProgress.toFixed(4));
        bgCosmos.style.setProperty('--scroll-y', currentScrollY.toFixed(1) + 'px');

        if (Math.abs(deltaP) > 0.0001 || Math.abs(deltaY) > 0.1) {
            rafId = requestAnimationFrame(update);
        } else {
            isRunning = false;
        }
    }

    function onScroll() {
        const metrics = getScrollMetrics();
        targetProgress = metrics.progress;
        targetScrollY = metrics.scrollY;
        if (!isRunning) {
            isRunning = true;
            rafId = requestAnimationFrame(update);
        }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // Initial trigger
    onScroll();
}

// ==========================================================================
// SCROLL EXPERIENCE & PROGRESSIVE REVEAL SYSTEM
// ==========================================================================

function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    if (!progressBar) return;

    let ticking = false;

    function updateProgress() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        ticking = false;
    }

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(updateProgress);
            ticking = true;
        }
    }, { passive: true });

    updateProgress();
}

function initScrollReveal() {
    // If IntersectionObserver is unavailable, reveal everything immediately
    if (!('IntersectionObserver' in window)) {
        document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
            el.classList.add('is-revealed');
        });
        return;
    }

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.02,
        rootMargin: '0px 0px 60px 0px'
    });

    // 1. Observe statically defined reveal elements
    document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale').forEach(el => {
        revealObserver.observe(el);
    });

    // 2. Progressive reveal for Project showcase viewport
    const showcaseViewport = document.getElementById('showcase-viewport');
    if (showcaseViewport) {
        showcaseViewport.classList.add('reveal');
        revealObserver.observe(showcaseViewport);
    }

    // 3. Progressive stagger for Tech stack arsenal cards
    const techArsenalCards = document.querySelectorAll('.tech-grid .tech-card');
    techArsenalCards.forEach((card, index) => {
        card.classList.add('reveal-scale');
        const delay = Math.min((index % 6) * 45, 270);
        card.style.setProperty('--stagger-delay', `${delay}ms`);
        revealObserver.observe(card);
    });

    // 4. Stagger timeline items in About tabs
    window.refreshTimelineReveals = function() {
        const timelineItems = document.querySelectorAll('.tab-content .timeline-item');
        timelineItems.forEach((item, index) => {
            item.classList.add('reveal');
            item.style.setProperty('--stagger-delay', `${index * 65}ms`);
            revealObserver.observe(item);
        });
    };

    // Initial timeline items registration
    setTimeout(() => {
        if (window.refreshTimelineReveals) {
            window.refreshTimelineReveals();
        }
    }, 80);
}

// ==========================================================================
// ANALOG WALL CLOCK (Syncs with system time)
// ==========================================================================
function initWallClock() {
    const hourHand = document.getElementById('clock-hour');
    const minHand  = document.getElementById('clock-min');
    const secHand  = document.getElementById('clock-sec');
    const wallClock = document.getElementById('wall-clock');

    if (!hourHand || !minHand || !secHand) return;

    function setClock() {
        const d = new Date();
        const s = d.getSeconds();
        const m = d.getMinutes() + s / 60;
        const h = (d.getHours() % 12) + m / 60;

        secHand.setAttribute('transform', `rotate(${s * 6} 235 63)`);
        minHand.setAttribute('transform', `rotate(${m * 6} 235 63)`);
        hourHand.setAttribute('transform', `rotate(${h * 30} 235 63)`);

        if (wallClock) {
            wallClock.setAttribute('title', `Current Time: ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`);
        }
    }

    // Set immediately on load
    setClock();

    // Loop aligned precisely to each second boundary
    function loop() {
        setClock();
        const delay = 1000 - (Date.now() % 1000);
        setTimeout(loop, delay);
    }
    loop();

    // Re-sync immediately when tab becomes visible again
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            setClock();
        }
    });
}

// ==========================================================================
// CINEMATIC HORIZONTAL PROJECT SHOWCASE CAROUSEL
// ==========================================================================
function initProjectShowcase() {
    const viewport = document.getElementById('showcase-viewport');
    const track = document.getElementById('showcase-track');
    const prevBtn = document.getElementById('showcase-prev');
    const nextBtn = document.getElementById('showcase-next');
    const pauseBtn = document.getElementById('showcase-pause');
    const currentIdxEl = document.getElementById('showcase-current-idx');
    const totalCountEl = document.getElementById('showcase-total-count');
    const progressBar = document.getElementById('showcase-progress-bar');

    // Filter elements
    const filterDropdown = document.getElementById('showcase-filter-dropdown');
    const filterTrigger = document.getElementById('showcase-filter-trigger');
    const filterLabel = document.getElementById('filter-selected-text');
    const filterOptions = document.querySelectorAll('.filter-option');

    if (!viewport || !track) return;

    // Cache the original 12 master cards in pristine condition (as independent clones)
    const originalMasterCards = Array.from(track.querySelectorAll('.showcase-card')).map(card => card.cloneNode(true));
    if (originalMasterCards.length === 0) return;

    let activeCardCount = originalMasterCards.length;
    let currentCategory = 'all';

    // 1. Function to populate and loop track based on category filter
    function renderTrack(category) {
        currentCategory = category;
        track.innerHTML = '';

        const matching = (category === 'all')
            ? originalMasterCards
            : originalMasterCards.filter(c => c.getAttribute('data-category') === category);

        activeCardCount = matching.length;

        // Append active cards
        matching.forEach((card, idx) => {
            const clone = card.cloneNode(true);
            clone.setAttribute('data-display-index', String(idx + 1));
            track.appendChild(clone);
        });

        // Clone matching cards for seamless infinite continuous loop (if > 1 card)
        if (activeCardCount > 1) {
            matching.forEach(card => {
                const loopClone = card.cloneNode(true);
                loopClone.setAttribute('aria-hidden', 'true');
                track.appendChild(loopClone);
            });
        }

        // Update total count indicator in controls
        if (totalCountEl) {
            totalCountEl.textContent = String(activeCardCount).padStart(2, '0');
        }

        // Reset scroll position and focus
        viewport.scrollLeft = 0;
        lastActiveIndex = -1;
        updateFocusAndProgress();
    }

    // 2. Motion and Interaction State
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let isPaused = prefersReducedMotion;
    let isHovered = false;
    let isInteracting = false;
    let isSmoothScrolling = false;
    let isSectionVisible = true;
    let rafId = null;

    // Subtle, continuous, silky drift speed (pixels per frame)
    const GLIDE_SPEED = 0.5;

    // Helper to calculate seamless wrapping boundaries
    function getHalfWidth() {
        return activeCardCount > 1 ? track.scrollWidth / 2 : 0;
    }

    function checkWrap() {
        const halfWidth = getHalfWidth();
        if (halfWidth <= 0 || activeCardCount <= 1) return;
        if (viewport.scrollLeft >= halfWidth) {
            viewport.scrollLeft -= halfWidth;
        } else if (viewport.scrollLeft < 0) {
            viewport.scrollLeft += halfWidth;
        }
    }

    // 3. Central Card Focus & Scrubbing Progress Calculation
    let lastActiveIndex = -1;
    function updateFocusAndProgress() {
        const viewportRect = viewport.getBoundingClientRect();
        if (viewportRect.width <= 0) return;
        const viewportCenter = viewportRect.left + viewportRect.width / 2;

        const allCards = track.querySelectorAll('.showcase-card');
        if (allCards.length === 0) return;

        let closestCard = null;
        let minDistance = Infinity;

        allCards.forEach(card => {
            const cardRect = card.getBoundingClientRect();
            const cardCenter = cardRect.left + cardRect.width / 2;
            const distance = Math.abs(cardCenter - viewportCenter);
            if (distance < minDistance) {
                minDistance = distance;
                closestCard = card;
            }
        });

        if (closestCard) {
            const rawIndex = parseInt(closestCard.getAttribute('data-display-index'), 10) || 1;

            if (rawIndex !== lastActiveIndex) {
                lastActiveIndex = rawIndex;
                allCards.forEach(c => c.classList.remove('is-in-focus'));
                closestCard.classList.add('is-in-focus');

                if (currentIdxEl) {
                    currentIdxEl.textContent = String(rawIndex).padStart(2, '0');
                }
                if (progressBar) {
                    const percent = ((rawIndex / activeCardCount) * 100).toFixed(1);
                    progressBar.style.width = `${percent}%`;
                }
            }
        }
    }

    // Initial render
    renderTrack('all');

    // 4. Category Filter Dropdown Interaction (Left to Previous project button)
    if (filterDropdown && filterTrigger) {
        filterTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = filterDropdown.classList.toggle('is-open');
            filterTrigger.setAttribute('aria-expanded', String(isOpen));
        });

        document.addEventListener('click', (e) => {
            if (!filterDropdown.contains(e.target)) {
                filterDropdown.classList.remove('is-open');
                filterTrigger.setAttribute('aria-expanded', 'false');
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && filterDropdown.classList.contains('is-open')) {
                filterDropdown.classList.remove('is-open');
                filterTrigger.setAttribute('aria-expanded', 'false');
                filterTrigger.focus();
            }
        });

        filterOptions.forEach(opt => {
            function handleSelect() {
                const cat = opt.getAttribute('data-category');
                const label = opt.querySelector('.option-label')?.textContent.trim() || opt.textContent.trim();

                filterOptions.forEach(o => {
                    o.classList.remove('active');
                    o.setAttribute('aria-selected', 'false');
                });
                opt.classList.add('active');
                opt.setAttribute('aria-selected', 'true');

                if (filterLabel) {
                    filterLabel.textContent = label;
                }

                filterDropdown.classList.remove('is-open');
                filterTrigger.setAttribute('aria-expanded', 'false');

                renderTrack(cat);
            }

            opt.addEventListener('click', handleSelect);
            opt.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect();
                }
            });
        });
    }

    // 5. Continuous Animation Loop
    function animationLoop() {
        if (!isPaused && !isHovered && !isInteracting && !isSmoothScrolling && isSectionVisible) {
            if (viewport.scrollWidth > viewport.clientWidth) {
                viewport.scrollLeft += GLIDE_SPEED;
                checkWrap();
            }
        }
        updateFocusAndProgress();
        rafId = requestAnimationFrame(animationLoop);
    }

    // Start motion loop
    rafId = requestAnimationFrame(animationLoop);

    // 5. Visibility Observer: Sleep when section is offscreen to preserve GPU performance
    const projectsSection = document.getElementById('projects');
    if (projectsSection && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                isSectionVisible = entry.isIntersecting;
            });
        }, { threshold: 0.05 });
        observer.observe(projectsSection);
    }

    // 6. Hover Pause / Resume
    viewport.addEventListener('mouseenter', () => { isHovered = true; });
    viewport.addEventListener('mouseleave', () => { 
        if (!isPointerDown) isHovered = false; 
    });

    // 7. Manual Controls: Prev, Next, Play/Pause
    function getCardStep() {
        const sample = track.querySelector('.showcase-card');
        return sample ? sample.offsetWidth + 32 : 380;
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            isSmoothScrolling = true;
            viewport.scrollBy({ left: getCardStep(), behavior: 'smooth' });
            setTimeout(() => {
                checkWrap();
                isSmoothScrolling = false;
            }, 550);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            const halfWidth = getHalfWidth();
            if (viewport.scrollLeft <= 20 && halfWidth > 0) {
                viewport.scrollLeft += halfWidth;
            }
            isSmoothScrolling = true;
            viewport.scrollBy({ left: -getCardStep(), behavior: 'smooth' });
            setTimeout(() => {
                checkWrap();
                isSmoothScrolling = false;
            }, 550);
        });
    }

    if (pauseBtn) {
        if (prefersReducedMotion) {
            pauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
            pauseBtn.setAttribute('aria-label', 'Resume showcase motion');
            pauseBtn.setAttribute('title', 'Resume auto-glide');
        }

        pauseBtn.addEventListener('click', () => {
            isPaused = !isPaused;
            if (isPaused) {
                pauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
                pauseBtn.setAttribute('aria-label', 'Resume showcase motion');
                pauseBtn.setAttribute('title', 'Resume auto-glide');
            } else {
                pauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
                pauseBtn.setAttribute('aria-label', 'Pause showcase motion');
                pauseBtn.setAttribute('title', 'Pause auto-glide');
            }
        });
    }

    // 8. Drag-to-Scroll (Desktop pointer / mouse interaction)
    let isPointerDown = false;
    let startX = 0;
    let startScrollLeft = 0;
    let dragThresholdPassed = false;

    viewport.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        isPointerDown = true;
        isInteracting = true;
        startX = e.pageX;
        startScrollLeft = viewport.scrollLeft;
        dragThresholdPassed = false;
        viewport.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', (e) => {
        if (!isPointerDown) return;
        const dx = e.pageX - startX;
        if (Math.abs(dx) > 5) {
            dragThresholdPassed = true;
        }
        viewport.scrollLeft = startScrollLeft - dx;
        checkWrap();
    });

    function endPointerDrag() {
        if (!isPointerDown) return;
        isPointerDown = false;
        viewport.classList.remove('is-dragging');
        setTimeout(() => {
            isInteracting = false;
            checkWrap();
        }, 60);
    }

    window.addEventListener('mouseup', endPointerDrag);

    // Prevent clicking links/cards when dragging
    viewport.addEventListener('click', (e) => {
        if (dragThresholdPassed) {
            e.preventDefault();
            e.stopPropagation();
            dragThresholdPassed = false;
        }
    }, true);

    // 9. Mobile Touch Gestures
    viewport.addEventListener('touchstart', (e) => {
        isInteracting = true;
        startX = e.touches[0].pageX;
        startScrollLeft = viewport.scrollLeft;
        dragThresholdPassed = false;
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
        const dx = e.touches[0].pageX - startX;
        if (Math.abs(dx) > 6) {
            dragThresholdPassed = true;
        }
        checkWrap();
    }, { passive: true });

    viewport.addEventListener('touchend', () => {
        setTimeout(() => {
            isInteracting = false;
            checkWrap();
        }, 150);
    }, { passive: true });

    // 10. Manual Wheel and Scroll Handlers
    viewport.addEventListener('scroll', () => {
        checkWrap();
        updateFocusAndProgress();
    }, { passive: true });

    viewport.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
            checkWrap();
        }
    }, { passive: true });

    // 11. Keyboard Navigation (Left / Right Arrow Keys)
    viewport.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            if (nextBtn) nextBtn.click();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            if (prevBtn) prevBtn.click();
        }
    });

    // Initial calculation
    updateFocusAndProgress();
}

/**
 * Tech Stacks Interactive Domain Filtering
 * Handles domain tab switching, accessibility attributes, keyboard navigation,
 * and showing/hiding matching tech cards.
 */
function initTechFilters() {
    const tabs = document.querySelectorAll(".tech-tab-btn");
    const cards = document.querySelectorAll(".tech-card");
    const grid = document.getElementById("tech-grid");
    const expandWrap = document.getElementById("tech-expand-wrap");
    const expandBtn = document.getElementById("btn-tech-expand");

    if (!tabs.length || !cards.length || !grid) return;

    let isExpanded = false;
    let currentCategory = "all";

    function updateExpandState() {
        const isMobile = window.innerWidth <= 768;
        if (!expandWrap || !expandBtn) return;

        if (!isMobile || currentCategory !== "all") {
            // Specific category or desktop view: show all cards for that category without truncation
            grid.classList.remove("is-truncated");
            expandWrap.style.display = "none";
            expandWrap.classList.remove("is-expanded");
        } else {
            // "All" category on mobile: show expand/collapse button
            expandWrap.style.display = "flex";
            if (isExpanded) {
                grid.classList.remove("is-truncated");
                expandWrap.classList.add("is-expanded");
                expandBtn.setAttribute("aria-expanded", "true");
                const textSpan = expandBtn.querySelector(".expand-text");
                const icon = expandBtn.querySelector(".expand-icon");
                if (textSpan) textSpan.textContent = "Show Less";
                if (icon) {
                    icon.classList.remove("fa-chevron-down");
                    icon.classList.add("fa-chevron-up");
                }
            } else {
                grid.classList.add("is-truncated");
                expandWrap.classList.remove("is-expanded");
                expandBtn.setAttribute("aria-expanded", "false");
                const textSpan = expandBtn.querySelector(".expand-text");
                const icon = expandBtn.querySelector(".expand-icon");
                if (textSpan) textSpan.textContent = `Show All Skills (${cards.length})`;
                if (icon) {
                    icon.classList.remove("fa-chevron-up");
                    icon.classList.add("fa-chevron-down");
                }
            }
        }
    }

    if (expandBtn) {
        expandBtn.addEventListener("click", () => {
            isExpanded = !isExpanded;
            updateExpandState();
            if (!isExpanded) {
                // Smoothly scroll back up to the top of tech section
                const techSection = document.getElementById("tech");
                if (techSection) {
                    techSection.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            }
        });
    }

    window.addEventListener("resize", () => {
        updateExpandState();
    });

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => {
            currentCategory = tab.getAttribute("data-category");

            // Update active tab state and ARIA
            tabs.forEach((t) => {
                t.classList.remove("active");
                t.setAttribute("aria-selected", "false");
            });
            tab.classList.add("active");
            tab.setAttribute("aria-selected", "true");

            // Filter cards with instantaneous reflow
            cards.forEach((card) => {
                const cardCat = card.getAttribute("data-category");
                const matches = (currentCategory === "all" || cardCat === currentCategory);

                if (matches) {
                    card.classList.remove("is-filtered-out");
                } else {
                    card.classList.add("is-filtered-out");
                }
            });

            // Update expand state for the chosen category
            updateExpandState();
        });

        // Accessible keyboard arrow navigation across tabs
        tab.addEventListener("keydown", (e) => {
            let nextIndex = null;
            if (e.key === "ArrowRight") {
                nextIndex = (index + 1) % tabs.length;
            } else if (e.key === "ArrowLeft") {
                nextIndex = (index - 1 + tabs.length) % tabs.length;
            }
            if (nextIndex !== null) {
                e.preventDefault();
                tabs[nextIndex].focus();
                tabs[nextIndex].click();
            }
        });
    });

    // Initial check on load
    updateExpandState();
}

// Initialize on DOM ready
document.addEventListener("DOMContentLoaded", () => {
    initRoleRotator();
    initCozyScene();
    initCosmicScrollEngine();
    initScrollProgress();
    initScrollReveal();
    initWallClock();
    initProjectShowcase();
    initTechFilters();
});
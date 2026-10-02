// ---------------------------script for loading screen and light mode toggle---------------------------
document.addEventListener("DOMContentLoaded", () => {
    window.scrollTo(0, 0);





    if (!sessionStorage.getItem('hasVisited')) {
        // Create and add loader only on first visit
        const loaderHTML = `
            <div id="loader-wrapper">
                <div class="container">
                    <div class="loader"></div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('afterbegin', loaderHTML);
        
        const loader = document.getElementById("loader-wrapper");
        
        // Hide loader after content is loaded
        window.addEventListener('load', () => {
            setTimeout(() => {
                loader.style.opacity = '0';
                loader.style.transition = 'opacity 0.5s ease';
                
                setTimeout(() => {
                    loader.style.display = 'none';
                    // Mark that user has visited
                    sessionStorage.setItem('hasVisited', 'true');
                }, 500);
            }, 2500);
        });
    }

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
    }

    // Determine initial theme
    const savedTheme = localStorage.getItem("theme");
    const systemPrefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    const initialTheme = savedTheme ? savedTheme : (systemPrefersLight ? "light" : "dark");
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

    // Handle click events for smooth scrolling
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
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

    // 1. Interactive Desk Lamp Light Toggle
    const deskLamp = document.getElementById('interactive-lamp');
    if (deskLamp) {
        deskLamp.addEventListener('click', (e) => {
            e.stopPropagation();
            heroVisual.classList.toggle('lamp-off');
            
            // Subtle click animation on lamp head
            const lampHead = deskLamp.querySelector('.lamp-head');
            if (lampHead) {
                lampHead.style.transition = 'transform 0.15s ease';
                lampHead.style.transform = 'translate(124px, 198px) rotate(28deg) scale(0.95)';
                setTimeout(() => {
                    lampHead.style.transform = 'translate(124px, 198px) rotate(32deg) scale(1)';
                }, 150);
            }
        });
    }

    // 2. Interactive Sleeping Cat (Click to purr and tail swish)
    const catGroup = document.getElementById('interactive-cat');
    if (catGroup) {
        catGroup.style.cursor = 'pointer';
        catGroup.addEventListener('click', (e) => {
            e.stopPropagation();
            
            // Cat tail rapid swish
            const tail = catGroup.querySelector('.cat-tail');
            if (tail) {
                tail.style.animation = 'catTailSwish 0.8s ease-in-out 3';
                setTimeout(() => {
                    tail.style.animation = 'catTailSwish 4.5s ease-in-out infinite';
                }, 2400);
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

// Initialize on DOM ready
document.addEventListener("DOMContentLoaded", () => {
    initRoleRotator();
    initCozyScene();
    initCosmicScrollEngine();
});

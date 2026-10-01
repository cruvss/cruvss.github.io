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
            <div class="experience-item">
                <div class="experience-date"> July 2025 – Sept 2025 </div>
                <div class="experience-title"> ML Engineer, NextWave AI </div>
            </div>

            <div class="experience-item">
                <div class="experience-date"> May 2025 – June 2025 </div>
                <div class="experience-title"> ML Intern (Team Lead), NextWave AI </div>
            </div>
            <div class="experience-item">
                <div class="experience-date"> Jun 2024 – Dec 2024 </div>
                <div class="experience-title"> ML Developer, Freelance </div>
            </div>

            <div class="experience-item">
                <div class="experience-date"> Dec 2023 - Feb 2024 </div>
                <div class="experience-title">Technical Lead, Hult Prize at KhCE</div>
            </div> 


        </div>


    `;
    
    const educationContent = `
        <div class="education-content">
            <div class="experience-item">
                <div class="experience-date">2018 - 2020</div>
                <div class="experience-title">Higher Secondary School, Science Stream</div>
                <div class="experience-company">National Examination Board (NEB)</div>

            </div>
            <div class="experience-item">
            <br>
                <div class="experience-date">2021 - 2025 </div>
                <div class="experience-title">Bachelor of Computer Engineering</div>
                <div class="experience-company">IOE, Tribhuvan University</div>
            </div>
        </div>

  
        

    `;

    // Function to update content based on selected tab
    function updateContent(selectedTab) {
        const contentContainer = document.querySelector('.tab-content');
        const currentActive = contentContainer.querySelector('.active');
        if (currentActive) {
            currentActive.classList.remove('active');
        }
        
        switch (selectedTab) {
            case 'Experience':
                contentContainer.innerHTML = experienceContent;
                contentContainer.querySelector('.experience-content').classList.add('active');
                break;
            case 'Education':
                contentContainer.innerHTML = educationContent;
                contentContainer.querySelector('.education-content').classList.add('active');
                break;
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
            updateContent(tab.textContent.trim());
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
// INTERACTIVE NEURAL NETWORK CANVAS & TELEMETRY TILT
// ==========================================================================
function initNeuralCanvas() {
    const canvas = document.getElementById('neural-canvas');
    const heroVisual = document.getElementById('hero-visual');
    const telemetryCard = document.querySelector('.telemetry-card');
    const heroSection = document.getElementById('home');
    if (!canvas || !heroVisual) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let nodes = [];
    const nodeCount = 38;
    const maxConnectionDistance = 105;
    const mouseRadius = 135;

    let mouse = {
        x: -9999,
        y: -9999,
        targetX: -9999,
        targetY: -9999,
        isOver: false
    };

    let isSectionVisible = true;
    let animId = null;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function resizeCanvas() {
        const rect = heroVisual.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = rect.width;
        height = rect.height;

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.scale(dpr, dpr);

        // Re-initialize particles if empty or bounds shifted significantly
        if (nodes.length === 0) {
            initNodes();
        } else {
            nodes.forEach(node => {
                if (node.x > width) node.x = width * Math.random();
                if (node.y > height) node.y = height * Math.random();
            });
        }
    }

    function initNodes() {
        nodes = [];
        for (let i = 0; i < nodeCount; i++) {
            nodes.push({
                x: Math.random() * (width || 400),
                y: Math.random() * (height || 400),
                vx: (Math.random() - 0.5) * 0.55,
                vy: (Math.random() - 0.5) * 0.55,
                radius: Math.random() * 2 + 1.8,
                alpha: Math.random() * 0.5 + 0.4,
                type: Math.random() > 0.65 ? 'cyan' : (Math.random() > 0.4 ? 'sky' : 'violet')
            });
        }
    }

    // Mouse movement inside hero section
    function onMouseMove(e) {
        const rect = canvas.getBoundingClientRect();
        mouse.targetX = e.clientX - rect.left;
        mouse.targetY = e.clientY - rect.top;
        mouse.isOver = (
            e.clientX >= rect.left - 40 &&
            e.clientX <= rect.right + 40 &&
            e.clientY >= rect.top - 40 &&
            e.clientY <= rect.bottom + 40
        );

        // Parallax 3D tilt on telemetry card
        if (telemetryCard && !prefersReducedMotion) {
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const normX = Math.max(-1, Math.min(1, (e.clientX - centerX) / (rect.width * 0.6)));
            const normY = Math.max(-1, Math.min(1, (e.clientY - centerY) / (rect.height * 0.6)));
            telemetryCard.style.transform = `perspective(1000px) rotateY(${normX * 9}deg) rotateX(${-normY * 9}deg) translateY(-4px)`;
        }
    }

    function onMouseLeave() {
        mouse.isOver = false;
        mouse.targetX = -9999;
        mouse.targetY = -9999;
        if (telemetryCard) {
            telemetryCard.style.transform = '';
        }
    }

    if (heroSection) {
        heroSection.addEventListener('mousemove', onMouseMove, { passive: true });
        heroSection.addEventListener('mouseleave', onMouseLeave, { passive: true });
    }

    // Touch support for mobile devices
    heroVisual.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches[0]) {
            const rect = canvas.getBoundingClientRect();
            mouse.targetX = e.touches[0].clientX - rect.left;
            mouse.targetY = e.touches[0].clientY - rect.top;
            mouse.isOver = true;
        }
    }, { passive: true });

    heroVisual.addEventListener('touchend', () => {
        mouse.isOver = false;
        mouse.targetX = -9999;
        mouse.targetY = -9999;
    }, { passive: true });

    // Animation Loop
    function render() {
        if (!isSectionVisible) {
            animId = null;
            return;
        }

        ctx.clearRect(0, 0, width, height);

        // Smooth mouse lerping
        mouse.x += (mouse.targetX - mouse.x) * 0.15;
        mouse.y += (mouse.targetY - mouse.y) * 0.15;

        const isLight = document.body.classList.contains('light-mode');

        // Draw connections between nodes
        for (let i = 0; i < nodes.length; i++) {
            const p1 = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
                const p2 = nodes[j];
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < maxConnectionDistance) {
                    const norm = 1 - dist / maxConnectionDistance;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    if (isLight) {
                        ctx.strokeStyle = `rgba(2, 132, 199, ${norm * 0.28})`;
                    } else {
                        ctx.strokeStyle = `rgba(0, 245, 255, ${norm * 0.25})`;
                    }
                    ctx.lineWidth = norm * 1.2;
                    ctx.stroke();
                }
            }

            // Connection to mouse cursor
            if (mouse.isOver) {
                const mdx = p1.x - mouse.x;
                const mdy = p1.y - mouse.y;
                const mdist = Math.sqrt(mdx * mdx + mdy * mdy);

                if (mdist < mouseRadius) {
                    const mnorm = 1 - mdist / mouseRadius;
                    ctx.beginPath();
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    if (isLight) {
                        ctx.strokeStyle = `rgba(37, 99, 235, ${mnorm * 0.55})`;
                    } else {
                        ctx.strokeStyle = `rgba(0, 245, 255, ${mnorm * 0.65})`;
                    }
                    ctx.lineWidth = mnorm * 1.6;
                    ctx.stroke();

                    // Subtle organic pull towards cursor
                    if (!prefersReducedMotion) {
                        p1.x -= mdx * 0.015;
                        p1.y -= mdy * 0.015;
                    }
                }
            }
        }

        // Draw and update nodes
        for (let i = 0; i < nodes.length; i++) {
            const p = nodes[i];

            if (!prefersReducedMotion) {
                p.x += p.vx;
                p.y += p.vy;

                // Bounce off boundaries with smooth turn
                if (p.x < 0) { p.x = 0; p.vx *= -1; }
                if (p.x > width) { p.x = width; p.vx *= -1; }
                if (p.y < 0) { p.y = 0; p.vy *= -1; }
                if (p.y > height) { p.y = height; p.vy *= -1; }
            }

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

            let nodeColor;
            if (isLight) {
                nodeColor = p.type === 'cyan' ? 'rgba(2, 132, 199, 0.85)' :
                            (p.type === 'sky' ? 'rgba(37, 99, 235, 0.85)' : 'rgba(124, 58, 237, 0.85)');
            } else {
                nodeColor = p.type === 'cyan' ? 'rgba(0, 245, 255, 0.9)' :
                            (p.type === 'sky' ? 'rgba(56, 189, 248, 0.9)' : 'rgba(167, 139, 250, 0.9)');
            }

            ctx.fillStyle = nodeColor;
            ctx.fill();
        }

        if (!prefersReducedMotion) {
            animId = requestAnimationFrame(render);
        }
    }

    function startLoop() {
        if (!animId) {
            animId = requestAnimationFrame(render);
        }
    }

    function stopLoop() {
        if (animId) {
            cancelAnimationFrame(animId);
            animId = null;
        }
    }

    // IntersectionObserver to pause canvas when off-screen
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                isSectionVisible = entry.isIntersecting;
                if (isSectionVisible) {
                    startLoop();
                } else {
                    stopLoop();
                }
            });
        }, { threshold: 0.1 });

        observer.observe(heroVisual);
    }

    window.addEventListener('resize', () => {
        resizeCanvas();
        if (prefersReducedMotion) {
            render();
        }
    }, { passive: true });

    resizeCanvas();
    if (prefersReducedMotion) {
        render();
    } else {
        startLoop();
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
    initNeuralCanvas();
    initCosmicScrollEngine();
});

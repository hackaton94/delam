/* ============================================
   DelCo SARL — JavaScript
   Animations, Carousel, Interactions
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

    // ── Header Scroll Effect ──
    const header = document.querySelector('.header');
    const heroSection = document.querySelector('.hero');

    const handleScroll = () => {
        if (window.scrollY > 80) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // ── Mobile Navigation ──
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navOverlay = document.querySelector('.nav-overlay');
    const navAnchors = document.querySelectorAll('.nav-links a');

    const toggleNav = () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
        navOverlay.classList.toggle('active');
        document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
    };

    hamburger.addEventListener('click', toggleNav);
    navOverlay.addEventListener('click', toggleNav);

    navAnchors.forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks.classList.contains('active')) {
                toggleNav();
            }
        });
    });

    // ── Active Nav Link on Scroll ──
    const sections = document.querySelectorAll('section[id]');

    const highlightNav = () => {
        const scrollPos = window.scrollY + 200;
        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');
            const link = document.querySelector(`.nav-links a[href="#${id}"]`);
            if (link) {
                if (scrollPos >= top && scrollPos < top + height) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            }
        });
    };

    window.addEventListener('scroll', highlightNav, { passive: true });

    // ── Scroll Reveal Animations ──
    const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(el => revealObserver.observe(el));

    // ── Staggered Reveal for Cards ──
    const staggerContainers = document.querySelectorAll('.services-grid, .contact-info-cards');

    staggerContainers.forEach(container => {
        const children = container.children;
        Array.from(children).forEach((child, index) => {
            child.style.transitionDelay = `${index * 0.12}s`;
        });
    });

    // ── Counter Animation ──
    const counters = document.querySelectorAll('.hero-stat-number');

    const animateCounter = (el) => {
        const target = parseInt(el.getAttribute('data-count'));
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 2000;
        const step = target / (duration / 16);
        let current = 0;

        const update = () => {
            current += step;
            if (current >= target) {
                el.textContent = target + suffix;
                return;
            }
            el.textContent = Math.floor(current) + suffix;
            requestAnimationFrame(update);
        };
        update();
    };

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(counter => counterObserver.observe(counter));

    // ── Photo Carousel (Autoplay) ──
    const track = document.querySelector('.carousel-track');
    const slides = document.querySelectorAll('.carousel-slide');
    const dots = document.querySelectorAll('.carousel-dot');
    const prevBtn = document.querySelector('.carousel-btn.prev');
    const nextBtn = document.querySelector('.carousel-btn.next');
    const progressBar = document.querySelector('.carousel-progress-bar');

    if (track && slides.length > 0) {
        let currentSlide = 0;
        const slideCount = slides.length;
        const autoplayDelay = 5000; // 5 seconds
        let autoplayInterval;
        let progressAnimation;

        const goToSlide = (index) => {
            if (index < 0) index = slideCount - 1;
            if (index >= slideCount) index = 0;
            currentSlide = index;

            track.style.transform = `translateX(-${currentSlide * 100}%)`;

            // Update dots
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentSlide);
            });

            // Reset progress bar
            resetProgress();
        };

        const nextSlide = () => goToSlide(currentSlide + 1);
        const prevSlide = () => goToSlide(currentSlide - 1);

        const resetProgress = () => {
            if (progressBar) {
                progressBar.style.animation = 'none';
                // force reflow
                void progressBar.offsetWidth;
                progressBar.style.animation = `carouselProgress ${autoplayDelay}ms linear`;
            }
        };

        const startAutoplay = () => {
            stopAutoplay();
            resetProgress();
            autoplayInterval = setInterval(nextSlide, autoplayDelay);
        };

        const stopAutoplay = () => {
            clearInterval(autoplayInterval);
        };

        // Event listeners
        if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); startAutoplay(); });
        if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); startAutoplay(); });

        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                goToSlide(index);
                startAutoplay();
            });
        });

        // Touch / Swipe support
        let touchStartX = 0;
        let touchEndX = 0;

        track.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            stopAutoplay();
        }, { passive: true });

        track.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            if (Math.abs(diff) > 50) {
                if (diff > 0) nextSlide();
                else prevSlide();
            }
            startAutoplay();
        }, { passive: true });

        // Pause on hover
        const carouselWrapper = document.querySelector('.carousel-wrapper');
        if (carouselWrapper) {
            carouselWrapper.addEventListener('mouseenter', stopAutoplay);
            carouselWrapper.addEventListener('mouseleave', startAutoplay);
        }

        // Init
        startAutoplay();
    }

    // ── Smooth Scroll for Anchor Links ──
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            e.preventDefault();
            const target = document.querySelector(targetId);
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // ── Parallax-like effect on Hero shapes ──
    const shapes = document.querySelectorAll('.hero-shape');

    window.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        shapes.forEach((shape, i) => {
            const speed = (i + 1) * 15;
            shape.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
        });
    }, { passive: true });

    // ── Back to Top Button (using WhatsApp float area) ──
    const whatsappBtn = document.querySelector('.whatsapp-float');
    if (whatsappBtn) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 600) {
                whatsappBtn.style.opacity = '1';
                whatsappBtn.style.pointerEvents = 'all';
            } else {
                whatsappBtn.style.opacity = '1'; // Always visible
            }
        }, { passive: true });
    }

    // ── Tilt effect on service cards ──
    const serviceCards = document.querySelectorAll('.service-card');

    serviceCards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;

            card.style.transform = `translateY(-10px) perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) perspective(1000px) rotateX(0) rotateY(0)';
        });
    });

    // ── Video Carousel ──
    const videoSlides = document.querySelectorAll('.video-carousel-slide');
    const videoDots = document.querySelectorAll('.video-dot');
    const videoPrevBtn = document.querySelector('.video-prev');
    const videoNextBtn = document.querySelector('.video-next');

    if (videoSlides.length > 0) {
        let currentVideo = 0;

        const goToVideo = (index) => {
            if (index < 0) index = videoSlides.length - 1;
            if (index >= videoSlides.length) index = 0;

            videoSlides[currentVideo].classList.remove('active');
            videoDots[currentVideo].classList.remove('active');

            currentVideo = index;

            videoSlides[currentVideo].classList.add('active');
            videoDots[currentVideo].classList.add('active');
        };

        if (videoPrevBtn) videoPrevBtn.addEventListener('click', () => goToVideo(currentVideo - 1));
        if (videoNextBtn) videoNextBtn.addEventListener('click', () => goToVideo(currentVideo + 1));

        videoDots.forEach((dot, index) => {
            dot.addEventListener('click', () => goToVideo(index));
        });
    }

    // ── Preloader (optional simple fade in) ──
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.5s ease';

    window.addEventListener('load', () => {
        document.body.style.opacity = '1';
    });

});

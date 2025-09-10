/**
 * Mobile Adapter
 * Optimizes the experience for mobile devices
 */

class MobileAdapter {
    static initialized = false;
    
    static init() {
        if (this.initialized) return;
        this.initialized = true;
        
        if (this.isMobile()) {
            this.adaptForMobile();
            this.setupOrientationHandling();
            this.optimizePerformance();
        }
        
        // Listen for viewport changes
        window.addEventListener('resize', this.debounce(() => {
            if (this.isMobile() && !document.body.classList.contains('mobile-optimized')) {
                this.adaptForMobile();
            } else if (!this.isMobile() && document.body.classList.contains('mobile-optimized')) {
                this.removeAdaptations();
            }
        }, 250));
    }
    
    static isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) 
            || window.innerWidth < 768
            || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
    }
    
    static adaptForMobile() {
        console.log('Adapting for mobile device');
        
        document.body.classList.add('mobile-optimized');
        
        // Increase touch targets
        document.documentElement.style.setProperty('--touch-target', '48px');
        document.documentElement.style.setProperty('--text-size-base', '16px');
        
        // Add mobile-specific styles
        this.addMobileStyles();
        
        // Optimize interactions
        this.optimizeTouchInteractions();
        
        // Enable swipe navigation
        this.enableSwipeNavigation();
        
        // Optimize forms for mobile
        this.optimizeForms();
        
        // Add viewport meta if missing
        this.ensureViewportMeta();
    }
    
    static addMobileStyles() {
        if (document.getElementById('mobile-adapter-styles')) return;
        
        const styles = document.createElement('style');
        styles.id = 'mobile-adapter-styles';
        styles.textContent = `
            .mobile-optimized {
                -webkit-tap-highlight-color: transparent;
                -webkit-touch-callout: none;
                scroll-behavior: smooth;
            }
            
            .mobile-optimized button,
            .mobile-optimized a,
            .mobile-optimized input,
            .mobile-optimized select,
            .mobile-optimized textarea {
                min-height: 48px;
                min-width: 48px;
                padding: 12px;
                font-size: 16px; /* Prevents zoom on iOS */
            }
            
            .mobile-optimized .nav-options {
                flex-direction: column;
                width: 100%;
            }
            
            .mobile-optimized .nav-btn {
                width: 100%;
                margin: 8px 0;
            }
            
            .mobile-optimized .section-container {
                padding: 2rem 1rem;
            }
            
            .mobile-optimized .hero-title {
                font-size: 2rem;
            }
            
            .mobile-optimized .timeline-interactive::before {
                display: none;
            }
            
            .mobile-optimized .timeline-content {
                margin: 0 !important;
                width: 100%;
            }
            
            .mobile-optimized .consent-actions {
                flex-direction: column;
            }
            
            .mobile-optimized .consent-actions button {
                width: 100%;
                margin: 4px 0;
            }
            
            /* Prevent accidental taps */
            .mobile-optimized a,
            .mobile-optimized button {
                position: relative;
            }
            
            .mobile-optimized a::before,
            .mobile-optimized button::before {
                content: '';
                position: absolute;
                top: -10px;
                left: -10px;
                right: -10px;
                bottom: -10px;
            }
            
            /* Optimize for thumb reach */
            .mobile-optimized .fixed-bottom {
                bottom: env(safe-area-inset-bottom, 20px);
            }
            
            /* iOS safe areas */
            @supports (padding: max(0px)) {
                .mobile-optimized {
                    padding-left: max(1rem, env(safe-area-inset-left));
                    padding-right: max(1rem, env(safe-area-inset-right));
                }
            }
            
            /* Landscape optimizations */
            @media (orientation: landscape) and (max-height: 500px) {
                .mobile-optimized .full-viewport {
                    min-height: auto;
                    padding: 2rem 1rem;
                }
                
                .mobile-optimized .hero-title {
                    font-size: 1.5rem;
                }
            }
        `;
        document.head.appendChild(styles);
    }
    
    static optimizeTouchInteractions() {
        // Convert hover effects to touch
        document.querySelectorAll('[data-hover-reveal]').forEach(element => {
            element.addEventListener('touchstart', function(e) {
                e.preventDefault();
                this.classList.add('touch-active');
            });
            
            element.addEventListener('touchend', function() {
                setTimeout(() => {
                    this.classList.remove('touch-active');
                }, 500);
            });
        });
        
        // Prevent double-tap zoom
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, { passive: false });
        
        // Add touch feedback
        document.addEventListener('touchstart', (e) => {
            const target = e.target.closest('button, a, .touchable');
            if (target) {
                target.style.transform = 'scale(0.95)';
                target.style.opacity = '0.8';
            }
        });
        
        document.addEventListener('touchend', (e) => {
            const target = e.target.closest('button, a, .touchable');
            if (target) {
                setTimeout(() => {
                    target.style.transform = '';
                    target.style.opacity = '';
                }, 100);
            }
        });
    }
    
    static enableSwipeNavigation() {
        let touchStartX = 0;
        let touchStartY = 0;
        let touchEndX = 0;
        let touchEndY = 0;
        
        const handleSwipe = () => {
            const swipeThreshold = 50;
            const verticalThreshold = 100;
            
            const diffX = touchEndX - touchStartX;
            const diffY = Math.abs(touchEndY - touchStartY);
            
            // Only process horizontal swipes
            if (Math.abs(diffX) > swipeThreshold && diffY < verticalThreshold) {
                if (diffX > 0) {
                    this.navigateToPreviousSection();
                } else {
                    this.navigateToNextSection();
                }
            }
        };
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });
        
        document.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            handleSwipe();
        }, { passive: true });
    }
    
    static navigateToNextSection() {
        const sections = Array.from(document.querySelectorAll('section'));
        const currentSection = sections.find(section => {
            const rect = section.getBoundingClientRect();
            return rect.top >= -100 && rect.top <= window.innerHeight / 2;
        });
        
        if (currentSection) {
            const currentIndex = sections.indexOf(currentSection);
            if (currentIndex < sections.length - 1) {
                sections[currentIndex + 1].scrollIntoView({ behavior: 'smooth' });
                this.announceNavigation('Next section');
            }
        }
    }
    
    static navigateToPreviousSection() {
        const sections = Array.from(document.querySelectorAll('section'));
        const currentSection = sections.find(section => {
            const rect = section.getBoundingClientRect();
            return rect.top >= -100 && rect.top <= window.innerHeight / 2;
        });
        
        if (currentSection) {
            const currentIndex = sections.indexOf(currentSection);
            if (currentIndex > 0) {
                sections[currentIndex - 1].scrollIntoView({ behavior: 'smooth' });
                this.announceNavigation('Previous section');
            }
        }
    }
    
    static announceNavigation(direction) {
        const announcement = document.createElement('div');
        announcement.className = 'swipe-announcement';
        announcement.textContent = direction;
        announcement.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px 24px;
            border-radius: 20px;
            font-size: 14px;
            z-index: 1000;
            pointer-events: none;
        `;
        document.body.appendChild(announcement);
        
        setTimeout(() => announcement.remove(), 1000);
    }
    
    static optimizeForms() {
        // Auto-zoom prevention
        document.querySelectorAll('input, select, textarea').forEach(element => {
            element.style.fontSize = '16px';
        });
        
        // Add input type attributes for better mobile keyboards
        document.querySelectorAll('input[type="text"]').forEach(input => {
            // Detect email inputs
            if (input.name?.includes('email') || input.id?.includes('email')) {
                input.type = 'email';
            }
            // Detect phone inputs
            if (input.name?.includes('phone') || input.id?.includes('phone')) {
                input.type = 'tel';
            }
        });
        
        // Add autocomplete attributes
        document.querySelectorAll('input').forEach(input => {
            if (!input.autocomplete) {
                if (input.type === 'email') input.autocomplete = 'email';
                if (input.type === 'tel') input.autocomplete = 'tel';
                if (input.name?.includes('name')) input.autocomplete = 'name';
            }
        });
    }
    
    static ensureViewportMeta() {
        let viewport = document.querySelector('meta[name="viewport"]');
        if (!viewport) {
            viewport = document.createElement('meta');
            viewport.name = 'viewport';
            viewport.content = 'width=device-width, initial-scale=1, maximum-scale=5, user-scalable=yes';
            document.head.appendChild(viewport);
        }
    }
    
    static setupOrientationHandling() {
        const handleOrientationChange = () => {
            const orientation = window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
            document.body.dataset.orientation = orientation;
            
            if (orientation === 'landscape' && window.innerHeight < 500) {
                document.body.classList.add('landscape-compact');
            } else {
                document.body.classList.remove('landscape-compact');
            }
        };
        
        window.addEventListener('orientationchange', handleOrientationChange);
        window.addEventListener('resize', handleOrientationChange);
        handleOrientationChange();
    }
    
    static optimizePerformance() {
        // Reduce animation complexity on low-end devices
        if (this.isLowEndDevice()) {
            document.body.classList.add('reduced-motion');
            document.documentElement.style.setProperty('--animation-duration', '0.1s');
        }
        
        // Lazy load images
        if ('IntersectionObserver' in window) {
            const images = document.querySelectorAll('img[data-src]');
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        imageObserver.unobserve(img);
                    }
                });
            });
            
            images.forEach(img => imageObserver.observe(img));
        }
        
        // Throttle scroll events
        let scrollTimeout;
        window.addEventListener('scroll', () => {
            if (!scrollTimeout) {
                scrollTimeout = setTimeout(() => {
                    document.body.classList.add('is-scrolling');
                    scrollTimeout = null;
                }, 100);
            }
            
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                document.body.classList.remove('is-scrolling');
            }, 100);
        }, { passive: true });
    }
    
    static isLowEndDevice() {
        // Check for low-end device indicators
        return (
            navigator.hardwareConcurrency <= 2 ||
            navigator.deviceMemory <= 2 ||
            navigator.connection?.saveData ||
            navigator.connection?.effectiveType === 'slow-2g' ||
            navigator.connection?.effectiveType === '2g'
        );
    }
    
    static removeAdaptations() {
        document.body.classList.remove('mobile-optimized', 'landscape-compact');
        document.documentElement.style.removeProperty('--touch-target');
        
        // Remove mobile event listeners
        // Note: In production, you'd want to properly track and remove these
    }
    
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    MobileAdapter.init();
});

// Also check on load in case DOMContentLoaded already fired
if (document.readyState !== 'loading') {
    MobileAdapter.init();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = MobileAdapter;
}
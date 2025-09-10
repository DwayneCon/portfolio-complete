/**
 * Stress Monitor - Real-time stress detection and adaptation
 * Based on user interaction patterns observed in human services
 */

class StressMonitor {
    constructor() {
        this.stressLevel = 'normal';
        this.metrics = {
            clickPatterns: [],
            scrollVelocity: [],
            mousePath: [],
            dwellTimes: [],
            errorRates: [],
            navigationLoops: 0
        };
        
        this.stressThresholds = {
            rapidClicks: 5,      // clicks per second
            rapidScroll: 10,     // scroll events per second  
            shortDwells: 500,    // milliseconds
            errorThreshold: 3,   // errors in 30 seconds
            loopThreshold: 3     // navigation loops
        };
        
        this.adaptations = {
            touchTargets: false,
            reducedAnimation: false,
            increasedContrast: false,
            simplifiedLayout: false
        };
        
        this.init();
    }

    debounce(func, wait) {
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

    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    }

    init() {
        this.startMonitoring();
        this.setupAdaptiveStyles();
    }

    startMonitoring() {
        // Debounced event handlers
        const debouncedScroll = this.debounce(this.recordScroll.bind(this), 100);
        const throttledMouseMove = this.throttle(this.recordMouseMovement.bind(this), 50);
        const debouncedClick = this.debounce(this.recordClick.bind(this), 50);
        
        // Click pattern monitoring
        document.addEventListener('click', debouncedClick);
        
        // Scroll behavior monitoring
        document.addEventListener('scroll', debouncedScroll);
        
        // Mouse movement monitoring
        document.addEventListener('mousemove', throttledMouseMove);
        
        // Store cleanup functions
        this.cleanupFunctions = [
            () => document.removeEventListener('click', debouncedClick),
            () => document.removeEventListener('scroll', debouncedScroll),
            () => document.removeEventListener('mousemove', throttledMouseMove)
        ];

        // Element focus/dwell time monitoring
        document.addEventListener('focusin', (e) => {
            this.startDwellTimer(e.target);
        });

        document.addEventListener('focusout', (e) => {
            this.endDwellTimer(e.target);
        });

        // Error monitoring (form validation, etc.)
        document.addEventListener('invalid', () => {
            this.recordError();
        });

        // Navigation loop detection
        window.addEventListener('hashchange', () => {
            this.detectNavigationLoop();
        });

        // Analyze stress every 2 seconds
        this.analysisInterval = setInterval(() => {
            this.analyzeStressLevel();
        }, 2000);

        // Clean old data every 30 seconds
        this.cleanupInterval = setInterval(() => {
            this.cleanOldData();
        }, 30000);
    }

    recordClick(event) {
        const now = Date.now();
        this.metrics.clickPatterns.push({
            timestamp: now,
            x: event.clientX,
            y: event.clientY,
            target: event.target.tagName
        });

        // Check for rapid clicking
        const recentClicks = this.metrics.clickPatterns.filter(
            click => now - click.timestamp < 1000
        );

        if (recentClicks.length > this.stressThresholds.rapidClicks) {
            this.escalateStressLevel('rapid-clicking');
        }
    }

    recordScroll() {
        const now = Date.now();
        this.metrics.scrollVelocity.push(now);

        // Check for rapid scrolling
        const recentScrolls = this.metrics.scrollVelocity.filter(
            scroll => now - scroll < 1000
        );

        if (recentScrolls.length > this.stressThresholds.rapidScroll) {
            this.escalateStressLevel('rapid-scrolling');
        }
    }

    recordMouseMovement(event) {
        const now = Date.now();
        this.metrics.mousePath.push({
            timestamp: now,
            x: event.clientX,
            y: event.clientY
        });

        // Analyze mouse path for erratic movement
        if (this.metrics.mousePath.length >= 10) {
            const recent = this.metrics.mousePath.slice(-10);
            const jitter = this.calculateJitter(recent);
            
            if (jitter > 50) { // High jitter threshold
                this.escalateStressLevel('erratic-movement');
            }
        }
    }

    calculateJitter(points) {
        let totalDistance = 0;
        let directDistance = 0;

        for (let i = 1; i < points.length; i++) {
            const prev = points[i - 1];
            const curr = points[i];
            totalDistance += Math.sqrt(
                Math.pow(curr.x - prev.x, 2) + Math.pow(curr.y - prev.y, 2)
            );
        }

        if (points.length >= 2) {
            const first = points[0];
            const last = points[points.length - 1];
            directDistance = Math.sqrt(
                Math.pow(last.x - first.x, 2) + Math.pow(last.y - first.y, 2)
            );
        }

        return directDistance > 0 ? totalDistance / directDistance : 0;
    }

    startDwellTimer(element) {
        element._dwellStart = Date.now();
    }

    endDwellTimer(element) {
        if (element._dwellStart) {
            const dwellTime = Date.now() - element._dwellStart;
            this.metrics.dwellTimes.push(dwellTime);

            // Check for unusually short dwell times (indecision/confusion)
            if (dwellTime < this.stressThresholds.shortDwells) {
                this.escalateStressLevel('short-dwell');
            }

            delete element._dwellStart;
        }
    }

    recordError() {
        const now = Date.now();
        this.metrics.errorRates.push(now);

        // Check recent error rate
        const recentErrors = this.metrics.errorRates.filter(
            error => now - error < 30000
        );

        if (recentErrors.length >= this.stressThresholds.errorThreshold) {
            this.escalateStressLevel('high-error-rate');
        }
    }

    detectNavigationLoop() {
        this.metrics.navigationLoops++;
        
        if (this.metrics.navigationLoops >= this.stressThresholds.loopThreshold) {
            this.escalateStressLevel('navigation-confusion');
        }

        // Reset loop counter after 2 minutes
        setTimeout(() => {
            this.metrics.navigationLoops = Math.max(0, this.metrics.navigationLoops - 1);
        }, 120000);
    }

    escalateStressLevel(reason) {
        const previousLevel = this.stressLevel;
        
        switch(this.stressLevel) {
            case 'normal':
                this.stressLevel = 'mild';
                break;
            case 'mild':
                this.stressLevel = 'moderate';
                break;
            case 'moderate':
                this.stressLevel = 'high';
                break;
            case 'high':
                // Already at maximum
                break;
        }

        if (this.stressLevel !== previousLevel) {
            this.applyStressAdaptations();
            this.announceStressChange(reason);
        }
    }

    analyzeStressLevel() {
        const now = Date.now();
        
        // Calculate current stress indicators
        const recentClicks = this.metrics.clickPatterns.filter(
            click => now - click.timestamp < 5000
        ).length;

        const recentScrolls = this.metrics.scrollVelocity.filter(
            scroll => now - scroll < 5000
        ).length;

        const recentErrors = this.metrics.errorRates.filter(
            error => now - error < 30000
        ).length;

        const avgDwellTime = this.metrics.dwellTimes.length > 0 
            ? this.metrics.dwellTimes.reduce((a, b) => a + b, 0) / this.metrics.dwellTimes.length
            : 1000;

        // Stress scoring (0-100)
        let stressScore = 0;
        
        // Rapid interaction penalty
        if (recentClicks > 3) stressScore += 20;
        if (recentScrolls > 5) stressScore += 20;
        
        // Error penalty
        stressScore += recentErrors * 15;
        
        // Short dwell time penalty
        if (avgDwellTime < 800) stressScore += 15;
        
        // Navigation loop penalty
        stressScore += this.metrics.navigationLoops * 10;

        // Update stress level based on score
        const newLevel = this.getStressLevelFromScore(stressScore);
        
        if (newLevel !== this.stressLevel) {
            this.stressLevel = newLevel;
            this.applyStressAdaptations();
        }

        // Gradual stress reduction if no recent indicators
        if (stressScore === 0 && this.stressLevel !== 'normal') {
            setTimeout(() => {
                this.reduceStressLevel();
            }, 10000);
        }
    }

    getStressLevelFromScore(score) {
        if (score >= 60) return 'high';
        if (score >= 35) return 'moderate';
        if (score >= 15) return 'mild';
        return 'normal';
    }

    reduceStressLevel() {
        switch(this.stressLevel) {
            case 'high':
                this.stressLevel = 'moderate';
                break;
            case 'moderate':
                this.stressLevel = 'mild';
                break;
            case 'mild':
                this.stressLevel = 'normal';
                break;
        }
        
        this.applyStressAdaptations();
    }

    applyStressAdaptations() {
        // Remove existing stress classes
        document.body.classList.remove('stress-mild', 'stress-moderate', 'stress-high');
        
        // Apply current stress level class
        if (this.stressLevel !== 'normal') {
            document.body.classList.add(`stress-${this.stressLevel}`);
        }

        // Update UI indicators
        this.updateStressIndicators();
        
        // Apply specific adaptations based on stress level
        switch(this.stressLevel) {
            case 'mild':
                this.enableLargerTargets();
                break;
            case 'moderate':
                this.enableLargerTargets();
                this.reduceAnimations();
                break;
            case 'high':
                this.enableLargerTargets();
                this.reduceAnimations();
                this.increaseContrast();
                this.simplifyLayout();
                break;
        }
    }

    enableLargerTargets() {
        if (!this.adaptations.touchTargets) {
            this.adaptations.touchTargets = true;
            this.addAdaptationStyle('touch-targets', `
                button, a, input, select, textarea {
                    min-width: 48px !important;
                    min-height: 48px !important;
                    padding: 12px 16px !important;
                    margin: 4px !important;
                    border: 2px solid var(--primary) !important;
                }
            `);
        }
    }

    reduceAnimations() {
        if (!this.adaptations.reducedAnimation) {
            this.adaptations.reducedAnimation = true;
            this.addAdaptationStyle('reduced-animation', `
                *, *::before, *::after {
                    animation-duration: 0.1s !important;
                    transition-duration: 0.1s !important;
                }
            `);
        }
    }

    increaseContrast() {
        if (!this.adaptations.increasedContrast) {
            this.adaptations.increasedContrast = true;
            this.addAdaptationStyle('increased-contrast', `
                * {
                    filter: contrast(1.5) !important;
                }
                
                button, a {
                    background: #000000 !important;
                    color: #ffffff !important;
                    border: 3px solid #ffffff !important;
                }
            `);
        }
    }

    simplifyLayout() {
        if (!this.adaptations.simplifiedLayout) {
            this.adaptations.simplifiedLayout = true;
            
            // Hide non-essential elements
            const nonEssential = document.querySelectorAll(
                '.origin-story, .subtle, .scroll-indicator, .lab-grid'
            );
            
            nonEssential.forEach(element => {
                element.style.display = 'none';
            });
            
            this.addAdaptationStyle('simplified-layout', `
                .section-container {
                    padding: 2rem 1rem !important;
                }
                
                .content-wrapper {
                    max-width: 600px !important;
                }
                
                .hero-content {
                    max-width: 500px !important;
                }
            `);
        }
    }

    addAdaptationStyle(id, css) {
        // Remove existing style if present
        const existing = document.getElementById(`stress-adaptation-${id}`);
        if (existing) existing.remove();
        
        // Add new style
        const style = document.createElement('style');
        style.id = `stress-adaptation-${id}`;
        style.textContent = css;
        document.head.appendChild(style);
    }

    updateStressIndicators() {
        // Update the demo display if it exists
        const indicators = {
            'click-pattern': this.getClickPatternStatus(),
            'scroll-behavior': this.getScrollBehaviorStatus(),
            'hover-time': this.getDwellTimeStatus(),
            'nav-loops': this.getNavigationLoopStatus()
        };

        Object.keys(indicators).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = indicators[id];
                element.style.background = this.getStatusColor(indicators[id]);
            }
        });
    }

    getClickPatternStatus() {
        const recentClicks = this.metrics.clickPatterns.filter(
            click => Date.now() - click.timestamp < 5000
        ).length;
        
        if (recentClicks > 5) return 'Rapid';
        if (recentClicks > 2) return 'Active';
        return 'Normal';
    }

    getScrollBehaviorStatus() {
        const recentScrolls = this.metrics.scrollVelocity.filter(
            scroll => Date.now() - scroll < 5000
        ).length;
        
        if (recentScrolls > 10) return 'Frantic';
        if (recentScrolls > 5) return 'Rapid';
        return 'Smooth';
    }

    getDwellTimeStatus() {
        if (this.metrics.dwellTimes.length === 0) return 'No data';
        
        const avgDwell = this.metrics.dwellTimes.reduce((a, b) => a + b, 0) / this.metrics.dwellTimes.length;
        
        if (avgDwell < 500) return 'Very brief';
        if (avgDwell < 1000) return 'Brief';
        return 'Expected';
    }

    getNavigationLoopStatus() {
        if (this.metrics.navigationLoops === 0) return 'None';
        if (this.metrics.navigationLoops <= 2) return `${this.metrics.navigationLoops} detected`;
        return `${this.metrics.navigationLoops} (confusion)`;
    }

    getStatusColor(status) {
        const normalStatuses = ['Normal', 'Smooth', 'Expected', 'None'];
        const warningStatuses = ['Active', 'Rapid', 'Brief'];
        
        if (normalStatuses.includes(status)) {
            return 'rgba(76, 175, 80, 0.2)';
        } else if (warningStatuses.some(warning => status.includes(warning))) {
            return 'rgba(255, 193, 7, 0.2)';
        } else {
            return 'rgba(255, 107, 53, 0.2)';
        }
    }

    announceStressChange(reason) {
        const messages = {
            'normal': 'Stress level normalized',
            'mild': `Mild stress detected (${reason}). Enabling larger touch targets.`,
            'moderate': `Moderate stress detected (${reason}). Reducing animations and increasing target sizes.`,
            'high': `High stress detected (${reason}). Activating maximum accessibility adaptations.`
        };

        if (window.accessibilityLab) {
            window.accessibilityLab.announceToScreenReader(messages[this.stressLevel]);
            window.accessibilityLab.recordUserAdaptation(`Stress level: ${this.stressLevel} (${reason})`);
        }
    }

    cleanOldData() {
        const now = Date.now();
        const maxAge = 60000; // 1 minute
        
        // Clean old click patterns
        this.metrics.clickPatterns = this.metrics.clickPatterns.filter(
            click => now - click.timestamp < maxAge
        );
        
        // Clean old scroll data
        this.metrics.scrollVelocity = this.metrics.scrollVelocity.filter(
            scroll => now - scroll < maxAge
        );
        
        // Clean old mouse path
        this.metrics.mousePath = this.metrics.mousePath.filter(
            point => now - point.timestamp < maxAge
        );
        
        // Keep only recent dwell times (for running average)
        if (this.metrics.dwellTimes.length > 20) {
            this.metrics.dwellTimes = this.metrics.dwellTimes.slice(-10);
        }
        
        // Clean old error data
        this.metrics.errorRates = this.metrics.errorRates.filter(
            error => now - error < 60000
        );
    }

    setupAdaptiveStyles() {
        // Base stress adaptation styles
        const baseStyles = document.createElement('style');
        baseStyles.id = 'stress-base-styles';
        baseStyles.textContent = `
            .stress-mild {
                --animation-duration: 0.2s;
            }
            
            .stress-moderate {
                --animation-duration: 0.1s;
                --touch-target: 52px;
            }
            
            .stress-high {
                --animation-duration: 0.05s;
                --touch-target: 60px;
                --text-size-base: 18px;
                --text-size-large: 22px;
            }
            
            /* Stress indicator styles */
            .stress-indicator {
                position: fixed;
                top: 50px;
                right: 20px;
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 8px 12px;
                border-radius: 4px;
                font-size: 12px;
                z-index: 1000;
                display: none;
            }
            
            .stress-mild .stress-indicator,
            .stress-moderate .stress-indicator,
            .stress-high .stress-indicator {
                display: block;
            }
            
            .stress-high .stress-indicator {
                background: #dc3545;
                font-weight: bold;
            }
        `;
        document.head.appendChild(baseStyles);
        
        // Add stress indicator element
        const indicator = document.createElement('div');
        indicator.className = 'stress-indicator';
        indicator.id = 'stress-level-indicator';
        indicator.textContent = 'Adaptations Active';
        document.body.appendChild(indicator);
    }

    getStressLevel() {
        return this.stressLevel;
    }

    getMetrics() {
        return this.metrics;
    }

    reset() {
        this.stressLevel = 'normal';
        this.metrics = {
            clickPatterns: [],
            scrollVelocity: [],
            mousePath: [],
            dwellTimes: [],
            errorRates: [],
            navigationLoops: 0
        };
        
        // Remove all stress adaptations
        document.body.classList.remove('stress-mild', 'stress-moderate', 'stress-high');
        
        // Remove adaptation styles
        Object.keys(this.adaptations).forEach(adaptation => {
            const style = document.getElementById(`stress-adaptation-${adaptation}`);
            if (style) style.remove();
        });
        
        this.adaptations = {
            touchTargets: false,
            reducedAnimation: false,
            increasedContrast: false,
            simplifiedLayout: false
        };
    }

    destroy() {
        if (this.cleanupFunctions) {
            this.cleanupFunctions.forEach(cleanup => cleanup());
            this.cleanupFunctions = [];
        }
        // Clear all intervals
        if (this.analysisInterval) clearInterval(this.analysisInterval);
        if (this.cleanupInterval) clearInterval(this.cleanupInterval);
    }
}

// Initialize stress monitor when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.stressMonitor = new StressMonitor();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StressMonitor;
}
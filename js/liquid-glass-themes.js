/**
 * iOS 26 Liquid Glass Adaptive Theme System
 * Intelligent light/dark environment adaptation with smooth transitions
 */

class LiquidGlassThemeSystem {
    constructor() {
        this.currentTheme = 'light';
        this.systemPreference = null;
        this.userPreference = null;
        this.autoMode = true;
        this.ambientLightLevel = null;
        this.timeBasedMode = true;
        this.transitionDuration = 600; // ms
        
        this.init();
    }
    
    init() {
        this.detectSystemPreference();
        this.loadUserPreferences();
        this.setupMediaQueryListener();
        this.setupAmbientLightDetection();
        this.setupTimeBasedDetection();
        this.setupUserInteractionTracking();
        this.applyInitialTheme();
        
        console.log('iOS 26 Liquid Glass Theme System initialized');
    }
    
    detectSystemPreference() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            this.systemPreference = 'dark';
        } else {
            this.systemPreference = 'light';
        }
    }
    
    loadUserPreferences() {
        const saved = localStorage.getItem('liquid-glass-theme-prefs');
        if (saved) {
            try {
                const prefs = JSON.parse(saved);
                this.userPreference = prefs.theme;
                this.autoMode = prefs.autoMode !== false;
                this.timeBasedMode = prefs.timeBasedMode !== false;
            } catch (e) {
                console.warn('Failed to parse theme preferences:', e);
            }
        }
    }
    
    saveUserPreferences() {
        const prefs = {
            theme: this.userPreference,
            autoMode: this.autoMode,
            timeBasedMode: this.timeBasedMode,
            timestamp: Date.now()
        };
        localStorage.setItem('liquid-glass-theme-prefs', JSON.stringify(prefs));
    }
    
    setupMediaQueryListener() {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        mediaQuery.addEventListener('change', (e) => {
            this.systemPreference = e.matches ? 'dark' : 'light';
            
            if (this.autoMode && !this.userPreference) {
                this.updateTheme();
            }
        });
    }
    
    setupAmbientLightDetection() {
        // Use Ambient Light Sensor API if available
        if ('AmbientLightSensor' in window) {
            try {
                const sensor = new AmbientLightSensor({ frequency: 1 });
                
                sensor.addEventListener('reading', () => {
                    this.ambientLightLevel = sensor.illuminance;
                    
                    if (this.autoMode) {
                        this.updateBasedOnAmbientLight();
                    }
                });
                
                sensor.start();
            } catch (error) {
                console.log('Ambient Light Sensor not available:', error);
            }
        }
        
        // Fallback: Use device orientation and battery API hints
        this.setupEnvironmentHints();
    }
    
    setupEnvironmentHints() {
        // Battery level can hint at power saving preferences
        if ('getBattery' in navigator) {
            navigator.getBattery().then(battery => {
                if (battery.level < 0.2 && !battery.charging) {
                    // Low battery - suggest dark mode for power saving
                    this.suggestTheme('dark', 'power-saving');
                }
                
                battery.addEventListener('levelchange', () => {
                    if (battery.level < 0.15 && !battery.charging && this.autoMode) {
                        this.suggestTheme('dark', 'critical-battery');
                    }
                });
            });
        }
        
        // Connection type can influence theme choice
        if ('connection' in navigator) {
            const connection = navigator.connection;
            if (connection.saveData || connection.effectiveType === 'slow-2g') {
                // Data saving mode - prefer simpler themes
                this.enablePerformanceMode();
            }
        }
    }
    
    setupTimeBasedDetection() {
        if (!this.timeBasedMode) return;
        
        const updateTimeBasedTheme = () => {
            const hour = new Date().getHours();
            const isDaytime = hour >= 6 && hour < 20;
            
            const timeBasedTheme = isDaytime ? 'light' : 'dark';
            
            if (this.autoMode && !this.userPreference) {
                if (timeBasedTheme !== this.getTimeBasedSuggestion()) {
                    this.suggestTheme(timeBasedTheme, 'time-based');
                }
            }
        };
        
        // Update every hour
        setInterval(updateTimeBasedTheme, 60 * 60 * 1000);
        updateTimeBasedTheme(); // Initial check
    }
    
    setupUserInteractionTracking() {
        // Track user behavior patterns
        let interactionCount = 0;
        let lastInteractionTime = Date.now();
        
        const trackInteraction = () => {
            interactionCount++;
            lastInteractionTime = Date.now();
            
            // If user is very active, adapt UI for better visibility
            if (interactionCount > 50 && this.autoMode) {
                const timeSinceLastThemeChange = Date.now() - this.getLastThemeChangeTime();
                if (timeSinceLastThemeChange > 300000) { // 5 minutes
                    this.optimizeForActivity();
                }
            }
        };
        
        document.addEventListener('click', trackInteraction, { passive: true });
        document.addEventListener('keydown', trackInteraction, { passive: true });
        document.addEventListener('scroll', trackInteraction, { passive: true });
    }
    
    getTimeBasedSuggestion() {
        const hour = new Date().getHours();
        return hour >= 6 && hour < 20 ? 'light' : 'dark';
    }
    
    updateBasedOnAmbientLight() {
        if (!this.ambientLightLevel) return;
        
        // Thresholds in lux
        const darkThreshold = 10;
        const lightThreshold = 100;
        
        let suggestedTheme;
        if (this.ambientLightLevel < darkThreshold) {
            suggestedTheme = 'dark';
        } else if (this.ambientLightLevel > lightThreshold) {
            suggestedTheme = 'light';
        } else {
            // Ambient zone - use time or system preference
            suggestedTheme = this.getTimeBasedSuggestion();
        }
        
        if (suggestedTheme !== this.currentTheme) {
            this.suggestTheme(suggestedTheme, 'ambient-light');
        }
    }
    
    suggestTheme(theme, reason) {
        // Only auto-switch if no strong user preference
        if (this.userPreference) return;
        
        if (theme !== this.currentTheme) {
            this.setTheme(theme, reason);
        }
    }
    
    applyInitialTheme() {
        let initialTheme = this.userPreference || this.systemPreference || 'light';
        
        // Apply immediately to prevent flash
        this.setTheme(initialTheme, 'initial', false);
    }
    
    setTheme(theme, reason = 'manual', animate = true) {
        if (theme === this.currentTheme) return;
        
        const oldTheme = this.currentTheme;
        this.currentTheme = theme;
        
        if (animate) {
            this.animateThemeTransition(oldTheme, theme);
        } else {
            this.applyThemeImmediately(theme);
        }
        
        this.notifyThemeChange(theme, reason);
        this.saveLastThemeChangeTime();
    }
    
    animateThemeTransition(fromTheme, toTheme) {
        // Add transition class
        document.body.classList.add('theme-transitioning');
        
        // Apply new theme
        this.applyThemeImmediately(toTheme);
        
        // Remove transition class after animation
        setTimeout(() => {
            document.body.classList.remove('theme-transitioning');
        }, this.transitionDuration);
    }
    
    applyThemeImmediately(theme) {
        // Remove existing theme classes
        document.body.classList.remove('light-theme', 'dark-theme');
        
        // Apply new theme class
        document.body.classList.add(`${theme}-theme`);
        
        // Update CSS custom property for immediate use
        document.documentElement.style.setProperty('--current-theme', theme);
        
        // Update liquid glass intensity based on theme
        if (theme === 'dark') {
            document.documentElement.style.setProperty('--specular-intensity', '0.8');
            document.documentElement.style.setProperty('--liquid-glass-saturation', '160%');
        } else {
            document.documentElement.style.setProperty('--specular-intensity', '1.0');
            document.documentElement.style.setProperty('--liquid-glass-saturation', '200%');
        }
    }
    
    notifyThemeChange(theme, reason) {
        // Dispatch custom event
        const event = new CustomEvent('themechange', {
            detail: { theme, reason, timestamp: Date.now() }
        });
        document.dispatchEvent(event);
        
        // Announce to screen readers
        this.announceThemeChange(theme);
    }
    
    announceThemeChange(theme) {
        const announcement = `Theme changed to ${theme} mode`;
        
        // Create temporary announcement for screen readers
        const announcer = document.createElement('div');
        announcer.setAttribute('aria-live', 'polite');
        announcer.setAttribute('aria-atomic', 'true');
        announcer.className = 'sr-only';
        announcer.textContent = announcement;
        
        document.body.appendChild(announcer);
        
        setTimeout(() => {
            document.body.removeChild(announcer);
        }, 1000);
    }
    
    optimizeForActivity() {
        // During high activity, prefer lighter themes for better visibility
        if (this.currentTheme === 'dark' && this.autoMode) {
            const hour = new Date().getHours();
            if (hour >= 8 && hour <= 18) { // During typical work hours
                this.suggestTheme('light', 'activity-optimization');
            }
        }
    }
    
    enablePerformanceMode() {
        document.body.classList.add('liquid-glass-performance-mode');
        
        // Reduce animation complexity
        document.documentElement.style.setProperty('--morphing-transition', '0.2s ease-out');
        document.documentElement.style.setProperty('--liquid-spring', '0.3s ease-out');
    }
    
    saveLastThemeChangeTime() {
        localStorage.setItem('liquid-glass-last-theme-change', Date.now().toString());
    }
    
    getLastThemeChangeTime() {
        const saved = localStorage.getItem('liquid-glass-last-theme-change');
        return saved ? parseInt(saved) : 0;
    }
    
    updateTheme() {
        if (this.userPreference) {
            this.setTheme(this.userPreference, 'user-preference');
        } else if (this.autoMode) {
            this.setTheme(this.systemPreference, 'system-preference');
        }
    }
    
    // Public API
    setUserTheme(theme) {
        this.userPreference = theme;
        this.setTheme(theme, 'user-manual');
        this.saveUserPreferences();
    }
    
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setUserTheme(newTheme);
    }
    
    enableAutoMode() {
        this.autoMode = true;
        this.userPreference = null;
        this.updateTheme();
        this.saveUserPreferences();
    }
    
    disableAutoMode() {
        this.autoMode = false;
        this.saveUserPreferences();
    }
    
    getCurrentTheme() {
        return this.currentTheme;
    }
    
    isAutoMode() {
        return this.autoMode;
    }
    
    // Create theme toggle button
    createThemeToggle(container) {
        const toggle = document.createElement('button');
        toggle.className = 'liquid-glass theme-toggle liquid-button liquid-specular-response';
        toggle.setAttribute('aria-label', 'Toggle theme');
        toggle.innerHTML = `
            <span class="theme-icon light-icon">☀️</span>
            <span class="theme-icon dark-icon">🌙</span>
            <span class="sr-only">Switch color theme</span>
        `;
        
        toggle.addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Update icon based on current theme
        const updateIcon = () => {
            toggle.classList.toggle('dark-active', this.currentTheme === 'dark');
        };
        
        document.addEventListener('themechange', updateIcon);
        updateIcon();
        
        if (container) {
            container.appendChild(toggle);
        }
        
        return toggle;
    }
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.liquidGlassThemes = new LiquidGlassThemeSystem();
});

// Also initialize if DOM is already loaded
if (document.readyState !== 'loading') {
    window.liquidGlassThemes = new LiquidGlassThemeSystem();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LiquidGlassThemeSystem;
}
/**
 * Global Error Handler
 * Ensures accessibility features remain functional even when errors occur
 */

class ErrorHandler {
    static errors = [];
    static maxErrors = 50;
    static recoveryAttempts = new Map();
    
    static init() {
        this.setupErrorHandlers();
        this.setupFallbackMode();
    }
    
    static setupErrorHandlers() {
        // Global error handler
        window.addEventListener('error', (event) => {
            this.handleError({
                type: 'javascript',
                message: event.message,
                source: event.filename,
                line: event.lineno,
                column: event.colno,
                error: event.error,
                timestamp: Date.now()
            });
            
            // Prevent default error handling for accessibility features
            if (this.isAccessibilityError(event)) {
                event.preventDefault();
            }
        });
        
        // Promise rejection handler
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError({
                type: 'promise',
                message: event.reason?.message || event.reason,
                promise: event.promise,
                timestamp: Date.now()
            });
            
            // Prevent default for accessibility-related promises
            if (this.isAccessibilityError(event)) {
                event.preventDefault();
            }
        });
        
        // Resource loading errors
        window.addEventListener('error', (event) => {
            if (event.target !== window) {
                this.handleResourceError(event);
            }
        }, true);
    }
    
    static handleError(errorInfo) {
        // Store error
        this.errors.push(errorInfo);
        if (this.errors.length > this.maxErrors) {
            this.errors.shift();
        }
        
        // Log to console in development
        if (window.location.hostname === 'localhost') {
            console.error('Error caught:', errorInfo);
        }
        
        // Attempt recovery for critical features
        if (this.isCriticalError(errorInfo)) {
            this.attemptRecovery(errorInfo);
        }
        
        // Check if we need to activate fallback mode
        if (this.shouldActivateFallback()) {
            this.activateFallbackMode();
        }
        
        // Analytics (if consented)
        this.logError(errorInfo);
    }
    
    static handleResourceError(event) {
        const target = event.target;
        const errorInfo = {
            type: 'resource',
            tagName: target.tagName,
            source: target.src || target.href,
            message: `Failed to load ${target.tagName} resource`,
            timestamp: Date.now()
        };
        
        this.errors.push(errorInfo);
        
        // Attempt to reload critical resources
        if (this.isCriticalResource(target)) {
            this.reloadResource(target);
        }
    }
    
    static isAccessibilityError(event) {
        const accessibilityFiles = [
            'accessibility-lab.js',
            'stress-monitor.js',
            'voice-control.js',
            'preference-manager.js',
            'silent-profiler.js',
            'consent-manager.js',
            'feature-detector.js'
        ];
        
        const source = event.filename || event.target?.src || '';
        return accessibilityFiles.some(file => source.includes(file));
    }
    
    static isCriticalError(errorInfo) {
        const criticalPatterns = [
            /Cannot read prop/i,
            /undefined is not/i,
            /null is not/i,
            /Failed to execute/i
        ];
        
        return criticalPatterns.some(pattern => 
            pattern.test(errorInfo.message)
        );
    }
    
    static isCriticalResource(element) {
        const criticalResources = [
            'main.css',
            'crisis-mode.css',
            'accessibility-lab.js'
        ];
        
        const source = element.src || element.href || '';
        return criticalResources.some(resource => source.includes(resource));
    }
    
    static attemptRecovery(errorInfo) {
        const source = errorInfo.source || '';
        const feature = this.identifyFeature(source);
        
        if (!feature) return;
        
        // Track recovery attempts
        const attempts = this.recoveryAttempts.get(feature) || 0;
        if (attempts >= 3) {
            console.warn(`Max recovery attempts reached for ${feature}`);
            return;
        }
        
        this.recoveryAttempts.set(feature, attempts + 1);
        
        console.log(`Attempting to recover ${feature}...`);
        
        setTimeout(() => {
            try {
                this.recoverFeature(feature);
            } catch (e) {
                console.error(`Failed to recover ${feature}:`, e);
                this.disableFeature(feature);
            }
        }, 1000);
    }
    
    static identifyFeature(source) {
        const featureMap = {
            'accessibility-lab': 'accessibilityLab',
            'stress-monitor': 'stressMonitor',
            'voice-control': 'voiceControl',
            'preference-manager': 'preferenceManager',
            'silent-profiler': 'silentProfiler',
            'consent-manager': 'consentManager'
        };
        
        for (const [pattern, feature] of Object.entries(featureMap)) {
            if (source.includes(pattern)) {
                return feature;
            }
        }
        
        return null;
    }
    
    static recoverFeature(feature) {
        const featureClasses = {
            accessibilityLab: 'AccessibilityLab',
            stressMonitor: 'StressMonitor',
            voiceControl: 'VoiceControl',
            preferenceManager: 'PreferenceManager',
            silentProfiler: 'SilentProfiler',
            consentManager: 'ConsentManager'
        };
        
        const className = featureClasses[feature];
        if (className && window[className]) {
            // Attempt to create new instance
            window[feature] = new window[className]();
            console.log(`${feature} recovered successfully`);
        } else {
            throw new Error(`Cannot recover ${feature} - class not found`);
        }
    }
    
    static disableFeature(feature) {
        console.warn(`Disabling ${feature} due to repeated errors`);
        
        // Set feature to null and add disabled flag
        if (window[feature]) {
            if (typeof window[feature].destroy === 'function') {
                window[feature].destroy();
            }
            window[feature] = null;
        }
        
        // Add visual indicator
        this.showFeatureDisabledNotice(feature);
    }
    
    static reloadResource(element) {
        const maxRetries = 3;
        const retryCount = parseInt(element.dataset.retryCount || '0');
        
        if (retryCount >= maxRetries) {
            console.warn('Max retries reached for resource:', element.src || element.href);
            return;
        }
        
        element.dataset.retryCount = (retryCount + 1).toString();
        
        setTimeout(() => {
            if (element.tagName === 'LINK') {
                element.href = element.href + '?retry=' + Date.now();
            } else if (element.tagName === 'SCRIPT') {
                const newScript = document.createElement('script');
                newScript.src = element.src + '?retry=' + Date.now();
                newScript.dataset.retryCount = element.dataset.retryCount;
                element.parentNode?.replaceChild(newScript, element);
            }
        }, 1000 * (retryCount + 1));
    }
    
    static shouldActivateFallback() {
        // Activate fallback if too many errors in short time
        const recentErrors = this.errors.filter(
            error => Date.now() - error.timestamp < 10000
        );
        
        return recentErrors.length > 10;
    }
    
    static setupFallbackMode() {
        // Pre-create fallback styles
        const fallbackStyles = document.createElement('style');
        fallbackStyles.id = 'fallback-styles';
        fallbackStyles.textContent = `
            .fallback-mode {
                /* Ensure basic readability */
                font-family: Arial, sans-serif !important;
                line-height: 1.6 !important;
                color: #000 !important;
                background: #fff !important;
            }
            
            .fallback-mode * {
                animation: none !important;
                transition: none !important;
            }
            
            .fallback-mode button,
            .fallback-mode a {
                padding: 12px 24px !important;
                border: 2px solid #000 !important;
                background: #f0f0f0 !important;
                color: #000 !important;
                text-decoration: underline !important;
            }
            
            .fallback-mode .requires-js {
                display: none !important;
            }
            
            .fallback-mode .no-js-fallback {
                display: block !important;
            }
            
            .fallback-notice {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                background: #ff0;
                color: #000;
                padding: 12px;
                text-align: center;
                font-weight: bold;
                z-index: 10000;
            }
        `;
        fallbackStyles.disabled = true;
        document.head.appendChild(fallbackStyles);
    }
    
    static activateFallbackMode() {
        console.warn('Activating fallback mode due to errors');
        
        // Enable fallback styles
        const fallbackStyles = document.getElementById('fallback-styles');
        if (fallbackStyles) {
            fallbackStyles.disabled = false;
        }
        
        // Add fallback class
        document.body.classList.add('fallback-mode');
        
        // Show notice
        const notice = document.createElement('div');
        notice.className = 'fallback-notice';
        notice.textContent = 'Simplified mode active due to technical issues. Core features still available.';
        document.body.insertBefore(notice, document.body.firstChild);
        
        // Disable problematic features
        ['stressMonitor', 'silentProfiler'].forEach(feature => {
            if (window[feature]?.destroy) {
                window[feature].destroy();
            }
        });
        
        // Log fallback activation
        this.logError({
            type: 'fallback',
            message: 'Fallback mode activated',
            errorCount: this.errors.length,
            timestamp: Date.now()
        });
    }
    
    static showFeatureDisabledNotice(feature) {
        const notice = document.createElement('div');
        notice.className = 'feature-disabled-notice';
        notice.innerHTML = `
            <span>${feature} temporarily disabled</span>
            <button onclick="ErrorHandler.retryFeature('${feature}')">Retry</button>
        `;
        notice.style.cssText = `
            position: fixed;
            bottom: 80px;
            right: 20px;
            background: rgba(255, 255, 255, 0.95);
            border: 2px solid #ff6b35;
            padding: 12px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 1000;
        `;
        document.body.appendChild(notice);
        
        setTimeout(() => notice.remove(), 10000);
    }
    
    static retryFeature(feature) {
        this.recoveryAttempts.set(feature, 0);
        this.attemptRecovery({ source: feature });
    }
    
    static logError(errorInfo) {
        // Only log if user consented to analytics
        if (!window.consentManager?.hasConsent('analytics')) {
            return;
        }
        
        // Sanitize error info
        const sanitized = {
            type: errorInfo.type,
            message: errorInfo.message?.substring(0, 100),
            source: errorInfo.source?.replace(/.*\//, ''), // Remove path
            timestamp: errorInfo.timestamp
        };
        
        // In production, you'd send this to an analytics service
        if (window.location.hostname !== 'localhost') {
            // fetch('/api/errors', { method: 'POST', body: JSON.stringify(sanitized) });
        }
    }
    
    static getErrorReport() {
        const report = {
            totalErrors: this.errors.length,
            errorsByType: {},
            mostCommon: null,
            criticalErrors: [],
            recoveryAttempts: Array.from(this.recoveryAttempts.entries())
        };
        
        // Group errors by type
        this.errors.forEach(error => {
            report.errorsByType[error.type] = (report.errorsByType[error.type] || 0) + 1;
        });
        
        // Find most common error
        let maxCount = 0;
        Object.entries(report.errorsByType).forEach(([type, count]) => {
            if (count > maxCount) {
                maxCount = count;
                report.mostCommon = type;
            }
        });
        
        // List critical errors
        report.criticalErrors = this.errors.filter(e => this.isCriticalError(e));
        
        return report;
    }
    
    static clearErrors() {
        this.errors = [];
        this.recoveryAttempts.clear();
        console.log('Error history cleared');
    }
}

// Initialize error handler immediately
ErrorHandler.init();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandler;
}
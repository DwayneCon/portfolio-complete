/**
 * Consent Manager - GDPR-compliant consent for accessibility features
 * Ensures user privacy while enabling helpful adaptations
 */

class ConsentManager {
    constructor() {
        this.consent = this.loadConsent();
        this.consentCallbacks = new Set();
        
        if (!this.consent.hasBeenAsked) {
            // Delay showing consent to not overwhelm on first load
            setTimeout(() => this.showConsentDialog(), 1500);
        } else {
            this.initializeConsented();
        }
    }
    
    loadConsent() {
        try {
            const stored = localStorage.getItem('accessibility-consent');
            return stored ? JSON.parse(stored) : {
                hasBeenAsked: false,
                monitoring: false,
                storage: false,
                analytics: false,
                timestamp: null
            };
        } catch (error) {
            return {
                hasBeenAsked: false,
                monitoring: false,
                storage: false,
                analytics: false,
                timestamp: null
            };
        }
    }
    
    saveConsent() {
        try {
            localStorage.setItem('accessibility-consent', JSON.stringify(this.consent));
        } catch (error) {
            console.warn('Could not save consent preferences:', error);
        }
    }
    
    showConsentDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'consent-dialog';
        dialog.setAttribute('role', 'dialog');
        dialog.setAttribute('aria-labelledby', 'consent-title');
        dialog.setAttribute('aria-describedby', 'consent-description');
        dialog.innerHTML = `
            <div class="consent-backdrop"></div>
            <div class="consent-content">
                <h2 id="consent-title">Welcome! Let's Personalize Your Experience</h2>
                <p id="consent-description">
                    This site can adapt to your needs by learning from how you interact with it. 
                    All data stays on your device and is never sent anywhere.
                </p>
                
                <div class="consent-options">
                    <div class="consent-option">
                        <label>
                            <input type="checkbox" id="consent-monitoring" checked>
                            <span class="consent-label">
                                <strong>Adaptive Monitoring</strong>
                                <small>Detect stress, confusion, or difficulty to automatically simplify the interface</small>
                            </span>
                        </label>
                    </div>
                    
                    <div class="consent-option">
                        <label>
                            <input type="checkbox" id="consent-storage" checked>
                            <span class="consent-label">
                                <strong>Remember Preferences</strong>
                                <small>Save your accessibility settings for next time</small>
                            </span>
                        </label>
                    </div>
                    
                    <div class="consent-option">
                        <label>
                            <input type="checkbox" id="consent-analytics">
                            <span class="consent-label">
                                <strong>Anonymous Analytics</strong>
                                <small>Help improve accessibility features (no personal data collected)</small>
                            </span>
                        </label>
                    </div>
                </div>
                
                <div class="consent-actions">
                    <button class="consent-accept" onclick="window.consentManager.accept()">
                        Accept All & Continue
                    </button>
                    <button class="consent-customize" onclick="window.consentManager.save()">
                        Save My Choices
                    </button>
                    <button class="consent-decline" onclick="window.consentManager.decline()">
                        Use Basic Mode
                    </button>
                </div>
                
                <p class="consent-note">
                    You can change these settings anytime using the accessibility panel.
                </p>
            </div>
        `;
        
        this.addConsentStyles();
        document.body.appendChild(dialog);
        
        // Focus management
        const firstButton = dialog.querySelector('.consent-accept');
        firstButton.focus();
        
        // Trap focus in dialog
        this.trapFocus(dialog);
    }
    
    addConsentStyles() {
        const styles = document.createElement('style');
        styles.id = 'consent-styles';
        styles.textContent = `
            .consent-dialog {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }
            
            .consent-backdrop {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                backdrop-filter: blur(5px);
            }
            
            .consent-content {
                position: relative;
                background: white;
                border-radius: 12px;
                padding: 32px;
                max-width: 500px;
                width: 100%;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
                animation: slideUp 0.3s ease;
            }
            
            @keyframes slideUp {
                from {
                    transform: translateY(20px);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }
            
            .consent-content h2 {
                margin: 0 0 16px 0;
                color: #0066cc;
            }
            
            .consent-options {
                margin: 24px 0;
            }
            
            .consent-option {
                margin: 16px 0;
                padding: 12px;
                border: 1px solid #e0e0e0;
                border-radius: 8px;
                transition: all 0.2s ease;
            }
            
            .consent-option:hover {
                background: #f5f5f5;
                border-color: #0066cc;
            }
            
            .consent-option label {
                display: flex;
                align-items: flex-start;
                cursor: pointer;
            }
            
            .consent-option input[type="checkbox"] {
                margin-right: 12px;
                margin-top: 4px;
                min-width: 18px;
                min-height: 18px;
            }
            
            .consent-label strong {
                display: block;
                margin-bottom: 4px;
                color: #333;
            }
            
            .consent-label small {
                display: block;
                color: #666;
                font-size: 12px;
                line-height: 1.4;
            }
            
            .consent-actions {
                display: flex;
                gap: 12px;
                margin-top: 24px;
            }
            
            .consent-actions button {
                flex: 1;
                padding: 12px 20px;
                border: none;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            
            .consent-accept {
                background: #0066cc;
                color: white;
            }
            
            .consent-accept:hover {
                background: #0052a3;
                transform: translateY(-2px);
            }
            
            .consent-customize {
                background: #f0f0f0;
                color: #333;
            }
            
            .consent-customize:hover {
                background: #e0e0e0;
            }
            
            .consent-decline {
                background: transparent;
                color: #666;
                border: 1px solid #ccc;
            }
            
            .consent-decline:hover {
                background: #f5f5f5;
            }
            
            .consent-note {
                margin-top: 16px;
                font-size: 12px;
                color: #666;
                text-align: center;
            }
        `;
        document.head.appendChild(styles);
    }
    
    trapFocus(element) {
        const focusableElements = element.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];
        
        element.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstFocusable) {
                        e.preventDefault();
                        lastFocusable.focus();
                    }
                } else {
                    if (document.activeElement === lastFocusable) {
                        e.preventDefault();
                        firstFocusable.focus();
                    }
                }
            }
            
            if (e.key === 'Escape') {
                this.decline();
            }
        });
    }
    
    accept() {
        this.consent = {
            hasBeenAsked: true,
            monitoring: true,
            storage: true,
            analytics: document.getElementById('consent-analytics')?.checked || false,
            timestamp: Date.now()
        };
        this.saveConsent();
        this.closeDialog();
        this.initializeConsented();
    }
    
    save() {
        this.consent = {
            hasBeenAsked: true,
            monitoring: document.getElementById('consent-monitoring')?.checked || false,
            storage: document.getElementById('consent-storage')?.checked || false,
            analytics: document.getElementById('consent-analytics')?.checked || false,
            timestamp: Date.now()
        };
        this.saveConsent();
        this.closeDialog();
        this.initializeConsented();
    }
    
    decline() {
        this.consent = {
            hasBeenAsked: true,
            monitoring: false,
            storage: false,
            analytics: false,
            timestamp: Date.now()
        };
        this.saveConsent();
        this.closeDialog();
        this.initializeBasicFeatures();
    }
    
    closeDialog() {
        const dialog = document.querySelector('.consent-dialog');
        if (dialog) {
            dialog.remove();
        }
    }
    
    initializeConsented() {
        // Initialize features based on consent
        if (this.consent.monitoring) {
            // Initialize monitoring features
            if (window.stressMonitor) {
                console.log('Stress monitoring enabled with consent');
            }
            if (window.silentProfiler) {
                console.log('Profiling enabled with consent');
            }
        }
        
        if (this.consent.storage) {
            // Enable preference saving
            if (window.preferenceManager) {
                console.log('Preference storage enabled with consent');
            }
        }
        
        // Notify listeners
        this.notifyConsentChange();
    }
    
    initializeBasicFeatures() {
        // Initialize only non-tracking features
        console.log('Basic mode - no tracking features enabled');
        
        // Disable monitoring features
        if (window.stressMonitor) {
            window.stressMonitor.destroy?.();
        }
        if (window.silentProfiler) {
            window.silentProfiler.disable?.();
        }
        
        // Show notice
        this.showBasicModeNotice();
    }
    
    showBasicModeNotice() {
        const notice = document.createElement('div');
        notice.className = 'basic-mode-notice';
        notice.innerHTML = `
            <p>Basic mode active - adaptive features disabled</p>
            <button onclick="window.consentManager.showConsentDialog()">
                Enable Features
            </button>
        `;
        notice.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: rgba(255, 255, 255, 0.95);
            padding: 12px 16px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            display: flex;
            align-items: center;
            gap: 12px;
            z-index: 100;
        `;
        document.body.appendChild(notice);
        
        setTimeout(() => notice.remove(), 10000);
    }
    
    hasConsent(type) {
        return this.consent[type] === true;
    }
    
    updateConsent(type, value) {
        this.consent[type] = value;
        this.consent.timestamp = Date.now();
        this.saveConsent();
        this.notifyConsentChange();
    }
    
    onConsentChange(callback) {
        this.consentCallbacks.add(callback);
    }
    
    notifyConsentChange() {
        this.consentCallbacks.forEach(callback => {
            try {
                callback(this.consent);
            } catch (error) {
                console.error('Consent callback error:', error);
            }
        });
    }
    
    revokeConsent() {
        this.consent = {
            hasBeenAsked: true,
            monitoring: false,
            storage: false,
            analytics: false,
            timestamp: Date.now()
        };
        this.saveConsent();
        
        // Clear stored data
        this.clearStoredData();
        
        // Reinitialize as basic
        this.initializeBasicFeatures();
    }
    
    clearStoredData() {
        // Clear all accessibility-related localStorage
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && (key.includes('accessibility') || key.includes('preference'))) {
                keysToRemove.push(key);
            }
        }
        keysToRemove.forEach(key => localStorage.removeItem(key));
        
        console.log('All accessibility data cleared');
    }
}

// Initialize consent manager
document.addEventListener('DOMContentLoaded', () => {
    window.consentManager = new ConsentManager();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ConsentManager;
}
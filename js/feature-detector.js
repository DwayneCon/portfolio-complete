/**
 * Feature Detection System
 * Checks browser capabilities and provides fallbacks
 */

class FeatureDetector {
    static capabilities = {};
    
    static async detectAll() {
        this.capabilities = {
            // Speech APIs
            speechRecognition: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
            speechSynthesis: 'speechSynthesis' in window,
            
            // Device APIs
            vibration: 'vibrate' in navigator,
            bluetooth: 'bluetooth' in navigator,
            
            // Media queries
            touchScreen: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
            reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
            highContrast: window.matchMedia('(prefers-contrast: high)').matches,
            darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
            
            // Storage
            localStorage: this.testLocalStorage(),
            sessionStorage: this.testSessionStorage(),
            indexedDB: 'indexedDB' in window,
            
            // Performance
            requestIdleCallback: 'requestIdleCallback' in window,
            intersectionObserver: 'IntersectionObserver' in window,
            mutationObserver: 'MutationObserver' in window,
            
            // Network
            onLine: navigator.onLine,
            connection: 'connection' in navigator,
            serviceWorker: 'serviceWorker' in navigator,
            
            // Display
            screenWidth: window.screen.width,
            screenHeight: window.screen.height,
            pixelRatio: window.devicePixelRatio || 1,
            colorDepth: window.screen.colorDepth,
            
            // Browser
            webGL: this.testWebGL(),
            webAudio: 'AudioContext' in window || 'webkitAudioContext' in window,
            webRTC: 'RTCPeerConnection' in window,
            
            // Accessibility
            screenReader: this.detectScreenReader()
        };
        
        this.provideFallbacks();
        return this.capabilities;
    }
    
    static testLocalStorage() {
        try {
            const test = '__localStorage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }
    
    static testSessionStorage() {
        try {
            const test = '__sessionStorage_test__';
            sessionStorage.setItem(test, test);
            sessionStorage.removeItem(test);
            return true;
        } catch (e) {
            return false;
        }
    }
    
    static testWebGL() {
        try {
            const canvas = document.createElement('canvas');
            return !!(window.WebGLRenderingContext && 
                (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
        } catch (e) {
            return false;
        }
    }
    
    static detectScreenReader() {
        // Multiple heuristics for screen reader detection
        const indicators = [
            // Check for ARIA live regions being actively used
            document.querySelectorAll('[aria-live="polite"], [aria-live="assertive"]').length > 2,
            
            // Check for screen reader specific CSS
            window.getComputedStyle(document.body).getPropertyValue('--sr-only-display') === 'none',
            
            // Check for focused elements without mouse interaction
            document.activeElement !== document.body && !this.hasRecentMouseActivity,
            
            // Check media query for reduced motion (common with screen readers)
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ];
        
        return indicators.filter(Boolean).length >= 2;
    }
    
    static provideFallbacks() {
        const fallbacks = {
            speechRecognition: () => {
                console.log('Speech recognition not available - showing text input alternative');
                this.showTextInputFallback();
            },
            
            speechSynthesis: () => {
                console.log('Speech synthesis not available - using visual feedback only');
                this.useVisualFeedback();
            },
            
            localStorage: () => {
                console.log('localStorage not available - using memory storage');
                this.useMemoryStorage();
            },
            
            serviceWorker: () => {
                console.log('Service Worker not available - offline mode disabled');
                this.disableOfflineMode();
            },
            
            intersectionObserver: () => {
                console.log('IntersectionObserver not available - using scroll events');
                this.useScrollEventsFallback();
            },
            
            requestIdleCallback: () => {
                // Polyfill requestIdleCallback
                window.requestIdleCallback = window.requestIdleCallback || function(callback) {
                    const start = Date.now();
                    return setTimeout(() => {
                        callback({
                            didTimeout: false,
                            timeRemaining: () => Math.max(0, 50 - (Date.now() - start))
                        });
                    }, 1);
                };
            }
        };
        
        Object.entries(this.capabilities).forEach(([feature, available]) => {
            if (!available && fallbacks[feature]) {
                fallbacks[feature]();
            }
        });
    }
    
    static showTextInputFallback() {
        // Add text input as voice control alternative
        const voiceButton = document.querySelector('.voice-toggle');
        if (voiceButton) {
            const textInput = document.createElement('input');
            textInput.type = 'text';
            textInput.placeholder = 'Type commands here...';
            textInput.className = 'voice-fallback-input';
            textInput.style.cssText = `
                padding: 8px 12px;
                border: 2px solid #0066cc;
                border-radius: 20px;
                margin-left: 8px;
                font-size: 14px;
            `;
            
            textInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && window.voiceControl) {
                    window.voiceControl.processCommand(e.target.value);
                    e.target.value = '';
                }
            });
            
            voiceButton.parentElement.appendChild(textInput);
            voiceButton.style.display = 'none';
        }
    }
    
    static useVisualFeedback() {
        // Override speech methods with visual alternatives
        if (window.accessibilityLab) {
            const originalSpeak = window.accessibilityLab.announceToScreenReader;
            window.accessibilityLab.announceToScreenReader = function(message) {
                // Show visual toast instead
                const toast = document.createElement('div');
                toast.className = 'visual-announcement';
                toast.textContent = message;
                toast.style.cssText = `
                    position: fixed;
                    bottom: 100px;
                    left: 50%;
                    transform: translateX(-50%);
                    background: rgba(0, 0, 0, 0.8);
                    color: white;
                    padding: 12px 24px;
                    border-radius: 8px;
                    z-index: 1000;
                    animation: slideUp 0.3s ease;
                `;
                document.body.appendChild(toast);
                
                setTimeout(() => toast.remove(), 3000);
                
                // Still call original for screen readers
                originalSpeak.call(this, message);
            };
        }
    }
    
    static useMemoryStorage() {
        // Fallback storage in memory
        window.memoryStorage = {
            data: {},
            setItem(key, value) {
                this.data[key] = value;
            },
            getItem(key) {
                return this.data[key] || null;
            },
            removeItem(key) {
                delete this.data[key];
            },
            clear() {
                this.data = {};
            }
        };
        
        // Override localStorage calls
        if (!window.localStorage) {
            window.localStorage = window.memoryStorage;
        }
    }
    
    static disableOfflineMode() {
        // Remove offline-related UI elements
        const offlineIndicators = document.querySelectorAll('.offline-capable');
        offlineIndicators.forEach(el => el.style.display = 'none');
    }
    
    static useScrollEventsFallback() {
        // Polyfill IntersectionObserver with scroll events
        if (!window.IntersectionObserver) {
            window.IntersectionObserver = class {
                constructor(callback, options) {
                    this.callback = callback;
                    this.elements = new Set();
                    this.options = options || {};
                    
                    this.checkVisibility = this.throttle(() => {
                        const entries = [];
                        this.elements.forEach(element => {
                            const rect = element.getBoundingClientRect();
                            const inViewport = rect.top < window.innerHeight && rect.bottom > 0;
                            entries.push({
                                target: element,
                                isIntersecting: inViewport,
                                boundingClientRect: rect
                            });
                        });
                        this.callback(entries, this);
                    }, 100);
                    
                    window.addEventListener('scroll', this.checkVisibility);
                    window.addEventListener('resize', this.checkVisibility);
                }
                
                observe(element) {
                    this.elements.add(element);
                    this.checkVisibility();
                }
                
                unobserve(element) {
                    this.elements.delete(element);
                }
                
                disconnect() {
                    this.elements.clear();
                    window.removeEventListener('scroll', this.checkVisibility);
                    window.removeEventListener('resize', this.checkVisibility);
                }
                
                throttle(func, limit) {
                    let inThrottle;
                    return function() {
                        const args = arguments;
                        const context = this;
                        if (!inThrottle) {
                            func.apply(context, args);
                            inThrottle = true;
                            setTimeout(() => inThrottle = false, limit);
                        }
                    };
                }
            };
        }
    }
    
    static getReport() {
        const report = {
            supported: [],
            unsupported: [],
            warnings: []
        };
        
        Object.entries(this.capabilities).forEach(([feature, supported]) => {
            if (supported) {
                report.supported.push(feature);
            } else {
                report.unsupported.push(feature);
            }
        });
        
        // Add warnings for critical features
        if (!this.capabilities.localStorage) {
            report.warnings.push('Preferences cannot be saved without localStorage');
        }
        
        if (!this.capabilities.speechRecognition) {
            report.warnings.push('Voice control unavailable');
        }
        
        return report;
    }
    
    static async runDiagnostics() {
        console.group('Feature Detection Diagnostics');
        
        await this.detectAll();
        const report = this.getReport();
        
        console.log('✅ Supported features:', report.supported.length);
        report.supported.forEach(f => console.log('  ✓', f));
        
        console.log('❌ Unsupported features:', report.unsupported.length);
        report.unsupported.forEach(f => console.log('  ✗', f));
        
        if (report.warnings.length > 0) {
            console.warn('⚠️ Warnings:');
            report.warnings.forEach(w => console.warn('  !', w));
        }
        
        console.groupEnd();
        
        return report;
    }
}

// Initialize feature detection
document.addEventListener('DOMContentLoaded', async () => {
    await FeatureDetector.detectAll();
    
    // Notify other modules
    window.dispatchEvent(new CustomEvent('features-detected', {
        detail: FeatureDetector.capabilities
    }));
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FeatureDetector;
}
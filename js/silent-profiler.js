/**
 * Silent Accessibility Profiler
 * Detects user needs without intrusive prompts
 * Based on behavioral patterns observed in human services work
 */

(function() {
    'use strict';
    
    class SilentProfiler {
        constructor() {
            this.profile = {
                inputMethod: 'unknown', // mouse, keyboard, touch, assistive
                visualNeeds: 'unknown', // normal, high-contrast, large-text, color-blind
                motorNeeds: 'unknown', // normal, tremor, precision-issues
                cognitiveNeeds: 'unknown', // normal, simple-preferred, focus-issues
                temporalPatterns: 'unknown', // rushed, methodical, hesitant
                confidence: 0
            };
            
            this.detectionMethods = new Map();
            this.evidence = [];
            this.startTime = Date.now();
            this.isProfiled = false;
            
            this.init();
        }

        init() {
            // Wait for DOM to be ready
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.startProfiling());
            } else {
                this.startProfiling();
            }
        }

        startProfiling() {
            // Check for consent before profiling
            if (window.consentManager && !window.consentManager.hasConsent('monitoring')) {
                console.log('Silent profiling disabled - no consent');
                this.isProfiled = true; // Mark as complete to prevent retries
                return;
            }
            
            this.setupDetectionMethods();
            this.startDetection();
            
            // Complete profiling after sufficient data
            setTimeout(() => {
                this.completeProfiling();
            }, 5000); // 5 seconds of observation
        }

        setupDetectionMethods() {
            // Input method detection
            this.detectionMethods.set('mouse', {
                setup: () => {
                    document.addEventListener('mousemove', (e) => this.recordMouseMovement(e));
                    document.addEventListener('click', (e) => this.recordClick(e));
                },
                confidence: 0
            });

            this.detectionMethods.set('keyboard', {
                setup: () => {
                    document.addEventListener('keydown', (e) => this.recordKeyPress(e));
                    document.addEventListener('focusin', (e) => this.recordFocus(e));
                },
                confidence: 0
            });

            this.detectionMethods.set('touch', {
                setup: () => {
                    document.addEventListener('touchstart', (e) => this.recordTouch(e));
                    document.addEventListener('touchmove', (e) => this.recordTouchMove(e));
                },
                confidence: 0
            });

            this.detectionMethods.set('assistive', {
                setup: () => {
                    this.detectScreenReader();
                    this.detectVoiceControl();
                },
                confidence: 0
            });

            // Visual needs detection
            this.setupVisualDetection();
            
            // Motor needs detection
            this.setupMotorDetection();
            
            // Cognitive needs detection
            this.setupCognitiveDetection();
        }

        startDetection() {
            this.detectionMethods.forEach((method, name) => {
                try {
                    method.setup();
                } catch (error) {
                    console.warn(`Failed to setup detection for ${name}:`, error);
                }
            });
        }

        recordMouseMovement(event) {
            this.detectionMethods.get('mouse').confidence += 0.1;
            
            // Analyze movement patterns
            const now = Date.now();
            if (!this.lastMouseEvent) {
                this.lastMouseEvent = { x: event.clientX, y: event.clientY, time: now };
                return;
            }

            const timeDiff = now - this.lastMouseEvent.time;
            const distance = Math.sqrt(
                Math.pow(event.clientX - this.lastMouseEvent.x, 2) + 
                Math.pow(event.clientY - this.lastMouseEvent.y, 2)
            );

            if (timeDiff > 0) {
                const velocity = distance / timeDiff;
                
                // Detect potential tremor (rapid, small movements)
                if (distance < 10 && timeDiff < 50) {
                    this.addEvidence('motor', 'tremor-pattern', 0.3);
                }
                
                // Detect hesitant movement (slow, paused)
                if (velocity < 0.1 && distance > 50) {
                    this.addEvidence('cognitive', 'hesitant-movement', 0.2);
                }
            }

            this.lastMouseEvent = { x: event.clientX, y: event.clientY, time: now };
        }

        recordClick(event) {
            this.detectionMethods.get('mouse').confidence += 0.2;
            
            // Analyze click accuracy
            const target = event.target;
            const rect = target.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            
            const offset = Math.sqrt(
                Math.pow(event.clientX - centerX, 2) + 
                Math.pow(event.clientY - centerY, 2)
            );

            // Large offset suggests precision issues
            if (offset > 20) {
                this.addEvidence('motor', 'precision-issues', 0.4);
                this.addEvidence('visual', 'target-size-issues', 0.3);
            }

            // Track click timing patterns
            if (!this.lastClickTime) {
                this.lastClickTime = Date.now();
                return;
            }

            const timeBetweenClicks = Date.now() - this.lastClickTime;
            
            // Very rapid clicks might indicate frustration or motor issues
            if (timeBetweenClicks < 200) {
                this.addEvidence('motor', 'rapid-clicking', 0.3);
                this.addEvidence('cognitive', 'frustrated-interaction', 0.2);
            }
            
            // Very slow clicks might indicate cognitive processing needs
            if (timeBetweenClicks > 3000) {
                this.addEvidence('cognitive', 'slow-processing', 0.2);
            }

            this.lastClickTime = Date.now();
        }

        recordKeyPress(event) {
            this.detectionMethods.get('keyboard').confidence += 0.3;
            
            // Detect keyboard-only navigation
            if (event.key === 'Tab') {
                this.addEvidence('input', 'keyboard-navigation', 0.4);
            }
            
            // Detect assistive technology shortcuts
            const assistiveKeys = ['F6', 'F7', 'Insert', 'CapsLock'];
            if (assistiveKeys.includes(event.key)) {
                this.addEvidence('assistive', 'at-shortcuts', 0.6);
            }

            // Track typing patterns
            if (event.key.length === 1) { // Character keys
                const now = Date.now();
                if (this.lastKeyTime) {
                    const timeBetweenKeys = now - this.lastKeyTime;
                    
                    // Very slow typing might indicate motor difficulties
                    if (timeBetweenKeys > 1000) {
                        this.addEvidence('motor', 'slow-typing', 0.2);
                    }
                    
                    // Consistent slow typing suggests preference for slower pace
                    if (timeBetweenKeys > 500) {
                        this.addEvidence('cognitive', 'methodical-pace', 0.1);
                    }
                }
                this.lastKeyTime = now;
            }
        }

        recordFocus(event) {
            // Track focus patterns
            const now = Date.now();
            if (this.lastFocusTime) {
                const focusDuration = now - this.lastFocusTime;
                
                // Very short focus times might indicate scanning behavior
                if (focusDuration < 500) {
                    this.addEvidence('cognitive', 'scanning-behavior', 0.1);
                }
                
                // Long focus times might indicate processing needs
                if (focusDuration > 5000) {
                    this.addEvidence('cognitive', 'extended-processing', 0.2);
                }
            }
            this.lastFocusTime = now;
        }

        recordTouch(event) {
            this.detectionMethods.get('touch').confidence += 0.4;
            
            // Analyze touch patterns
            const touch = event.touches[0];
            if (touch) {
                // Track touch pressure if available
                if (touch.force !== undefined) {
                    if (touch.force > 0.8) {
                        this.addEvidence('motor', 'high-pressure-touch', 0.2);
                    }
                }
            }
        }

        recordTouchMove(event) {
            // Analyze touch movement for tremor detection
            if (event.touches.length === 1) {
                const touch = event.touches[0];
                const now = Date.now();
                
                if (this.lastTouchMove) {
                    const timeDiff = now - this.lastTouchMove.time;
                    const distance = Math.sqrt(
                        Math.pow(touch.clientX - this.lastTouchMove.x, 2) + 
                        Math.pow(touch.clientY - this.lastTouchMove.y, 2)
                    );
                    
                    // Detect shaky touch movements
                    if (distance < 5 && timeDiff < 100) {
                        this.addEvidence('motor', 'touch-tremor', 0.3);
                    }
                }
                
                this.lastTouchMove = {
                    x: touch.clientX,
                    y: touch.clientY,
                    time: now
                };
            }
        }

        setupVisualDetection() {
            // Detect system preferences
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                this.addEvidence('visual', 'dark-preference', 0.3);
            }
            
            if (window.matchMedia('(prefers-contrast: high)').matches) {
                this.addEvidence('visual', 'high-contrast-need', 0.7);
            }
            
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                this.addEvidence('visual', 'motion-sensitivity', 0.6);
            }

            // Detect zoom level
            const zoomLevel = Math.round(window.devicePixelRatio * 100) / 100;
            if (zoomLevel > 1.5) {
                this.addEvidence('visual', 'magnification-use', 0.5);
            }

            // Monitor for rapid zoom changes
            this.originalZoom = zoomLevel;
            window.addEventListener('resize', () => {
                const newZoom = Math.round(window.devicePixelRatio * 100) / 100;
                if (Math.abs(newZoom - this.originalZoom) > 0.2) {
                    this.addEvidence('visual', 'zoom-adjustment', 0.4);
                }
            });
        }

        setupMotorDetection() {
            // Monitor scroll behavior
            let scrollCount = 0;
            let scrollDirection = [];
            
            window.addEventListener('scroll', () => {
                scrollCount++;
                const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
                
                if (scrollDirection.length > 0) {
                    const lastScroll = scrollDirection[scrollDirection.length - 1];
                    const direction = scrollTop > lastScroll ? 'down' : 'up';
                    
                    // Detect scroll hunting (back and forth)
                    if (scrollDirection.length > 2) {
                        const pattern = scrollDirection.slice(-3).join(',');
                        if (pattern.includes('up,down') || pattern.includes('down,up')) {
                            this.addEvidence('motor', 'scroll-difficulty', 0.2);
                        }
                    }
                    
                    scrollDirection.push(direction);
                    if (scrollDirection.length > 10) {
                        scrollDirection = scrollDirection.slice(-5);
                    }
                }
                
                scrollDirection.push(scrollTop);
            });

            // Monitor for accidental selections
            document.addEventListener('selectstart', (event) => {
                // Rapid or unintended selections might indicate motor control issues
                if (!this.lastSelection) {
                    this.lastSelection = Date.now();
                    return;
                }
                
                const timeSinceLastSelection = Date.now() - this.lastSelection;
                if (timeSinceLastSelection < 1000) {
                    this.addEvidence('motor', 'selection-issues', 0.2);
                }
                this.lastSelection = Date.now();
            });
        }

        setupCognitiveDetection() {
            // Monitor page interaction patterns
            let interactionCount = 0;
            let focusChanges = 0;
            
            ['click', 'keydown', 'touchstart'].forEach(eventType => {
                document.addEventListener(eventType, () => {
                    interactionCount++;
                });
            });

            document.addEventListener('focusin', () => {
                focusChanges++;
            });

            // Analyze patterns after some time
            setTimeout(() => {
                const interactionRatio = focusChanges / Math.max(interactionCount, 1);
                
                // High focus changes relative to interactions might indicate scanning/searching behavior
                if (interactionRatio > 0.5) {
                    this.addEvidence('cognitive', 'search-behavior', 0.3);
                }
                
                // Very low interaction might indicate reading/processing preference
                if (interactionCount < 3) {
                    this.addEvidence('cognitive', 'careful-approach', 0.2);
                }
            }, 4000);

            // Monitor for back button usage (indicating confusion or need to reorient)
            window.addEventListener('popstate', () => {
                this.addEvidence('cognitive', 'reorientation-need', 0.3);
            });
        }

        detectScreenReader() {
            // Multiple methods to detect screen reader usage
            
            // Method 1: Check for screen reader specific elements or attributes
            const srElements = document.querySelectorAll('[aria-live], [aria-hidden], .sr-only, .visually-hidden');
            if (srElements.length > 0) {
                this.addEvidence('assistive', 'sr-aware-content', 0.2);
            }

            // Method 2: Monitor for rapid navigation through elements
            let ariaInteractions = 0;
            document.addEventListener('focusin', (event) => {
                if (event.target.hasAttribute('aria-label') || 
                    event.target.hasAttribute('aria-describedby') ||
                    event.target.hasAttribute('role')) {
                    ariaInteractions++;
                    if (ariaInteractions > 5) {
                        this.addEvidence('assistive', 'aria-navigation', 0.4);
                    }
                }
            });

            // Method 3: Check for specific keyboard patterns
            const srKeySequences = [
                ['ArrowDown', 'ArrowDown', 'ArrowDown'], // Reading navigation
                ['h', 'h', 'h'], // Heading navigation
                ['Tab', 'Tab', 'Tab', 'Tab'] // Tab navigation
            ];
            
            let keySequence = [];
            document.addEventListener('keydown', (event) => {
                keySequence.push(event.key);
                if (keySequence.length > 10) {
                    keySequence = keySequence.slice(-10);
                }
                
                // Check for screen reader navigation patterns
                srKeySequences.forEach(pattern => {
                    if (this.matchesPattern(keySequence, pattern)) {
                        this.addEvidence('assistive', 'sr-navigation-pattern', 0.5);
                    }
                });
            });

            // Method 4: Detect if speech synthesis is being used
            if ('speechSynthesis' in window) {
                const originalSpeak = speechSynthesis.speak;
                speechSynthesis.speak = function(utterance) {
                    if (this && this.addEvidence) {
                        this.addEvidence('assistive', 'speech-synthesis-use', 0.7);
                    }
                    return originalSpeak.call(speechSynthesis, utterance);
                }.bind(this);
            }
        }

        detectVoiceControl() {
            // Detect if voice recognition APIs are being used
            if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
                // Monitor for voice recognition initialization
                const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
                const originalConstructor = SpeechRecognition;
                
                // Detect when speech recognition is created
                const self = this;
                window.SpeechRecognition = function() {
                    self.addEvidence('assistive', 'voice-recognition-init', 0.8);
                    return new originalConstructor();
                };
                
                if (window.webkitSpeechRecognition) {
                    window.webkitSpeechRecognition = window.SpeechRecognition;
                }
            }
        }

        matchesPattern(sequence, pattern) {
            if (sequence.length < pattern.length) return false;
            
            const recent = sequence.slice(-pattern.length);
            return pattern.every((key, index) => recent[index] === key);
        }

        addEvidence(category, type, confidence) {
            this.evidence.push({
                category,
                type,
                confidence,
                timestamp: Date.now() - this.startTime
            });

            // Update profile confidence
            this.updateProfile(category, type, confidence);
        }

        updateProfile(category, type, confidence) {
            // Update profile based on evidence
            switch(category) {
                case 'input':
                    if (type.includes('keyboard')) {
                        this.profile.inputMethod = 'keyboard';
                    } else if (type.includes('touch')) {
                        this.profile.inputMethod = 'touch';
                    } else if (type.includes('mouse')) {
                        this.profile.inputMethod = 'mouse';
                    }
                    break;

                case 'visual':
                    if (type.includes('contrast') || type.includes('magnification')) {
                        this.profile.visualNeeds = 'enhanced';
                    } else if (type.includes('dark')) {
                        this.profile.visualNeeds = 'dark-preference';
                    }
                    break;

                case 'motor':
                    if (type.includes('tremor') || type.includes('precision') || type.includes('difficulty')) {
                        this.profile.motorNeeds = 'enhanced-targets';
                    }
                    break;

                case 'cognitive':
                    if (type.includes('slow') || type.includes('methodical') || type.includes('careful')) {
                        this.profile.cognitiveNeeds = 'simple-preferred';
                    } else if (type.includes('frustrated') || type.includes('scanning')) {
                        this.profile.cognitiveNeeds = 'focus-assistance';
                    }
                    break;

                case 'assistive':
                    this.profile.inputMethod = 'assistive';
                    break;
            }

            // Update overall confidence
            this.profile.confidence = Math.min(1.0, this.profile.confidence + confidence * 0.1);
        }

        completeProfiling() {
            this.isProfiled = true;
            this.applyAdaptations();
            this.recordProfile();
        }

        applyAdaptations() {
            if (this.profile.confidence < 0.3) {
                // Not enough confidence to make adaptations
                return;
            }

            const adaptations = [];

            // Apply visual adaptations
            if (this.profile.visualNeeds === 'enhanced') {
                document.body.classList.add('enhanced-visual');
                adaptations.push('Enhanced visual settings');
            }

            // Apply motor adaptations
            if (this.profile.motorNeeds === 'enhanced-targets') {
                document.body.classList.add('larger-targets');
                const style = document.createElement('style');
                style.id = 'motor-adaptations';
                style.textContent = `
                    .larger-targets button,
                    .larger-targets a,
                    .larger-targets input {
                        min-width: 48px !important;
                        min-height: 48px !important;
                        padding: 12px 16px !important;
                        margin: 4px !important;
                    }
                `;
                document.head.appendChild(style);
                adaptations.push('Larger touch targets');
            }

            // Apply cognitive adaptations
            if (this.profile.cognitiveNeeds === 'simple-preferred') {
                if (window.accessibilityLab && window.accessibilityLab.setComplexity) {
                    window.accessibilityLab.setComplexity('simple');
                    adaptations.push('Simplified content');
                }
            }

            // Apply input method adaptations
            if (this.profile.inputMethod === 'keyboard') {
                document.body.classList.add('keyboard-user');
                const style = document.createElement('style');
                style.id = 'keyboard-adaptations';
                style.textContent = `
                    .keyboard-user *:focus {
                        outline: 3px solid #007acc !important;
                        outline-offset: 2px !important;
                    }
                `;
                document.head.appendChild(style);
                adaptations.push('Enhanced keyboard navigation');
            }

            // Record adaptations
            if (adaptations.length > 0 && window.accessibilityLab) {
                window.accessibilityLab.recordUserAdaptation('Silent profiler applied: ' + adaptations.join(', '));
            }
        }

        recordProfile() {
            // Store profile for analytics (anonymized)
            const profileData = {
                timestamp: new Date().toISOString(),
                profile: this.profile,
                evidenceCount: this.evidence.length,
                sessionDuration: Date.now() - this.startTime,
                userAgent: navigator.userAgent.substring(0, 50), // Partial for privacy
                adaptationsApplied: this.profile.confidence >= 0.3
            };

            // Store locally (not sent anywhere)
            try {
                localStorage.setItem('accessibility-profile', JSON.stringify(profileData));
            } catch (error) {
                console.warn('Could not store accessibility profile:', error);
            }
        }

        getProfile() {
            return { ...this.profile };
        }

        getEvidence() {
            return [...this.evidence];
        }

        // Public method to get user-friendly description
        getProfileDescription() {
            if (!this.isProfiled || this.profile.confidence < 0.3) {
                return 'Insufficient data for profiling';
            }

            const descriptions = [];

            if (this.profile.inputMethod !== 'unknown') {
                descriptions.push(`Primary input: ${this.profile.inputMethod}`);
            }

            if (this.profile.visualNeeds !== 'unknown') {
                descriptions.push(`Visual needs: ${this.profile.visualNeeds}`);
            }

            if (this.profile.motorNeeds !== 'unknown') {
                descriptions.push(`Motor considerations: ${this.profile.motorNeeds}`);
            }

            if (this.profile.cognitiveNeeds !== 'unknown') {
                descriptions.push(`Cognitive preferences: ${this.profile.cognitiveNeeds}`);
            }

            return descriptions.length > 0 ? descriptions.join(', ') : 'Standard usage detected';
        }
    }

    // Initialize immediately (before DOM ready for earliest detection)
    window.silentProfiler = new SilentProfiler();

    // Export for debugging/testing
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = SilentProfiler;
    }
})();
/**
 * Accessibility Innovation Lab
 * Interactive demonstrations of revolutionary accessibility features
 * Built from 8 years of human services experience
 */

class AccessibilityLab {
    constructor() {
        this.lastScrollTime = 0;
        this.isScrolling = false;
        // Define the simulation container - contains simulations to lab section only
        this.simulationContainer = document.getElementById('innovation-lab') || document.body;
        this.initializeScrollTracking();
        this.initializeFeatures();
        this.setupEventListeners();
        this.loadPreferences();
        this.startMonitoring();
    }
    
    initializeScrollTracking() {
        let scrollTimeout;
        
        window.addEventListener('scroll', () => {
            this.lastScrollTime = Date.now();
            this.isScrolling = true;
            
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                this.isScrolling = false;
            }, 1000); // Consider scrolling stopped after 1 second
        }, { passive: true });
    }
    
    isRecentScrolling() {
        const timeSinceScroll = Date.now() - this.lastScrollTime;
        return this.isScrolling || timeSinceScroll < 2000; // 2 second safety window
    }

    initializeFeatures() {
        // Demo states
        this.currentComplexity = 'normal';
        this.crisisMode = false;
        this.activeDemo = null;
        
        // User behavior tracking for adaptation
        this.userBehavior = {
            clickPatterns: [],
            scrollBehavior: 'smooth',
            hoverTimes: [],
            navigationLoops: 0,
            stressLevel: 'normal'
        };
        
        // Available demos
        this.demos = {
            bionic: this.bionicReading.bind(this),
            tremor: this.simulateTremor.bind(this),
            dyslexia: this.dyslexiaMode.bind(this),
            aphasia: this.aphasiaMode.bind(this),
            voice: this.enableVoice.bind(this),
            morse: this.morseInput.bind(this),
            spasticity: this.simulateSpasticity.bind(this),
            limitedRange: this.simulateLimitedRange.bind(this),
            fatigue: this.simulateFatigue.bind(this),
            oneHanded: this.simulateOneHanded.bind(this)
        };
        
        this.initializeTextCycle();
    }

    setupEventListeners() {
        // Navigation method buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const method = e.target.dataset.method;
                this.activateNavigationMethod(method);
            });
        });

        // Complexity controls
        document.querySelectorAll('.complexity-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const level = e.target.dataset.level;
                this.setComplexity(level);
            });
        });

        // Innovation demos
        document.querySelectorAll('.innovation-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const demo = e.target.dataset.demo;
                this.runDemo(demo);
            });
        });

        // Crisis mode triggers
        this.setupCrisisModeTriggers();
        
        // Behavioral monitoring
        this.setupBehaviorMonitoring();
    }

    initializeTextCycle() {
        const textElement = document.querySelector('.text-cycle');
        if (!textElement) return;
        
        const texts = JSON.parse(textElement.dataset.texts);
        let currentIndex = 0;
        
        setInterval(() => {
            if (this.crisisMode) return; // Stop cycling in crisis mode
            
            currentIndex = (currentIndex + 1) % texts.length;
            textElement.textContent = texts[currentIndex];
            
            // Announce to screen readers
            const announcement = document.createElement('div');
            announcement.className = 'sr-only';
            announcement.setAttribute('aria-live', 'polite');
            announcement.textContent = texts[currentIndex];
            document.body.appendChild(announcement);
            
            setTimeout(() => {
                document.body.removeChild(announcement);
            }, 1000);
        }, 4000);
    }

    activateNavigationMethod(method) {
        // Remove active state from all buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        // Add active state to clicked button
        event.target.classList.add('active');
        
        // Record user choice
        this.recordUserAdaptation(`Activated ${method} navigation`);
        
        switch(method) {
            case 'voice':
                this.enableVoiceNavigation();
                break;
            case 'keyboard':
                this.enhanceKeyboardNavigation();
                break;
            case 'eye':
                this.enableEyeTracking();
                break;
            case 'sound':
                this.enableSoundControl();
                break;
        }
    }

    enableVoiceNavigation() {
        if (window.voiceControl) {
            window.voiceControl.enable();
            this.announceToScreenReader('Voice navigation enabled');
        } else {
            this.announceToScreenReader('Voice control not available');
        }
    }

    enhanceKeyboardNavigation() {
        document.body.classList.add('enhanced-keyboard');
        
        // Add enhanced keyboard styles
        const style = document.createElement('style');
        style.id = 'enhanced-keyboard-styles';
        style.textContent = `
            .enhanced-keyboard *:focus {
                outline: 4px solid #007acc !important;
                outline-offset: 3px !important;
                box-shadow: 0 0 0 6px rgba(0, 122, 204, 0.3) !important;
            }
            
            .enhanced-keyboard {
                --focus-width: 4px;
            }
            
            /* Add visible skip links */
            .enhanced-keyboard .skip-link {
                top: 6px !important;
                background: #007acc !important;
                font-size: 18px !important;
                padding: 12px !important;
                font-weight: bold !important;
            }
            
            /* Enhanced tab indicators */
            .enhanced-keyboard [tabindex]:focus::before {
                content: "🎯";
                position: absolute;
                left: -20px;
                font-size: 16px;
            }
        `;
        document.head.appendChild(style);
        
        // Add keyboard shortcuts
        this.setupKeyboardShortcuts();
        
        this.announceToScreenReader('Enhanced keyboard navigation activated with shortcuts');
    }

    enableEyeTracking() {
        // Check if WebGazer or similar eye tracking is available
        if (typeof webgazer !== 'undefined') {
            this.initializeWebGazer();
        } else {
            // Load WebGazer dynamically
            this.loadWebGazer().then(() => {
                this.initializeWebGazer();
            }).catch(() => {
                // Fallback: Simulate eye tracking with mouse
                this.simulateEyeTracking();
            });
        }
    }

    loadWebGazer() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://webgazer.cs.brown.edu/webgazer.js';
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    initializeWebGazer() {
        try {
            webgazer.setGazeListener((data, elapsedTime) => {
                if (data == null) return;
                
                this.handleGazeData(data.x, data.y);
            }).begin();
            
            // Hide the video preview
            webgazer.showVideoPreview(false)
                   .showPredictionPoints(false);
            
            this.announceToScreenReader('Eye tracking calibrated. Look at elements to focus them.');
            this.showEyeTrackingUI();
        } catch (error) {
            console.error('WebGazer initialization failed:', error);
            this.simulateEyeTracking();
        }
    }

    simulateEyeTracking() {
        // Fallback: Enhanced mouse tracking that simulates eye tracking
        this.announceToScreenReader('Eye tracking simulation enabled. Hover to focus elements.');
        
        let gazeTimeout;
        const gazeDuration = 1500; // ms to "gaze" before clicking
        
        document.addEventListener('mousemove', (e) => {
            clearTimeout(gazeTimeout);
            
            // Visual gaze indicator
            this.showGazeIndicator(e.clientX, e.clientY);
            
            gazeTimeout = setTimeout(() => {
                const elementAtPoint = document.elementFromPoint(e.clientX, e.clientY);
                if (elementAtPoint && (elementAtPoint.tagName === 'BUTTON' || 
                    elementAtPoint.tagName === 'A' || 
                    elementAtPoint.hasAttribute('tabindex'))) {
                    
                    // Simulate gaze click
                    this.simulateGazeClick(elementAtPoint);
                }
            }, gazeDuration);
        });
        
        this.showEyeTrackingUI();
    }

    handleGazeData(x, y) {
        // Handle real eye tracking data
        this.showGazeIndicator(x, y);
        
        const elementAtGaze = document.elementFromPoint(x, y);
        if (elementAtGaze && this.isInteractiveElement(elementAtGaze)) {
            // Add gaze focus
            elementAtGaze.classList.add('gaze-focused');
            
            // Auto-click after sustained gaze
            if (!elementAtGaze._gazeStart) {
                elementAtGaze._gazeStart = Date.now();
            } else if (Date.now() - elementAtGaze._gazeStart > 2000) {
                this.simulateGazeClick(elementAtGaze);
                elementAtGaze._gazeStart = null;
            }
        } else {
            // Remove gaze focus from all elements
            document.querySelectorAll('.gaze-focused').forEach(el => {
                el.classList.remove('gaze-focused');
                el._gazeStart = null;
            });
        }
    }

    showGazeIndicator(x, y) {
        let indicator = document.getElementById('gaze-indicator');
        if (!indicator) {
            indicator = document.createElement('div');
            indicator.id = 'gaze-indicator';
            indicator.style.cssText = `
                position: fixed;
                width: 20px;
                height: 20px;
                border: 2px solid #007acc;
                border-radius: 50%;
                background: rgba(0, 122, 204, 0.3);
                pointer-events: none;
                z-index: 10000;
                transition: all 0.1s ease;
            `;
            document.body.appendChild(indicator);
        }
        
        indicator.style.left = (x - 10) + 'px';
        indicator.style.top = (y - 10) + 'px';
    }

    simulateGazeClick(element) {
        // Visual feedback for gaze click
        element.style.transform = 'scale(1.1)';
        element.style.background = 'rgba(0, 122, 204, 0.3)';
        
        setTimeout(() => {
            element.style.transform = '';
            element.style.background = '';
            element.click();
        }, 200);
        
        this.announceToScreenReader(`Gaze activated: ${element.textContent || element.ariaLabel || 'interactive element'}`);
    }

    isInteractiveElement(element) {
        const interactiveTags = ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA'];
        return interactiveTags.includes(element.tagName) || 
               element.hasAttribute('tabindex') || 
               element.hasAttribute('role') && ['button', 'link', 'tab'].includes(element.getAttribute('role'));
    }

    showEyeTrackingUI() {
        const ui = document.createElement('div');
        ui.id = 'eye-tracking-ui';
        ui.style.cssText = `
            position: fixed;
            top: 70px;
            right: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px;
            border-radius: 8px;
            font-size: 12px;
            z-index: 1000;
        `;
        ui.innerHTML = `
            <div>👁️ Eye Tracking Active</div>
            <div style="margin-top: 4px; font-size: 10px;">Look at buttons to activate</div>
            <button onclick="this.parentElement.remove()" style="margin-top: 8px; padding: 4px 8px; font-size: 10px;">Close</button>
        `;
        document.body.appendChild(ui);
    }

    enableSoundControl() {
        if (!('AudioContext' in window || 'webkitAudioContext' in window)) {
            this.announceToScreenReader('Audio context not supported');
            return;
        }
        
        // Request microphone access
        navigator.mediaDevices.getUserMedia({ audio: true })
            .then(stream => {
                this.initializeSoundControl(stream);
            })
            .catch(error => {
                console.error('Microphone access denied:', error);
                this.announceToScreenReader('Microphone access required for sound control');
            });
    }

    initializeSoundControl(stream) {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const analyser = audioContext.createAnalyser();
        const microphone = audioContext.createMediaStreamSource(stream);
        
        microphone.connect(analyser);
        analyser.fftSize = 256;
        
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        
        this.soundControlActive = true;
        this.showSoundControlUI();
        
        const processAudio = () => {
            if (!this.soundControlActive) return;
            
            analyser.getByteFrequencyData(dataArray);
            
            // Detect different sound patterns
            const volume = dataArray.reduce((a, b) => a + b) / bufferLength;
            const highFreq = dataArray.slice(bufferLength * 0.7).reduce((a, b) => a + b);
            const lowFreq = dataArray.slice(0, bufferLength * 0.3).reduce((a, b) => a + b);
            
            // Sound commands
            if (volume > 100) {
                if (highFreq > lowFreq * 2) {
                    // High pitch - scroll up
                    this.handleSoundCommand('scroll-up');
                } else if (lowFreq > highFreq * 2) {
                    // Low pitch - scroll down  
                    this.handleSoundCommand('scroll-down');
                } else if (volume > 150) {
                    // Loud sound - click/activate
                    this.handleSoundCommand('activate');
                }
            }
            
            requestAnimationFrame(processAudio);
        };
        
        processAudio();
        this.announceToScreenReader('Sound control active. Use different pitches to navigate.');
    }

    handleSoundCommand(command) {
        const now = Date.now();
        
        // Prevent rapid fire commands
        if (this.lastSoundCommand && now - this.lastSoundCommand < 500) return;
        this.lastSoundCommand = now;
        
        switch(command) {
            case 'scroll-up':
                window.scrollBy(0, -100);
                this.updateSoundFeedback('↑ Scroll Up');
                break;
            case 'scroll-down':
                window.scrollBy(0, 100);
                this.updateSoundFeedback('↓ Scroll Down');
                break;
            case 'activate':
                const focused = document.activeElement;
                if (focused && focused.click) {
                    focused.click();
                    this.updateSoundFeedback('✓ Activated');
                } else {
                    // Find nearest interactive element
                    const interactive = document.querySelector('button, a, input, [tabindex]');
                    if (interactive) {
                        interactive.focus();
                        this.updateSoundFeedback('◦ Focused');
                    }
                }
                break;
        }
    }

    showSoundControlUI() {
        const ui = document.createElement('div');
        ui.id = 'sound-control-ui';
        ui.style.cssText = `
            position: fixed;
            top: 70px;
            left: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 12px;
            border-radius: 8px;
            font-size: 12px;
            z-index: 1000;
            min-width: 150px;
        `;
        ui.innerHTML = `
            <div>🎵 Sound Control Active</div>
            <div style="margin: 8px 0; font-size: 10px;">
                High pitch = Scroll Up<br>
                Low pitch = Scroll Down<br>
                Loud sound = Activate
            </div>
            <div id="sound-feedback" style="font-weight: bold; color: #4CAF50;"></div>
            <button onclick="window.accessibilityLab.disableSoundControl()" 
                    style="margin-top: 8px; padding: 4px 8px; font-size: 10px;">
                Disable
            </button>
        `;
        document.body.appendChild(ui);
    }

    updateSoundFeedback(message) {
        const feedback = document.getElementById('sound-feedback');
        if (feedback) {
            feedback.textContent = message;
            setTimeout(() => {
                feedback.textContent = '';
            }, 1000);
        }
    }

    disableSoundControl() {
        this.soundControlActive = false;
        const ui = document.getElementById('sound-control-ui');
        if (ui) ui.remove();
        this.announceToScreenReader('Sound control disabled');
    }

    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (!document.body.classList.contains('enhanced-keyboard')) return;
            
            // Alt + number shortcuts
            if (e.altKey && e.key >= '1' && e.key <= '6') {
                e.preventDefault();
                const shortcuts = {
                    '1': () => window.scrollTo({ top: 0, behavior: 'smooth' }),
                    '2': () => document.getElementById('innovation-lab')?.scrollIntoView({ behavior: 'smooth' }),
                    '3': () => document.getElementById('my-journey')?.scrollIntoView({ behavior: 'smooth' }),
                    '4': () => document.getElementById('my-approach')?.scrollIntoView({ behavior: 'smooth' }),
                    '5': () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }),
                    '6': () => window.activateCrisisMode()
                };
                
                if (shortcuts[e.key]) {
                    shortcuts[e.key]();
                    this.announceToScreenReader(`Keyboard shortcut ${e.key} activated`);
                }
            }
            
            // Escape to disable enhanced mode
            if (e.key === 'Escape' && !e.repeat) {
                document.body.classList.remove('enhanced-keyboard');
                const style = document.getElementById('enhanced-keyboard-styles');
                if (style) style.remove();
                this.announceToScreenReader('Enhanced keyboard navigation disabled');
            }
        });
        
        // Show shortcut help
        const helpText = document.createElement('div');
        helpText.style.cssText = `
            position: fixed;
            bottom: 70px;
            left: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 8px;
            border-radius: 4px;
            font-size: 11px;
            z-index: 1000;
        `;
        helpText.innerHTML = `
            Keyboard Shortcuts:<br>
            Alt+1: Top | Alt+2: Lab | Alt+3: Journey<br>
            Alt+4: Approach | Alt+5: Contact | Alt+6: Crisis<br>
            ESC: Disable enhanced mode
        `;
        document.body.appendChild(helpText);
        
        setTimeout(() => helpText.remove(), 10000);
    }

    setComplexity(level) {
        this.currentComplexity = level;
        
        // Only update buttons if they exist on this page
        const complexityButtons = document.querySelectorAll('.complexity-btn');
        if (complexityButtons.length > 0) {
            // Update active button
            complexityButtons.forEach(btn => {
                btn.classList.remove('active');
            });
            
            const levelElement = document.querySelector(`[data-level="${level}"]`);
            if (levelElement) {
                levelElement.classList.add('active');
            }
        }
        
        // Update adaptive text
        const adaptiveText = document.querySelector('.adaptive-text');
        if (adaptiveText) {
            const newText = adaptiveText.dataset[level];
            adaptiveText.textContent = newText;
            
            // Visual feedback
            adaptiveText.style.transform = 'scale(1.05)';
            setTimeout(() => {
                adaptiveText.style.transform = 'scale(1)';
            }, 200);
        }
        
        // Record adaptation
        this.recordUserAdaptation(`Set complexity to ${level}`);
        
        // Announce change
        this.announceToScreenReader(`Complexity level changed to ${level}`);
    }

    simulateStress() {
        // Simulate stress response in interface
        this.userBehavior.stressLevel = 'high';
        
        // Update UI to show stress detection
        this.updateMetricDisplay('click-pattern', 'Erratic');
        this.updateMetricDisplay('scroll-behavior', 'Rapid');
        this.updateMetricDisplay('hover-time', 'Brief');
        this.updateMetricDisplay('nav-loops', '3 detected');
        
        // Apply stress-responsive adaptations
        document.body.classList.add('stress-detected');
        
        // Larger touch targets
        const style = document.createElement('style');
        style.id = 'stress-adaptations';
        style.textContent = `
            .stress-detected button,
            .stress-detected a,
            .stress-detected input {
                min-width: 60px !important;
                min-height: 60px !important;
                font-size: 1.2em !important;
                padding: 12px 16px !important;
            }
            
            .stress-detected .section-container {
                padding: 3rem 2rem !important;
            }
            
            .stress-detected * {
                transition-duration: 0.1s !important;
            }
        `;
        document.head.appendChild(style);
        
        // Reset after demonstration
        setTimeout(() => {
            document.body.classList.remove('stress-detected');
            const stressStyle = document.getElementById('stress-adaptations');
            if (stressStyle) stressStyle.remove();
            
            this.updateMetricDisplay('click-pattern', 'Normal');
            this.updateMetricDisplay('scroll-behavior', 'Smooth');
            this.updateMetricDisplay('hover-time', 'Expected');
            this.updateMetricDisplay('nav-loops', 'None');
            this.userBehavior.stressLevel = 'normal';
        }, 10000);
        
        this.recordUserAdaptation('Experienced stress simulation');
        this.announceToScreenReader('Stress adaptation activated');
    }

    updateMetricDisplay(metricId, value) {
        const element = document.getElementById(metricId);
        if (element) {
            element.textContent = value;
            element.style.background = value === 'Normal' || value === 'Smooth' || value === 'Expected' || value === 'None' 
                ? 'rgba(76, 175, 80, 0.2)' 
                : 'rgba(255, 107, 53, 0.2)';
        }
    }

    runDemo(demoName) {
        if (this.demos[demoName]) {
            this.activeDemo = demoName;
            this.showDemoArea(demoName);
            this.demos[demoName]();
            this.recordUserAdaptation(`Tried ${demoName} demo`);
        }
    }
    
    showDemoArea(demoName) {
        const demoDisplay = document.getElementById('demo-display');
        const demoTitle = document.getElementById('demo-title');
        const demoContent = document.getElementById('demo-content');
        
        if (!demoDisplay || !demoTitle || !demoContent) return;
        
        const demoInfo = {
            bionic: {
                title: '🧠 Bionic Reading Demo',
                content: 'Bionic reading is now active! Notice how the first half of each word is bold to help guide your eyes and improve reading speed.'
            },
            tremor: {
                title: '🤲 Hand Tremor Simulation',
                content: 'Touch targets are now enlarged and buttons have increased padding to help users with hand tremors navigate more easily.'
            },
            dyslexia: {
                title: '📖 Dyslexia-Friendly Mode',
                content: 'Text spacing has been increased and fonts have been adjusted to make reading easier for users with dyslexia.'
            },
            aphasia: {
                title: '💬 Aphasia Support Mode',
                content: 'Complex language has been simplified and visual cues have been added to support users with aphasia.'
            },
            voice: {
                title: '🎤 Voice Navigation Active',
                content: 'Say commands like "scroll down", "go to contact", or "activate crisis mode" to navigate with your voice.'
            },
            morse: {
                title: '... --- ... Morse Code Input',
                content: 'Morse code input is now active. Use dot-dash patterns to input text. Great for users with limited mobility.'
            }
        };
        
        const info = demoInfo[demoName] || { title: 'Demo Active', content: 'Demo is now running.' };
        demoTitle.textContent = info.title;
        demoContent.innerHTML = `<p>${info.content}</p>`;
        demoDisplay.style.display = 'block';
        
        // Scroll to demo area
        demoDisplay.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    
    clearActiveDemo() {
        // Clear any active demo effects
        this.activeDemo = null;
        
        // Remove bionic reading
        const bionicElements = document.querySelectorAll('[data-original-text]');
        bionicElements.forEach(element => {
            element.innerHTML = element.dataset.originalText;
            delete element.dataset.originalText;
        });
        
        // Remove stress adaptations
        const stressStyle = document.getElementById('stress-adaptations');
        if (stressStyle) stressStyle.remove();
        document.body.classList.remove('stress-detected');
        
        // Remove tremor simulation
        const tremorStyle = document.getElementById('tremor-simulation');
        if (tremorStyle) tremorStyle.remove();
        
        // Reset any other demo effects
        this.simulationContainer.classList.remove('dyslexia-mode', 'aphasia-mode');
    }

    bionicReading() {
        // Apply bionic reading to all text
        const textElements = document.querySelectorAll('p, li, span:not(.icon)');
        
        textElements.forEach(element => {
            if (element.dataset.originalText) {
                // Restore original if already bionic
                element.innerHTML = element.dataset.originalText;
                delete element.dataset.originalText;
                return;
            }
            
            element.dataset.originalText = element.innerHTML;
            const words = element.textContent.split(' ');
            
            const bionicWords = words.map(word => {
                if (word.length <= 2) return word;
                const splitPoint = Math.ceil(word.length / 2);
                return `<strong style="font-weight: 700;">${word.slice(0, splitPoint)}</strong>${word.slice(splitPoint)}`;
            });
            
            element.innerHTML = bionicWords.join(' ');
        });
        
        this.announceToScreenReader('Bionic reading mode toggled');
    }

    simulateTremor() {
        if (document.getElementById('tremor-simulation')) {
            // Remove tremor mode
            this.disableTremorMode();
        } else {
            // Add tremor mode
            this.enableTremorMode();
        }
    }

    enableTremorMode() {
        console.log('🤲 Enabling tremor mode...'); // Debug log
        
        // Create enhanced tremor simulation styles
        const tremorStyle = document.createElement('style');
        tremorStyle.id = 'tremor-simulation';
        tremorStyle.textContent = `
            #innovation-lab.tremor-mode {
                cursor: crosshair;
            }
            
            /* Enhanced touch targets for tremor users - scoped to innovation lab */
            #innovation-lab.tremor-mode button,
            #innovation-lab.tremor-mode a,
            #innovation-lab.tremor-mode input,
            #innovation-lab.tremor-mode select,
            #innovation-lab.tremor-mode textarea {
                min-width: 80px !important;
                min-height: 80px !important;
                margin: 12px !important;
                padding: 16px !important;
                border: 4px solid var(--primary) !important;
                border-radius: 8px !important;
                font-size: 18px !important;
                font-weight: bold !important;
                box-shadow: 0 4px 12px rgba(0,0,0,0.2) !important;
                transition: all 0.3s ease !important;
                background: linear-gradient(45deg, #f0f0f0, #ffffff) !important;
                position: relative !important;
            }
            
            #innovation-lab.tremor-mode button:hover,
            #innovation-lab.tremor-mode a:hover {
                transform: scale(1.1) !important;
                border-color: #ff6b35 !important;
                box-shadow: 0 6px 20px rgba(255,107,53,0.3) !important;
                background: linear-gradient(45deg, #fff3e0, #ffffff) !important;
            }
            
            #innovation-lab.tremor-mode button:focus,
            #innovation-lab.tremor-mode a:focus,
            #innovation-lab.tremor-mode input:focus {
                outline: 5px solid #ff6b35 !important;
                outline-offset: 4px !important;
                border-color: #ff6b35 !important;
            }
            
            /* Tremor animation for demonstration */
            @keyframes tremor-mild {
                0%, 100% { transform: translate(0, 0) rotate(0deg); }
                10% { transform: translate(-0.5px, 0.5px) rotate(0.2deg); }
                20% { transform: translate(0.5px, -0.5px) rotate(-0.1deg); }
                30% { transform: translate(-0.5px, -0.5px) rotate(0.1deg); }
                40% { transform: translate(0.5px, 0.5px) rotate(-0.2deg); }
                50% { transform: translate(-0.3px, 0.3px) rotate(0.1deg); }
                60% { transform: translate(0.3px, -0.3px) rotate(-0.1deg); }
                70% { transform: translate(-0.2px, -0.2px) rotate(0.2deg); }
                80% { transform: translate(0.2px, 0.2px) rotate(-0.1deg); }
                90% { transform: translate(-0.1px, 0.1px) rotate(0.1deg); }
            }
            
            @keyframes tremor-moderate {
                0%, 100% { transform: translate(0, 0) rotate(0deg); }
                8% { transform: translate(-1px, 1px) rotate(0.3deg); }
                16% { transform: translate(1px, -1px) rotate(-0.2deg); }
                24% { transform: translate(-1px, -1px) rotate(0.4deg); }
                32% { transform: translate(1px, 1px) rotate(-0.3deg); }
                40% { transform: translate(-0.8px, 0.8px) rotate(0.2deg); }
                48% { transform: translate(0.8px, -0.8px) rotate(-0.4deg); }
                56% { transform: translate(-0.6px, -0.6px) rotate(0.3deg); }
                64% { transform: translate(0.6px, 0.6px) rotate(-0.2deg); }
                72% { transform: translate(-0.4px, 0.4px) rotate(0.4deg); }
                80% { transform: translate(0.4px, -0.4px) rotate(-0.1deg); }
                88% { transform: translate(-0.2px, -0.2px) rotate(0.2deg); }
                96% { transform: translate(0.2px, 0.2px) rotate(-0.3deg); }
            }
            
            .tremor-mode .demo-button:hover,
            .tremor-mode .nav-btn:hover,
            .tremor-mode .cta-button:hover {
                animation: tremor-mild 0.15s infinite;
            }
            
            .tremor-mode.tremor-intensity-high .demo-button:hover,
            .tremor-mode.tremor-intensity-high .nav-btn:hover,
            .tremor-mode.tremor-intensity-high .cta-button:hover {
                animation: tremor-moderate 0.12s infinite;
            }
            
            /* Stabilization helpers */
            .tremor-mode .stabilization-helper {
                position: relative;
            }
            
            .tremor-mode .stabilization-helper::before {
                content: '';
                position: absolute;
                top: -8px;
                left: -8px;
                right: -8px;
                bottom: -8px;
                border: 2px dashed #ff6b35;
                border-radius: 12px;
                opacity: 0.6;
                pointer-events: none;
                animation: pulse 2s infinite;
            }
            
            @keyframes pulse {
                0%, 100% { opacity: 0.3; }
                50% { opacity: 0.8; }
            }
            
            /* Tremor intensity indicator */
            .tremor-intensity-indicator {
                position: fixed;
                top: 20px;
                right: 20px;
                background: rgba(255, 255, 255, 0.98);
                border: 3px solid #ff6b35;
                border-radius: 12px;
                padding: 15px 20px;
                z-index: 99999;
                font-weight: bold;
                box-shadow: 0 8px 24px rgba(0,0,0,0.2);
                backdrop-filter: blur(10px);
                animation: slideInFromRight 0.5s ease;
            }
            
            @keyframes slideInFromRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            .tremor-intensity-controls {
                margin-top: 8px;
                display: flex;
                gap: 8px;
            }
            
            .tremor-intensity-btn {
                padding: 4px 8px !important;
                min-width: auto !important;
                min-height: auto !important;
                font-size: 12px !important;
                margin: 2px !important;
                border-radius: 4px !important;
            }
            
            /* Educational overlay */
            .tremor-education-overlay {
                position: fixed;
                bottom: 20px;
                left: 20px;
                right: 20px;
                max-width: 500px;
                margin: 0 auto;
                background: rgba(0, 0, 0, 0.9);
                color: white;
                padding: 20px;
                border-radius: 12px;
                z-index: 999;
                animation: slideUp 0.5s ease;
            }
            
            .tremor-education-overlay h3 {
                margin: 0 0 12px 0;
                color: #ff6b35;
                font-size: 18px;
            }
            
            .tremor-education-overlay p {
                margin: 8px 0;
                font-size: 14px;
                line-height: 1.5;
            }
            
            .tremor-education-overlay .close-btn {
                position: absolute;
                top: 10px;
                right: 15px;
                background: none;
                border: none;
                color: white;
                font-size: 24px;
                cursor: pointer;
                min-width: auto !important;
                min-height: auto !important;
                margin: 0 !important;
                padding: 0 !important;
            }
            
            @keyframes slideUp {
                from {
                    transform: translateY(100%);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }
            
            /* Custom cursor for tremor simulation */
            .tremor-mode * {
                cursor: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="%23ff6b35" opacity="0.3"/><circle cx="12" cy="12" r="3" fill="%23ff6b35"/><circle cx="12" cy="12" r="1" fill="white"/></svg>'), auto !important;
            }
        `;
        
        document.head.appendChild(tremorStyle);
        this.simulationContainer.classList.add('tremor-mode');
        
        console.log('🎯 Adding tremor components...'); // Debug log
        
        // Add intensity indicator
        this.addTremorIntensityIndicator();
        
        // Add educational overlay
        this.addTremorEducationalOverlay();
        
        // Start cursor tremor simulation
        this.startCursorTremor();
        
        // Add stabilization helpers to key interactive elements
        this.addStabilizationHelpers();
        
        console.log('✅ Tremor mode fully activated!'); // Debug log
        
        this.announceToScreenReader('Hand tremor simulation enabled. Touch targets enlarged, stabilization helpers activated.');
        this.recordUserAdaptation('Tremor simulation: enabled');
    }

    disableTremorMode() {
        // Remove tremor styles and effects
        document.getElementById('tremor-simulation')?.remove();
        this.simulationContainer.classList.remove('tremor-mode', 'tremor-intensity-high');
        
        // Remove UI elements
        document.querySelector('.tremor-intensity-indicator')?.remove();
        document.querySelector('.tremor-education-overlay')?.remove();
        
        // Stop cursor tremor
        this.stopCursorTremor();
        
        // Remove stabilization helpers
        document.querySelectorAll('.stabilization-helper').forEach(el => {
            el.classList.remove('stabilization-helper');
        });
        
        this.announceToScreenReader('Hand tremor simulation disabled');
        this.recordUserAdaptation('Tremor simulation: disabled');
    }

    addTremorIntensityIndicator() {
        console.log('📍 Adding tremor intensity indicator...'); // Debug log
        
        const indicator = document.createElement('div');
        indicator.className = 'tremor-intensity-indicator';
        indicator.innerHTML = `
            <div>🤲 Tremor Simulation: <span id="tremor-level">Mild</span></div>
            <div class="tremor-intensity-controls">
                <button class="tremor-intensity-btn" onclick="window.accessibilityLab.setTremorIntensity('mild')">Mild</button>
                <button class="tremor-intensity-btn" onclick="window.accessibilityLab.setTremorIntensity('high')">High</button>
            </div>
        `;
        document.body.appendChild(indicator);
        
        console.log('✅ Tremor intensity indicator added to body'); // Debug log
    }

    addTremorEducationalOverlay() {
        const overlay = document.createElement('div');
        overlay.className = 'tremor-education-overlay';
        overlay.innerHTML = `
            <button class="close-btn" onclick="this.parentElement.remove()" aria-label="Close">&times;</button>
            <h3>🤲 Understanding Hand Tremors</h3>
            <p><strong>What you're experiencing:</strong></p>
            <ul style="margin: 8px 0; padding-left: 20px; font-size: 14px;">
                <li>Enlarged touch targets (80px minimum)</li>
                <li>Increased spacing between elements</li>
                <li>Visual tremor animation on hover</li>
                <li>Stabilization guides around clickable items</li>
            </ul>
            <p><strong>Real Impact:</strong> 1 in 25 people over 40 experience hand tremors. Proper UI design can make technology accessible to millions.</p>
            <p style="font-style: italic; color: #ff6b35;">Try clicking around - notice how the larger targets and spacing help!</p>
        `;
        document.body.appendChild(overlay);
        
        // Auto-hide after 10 seconds
        setTimeout(() => {
            if (overlay.parentElement) {
                overlay.style.opacity = '0';
                overlay.style.transition = 'opacity 0.5s ease';
                setTimeout(() => overlay.remove(), 500);
            }
        }, 10000);
    }

    setTremorIntensity(level) {
        const levelSpan = document.getElementById('tremor-level');
        if (levelSpan) {
            levelSpan.textContent = level === 'mild' ? 'Mild' : 'High';
        }
        
        if (level === 'high') {
            this.simulationContainer.classList.add('tremor-intensity-high');
        } else {
            this.simulationContainer.classList.remove('tremor-intensity-high');
        }
        
        this.announceToScreenReader(`Tremor intensity set to ${level}`);
    }

    startCursorTremor() {
        console.log('🖱️ Starting cursor tremor simulation...'); // Debug log
        
        // Create a custom cursor element that follows mouse with tremor
        const cursorTremor = document.createElement('div');
        cursorTremor.id = 'cursor-tremor';
        cursorTremor.style.cssText = `
            position: fixed;
            width: 24px;
            height: 24px;
            background: radial-gradient(circle, rgba(255,107,53,0.9) 40%, rgba(255,107,53,0.3) 70%, transparent 100%);
            border: 2px solid rgba(255,107,53,0.6);
            border-radius: 50%;
            pointer-events: none;
            z-index: 99998;
            display: block;
            transform: translate(-50%, -50%);
            box-shadow: 0 0 10px rgba(255,107,53,0.5);
        `;
        document.body.appendChild(cursorTremor);
        
        console.log('✅ Cursor tremor element created'); // Debug log
        
        let mouseX = 0, mouseY = 0;
        let tremorX = 0, tremorY = 0;
        
        const handleMouseMove = (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        };
        
        const animateTremor = () => {
            // Simulate tremor with random small movements
            const intensity = this.simulationContainer.classList.contains('tremor-intensity-high') ? 3 : 1.5;
            tremorX += (Math.random() - 0.5) * intensity;
            tremorY += (Math.random() - 0.5) * intensity;
            
            // Damping to prevent excessive drift
            tremorX *= 0.8;
            tremorY *= 0.8;
            
            cursorTremor.style.left = (mouseX + tremorX) + 'px';
            cursorTremor.style.top = (mouseY + tremorY) + 'px';
            
            this.tremorAnimationId = requestAnimationFrame(animateTremor);
        };
        
        document.addEventListener('mousemove', handleMouseMove);
        this.tremorMouseHandler = handleMouseMove;
        
        animateTremor();
    }

    stopCursorTremor() {
        if (this.tremorAnimationId) {
            cancelAnimationFrame(this.tremorAnimationId);
            this.tremorAnimationId = null;
        }
        
        if (this.tremorMouseHandler) {
            document.removeEventListener('mousemove', this.tremorMouseHandler);
            this.tremorMouseHandler = null;
        }
        
        document.getElementById('cursor-tremor')?.remove();
    }

    addStabilizationHelpers() {
        // Add stabilization helpers to important interactive elements
        const selectors = [
            '.nav-btn',
            '.demo-button', 
            '.cta-button',
            '.accessibility-toggle',
            '.complexity-btn'
        ];
        
        selectors.forEach(selector => {
            document.querySelectorAll(selector).forEach(el => {
                el.classList.add('stabilization-helper');
            });
        });
    }

    dyslexiaMode() {
        const dyslexiaStyle = document.createElement('style');
        dyslexiaStyle.id = 'dyslexia-mode';
        dyslexiaStyle.textContent = `
            #innovation-lab.dyslexia-mode {
                font-family: 'OpenDyslexic', Arial, sans-serif !important;
                letter-spacing: 0.1em !important;
                word-spacing: 0.3em !important;
                line-height: 2 !important;
            }
            
            #innovation-lab.dyslexia-mode p,
            #innovation-lab.dyslexia-mode li {
                background: linear-gradient(90deg, 
                    rgba(255,255,255,1) 0%, 
                    rgba(255,255,240,1) 50%, 
                    rgba(255,255,255,1) 100%) !important;
                padding: 8px !important;
                margin: 8px 0 !important;
                border-left: 4px solid #4CAF50 !important;
            }
        `;
        
        if (document.getElementById('dyslexia-mode')) {
            document.getElementById('dyslexia-mode').remove();
            this.simulationContainer.classList.remove('dyslexia-mode');
            this.announceToScreenReader('Dyslexia mode disabled');
        } else {
            document.head.appendChild(dyslexiaStyle);
            this.simulationContainer.classList.add('dyslexia-mode');
            this.announceToScreenReader('Dyslexia-friendly mode enabled');
        }
    }

    aphasiaMode() {
        // Simplify language and add symbols
        const textElements = this.simulationContainer.querySelectorAll('p, h1, h2, h3, button');
        
        textElements.forEach(element => {
            if (element.dataset.aphasiaSimplified) {
                // Restore original
                element.innerHTML = element.dataset.originalText;
                delete element.dataset.aphasiaSimplified;
                delete element.dataset.originalText;
                return;
            }
            
            element.dataset.originalText = element.innerHTML;
            element.dataset.aphasiaSimplified = 'true';
            
            let simplified = element.textContent
                .replace(/specializing in/gi, 'works with')
                .replace(/accessibility/gi, 'easy to use')
                .replace(/implementation/gi, 'building')
                .replace(/experience/gi, 'work')
                .replace(/innovative/gi, 'new')
                .replace(/development/gi, 'making')
                .replace(/technology/gi, 'tech');
            
            // Add relevant symbols
            if (simplified.includes('email')) simplified = '📧 ' + simplified;
            if (simplified.includes('work')) simplified = '💼 ' + simplified;
            if (simplified.includes('help')) simplified = '🤝 ' + simplified;
            if (simplified.includes('contact')) simplified = '📞 ' + simplified;
            
            element.innerHTML = simplified;
        });
        
        this.announceToScreenReader('Aphasia-friendly mode toggled - simplified language active');
    }

    enableVoice() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            
            recognition.continuous = true;
            recognition.interimResults = true;
            
            recognition.onstart = () => {
                this.announceToScreenReader('Voice navigation started');
                this.showVoiceIndicator();
            };
            
            recognition.onresult = (event) => {
                const command = event.results[event.results.length - 1][0].transcript.toLowerCase();
                this.processVoiceCommand(command);
            };
            
            recognition.start();
        } else {
            this.announceToScreenReader('Voice navigation not supported in this browser');
        }
    }

    morseInput() {
        // Implement morse code input simulation
        let morseBuffer = '';
        let morseTimeout;
        
        const morseCode = {
            '.-': 'A', '-...': 'B', '-.-.': 'C', '-..': 'D', '.': 'E',
            '..-.': 'F', '--.': 'G', '....': 'H', '..': 'I', '.---': 'J',
            '-.-': 'K', '.-..': 'L', '--': 'M', '-.': 'N', '---': 'O',
            '.--.': 'P', '--.-': 'Q', '.-.': 'R', '...': 'S', '-': 'T',
            '..-': 'U', '...-': 'V', '.--': 'W', '-..-': 'X', '-.--': 'Y',
            '--..': 'Z', '-----': '0', '.----': '1', '..---': '2',
            '...--': '3', '....-': '4', '.....': '5', '-....': '6',
            '--...': '7', '---..': '8', '----.': '9'
        };
        
        const morseIndicator = document.createElement('div');
        morseIndicator.id = 'morse-indicator';
        morseIndicator.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #000;
            color: #fff;
            padding: 10px;
            border-radius: 5px;
            font-family: monospace;
            z-index: 1000;
        `;
        morseIndicator.textContent = 'Morse Mode: Click = dot, Hold = dash';
        document.body.appendChild(morseIndicator);
        
        // Mouse/keyboard event handlers for morse input
        let pressStart;
        
        document.addEventListener('mousedown', () => {
            pressStart = Date.now();
        });
        
        document.addEventListener('mouseup', () => {
            const duration = Date.now() - pressStart;
            const morseChar = duration > 200 ? '-' : '.';
            morseBuffer += morseChar;
            
            morseIndicator.textContent = `Morse: ${morseBuffer}`;
            
            clearTimeout(morseTimeout);
            morseTimeout = setTimeout(() => {
                if (morseCode[morseBuffer]) {
                    const letter = morseCode[morseBuffer];
                    this.announceToScreenReader(`Morse input: ${letter}`);
                    
                    // Simulate typing the letter
                    const activeElement = document.activeElement;
                    if (activeElement && activeElement.tagName === 'INPUT') {
                        activeElement.value += letter;
                    }
                }
                morseBuffer = '';
                morseIndicator.textContent = 'Morse Mode: Click = dot, Hold = dash';
            }, 1000);
        });
        
        // Remove morse mode after 30 seconds
        setTimeout(() => {
            document.body.removeChild(morseIndicator);
            document.removeEventListener('mousedown', () => {});
            document.removeEventListener('mouseup', () => {});
            this.announceToScreenReader('Morse input mode disabled');
        }, 30000);
        
        this.announceToScreenReader('Morse code input enabled - short click for dot, long click for dash');
    }

    processVoiceCommand(command) {
        if (command.includes('emergency') || command.includes('crisis') || command.includes('help')) {
            this.activateCrisisMode();
        } else if (command.includes('contact') || command.includes('email')) {
            document.querySelector('.cta-button').click();
        } else if (command.includes('simple') || command.includes('easy')) {
            this.setComplexity('simple');
        } else if (command.includes('detailed') || command.includes('complex')) {
            this.setComplexity('detailed');
        } else if (command.includes('normal')) {
            this.setComplexity('normal');
        }
    }

    setupCrisisModeTriggers() {
        let escCount = 0;
        let tapCount = 0;
        let lastTap = 0;
        
        // ESC key trigger
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                escCount++;
                setTimeout(() => escCount = 0, 1000);
                if (escCount >= 3) {
                    this.activateCrisisMode();
                }
            }
        });
        
        // Triple tap trigger
        document.addEventListener('click', (e) => {
            const now = Date.now();
            if (now - lastTap < 500) {
                tapCount++;
            } else {
                tapCount = 1;
            }
            lastTap = now;
            
            if (tapCount >= 3) {
                this.activateCrisisMode();
                tapCount = 0;
            }
        });
        
        // Crisis button
        const crisisButton = document.querySelector('.panic-button');
        if (crisisButton) {
            crisisButton.addEventListener('click', () => {
                this.activateCrisisMode();
            });
        }
    }

    activateCrisisMode() {
        if (this.crisisMode) {
            // Exit crisis mode
            document.body.classList.remove('crisis-mode');
            const crisisStylesheet = document.getElementById('crisis-mode-styles');
            if (crisisStylesheet) crisisStylesheet.remove();
            
            const emergencyMessage = document.querySelector('.emergency-message');
            if (emergencyMessage) emergencyMessage.remove();
            
            const emergencyContacts = document.querySelector('.emergency-contacts');
            if (emergencyContacts) emergencyContacts.remove();
            
            this.crisisMode = false;
            this.announceToScreenReader('Crisis mode deactivated');
            this.recordUserAdaptation('Exited crisis mode');
            return;
        }
        
        // Activate crisis mode
        this.crisisMode = true;
        
        // Load crisis mode stylesheet
        const crisisStylesheet = document.createElement('link');
        crisisStylesheet.id = 'crisis-mode-styles';
        crisisStylesheet.rel = 'stylesheet';
        crisisStylesheet.href = 'css/crisis-mode.css';
        document.head.appendChild(crisisStylesheet);
        
        // Add crisis mode class
        document.body.classList.add('crisis-mode');
        
        // Add emergency message
        const emergencyMessage = document.createElement('div');
        emergencyMessage.className = 'emergency-message';
        emergencyMessage.innerHTML = `
            <p>EMERGENCY MODE ACTIVE</p>
            <p>Everything has been simplified</p>
            <p>Click anywhere to exit</p>
        `;
        document.body.appendChild(emergencyMessage);
        
        // Add emergency contacts
        const emergencyContacts = document.createElement('div');
        emergencyContacts.className = 'emergency-contacts';
        emergencyContacts.innerHTML = `
            EMERGENCY: 911 | Crisis Text Line: Text HOME to 741741
        `;
        document.body.appendChild(emergencyContacts);
        
        // Click anywhere to exit
        const exitHandler = () => {
            this.activateCrisisMode(); // This will exit since crisisMode is true
            document.removeEventListener('click', exitHandler);
        };
        
        setTimeout(() => {
            document.addEventListener('click', exitHandler);
        }, 1000);
        
        this.announceToScreenReader('CRISIS MODE ACTIVATED. All features simplified. Click anywhere to exit.');
        this.recordUserAdaptation('Activated crisis mode');
    }

    setupBehaviorMonitoring() {
        // Track user behavior for stress detection
        let clickTimes = [];
        let scrollTimes = [];
        
        document.addEventListener('click', (e) => {
            const now = Date.now();
            clickTimes.push(now);
            
            // Keep only recent clicks
            clickTimes = clickTimes.filter(time => now - time < 10000);
            
            // Detect rapid clicking (stress indicator)
            if (clickTimes.length > 10) {
                this.userBehavior.stressLevel = 'elevated';
            }
        });
        
        document.addEventListener('scroll', () => {
            const now = Date.now();
            scrollTimes.push(now);
            
            // Keep only recent scrolls
            scrollTimes = scrollTimes.filter(time => now - time < 5000);
            
            // Detect rapid scrolling
            if (scrollTimes.length > 20) {
                this.userBehavior.scrollBehavior = 'rapid';
            }
        });
    }

    recordUserAdaptation(adaptation) {
        // Store user adaptations for the footer report
        if (!window.userAdaptations) {
            window.userAdaptations = [];
        }
        window.userAdaptations.push({
            adaptation,
            timestamp: new Date().toISOString()
        });
        
        // Update the footer display
        this.updateAdaptationsList();
    }

    updateAdaptationsList() {
        const adaptationsList = document.getElementById('adaptations-list');
        if (adaptationsList && window.userAdaptations) {
            adaptationsList.innerHTML = window.userAdaptations
                .slice(-5) // Show last 5 adaptations
                .map(item => `<li>${item.adaptation}</li>`)
                .join('');
        }
    }

    announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.className = 'sr-only';
        announcement.setAttribute('aria-live', 'assertive');
        announcement.textContent = message;
        document.body.appendChild(announcement);
        
        setTimeout(() => {
            if (document.body.contains(announcement)) {
                document.body.removeChild(announcement);
            }
        }, 1000);
    }

    showVoiceIndicator() {
        const indicator = document.createElement('div');
        indicator.style.cssText = `
            position: fixed;
            top: 20px;
            left: 20px;
            background: #4CAF50;
            color: white;
            padding: 10px 15px;
            border-radius: 20px;
            font-weight: bold;
            z-index: 1000;
            animation: pulse 1s infinite;
        `;
        indicator.textContent = '🎤 Listening...';
        document.body.appendChild(indicator);
        
        setTimeout(() => {
            if (document.body.contains(indicator)) {
                document.body.removeChild(indicator);
            }
        }, 5000);
    }

    loadPreferences() {
        // Load saved accessibility preferences
        try {
            const saved = localStorage.getItem('accessibility-preferences');
            if (saved) {
                const prefs = JSON.parse(saved);
                if (prefs.complexity && document.querySelector('.complexity-btn')) {
                    // Only set complexity if complexity buttons exist on this page
                    this.setComplexity(prefs.complexity);
                }
            }
        } catch (error) {
            console.log('Could not load preferences:', error.message);
            // Clear corrupted preferences
            localStorage.removeItem('accessibility-preferences');
        }
    }

    savePreferences() {
        const prefs = {
            complexity: this.currentComplexity,
            adaptations: window.userAdaptations || []
        };
        localStorage.setItem('accessibility-preferences', JSON.stringify(prefs));
    }

    startMonitoring() {
        // Check consent before starting monitoring
        if (!window.consentManager?.hasConsent('monitoring')) {
            console.log('Monitoring disabled - no consent');
            return;
        }
        
        // Continuous monitoring for adaptive behavior
        setInterval(() => {
            if (!this.crisisMode) {
                this.savePreferences();
            }
        }, 30000); // Save every 30 seconds
    }

    // === COMPREHENSIVE DISABILITY SIMULATIONS WITH ASSISTIVE TOOLS ===
    
    // ========== VISUAL IMPAIRMENTS ==========
    
    simulateMacularDegeneration() {
        // Safety check - prevent accidental triggers during scrolling
        if (this.isRecentScrolling()) {
            console.log('🛡️ Simulation blocked - recent scrolling detected');
            return;
        }
        
        console.log('👁️ Simulating macular degeneration...');
        if (document.getElementById('macular-degeneration')) {
            this.disableMacularDegeneration();
            return;
        }
        
        const macularStyle = document.createElement('style');
        macularStyle.id = 'macular-degeneration';
        macularStyle.textContent = `
            body::before {
                content: "";
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: radial-gradient(ellipse at center, 
                    transparent 15%, 
                    rgba(0,0,0,0.3) 25%,
                    rgba(0,0,0,0.8) 40%,
                    rgba(0,0,0,0.95) 60%);
                pointer-events: none;
                z-index: 99998;
                animation: macularPulse 3s ease-in-out infinite;
            }
            
            @keyframes macularPulse {
                0%, 100% { opacity: 0.9; }
                50% { opacity: 1; }
            }
            
            .macular-helper {
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%);
                background: #ff9800;
                color: white;
                padding: 15px 25px;
                border-radius: 25px;
                font-weight: bold;
                z-index: 99999;
                box-shadow: 0 4px 20px rgba(255, 152, 0, 0.4);
            }
            
            /* Assistive tool: Edge enhancement */
            .macular-mode * {
                text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
                outline: 1px solid rgba(0,0,0,0.1) !important;
            }
            
            .macular-mode button,
            .macular-mode a {
                border: 3px solid #ff9800 !important;
                font-size: 120% !important;
                font-weight: bold !important;
            }
        `;
        document.head.appendChild(macularStyle);
        document.body.classList.add('macular-mode');
        
        const helper = document.createElement('div');
        helper.className = 'macular-helper';
        helper.innerHTML = '👁️ Macular Degeneration Mode - Central vision loss simulated';
        document.body.appendChild(helper);
        
        this.announceToScreenReader('Macular degeneration simulation active - central vision obscured');
    }
    
    disableMacularDegeneration() {
        document.getElementById('macular-degeneration')?.remove();
        document.body.classList.remove('macular-mode');
        document.querySelector('.macular-helper')?.remove();
        this.announceToScreenReader('Macular degeneration simulation disabled');
    }
    
    simulateCataracts() {
        if (this.isRecentScrolling()) {
            console.log('🛡️ Simulation blocked - recent scrolling detected');
            return;
        }
        console.log('👁️ Simulating cataracts...');
        if (document.getElementById('cataracts-simulation')) {
            this.disableCataracts();
            return;
        }
        
        const cataractsStyle = document.createElement('style');
        cataractsStyle.id = 'cataracts-simulation';
        cataractsStyle.textContent = `
            .cataracts-mode {
                position: relative;
            }
            
            .cataracts-mode::after {
                content: "";
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(255, 255, 200, 0.3);
                backdrop-filter: blur(3px);
                pointer-events: none;
                z-index: 99998;
            }
            
            .cataracts-mode * {
                filter: blur(0.5px) brightness(0.8) contrast(0.7);
            }
            
            /* Assistive tool: High contrast mode */
            .cataracts-assist button,
            .cataracts-assist a,
            .cataracts-assist input {
                background: white !important;
                color: black !important;
                border: 4px solid black !important;
                font-size: 125% !important;
                font-weight: 900 !important;
                letter-spacing: 0.5px !important;
            }
            
            .cataracts-indicator {
                position: fixed;
                top: 20px;
                left: 20px;
                background: #2196F3;
                color: white;
                padding: 12px 20px;
                border-radius: 20px;
                z-index: 99999;
                font-weight: bold;
            }
        `;
        document.head.appendChild(cataractsStyle);
        document.body.classList.add('cataracts-mode', 'cataracts-assist');
        
        const indicator = document.createElement('div');
        indicator.className = 'cataracts-indicator';
        indicator.innerHTML = '👁️ Cataracts: Cloudy vision + High contrast assist';
        document.body.appendChild(indicator);
        
        this.announceToScreenReader('Cataracts simulation with high contrast assistance enabled');
    }
    
    disableCataracts() {
        document.getElementById('cataracts-simulation')?.remove();
        document.body.classList.remove('cataracts-mode', 'cataracts-assist');
        document.querySelector('.cataracts-indicator')?.remove();
        this.announceToScreenReader('Cataracts simulation disabled');
    }
    
    simulateGlaucoma() {
        if (this.isRecentScrolling()) {
            console.log('🛡️ Simulation blocked - recent scrolling detected');
            return;
        }
        console.log('👁️ Simulating glaucoma (tunnel vision)...');
        if (document.getElementById('glaucoma-simulation')) {
            this.disableGlaucoma();
            return;
        }
        
        const glaucomaStyle = document.createElement('style');
        glaucomaStyle.id = 'glaucoma-simulation';
        glaucomaStyle.textContent = `
            .glaucoma-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: radial-gradient(circle at center,
                    transparent 20%,
                    rgba(0,0,0,0.4) 30%,
                    rgba(0,0,0,0.9) 45%,
                    black 65%);
                pointer-events: none;
                z-index: 99998;
            }
            
            /* Assistive tool: Peripheral indicators */
            .glaucoma-mode button::before,
            .glaucoma-mode a::before {
                content: "→";
                position: absolute;
                left: -25px;
                color: #4CAF50;
                font-weight: bold;
                font-size: 20px;
                animation: point 1s ease-in-out infinite;
            }
            
            @keyframes point {
                0%, 100% { transform: translateX(0); }
                50% { transform: translateX(5px); }
            }
            
            .glaucoma-guide {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 300px;
                height: 300px;
                border: 3px dashed #4CAF50;
                border-radius: 50%;
                pointer-events: none;
                z-index: 99997;
                opacity: 0.5;
            }
        `;
        document.head.appendChild(glaucomaStyle);
        document.body.classList.add('glaucoma-mode');
        
        const overlay = document.createElement('div');
        overlay.className = 'glaucoma-overlay';
        document.body.appendChild(overlay);
        
        const guide = document.createElement('div');
        guide.className = 'glaucoma-guide';
        document.body.appendChild(guide);
        
        this.announceToScreenReader('Glaucoma simulation active - peripheral vision loss with navigation guides');
    }
    
    disableGlaucoma() {
        document.getElementById('glaucoma-simulation')?.remove();
        document.body.classList.remove('glaucoma-mode');
        document.querySelector('.glaucoma-overlay')?.remove();
        document.querySelector('.glaucoma-guide')?.remove();
        this.announceToScreenReader('Glaucoma simulation disabled');
    }
    
    // ========== COGNITIVE DISABILITIES ==========
    
    simulateDyslexia() {
        if (this.isRecentScrolling()) {
            console.log('🛡️ Simulation blocked - recent scrolling detected');
            return;
        }
        console.log('📖 Simulating dyslexia...');
        if (document.getElementById('dyslexia-simulation')) {
            this.disableDyslexiaSimulation();
            return;
        }
        
        const dyslexiaStyle = document.createElement('style');
        dyslexiaStyle.id = 'dyslexia-simulation';
        dyslexiaStyle.textContent = `
            @font-face {
                font-family: 'OpenDyslexic';
                src: url('data:font/woff2;base64,') format('woff2');
                font-weight: normal;
                font-style: normal;
            }
            
            .dyslexia-mode * {
                font-family: 'Comic Sans MS', 'OpenDyslexic', sans-serif !important;
                line-height: 2 !important;
                letter-spacing: 0.15em !important;
                word-spacing: 0.3em !important;
            }
            
            .dyslexia-mode p,
            .dyslexia-mode span,
            .dyslexia-mode div {
                background: linear-gradient(
                    180deg,
                    rgba(255,255,200,0.3) 0%,
                    rgba(200,255,255,0.3) 50%,
                    rgba(255,200,255,0.3) 100%
                );
                padding: 5px !important;
            }
            
            /* Assistive tool: Reading ruler */
            .reading-ruler {
                position: fixed;
                left: 0;
                right: 0;
                height: 40px;
                background: rgba(255, 255, 0, 0.2);
                border: 2px solid #FFD700;
                pointer-events: none;
                z-index: 99997;
                transition: top 0.3s ease;
            }
            
            /* Letter animation for common confusions */
            @keyframes letterWobble {
                0%, 100% { transform: rotateY(0deg); }
                50% { transform: rotateY(180deg); }
            }
            
            .dyslexia-mode b,
            .dyslexia-mode d {
                display: inline-block;
                animation: letterWobble 5s ease-in-out infinite;
            }
            
            .dyslexia-toolbar {
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: white;
                border: 3px solid #FFD700;
                border-radius: 10px;
                padding: 15px;
                z-index: 99999;
                box-shadow: 0 4px 20px rgba(0,0,0,0.2);
            }
            
            .dyslexia-toolbar button {
                margin: 5px;
                padding: 8px 15px;
                background: #FFD700;
                border: none;
                border-radius: 5px;
                font-weight: bold;
                cursor: pointer;
            }
        `;
        document.head.appendChild(dyslexiaStyle);
        document.body.classList.add('dyslexia-mode');
        
        // Add reading ruler
        const ruler = document.createElement('div');
        ruler.className = 'reading-ruler';
        ruler.style.top = '100px';
        document.body.appendChild(ruler);
        
        // Track mouse for reading ruler
        document.addEventListener('mousemove', (e) => {
            if (ruler && this.simulationContainer.classList.contains('dyslexia-mode')) {
                ruler.style.top = `${e.clientY - 20}px`;
            }
        });
        
        // Add toolbar
        const toolbar = document.createElement('div');
        toolbar.className = 'dyslexia-toolbar';
        toolbar.innerHTML = `
            <strong>Dyslexia Tools:</strong><br>
            <button onclick="document.body.style.background='#FFFACD'">Cream BG</button>
            <button onclick="document.body.style.background='#E6F3FF'">Blue BG</button>
            <button onclick="document.body.style.fontSize='120%'">Larger Text</button>
        `;
        document.body.appendChild(toolbar);
        
        this.announceToScreenReader('Dyslexia simulation with reading ruler and font tools activated');
    }
    
    disableDyslexiaSimulation() {
        document.getElementById('dyslexia-simulation')?.remove();
        document.body.classList.remove('dyslexia-mode');
        document.querySelector('.reading-ruler')?.remove();
        document.querySelector('.dyslexia-toolbar')?.remove();
        this.simulationContainer.style.background = '';
        document.body.style.fontSize = '';
        this.announceToScreenReader('Dyslexia simulation disabled');
    }
    
    simulateADHD() {
        if (this.isRecentScrolling()) {
            console.log('🛡️ Simulation blocked - recent scrolling detected');
            return;
        }
        console.log('🧠 Simulating ADHD experience...');
        if (document.getElementById('adhd-simulation')) {
            this.disableADHD();
            return;
        }
        
        const adhdStyle = document.createElement('style');
        adhdStyle.id = 'adhd-simulation';
        adhdStyle.textContent = `
            /* Distracting animations */
            @keyframes distraction {
                0%, 100% { transform: scale(1) rotate(0deg); }
                25% { transform: scale(1.05) rotate(1deg); }
                75% { transform: scale(0.95) rotate(-1deg); }
            }
            
            .adhd-mode img,
            .adhd-mode button {
                animation: distraction 2s ease-in-out infinite;
            }
            
            /* Random attention grabbers */
            .distraction-element {
                position: fixed;
                width: 50px;
                height: 50px;
                background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
                border-radius: 50%;
                z-index: 99996;
                animation: float 10s ease-in-out infinite;
                pointer-events: none;
            }
            
            @keyframes float {
                0% { transform: translate(0, 0); }
                33% { transform: translate(200px, -100px); }
                66% { transform: translate(-150px, 50px); }
                100% { transform: translate(0, 0); }
            }
            
            /* Assistive tool: Focus mode */
            .focus-mode-panel {
                position: fixed;
                top: 50%;
                right: 20px;
                transform: translateY(-50%);
                background: white;
                border: 3px solid #9C27B0;
                border-radius: 15px;
                padding: 20px;
                z-index: 99999;
                box-shadow: 0 4px 20px rgba(156, 39, 176, 0.3);
            }
            
            .focus-timer {
                font-size: 24px;
                font-weight: bold;
                text-align: center;
                color: #9C27B0;
                margin: 10px 0;
            }
            
            .focus-mode-panel button {
                width: 100%;
                padding: 10px;
                margin: 5px 0;
                background: #9C27B0;
                color: white;
                border: none;
                border-radius: 5px;
                font-weight: bold;
                cursor: pointer;
            }
            
            /* Highlight current focus area */
            .adhd-mode *:focus {
                outline: 4px solid #9C27B0 !important;
                outline-offset: 4px !important;
                background: rgba(156, 39, 176, 0.1) !important;
            }
        `;
        document.head.appendChild(adhdStyle);
        document.body.classList.add('adhd-mode');
        
        // Add distracting elements
        for (let i = 0; i < 3; i++) {
            const distraction = document.createElement('div');
            distraction.className = 'distraction-element';
            distraction.style.left = `${Math.random() * window.innerWidth}px`;
            distraction.style.top = `${Math.random() * window.innerHeight}px`;
            distraction.style.animationDelay = `${i * 2}s`;
            document.body.appendChild(distraction);
        }
        
        // Add focus assistant panel
        const focusPanel = document.createElement('div');
        focusPanel.className = 'focus-mode-panel';
        focusPanel.innerHTML = `
            <h3>🎯 ADHD Focus Assistant</h3>
            <div class="focus-timer" id="focus-timer">25:00</div>
            <button onclick="window.accessibilityLab.startFocusTimer()">Start Focus Timer</button>
            <button onclick="window.accessibilityLab.hideDistractions()">Hide Distractions</button>
            <button onclick="window.accessibilityLab.simplifyPage()">Simplify Page</button>
            <button onclick="document.body.style.filter='grayscale(100%)'">Grayscale Mode</button>
        `;
        document.body.appendChild(focusPanel);
        
        this.announceToScreenReader('ADHD simulation with focus assistant activated');
    }
    
    disableADHD() {
        document.getElementById('adhd-simulation')?.remove();
        document.body.classList.remove('adhd-mode');
        document.querySelectorAll('.distraction-element').forEach(el => el.remove());
        document.querySelector('.focus-mode-panel')?.remove();
        document.body.style.filter = '';
        this.announceToScreenReader('ADHD simulation disabled');
    }
    
    // Focus timer for ADHD assistant
    startFocusTimer() {
        let time = 25 * 60; // 25 minutes
        const timer = document.getElementById('focus-timer');
        
        if (this.focusInterval) {
            clearInterval(this.focusInterval);
        }
        
        this.focusInterval = setInterval(() => {
            const minutes = Math.floor(time / 60);
            const seconds = time % 60;
            if (timer) {
                timer.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
            
            if (time <= 0) {
                clearInterval(this.focusInterval);
                this.announceToScreenReader('Focus session complete! Take a break.');
                alert('🎉 Focus session complete! Take a 5-minute break.');
            }
            time--;
        }, 1000);
    }
    
    hideDistractions() {
        document.querySelectorAll('.distraction-element').forEach(el => {
            el.style.display = 'none';
        });
        document.querySelectorAll('img, video, iframe').forEach(el => {
            el.style.opacity = '0.2';
        });
        this.announceToScreenReader('Distractions minimized');
    }
    
    simplifyPage() {
        const style = document.createElement('style');
        style.id = 'simplified-page';
        style.textContent = `
            * { animation: none !important; transition: none !important; }
            img, video, iframe { display: none !important; }
            * { background: white !important; color: black !important; }
        `;
        document.head.appendChild(style);
        this.announceToScreenReader('Page simplified for focus');
    }
    
    // ========== HEARING IMPAIRMENTS ==========
    
    simulateHearingLoss() {
        console.log('🦻 Simulating hearing loss...');
        if (document.getElementById('hearing-loss-simulation')) {
            this.disableHearingLoss();
            return;
        }
        
        const hearingStyle = document.createElement('style');
        hearingStyle.id = 'hearing-loss-simulation';
        hearingStyle.textContent = `
            /* Visual indicators for audio content */
            audio, video {
                border: 4px solid #FF5722 !important;
                position: relative !important;
            }
            
            audio::before,
            video::before {
                content: "🔇 Audio Content - Captions Recommended";
                position: absolute;
                top: -30px;
                left: 0;
                background: #FF5722;
                color: white;
                padding: 5px 10px;
                border-radius: 5px;
                font-weight: bold;
                z-index: 10000;
            }
            
            /* Visual sound indicators */
            .sound-visualizer {
                position: fixed;
                bottom: 20px;
                left: 20px;
                width: 200px;
                height: 100px;
                background: rgba(0,0,0,0.8);
                border: 2px solid #FF5722;
                border-radius: 10px;
                padding: 10px;
                z-index: 99999;
            }
            
            .sound-bar {
                display: inline-block;
                width: 10px;
                background: #FF5722;
                margin: 0 2px;
                animation: soundWave 0.5s ease-in-out infinite;
                transform-origin: bottom;
            }
            
            @keyframes soundWave {
                0%, 100% { height: 20px; }
                50% { height: 60px; }
            }
            
            /* Caption panel */
            .caption-panel {
                position: fixed;
                bottom: 100px;
                left: 50%;
                transform: translateX(-50%);
                background: black;
                color: yellow;
                padding: 20px;
                border: 3px solid yellow;
                border-radius: 10px;
                font-size: 18px;
                font-weight: bold;
                z-index: 99999;
                max-width: 80%;
                text-align: center;
            }
            
            /* Visual alerts for sound events */
            .hearing-mode button:active {
                box-shadow: 0 0 20px #FF5722 !important;
                animation: pulse 0.5s !important;
            }
            
            @keyframes pulse {
                0% { transform: scale(1); }
                50% { transform: scale(1.05); }
                100% { transform: scale(1); }
            }
        `;
        document.head.appendChild(hearingStyle);
        document.body.classList.add('hearing-mode');
        
        // Add sound visualizer
        const visualizer = document.createElement('div');
        visualizer.className = 'sound-visualizer';
        visualizer.innerHTML = `
            <div style="color: white; font-size: 12px; margin-bottom: 10px;">Sound Levels</div>
            ${Array(10).fill(0).map((_, i) => 
                `<span class="sound-bar" style="animation-delay: ${i * 0.1}s"></span>`
            ).join('')}
        `;
        document.body.appendChild(visualizer);
        
        // Add caption panel
        const captionPanel = document.createElement('div');
        captionPanel.className = 'caption-panel';
        captionPanel.innerHTML = '📝 Live Captions: [Sound effects and speech would appear here]';
        document.body.appendChild(captionPanel);
        
        this.announceToScreenReader('Hearing loss simulation with visual indicators activated');
    }
    
    disableHearingLoss() {
        document.getElementById('hearing-loss-simulation')?.remove();
        document.body.classList.remove('hearing-mode');
        document.querySelector('.sound-visualizer')?.remove();
        document.querySelector('.caption-panel')?.remove();
        this.announceToScreenReader('Hearing loss simulation disabled');
    }
    
    // ========== AUTISM SPECTRUM ==========
    
    simulateAutism() {
        console.log('♾️ Simulating autism sensory experience...');
        if (document.getElementById('autism-simulation')) {
            this.disableAutism();
            return;
        }
        
        const autismStyle = document.createElement('style');
        autismStyle.id = 'autism-simulation';
        autismStyle.textContent = `
            /* Sensory overload simulation */
            .autism-mode * {
                filter: contrast(1.5) brightness(1.2) saturate(1.5);
            }
            
            /* Overwhelming animations */
            @keyframes sensoryOverload {
                0% { filter: brightness(1); }
                50% { filter: brightness(1.3) contrast(1.5); }
                100% { filter: brightness(1); }
            }
            
            .autism-mode {
                animation: sensoryOverload 2s ease-in-out infinite;
            }
            
            /* Pattern recognition helper */
            .pattern-helper {
                position: fixed;
                top: 20px;
                right: 20px;
                background: white;
                border: 3px solid #00BCD4;
                border-radius: 10px;
                padding: 15px;
                z-index: 99999;
                max-width: 250px;
            }
            
            .pattern-helper h4 {
                color: #00BCD4;
                margin: 0 0 10px 0;
            }
            
            /* Routine scheduler */
            .routine-list {
                list-style: none;
                padding: 0;
                margin: 10px 0;
            }
            
            .routine-list li {
                background: #E0F7FA;
                padding: 8px;
                margin: 5px 0;
                border-left: 4px solid #00BCD4;
                border-radius: 4px;
            }
            
            /* Sensory controls */
            .sensory-controls {
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: white;
                border: 3px solid #00BCD4;
                border-radius: 10px;
                padding: 15px;
                z-index: 99999;
            }
            
            .sensory-controls button {
                display: block;
                width: 100%;
                padding: 10px;
                margin: 5px 0;
                background: #00BCD4;
                color: white;
                border: none;
                border-radius: 5px;
                font-weight: bold;
                cursor: pointer;
            }
            
            /* Predictable layouts */
            .autism-mode button,
            .autism-mode a {
                transition: none !important;
                animation: none !important;
            }
        `;
        document.head.appendChild(autismStyle);
        document.body.classList.add('autism-mode');
        
        // Add pattern helper
        const patternHelper = document.createElement('div');
        patternHelper.className = 'pattern-helper';
        patternHelper.innerHTML = `
            <h4>🧩 Pattern & Routine Helper</h4>
            <ul class="routine-list">
                <li>✓ Page loaded</li>
                <li>→ Navigation available</li>
                <li>→ Content sections below</li>
                <li>→ Interactive elements marked</li>
            </ul>
            <small>Predictable structure maintained</small>
        `;
        document.body.appendChild(patternHelper);
        
        // Add sensory controls
        const sensoryControls = document.createElement('div');
        sensoryControls.className = 'sensory-controls';
        sensoryControls.innerHTML = `
            <h4>🎛️ Sensory Controls</h4>
            <button onclick="document.body.style.filter='brightness(0.8)'">Reduce Brightness</button>
            <button onclick="document.body.style.filter='saturate(0.5)'">Reduce Colors</button>
            <button onclick="document.querySelectorAll('*').forEach(el => el.style.animation='none')">Stop Animations</button>
            <button onclick="window.accessibilityLab.enableQuietMode()">Quiet Mode</button>
        `;
        document.body.appendChild(sensoryControls);
        
        this.announceToScreenReader('Autism sensory simulation with comfort controls activated');
    }
    
    disableAutism() {
        document.getElementById('autism-simulation')?.remove();
        document.body.classList.remove('autism-mode');
        document.querySelector('.pattern-helper')?.remove();
        document.querySelector('.sensory-controls')?.remove();
        document.body.style.filter = '';
        this.announceToScreenReader('Autism simulation disabled');
    }
    
    enableQuietMode() {
        const style = document.createElement('style');
        style.id = 'quiet-mode';
        style.textContent = `
            * {
                animation: none !important;
                transition: none !important;
                transform: none !important;
            }
            body {
                filter: grayscale(50%) brightness(0.9);
            }
        `;
        document.head.appendChild(style);
        this.announceToScreenReader('Quiet mode enabled - reduced sensory input');
    }
    
    // === EXPANDED MOTOR DISABILITY SIMULATIONS ===
    
    simulateSpasticity() {
        console.log('🤖 Simulating spasticity (muscle stiffness)...');
        if (document.getElementById('spasticity-simulation')) {
            this.disableSpasticity();
            return;
        }

        const spasticityStyle = document.createElement('style');
        spasticityStyle.id = 'spasticity-simulation';
        spasticityStyle.textContent = `
            #innovation-lab.spasticity-mode * {
                transition: none !important;
                animation: none !important;
            }
            #innovation-lab.spasticity-mode button,
            #innovation-lab.spasticity-mode input,
            #innovation-lab.spasticity-mode select {
                min-width: 120px !important;
                min-height: 120px !important;
                font-size: 24px !important;
                border: 6px solid #e74c3c !important;
                margin: 20px !important;
                padding: 25px !important;
                border-radius: 15px !important;
                background: linear-gradient(45deg, #fff, #f9f9f9) !important;
                box-shadow: 0 8px 16px rgba(0,0,0,0.3) !important;
            }
            .spasticity-mode button:hover {
                background: #e74c3c !important;
                color: white !important;
            }
        `;
        document.head.appendChild(spasticityStyle);
        this.simulationContainer.classList.add('spasticity-mode');
        this.announceToScreenReader('Spasticity simulation enabled - buttons enlarged for muscle stiffness');
    }

    disableSpasticity() {
        document.getElementById('spasticity-simulation')?.remove();
        this.simulationContainer.classList.remove('spasticity-mode');
        this.announceToScreenReader('Spasticity simulation disabled');
    }

    simulateLimitedRange() {
        console.log('📏 Simulating limited range of motion...');
        if (document.getElementById('limited-range-simulation')) {
            this.disableLimitedRange();
            return;
        }

        const rangeStyle = document.createElement('style');
        rangeStyle.id = 'limited-range-simulation';
        rangeStyle.textContent = `
            .limited-range-mode {
                cursor: help;
            }
            .limited-range-mode button,
            .limited-range-mode a,
            .limited-range-mode input {
                position: relative !important;
            }
            .limited-range-mode button::before,
            .limited-range-mode a::before,
            .limited-range-mode input::before {
                content: "";
                position: absolute;
                top: -15px;
                left: -15px;
                right: -15px;
                bottom: -15px;
                border: 3px dashed #f39c12;
                border-radius: 12px;
                pointer-events: none;
                opacity: 0.7;
            }
            .limited-range-mode .range-helper {
                position: fixed;
                bottom: 50px;
                left: 50%;
                transform: translateX(-50%);
                background: #f39c12;
                color: white;
                padding: 12px 20px;
                border-radius: 25px;
                z-index: 10000;
                font-weight: bold;
                box-shadow: 0 4px 15px rgba(243, 156, 18, 0.4);
            }
        `;
        document.head.appendChild(rangeStyle);
        document.body.classList.add('limited-range-mode');
        
        const helper = document.createElement('div');
        helper.className = 'range-helper';
        helper.innerHTML = '📏 Limited Range: Larger click areas provided';
        document.body.appendChild(helper);
        
        this.announceToScreenReader('Limited range of motion simulation enabled');
    }

    disableLimitedRange() {
        document.getElementById('limited-range-simulation')?.remove();
        document.body.classList.remove('limited-range-mode');
        document.querySelector('.range-helper')?.remove();
        this.announceToScreenReader('Limited range simulation disabled');
    }

    simulateFatigue() {
        console.log('😴 Simulating motor fatigue...');
        if (document.getElementById('fatigue-simulation')) {
            this.disableFatigue();
            return;
        }

        const fatigueStyle = document.createElement('style');
        fatigueStyle.id = 'fatigue-simulation';
        fatigueStyle.textContent = `
            #innovation-lab.fatigue-mode {
                filter: brightness(0.9) contrast(1.1);
            }
            #innovation-lab.fatigue-mode button,
            #innovation-lab.fatigue-mode input,
            #innovation-lab.fatigue-mode select {
                min-height: 100px !important;
                font-size: 20px !important;
                font-weight: bold !important;
                padding: 20px !important;
                margin: 15px !important;
                border: 4px solid #9b59b6 !important;
                border-radius: 10px !important;
                background: linear-gradient(135deg, #f8f9fa, #e9ecef) !important;
                transition: all 0.5s ease !important;
            }
            #innovation-lab.fatigue-mode button:hover {
                background: #9b59b6 !important;
                color: white !important;
                transform: scale(1.05) !important;
            }
            .fatigue-indicator {
                position: fixed;
                top: 50%;
                right: 20px;
                background: #9b59b6;
                color: white;
                padding: 15px;
                border-radius: 50%;
                z-index: 9999;
                font-size: 24px;
                animation: pulse 2s infinite;
            }
        `;
        document.head.appendChild(fatigueStyle);
        this.simulationContainer.classList.add('fatigue-mode');
        
        const indicator = document.createElement('div');
        indicator.className = 'fatigue-indicator';
        indicator.innerHTML = '😴';
        indicator.title = 'Motor Fatigue Simulation Active';
        document.body.appendChild(indicator);
        
        this.announceToScreenReader('Motor fatigue simulation enabled - interface adapted for reduced energy');
    }

    disableFatigue() {
        document.getElementById('fatigue-simulation')?.remove();
        this.simulationContainer.classList.remove('fatigue-mode');
        document.querySelector('.fatigue-indicator')?.remove();
        this.announceToScreenReader('Motor fatigue simulation disabled');
    }

    simulateOneHanded() {
        console.log('✋ Simulating one-handed operation...');
        if (document.getElementById('one-handed-simulation')) {
            this.disableOneHanded();
            return;
        }

        const oneHandedStyle = document.createElement('style');
        oneHandedStyle.id = 'one-handed-simulation';
        oneHandedStyle.textContent = `
            #innovation-lab.one-handed-mode .complexity-btn {
                display: block !important;
                width: 100% !important;
                margin: 10px 0 !important;
                max-width: 300px !important;
            }
            #innovation-lab.one-handed-mode button,
            #innovation-lab.one-handed-mode input {
                min-height: 80px !important;
                font-size: 18px !important;
                padding: 15px !important;
                margin: 8px 0 !important;
                border-radius: 8px !important;
                border: 3px solid #2ecc71 !important;
                background: linear-gradient(135deg, #fff, #f1f9f5) !important;
            }
            .one-handed-helper {
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: #2ecc71;
                color: white;
                padding: 15px 20px;
                border-radius: 10px;
                z-index: 10000;
                max-width: 200px;
                font-size: 14px;
                box-shadow: 0 4px 15px rgba(46, 204, 113, 0.3);
            }
        `;
        document.head.appendChild(oneHandedStyle);
        this.simulationContainer.classList.add('one-handed-mode');
        
        const helper = document.createElement('div');
        helper.className = 'one-handed-helper';
        helper.innerHTML = '✋ One-Handed Mode<br><small>Controls stacked vertically</small>';
        document.body.appendChild(helper);
        
        this.announceToScreenReader('One-handed operation mode enabled');
    }

    disableOneHanded() {
        document.getElementById('one-handed-simulation')?.remove();
        this.simulationContainer.classList.remove('one-handed-mode');
        document.querySelector('.one-handed-helper')?.remove();
        this.announceToScreenReader('One-handed mode disabled');
    }
}

// Global functions for inline event handlers
window.simulateStress = function() {
    if (window.accessibilityLab) {
        window.accessibilityLab.simulateStress();
    }
};

window.setComplexity = function(level) {
    if (window.accessibilityLab) {
        window.accessibilityLab.setComplexity(level);
    }
};

window.activateCrisisMode = function() {
    if (window.accessibilityLab) {
        window.accessibilityLab.activateCrisisMode();
    }
};

window.demo = function(demoName) {
    console.log(`🎭 Demo requested: ${demoName}`);
    if (window.accessibilityLab) {
        window.accessibilityLab.runDemo(demoName);
    } else {
        console.warn('⚠️ AccessibilityLab not ready, attempting to initialize...');
        initializeAccessibilityLab();
        setTimeout(() => {
            if (window.accessibilityLab) {
                window.accessibilityLab.runDemo(demoName);
            } else {
                console.error('❌ Could not initialize AccessibilityLab for demo');
            }
        }, 100);
    }
};

window.clearDemo = function() {
    const demoDisplay = document.getElementById('demo-display');
    if (demoDisplay) {
        demoDisplay.style.display = 'none';
    }
    
    // Clear any active demo effects
    if (window.accessibilityLab && window.accessibilityLab.activeDemo) {
        window.accessibilityLab.clearActiveDemo();
    }
};

window.exportPreferences = function() {
    const prefs = localStorage.getItem('accessibility-preferences');
    if (prefs) {
        const blob = new Blob([prefs], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'accessibility-preferences.json';
        a.click();
        URL.revokeObjectURL(url);
        
        if (window.accessibilityLab) {
            window.accessibilityLab.announceToScreenReader('Accessibility preferences exported');
        }
    }
};

// Initialize AccessibilityLab with robust timing
function initializeAccessibilityLab() {
    if (!window.accessibilityLab) {
        console.log('🔧 Initializing AccessibilityLab...');
        try {
            window.accessibilityLab = new AccessibilityLab();
            window.userAdaptations = [];
            console.log('✅ AccessibilityLab initialized successfully');
            
            // Show ready indicator
            showLabReadyIndicator();
            
            // Dispatch ready event
            window.dispatchEvent(new CustomEvent('accessibilityLabReady', {
                detail: { lab: window.accessibilityLab }
            }));
            
        } catch (error) {
            console.error('❌ Error initializing AccessibilityLab:', error);
            showLabErrorIndicator();
        }
    } else {
        console.log('✅ AccessibilityLab already initialized');
    }
}

function showLabReadyIndicator() {
    // Remove any existing indicator first
    const existing = document.getElementById('lab-ready-indicator');
    if (existing) existing.remove();
    
    // Create a highly visible indicator
    const indicator = document.createElement('div');
    indicator.id = 'lab-ready-indicator';
    indicator.innerHTML = '✅ Accessibility Lab Ready!';
    indicator.style.cssText = `
        position: fixed !important;
        top: 20px !important;
        right: 20px !important;
        background: #4CAF50 !important;
        color: white !important;
        padding: 16px 24px !important;
        border-radius: 12px !important;
        font-weight: bold !important;
        font-size: 14px !important;
        z-index: 999999 !important;
        box-shadow: 0 4px 20px rgba(76, 175, 80, 0.5) !important;
        border: 2px solid #45a049 !important;
        transform: translateY(0) !important;
        opacity: 1 !important;
        display: block !important;
        animation: slideInAndPulse 0.8s ease-out !important;
        cursor: pointer !important;
    `;
    
    // Add animation styles directly to avoid conflicts
    const style = document.createElement('style');
    style.id = 'lab-ready-styles';
    style.textContent = `
        @keyframes slideInAndPulse {
            0% {
                transform: translateY(100px) scale(0.8);
                opacity: 0;
            }
            50% {
                transform: translateY(0) scale(1.05);
                opacity: 1;
            }
            100% {
                transform: translateY(0) scale(1);
                opacity: 1;
            }
        }
        
        #lab-ready-indicator {
            cursor: pointer;
            transition: all 0.2s ease;
        }
        
        #lab-ready-indicator:hover {
            transform: scale(1.05) !important;
            box-shadow: 0 6px 25px rgba(76, 175, 80, 0.7) !important;
        }
    `;
    
    document.head.appendChild(style);
    document.body.appendChild(indicator);
    
    // Add click to dismiss
    indicator.onclick = () => {
        indicator.style.animation = 'slideOut 0.3s ease-in forwards';
        setTimeout(() => {
            indicator.remove();
            style.remove();
        }, 300);
    };
    
    // Auto-dismiss after 6 seconds
    setTimeout(() => {
        if (indicator.parentElement) {
            indicator.style.animation = 'slideOut 0.5s ease-in forwards';
            setTimeout(() => {
                indicator.remove();
                style.remove();
            }, 500);
        }
    }, 6000);
    
    // Add slideOut animation
    setTimeout(() => {
        style.textContent += `
            @keyframes slideOut {
                to {
                    transform: translateY(100px) scale(0.8);
                    opacity: 0;
                }
            }
        `;
    }, 100);
}

function showLabErrorIndicator() {
    const indicator = document.createElement('div');
    indicator.innerHTML = '❌ Accessibility Lab Error - Check Console';
    indicator.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        background: rgba(255, 87, 87, 0.9);
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-weight: bold;
        z-index: 10000;
    `;
    document.body.appendChild(indicator);
    
    setTimeout(() => indicator.remove(), 5000);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeAccessibilityLab);
} else {
    // DOM is already ready
    initializeAccessibilityLab();
}

// Also initialize on window load as fallback
window.addEventListener('load', initializeAccessibilityLab);

// Emergency fallback - force show indicator after 2 seconds if not shown
setTimeout(() => {
    if (!document.getElementById('lab-ready-indicator')) {
        console.log('🚨 Emergency: Force showing lab indicator');
        showLabReadyIndicator();
    }
}, 2000);

// === MASTER SIMULATION CONTROL PANEL ===
window.createSimulationControlPanel = function() {
    if (document.getElementById('simulation-control-panel')) return;
    
    const panel = document.createElement('div');
    panel.id = 'simulation-control-panel';
    panel.style.cssText = `
        position: fixed;
        top: 50%;
        left: 20px;
        transform: translateY(-50%);
        background: white;
        border: 3px solid #2196F3;
        border-radius: 15px;
        padding: 20px;
        z-index: 100000;
        max-height: 80vh;
        overflow-y: auto;
        box-shadow: 0 8px 32px rgba(0,0,0,0.2);
        width: 320px;
    `;
    
    panel.innerHTML = `
        <h2 style="margin: 0 0 15px 0; color: #2196F3;">♿ Disability Simulation Lab</h2>
        
        <div style="margin-bottom: 20px;">
            <h3 style="color: #333; font-size: 16px; margin: 10px 0;">👁️ Visual Impairments</h3>
            <button onclick="window.accessibilityLab.simulateMacularDegeneration()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #FF9800; color: white; border: none; border-radius: 5px; cursor: pointer;">Macular Degeneration</button>
            <button onclick="window.accessibilityLab.simulateCataracts()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #2196F3; color: white; border: none; border-radius: 5px; cursor: pointer;">Cataracts</button>
            <button onclick="window.accessibilityLab.simulateGlaucoma()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #4CAF50; color: white; border: none; border-radius: 5px; cursor: pointer;">Glaucoma (Tunnel Vision)</button>
        </div>
        
        <div style="margin-bottom: 20px;">
            <h3 style="color: #333; font-size: 16px; margin: 10px 0;">🧠 Cognitive Disabilities</h3>
            <button onclick="window.accessibilityLab.simulateDyslexia()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #FFD700; color: black; border: none; border-radius: 5px; cursor: pointer;">Dyslexia</button>
            <button onclick="window.accessibilityLab.simulateADHD()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #9C27B0; color: white; border: none; border-radius: 5px; cursor: pointer;">ADHD</button>
            <button onclick="window.accessibilityLab.simulateAphasia()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #E91E63; color: white; border: none; border-radius: 5px; cursor: pointer;">Aphasia</button>
        </div>
        
        <div style="margin-bottom: 20px;">
            <h3 style="color: #333; font-size: 16px; margin: 10px 0;">🤲 Motor Disabilities</h3>
            <button onclick="window.accessibilityLab.simulateTremor()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #FF5722; color: white; border: none; border-radius: 5px; cursor: pointer;">Hand Tremors</button>
            <button onclick="window.accessibilityLab.simulateSpasticity()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #E74C3C; color: white; border: none; border-radius: 5px; cursor: pointer;">Spasticity</button>
            <button onclick="window.accessibilityLab.simulateLimitedRange()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #F39C12; color: white; border: none; border-radius: 5px; cursor: pointer;">Limited Range</button>
            <button onclick="window.accessibilityLab.simulateFatigue()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #9B59B6; color: white; border: none; border-radius: 5px; cursor: pointer;">Motor Fatigue</button>
            <button onclick="window.accessibilityLab.simulateOneHanded()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #2ECC71; color: white; border: none; border-radius: 5px; cursor: pointer;">One-Handed</button>
        </div>
        
        <div style="margin-bottom: 20px;">
            <h3 style="color: #333; font-size: 16px; margin: 10px 0;">🦻 Sensory Disabilities</h3>
            <button onclick="window.accessibilityLab.simulateHearingLoss()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #FF5722; color: white; border: none; border-radius: 5px; cursor: pointer;">Hearing Loss</button>
            <button onclick="window.accessibilityLab.simulateAutism()" style="display: block; width: 100%; padding: 10px; margin: 5px 0; background: #00BCD4; color: white; border: none; border-radius: 5px; cursor: pointer;">Autism Sensory</button>
        </div>
        
        <div style="border-top: 2px solid #eee; padding-top: 15px; margin-top: 15px;">
            <button onclick="window.clearAllSimulations()" style="display: block; width: 100%; padding: 12px; background: #f44336; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold;">🛑 Clear All Simulations</button>
            <button onclick="document.getElementById('simulation-control-panel').remove()" style="display: block; width: 100%; padding: 12px; margin-top: 10px; background: #607D8B; color: white; border: none; border-radius: 5px; cursor: pointer;">Close Panel</button>
        </div>
        
        <div style="margin-top: 15px; padding: 10px; background: #f5f5f5; border-radius: 5px;">
            <small style="color: #666;">
                <strong>💡 Tips:</strong><br>
                • Each simulation includes assistive tools<br>
                • Click again to disable a simulation<br>
                • Multiple simulations can run together<br>
                • Look for control panels and helpers
            </small>
        </div>
    `;
    
    document.body.appendChild(panel);
    console.log('✅ Simulation Control Panel created! Use the panel to test various disability simulations.');
};

// Function to clear all active simulations
window.clearAllSimulations = function() {
    const lab = window.accessibilityLab;
    if (!lab) return;
    
    // Visual
    lab.disableMacularDegeneration();
    lab.disableCataracts();
    lab.disableGlaucoma();
    
    // Cognitive
    lab.disableDyslexiaSimulation();
    lab.disableADHD();
    
    // Motor
    lab.disableTremorMode();
    lab.disableSpasticity();
    lab.disableLimitedRange();
    lab.disableFatigue();
    lab.disableOneHanded();
    
    // Sensory
    lab.disableHearingLoss();
    lab.disableAutism();
    
    // Clear any simplified pages
    document.getElementById('simplified-page')?.remove();
    document.getElementById('quiet-mode')?.remove();
    
    // Reset body styles
    document.body.style.filter = '';
    document.body.style.background = '';
    document.body.style.fontSize = '';
    
    console.log('✅ All simulations cleared');
};

// Add shortcut to show panel on page load
window.addEventListener('load', () => {
    setTimeout(() => {
        console.log('💡 Type showSimulations() in console to open the Disability Simulation Control Panel');
    }, 3000);
});

window.showSimulations = window.createSimulationControlPanel;

// Help modal for simulation explanations
window.showSimulationHelp = function() {
    if (document.getElementById('simulation-help-modal')) return;
    
    const modal = document.createElement('div');
    modal.id = 'simulation-help-modal';
    modal.innerHTML = `
        <div class="simulation-help-content">
            <button class="close-btn" onclick="document.getElementById('simulation-help-modal').remove()" aria-label="Close help">&times;</button>
            <h3>🔍 How Disability Simulations Work</h3>
            
            <div style="margin-bottom: 20px;">
                <h4>What These Simulations Do:</h4>
                <ul style="line-height: 1.6;">
                    <li><strong>Educational Purpose:</strong> Help you understand how people with different abilities experience websites</li>
                    <li><strong>Realistic Experience:</strong> Each simulation mimics actual challenges people face daily</li>
                    <li><strong>Assistive Tools:</strong> Shows the tools and adaptations that help people navigate</li>
                    <li><strong>Empathy Building:</strong> Creates awareness and understanding of accessibility needs</li>
                </ul>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h4>👁️ Vision Simulations:</h4>
                <ul style="line-height: 1.6;">
                    <li><strong>Macular Degeneration:</strong> Central vision loss - see how edge enhancement helps</li>
                    <li><strong>Cataracts:</strong> Cloudy vision - experience high contrast assistance</li>
                    <li><strong>Glaucoma:</strong> Peripheral vision loss - notice the navigation guides</li>
                </ul>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h4>🧠 Cognitive Simulations:</h4>
                <ul style="line-height: 1.6;">
                    <li><strong>Dyslexia:</strong> Reading challenges - try the reading ruler and font tools</li>
                    <li><strong>ADHD:</strong> Attention differences - use the focus timer and distraction controls</li>
                </ul>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h4>🤲 Motor Simulations:</h4>
                <ul style="line-height: 1.6;">
                    <li><strong>Hand Tremors:</strong> Shaking hands - notice enlarged touch targets</li>
                    <li><strong>Spasticity:</strong> Muscle stiffness - see how larger buttons help</li>
                    <li><strong>One-Handed:</strong> Single hand use - observe vertical control layouts</li>
                </ul>
            </div>
            
            <div style="margin-bottom: 20px;">
                <h4>🦻 Sensory Simulations:</h4>
                <ul style="line-height: 1.6;">
                    <li><strong>Hearing Loss:</strong> Deaf/Hard of Hearing - see visual sound indicators</li>
                    <li><strong>Autism Sensory:</strong> Sensory processing - try the sensory controls</li>
                </ul>
            </div>
            
            <div style="background: #f0f8ff; padding: 15px; border-radius: 8px; margin-top: 20px;">
                <h4 style="color: #0066cc; margin-top: 0;">💡 Pro Tips:</h4>
                <ul style="margin: 0; line-height: 1.6;">
                    <li>Look for helper panels and tools that appear with each simulation</li>
                    <li>Try using the website normally while simulations are active</li>
                    <li>Notice how assistive tools make interaction possible</li>
                    <li>Multiple simulations can run together (like real life)</li>
                    <li>Click "Clear All" to reset and try different combinations</li>
                </ul>
            </div>
            
            <div style="text-align: center; margin-top: 25px;">
                <button onclick="document.getElementById('simulation-help-modal').remove()" 
                        style="background: #0066cc; color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; cursor: pointer;">
                    Got It!
                </button>
            </div>
        </div>
    `;
    
    // Add modal styles
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 100000;
        padding: 20px;
    `;
    
    const content = modal.querySelector('.simulation-help-content');
    content.style.cssText = `
        background: white;
        padding: 30px;
        border-radius: 15px;
        max-width: 700px;
        max-height: 85vh;
        overflow-y: auto;
        position: relative;
        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
    `;
    
    const closeBtn = content.querySelector('.close-btn');
    closeBtn.style.cssText = `
        position: absolute;
        top: 15px;
        right: 20px;
        background: none;
        border: none;
        font-size: 24px;
        cursor: pointer;
        color: #999;
        width: 30px;
        height: 30px;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    document.body.appendChild(modal);
    
    // Close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
    
    // Close on escape key
    document.addEventListener('keydown', function escapeHandler(e) {
        if (e.key === 'Escape' && document.getElementById('simulation-help-modal')) {
            modal.remove();
            document.removeEventListener('keydown', escapeHandler);
        }
    });
};

// Add global test functions for debugging
window.forceShowIndicator = function() {
    showLabReadyIndicator();
    console.log('✅ Indicator forced to show');
};

window.testTremorSimulation = function() {
    if (!window.accessibilityLab) {
        window.accessibilityLab = new AccessibilityLab();
    }
    console.log('🤲 Testing tremor simulation...');
    window.accessibilityLab.enableTremorMode();
    
    // Force check that controls are visible
    setTimeout(() => {
        const indicator = document.querySelector('.tremor-intensity-indicator');
        const cursorElement = document.getElementById('cursor-tremor');
        const tremorMode = this.simulationContainer.classList.contains('tremor-mode');
        
        console.log('Tremor Status:');
        console.log('- Body has tremor-mode class:', tremorMode);
        console.log('- Intensity indicator visible:', !!indicator);
        console.log('- Cursor tremor element:', !!cursorElement);
        console.log('- All buttons should now be 80px minimum');
        
        if (!indicator) {
            console.log('🚨 Intensity indicator missing! Forcing creation...');
            window.accessibilityLab.addTremorIntensityIndicator();
        }
    }, 500);
};

// Add test functions for new simulations
window.testAllSimulations = function() {
    console.log('🧪 Comprehensive Disability Simulations Available:');
    console.log('\n=== VISUAL IMPAIRMENTS ===');
    console.log('• lab.simulateMacularDegeneration() - Central vision loss');
    console.log('• lab.simulateCataracts() - Cloudy/blurry vision');
    console.log('• lab.simulateGlaucoma() - Tunnel vision');
    
    console.log('\n=== COGNITIVE DISABILITIES ===');
    console.log('• lab.simulateDyslexia() - Reading difficulties with tools');
    console.log('• lab.simulateADHD() - Attention challenges with focus timer');
    
    console.log('\n=== MOTOR DISABILITIES ===');
    console.log('• lab.simulateTremor() - Hand tremors with intensity control');
    console.log('• lab.simulateSpasticity() - Muscle stiffness');
    console.log('• lab.simulateLimitedRange() - Limited range of motion');
    console.log('• lab.simulateFatigue() - Motor fatigue');
    console.log('• lab.simulateOneHanded() - One-handed operation');
    
    console.log('\n=== SENSORY DISABILITIES ===');
    console.log('• lab.simulateHearingLoss() - Deaf/hard of hearing with captions');
    console.log('• lab.simulateAutism() - Sensory processing differences');
    
    console.log('\n💡 Run showSimulations() to open the visual control panel!');
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AccessibilityLab;
}
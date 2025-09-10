/**
 * Accessibility Innovation Lab
 * Interactive demonstrations of revolutionary accessibility features
 * Built from 8 years of human services experience
 */

class AccessibilityLab {
    constructor() {
        this.initializeFeatures();
        this.setupEventListeners();
        this.loadPreferences();
        this.startMonitoring();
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
            morse: this.morseInput.bind(this)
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
        
        // Update active button
        document.querySelectorAll('.complexity-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-level="${level}"]`).classList.add('active');
        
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
        document.body.classList.remove('dyslexia-mode', 'aphasia-mode');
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
        // Add tremor simulation styles
        const tremorStyle = document.createElement('style');
        tremorStyle.id = 'tremor-simulation';
        tremorStyle.textContent = `
            .tremor-mode button,
            .tremor-mode a,
            .tremor-mode input {
                min-width: 80px !important;
                min-height: 80px !important;
                margin: 8px !important;
                border: 3px solid var(--primary) !important;
            }
            
            .tremor-mode {
                cursor: crosshair;
            }
            
            @keyframes tremor {
                0%, 100% { transform: translate(0, 0); }
                25% { transform: translate(-1px, 1px); }
                50% { transform: translate(1px, -1px); }
                75% { transform: translate(-1px, -1px); }
            }
            
            .tremor-mode .nav-btn:hover,
            .tremor-mode .demo-button:hover,
            .tremor-mode .cta-button:hover {
                animation: tremor 0.1s infinite;
            }
        `;
        
        if (document.getElementById('tremor-simulation')) {
            // Remove tremor mode
            document.getElementById('tremor-simulation').remove();
            document.body.classList.remove('tremor-mode');
            this.announceToScreenReader('Tremor simulation disabled');
        } else {
            // Add tremor mode
            document.head.appendChild(tremorStyle);
            document.body.classList.add('tremor-mode');
            this.announceToScreenReader('Tremor simulation enabled - larger touch targets active');
        }
    }

    dyslexiaMode() {
        const dyslexiaStyle = document.createElement('style');
        dyslexiaStyle.id = 'dyslexia-mode';
        dyslexiaStyle.textContent = `
            .dyslexia-mode {
                font-family: 'OpenDyslexic', Arial, sans-serif !important;
                letter-spacing: 0.1em !important;
                word-spacing: 0.3em !important;
                line-height: 2 !important;
            }
            
            .dyslexia-mode p,
            .dyslexia-mode li {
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
            document.body.classList.remove('dyslexia-mode');
            this.announceToScreenReader('Dyslexia mode disabled');
        } else {
            document.head.appendChild(dyslexiaStyle);
            document.body.classList.add('dyslexia-mode');
            this.announceToScreenReader('Dyslexia-friendly mode enabled');
        }
    }

    aphasiaMode() {
        // Simplify language and add symbols
        const textElements = document.querySelectorAll('p, h1, h2, h3, button');
        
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
        const saved = localStorage.getItem('accessibility-preferences');
        if (saved) {
            const prefs = JSON.parse(saved);
            if (prefs.complexity) {
                this.setComplexity(prefs.complexity);
            }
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
        // Continuous monitoring for adaptive behavior
        setInterval(() => {
            if (!this.crisisMode) {
                this.savePreferences();
            }
        }, 30000); // Save every 30 seconds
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
    if (window.accessibilityLab) {
        window.accessibilityLab.runDemo(demoName);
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

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.accessibilityLab = new AccessibilityLab();
    
    // Initialize adaptation tracking
    window.userAdaptations = [];
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AccessibilityLab;
}
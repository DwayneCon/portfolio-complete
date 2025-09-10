/**
 * Voice Control System
 * Advanced voice navigation with context awareness
 * Designed for users who cannot use traditional input methods
 */

class VoiceControl {
    constructor() {
        this.isSupported = this.checkSupport();
        this.isListening = false;
        this.isEnabled = false;
        this.recognition = null;
        this.commands = new Map();
        this.context = 'general';
        this.confidence = 0;
        this.lastCommand = null;
        
        this.initializeCommands();
        this.setupUI();
    }

    checkSupport() {
        return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
    }

    initializeCommands() {
        // Navigation commands
        this.addCommand(['go to top', 'scroll up', 'go up'], () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            this.speak('Scrolling to top');
        }, 'Navigate to top of page');

        this.addCommand(['go to contact', 'contact', 'get in touch'], () => {
            document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
            this.speak('Scrolling to contact section');
        }, 'Navigate to contact section');

        this.addCommand(['go to projects', 'show projects', 'my work'], () => {
            const projectsSection = document.getElementById('projects') || document.getElementById('my-approach');
            if (projectsSection) {
                projectsSection.scrollIntoView({ behavior: 'smooth' });
                this.speak('Showing projects and approach');
            }
        }, 'Navigate to projects section');

        this.addCommand(['go to timeline', 'show experience', 'my story'], () => {
            document.getElementById('my-journey').scrollIntoView({ behavior: 'smooth' });
            this.speak('Showing career timeline');
        }, 'Navigate to experience timeline');

        this.addCommand(['try demos', 'show demos', 'accessibility lab'], () => {
            document.getElementById('innovation-lab').scrollIntoView({ behavior: 'smooth' });
            this.speak('Showing accessibility innovation lab');
        }, 'Navigate to accessibility demos');

        // Demo activation commands
        this.addCommand(['try bionic reading', 'bionic mode'], () => {
            window.demo('bionic');
            this.speak('Bionic reading activated');
        }, 'Activate bionic reading mode');

        this.addCommand(['simulate tremor', 'tremor mode'], () => {
            window.demo('tremor');
            this.speak('Tremor simulation activated');
        }, 'Activate tremor simulation');

        this.addCommand(['dyslexia mode', 'dyslexia friendly'], () => {
            window.demo('dyslexia');
            this.speak('Dyslexia-friendly mode activated');
        }, 'Activate dyslexia-friendly mode');

        this.addCommand(['simple mode', 'make it simple'], () => {
            window.setComplexity('simple');
            this.speak('Simple mode activated');
        }, 'Switch to simple complexity mode');

        this.addCommand(['normal mode', 'regular mode'], () => {
            window.setComplexity('normal');
            this.speak('Normal mode activated');
        }, 'Switch to normal complexity mode');

        this.addCommand(['detailed mode', 'complex mode', 'full details'], () => {
            window.setComplexity('detailed');
            this.speak('Detailed mode activated');
        }, 'Switch to detailed complexity mode');

        // Accessibility commands
        this.addCommand(['crisis mode', 'emergency mode', 'panic mode', 'help me'], () => {
            window.activateCrisisMode();
            this.speak('Crisis mode activated. Everything simplified.');
        }, 'Activate emergency crisis mode');

        this.addCommand(['high contrast', 'increase contrast'], () => {
            this.toggleHighContrast();
            this.speak('High contrast mode toggled');
        }, 'Toggle high contrast mode');

        this.addCommand(['dark mode', 'dark theme'], () => {
            this.toggleDarkMode();
            this.speak('Dark mode toggled');
        }, 'Toggle dark theme');

        this.addCommand(['large text', 'bigger text', 'increase font size'], () => {
            this.toggleLargeText();
            this.speak('Large text mode toggled');
        }, 'Toggle large text mode');

        this.addCommand(['reduce motion', 'stop animations'], () => {
            this.toggleReducedMotion();
            this.speak('Reduced motion mode toggled');
        }, 'Toggle reduced motion mode');

        // Interactive commands
        this.addCommand(['click email', 'send email', 'contact by email'], () => {
            const emailButton = document.querySelector('.cta-button');
            if (emailButton) {
                emailButton.click();
                this.speak('Opening email');
            }
        }, 'Click email contact button');

        this.addCommand(['simulate stress', 'stress test'], () => {
            window.simulateStress();
            this.speak('Stress simulation activated');
        }, 'Activate stress response simulation');

        // Information commands
        this.addCommand(['what can I say', 'voice commands', 'help with voice'], () => {
            this.listCommands();
        }, 'List available voice commands');

        this.addCommand(['read this', 'read page', 'what does this say'], () => {
            this.readCurrentSection();
        }, 'Read current section aloud');

        this.addCommand(['where am I', 'current location'], () => {
            this.announceCurrentLocation();
        }, 'Announce current page section');

        // Control commands
        this.addCommand(['stop listening', 'voice off', 'disable voice'], () => {
            this.disable();
            this.speak('Voice control disabled');
        }, 'Disable voice control');

        this.addCommand(['louder', 'speak louder'], () => {
            this.adjustVolume(0.8);
            this.speak('Volume increased');
        }, 'Increase speech volume');

        this.addCommand(['quieter', 'speak quieter'], () => {
            this.adjustVolume(0.3);
            this.speak('Volume decreased');
        }, 'Decrease speech volume');

        this.addCommand(['speak slower', 'slow down'], () => {
            this.adjustRate(0.7);
            this.speak('Speaking slower now');
        }, 'Decrease speech rate');

        this.addCommand(['speak faster', 'speed up'], () => {
            this.adjustRate(1.3);
            this.speak('Speaking faster now');
        }, 'Increase speech rate');
    }

    addCommand(triggers, action, description) {
        triggers.forEach(trigger => {
            this.commands.set(trigger.toLowerCase(), {
                action,
                description,
                triggers
            });
        });
    }

    setupUI() {
        if (!this.isSupported) {
            this.showUnsupportedMessage();
            return;
        }

        this.createVoiceUI();
    }

    createVoiceUI() {
        // Voice control indicator
        const indicator = document.createElement('div');
        indicator.id = 'voice-indicator';
        indicator.className = 'voice-indicator';
        indicator.innerHTML = `
            <button id="voice-toggle" class="voice-toggle" aria-label="Toggle voice control">
                <span class="voice-icon">🎤</span>
                <span class="voice-status">Voice Off</span>
            </button>
            <div class="voice-feedback" id="voice-feedback"></div>
        `;
        
        // Add styles
        const styles = document.createElement('style');
        styles.textContent = `
            .voice-indicator {
                position: fixed;
                top: 20px;
                right: 20px;
                z-index: 1000;
                display: flex;
                flex-direction: column;
                align-items: flex-end;
                gap: 8px;
            }
            
            .voice-toggle {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 8px 12px;
                background: rgba(255, 255, 255, 0.9);
                border: 2px solid #ccc;
                border-radius: 20px;
                font-size: 14px;
                cursor: pointer;
                transition: all 0.3s ease;
                backdrop-filter: blur(10px);
            }
            
            .voice-toggle.listening {
                background: #4CAF50;
                color: white;
                border-color: #4CAF50;
                animation: pulse-voice 1.5s infinite;
            }
            
            .voice-toggle.error {
                background: #f44336;
                color: white;
                border-color: #f44336;
            }
            
            @keyframes pulse-voice {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.05); }
            }
            
            .voice-feedback {
                background: rgba(0, 0, 0, 0.8);
                color: white;
                padding: 8px 12px;
                border-radius: 8px;
                font-size: 12px;
                max-width: 250px;
                display: none;
                text-align: center;
            }
            
            .voice-feedback.show {
                display: block;
                animation: slideInRight 0.3s ease;
            }
            
            @keyframes slideInRight {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            
            .voice-commands-list {
                position: fixed;
                top: 80px;
                right: 20px;
                background: white;
                border: 1px solid #ccc;
                border-radius: 8px;
                padding: 16px;
                max-width: 300px;
                max-height: 400px;
                overflow-y: auto;
                z-index: 1001;
                display: none;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
            
            .voice-commands-list.show {
                display: block;
                animation: slideInRight 0.3s ease;
            }
            
            .command-category {
                margin-bottom: 12px;
            }
            
            .command-category h4 {
                margin: 0 0 4px 0;
                font-size: 12px;
                color: #666;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            
            .command-item {
                padding: 4px 0;
                font-size: 11px;
                color: #333;
                border-bottom: 1px solid #eee;
            }
            
            .command-trigger {
                font-weight: bold;
                color: #007acc;
            }
        `;
        document.head.appendChild(styles);
        document.body.appendChild(indicator);

        // Setup event listeners
        document.getElementById('voice-toggle').addEventListener('click', () => {
            this.toggle();
        });

        // Setup speech recognition
        this.setupSpeechRecognition();
    }

    setupSpeechRecognition() {
        if (!this.isSupported) return;

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        try {
            this.recognition = new SpeechRecognition();
        } catch (error) {
            console.error('Failed to create SpeechRecognition:', error);
            this.isSupported = false;
            return;
        }
        
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
        this.recognition.maxAlternatives = 3;

        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateUI();
            this.showFeedback('Listening...', 2000);
        };

        this.recognition.onend = () => {
            this.isListening = false;
            this.updateUI();
            
            // Restart if still enabled (unless manually stopped)
            if (this.isEnabled && !this.manualStop) {
                setTimeout(() => {
                    if (this.isEnabled) {
                        this.recognition.start();
                    }
                }, 1000);
            }
            this.manualStop = false;
        };

        this.recognition.onresult = (event) => {
            const result = event.results[event.results.length - 1];
            const transcript = result[0].transcript.toLowerCase().trim();
            this.confidence = result[0].confidence;

            if (result.isFinal) {
                this.processCommand(transcript);
            } else {
                // Show interim results
                this.showFeedback(`"${transcript}"`, 1000);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.handleError(event.error);
        };
    }

    processCommand(transcript) {
        // Find matching command
        let matchedCommand = null;
        let bestMatch = 0;

        this.commands.forEach((command, trigger) => {
            const similarity = this.calculateSimilarity(transcript, trigger);
            if (similarity > bestMatch && similarity > 0.6) {
                bestMatch = similarity;
                matchedCommand = command;
            }
        });

        if (matchedCommand) {
            this.lastCommand = transcript;
            this.showFeedback(`✓ "${transcript}"`, 3000);
            
            try {
                matchedCommand.action();
                
                // Record usage
                if (window.accessibilityLab) {
                    window.accessibilityLab.recordUserAdaptation(`Voice command: "${transcript}"`);
                }
            } catch (error) {
                console.error('Error executing voice command:', error);
                this.speak('Sorry, there was an error executing that command');
            }
        } else {
            this.showFeedback(`? "${transcript}" (not recognized)`, 3000);
            this.speak('Sorry, I didn\'t understand that command. Try saying "what can I say" for help.');
        }
    }

    calculateSimilarity(str1, str2) {
        // Simple similarity calculation
        const words1 = str1.split(' ');
        const words2 = str2.split(' ');
        
        let matches = 0;
        words1.forEach(word => {
            if (words2.includes(word)) {
                matches++;
            }
        });
        
        return matches / Math.max(words1.length, words2.length);
    }

    enable() {
        if (!this.isSupported) {
            this.speak('Voice control is not supported in this browser');
            return;
        }

        this.isEnabled = true;
        this.manualStop = false;
        
        try {
            this.recognition.start();
            this.speak('Voice control enabled');
        } catch (error) {
            console.error('Error starting voice recognition:', error);
            this.handleError('start-error');
        }
    }

    disable() {
        this.isEnabled = false;
        this.manualStop = true;
        
        if (this.recognition) {
            this.recognition.stop();
        }
        
        this.updateUI();
    }

    toggle() {
        if (this.isEnabled) {
            this.disable();
        } else {
            this.enable();
        }
    }

    speak(text, options = {}) {
        if ('speechSynthesis' in window) {
            // Cancel any ongoing speech
            speechSynthesis.cancel();
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.volume = options.volume || 0.5;
            utterance.rate = options.rate || 1.0;
            utterance.pitch = options.pitch || 1.0;
            
            // Use a clear, accessible voice if available
            const voices = speechSynthesis.getVoices();
            const preferredVoice = voices.find(voice => 
                voice.lang.startsWith('en') && voice.name.includes('Female')
            ) || voices.find(voice => voice.lang.startsWith('en'));
            
            if (preferredVoice) {
                utterance.voice = preferredVoice;
            }
            
            speechSynthesis.speak(utterance);
        }
    }

    updateUI() {
        const toggle = document.getElementById('voice-toggle');
        const status = toggle.querySelector('.voice-status');
        
        toggle.classList.remove('listening', 'error');
        
        if (this.isEnabled) {
            if (this.isListening) {
                toggle.classList.add('listening');
                status.textContent = 'Listening...';
                toggle.setAttribute('aria-label', 'Voice control active and listening');
            } else {
                status.textContent = 'Voice Ready';
                toggle.setAttribute('aria-label', 'Voice control enabled, click to disable');
            }
        } else {
            status.textContent = 'Voice Off';
            toggle.setAttribute('aria-label', 'Voice control disabled, click to enable');
        }
    }

    showFeedback(message, duration = 3000) {
        const feedback = document.getElementById('voice-feedback');
        feedback.textContent = message;
        feedback.classList.add('show');
        
        setTimeout(() => {
            feedback.classList.remove('show');
        }, duration);
    }

    handleError(error) {
        const toggle = document.getElementById('voice-toggle');
        toggle.classList.add('error');
        
        let message;
        switch(error) {
            case 'no-speech':
                message = 'No speech detected. Try speaking closer to the microphone.';
                break;
            case 'audio-capture':
                message = 'Microphone access denied. Please allow microphone access.';
                break;
            case 'not-allowed':
                message = 'Microphone access not allowed. Please check browser settings.';
                break;
            case 'network':
                message = 'Network error. Please check your connection.';
                break;
            default:
                message = 'Voice recognition error. Please try again.';
        }
        
        this.showFeedback(`Error: ${message}`, 5000);
        this.speak(message);
        
        setTimeout(() => {
            toggle.classList.remove('error');
        }, 5000);
    }

    listCommands() {
        // Create and show commands list
        let commandsList = document.getElementById('voice-commands-list');
        
        if (!commandsList) {
            commandsList = document.createElement('div');
            commandsList.id = 'voice-commands-list';
            commandsList.className = 'voice-commands-list';
            document.body.appendChild(commandsList);
        }
        
        // Group commands by category
        const categories = {
            'Navigation': ['go to', 'scroll', 'show'],
            'Accessibility': ['crisis mode', 'high contrast', 'dark mode', 'large text'],
            'Demos': ['bionic', 'tremor', 'dyslexia', 'simple mode'],
            'Control': ['stop listening', 'louder', 'slower']
        };
        
        let html = '<h3>Voice Commands</h3>';
        
        Object.keys(categories).forEach(category => {
            html += `<div class="command-category"><h4>${category}</h4>`;
            
            this.commands.forEach((command, trigger) => {
                const matchesCategory = categories[category].some(keyword => 
                    trigger.includes(keyword)
                );
                
                if (matchesCategory) {
                    html += `<div class="command-item">
                        <span class="command-trigger">"${trigger}"</span><br>
                        <span class="command-description">${command.description}</span>
                    </div>`;
                }
            });
            
            html += '</div>';
        });
        
        commandsList.innerHTML = html;
        commandsList.classList.add('show');
        
        // Hide after 10 seconds
        setTimeout(() => {
            commandsList.classList.remove('show');
        }, 10000);
        
        this.speak('Voice commands displayed. Commands will be hidden in 10 seconds.');
    }

    readCurrentSection() {
        // Determine current section based on scroll position
        const sections = document.querySelectorAll('section');
        let currentSection = sections[0];
        
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            if (rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2) {
                currentSection = section;
            }
        });
        
        // Extract text from current section
        const title = currentSection.querySelector('h2, h1');
        const paragraphs = currentSection.querySelectorAll('p');
        
        let textToRead = '';
        if (title) {
            textToRead += title.textContent + '. ';
        }
        
        Array.from(paragraphs).slice(0, 3).forEach(p => {
            textToRead += p.textContent + '. ';
        });
        
        if (textToRead) {
            this.speak(textToRead, { rate: 0.9 });
        } else {
            this.speak('No readable content found in this section');
        }
    }

    announceCurrentLocation() {
        const sections = document.querySelectorAll('section');
        let currentSection = null;
        
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            if (rect.top <= window.innerHeight / 2 && rect.bottom >= window.innerHeight / 2) {
                currentSection = section;
            }
        });
        
        if (currentSection) {
            const title = currentSection.querySelector('h2, h1');
            const sectionName = title ? title.textContent : 'Unknown section';
            this.speak(`You are currently in the ${sectionName} section`);
        } else {
            this.speak('You are at the top of the page');
        }
    }

    toggleHighContrast() {
        document.body.classList.toggle('high-contrast');
        const isEnabled = document.body.classList.contains('high-contrast');
        
        if (window.accessibilityLab) {
            window.accessibilityLab.recordUserAdaptation(`High contrast ${isEnabled ? 'enabled' : 'disabled'}`);
        }
    }

    toggleDarkMode() {
        document.body.classList.toggle('dark-theme');
        const isEnabled = document.body.classList.contains('dark-theme');
        
        if (window.accessibilityLab) {
            window.accessibilityLab.recordUserAdaptation(`Dark mode ${isEnabled ? 'enabled' : 'disabled'}`);
        }
    }

    toggleLargeText() {
        document.body.classList.toggle('large-text');
        const isEnabled = document.body.classList.contains('large-text');
        
        if (window.accessibilityLab) {
            window.accessibilityLab.recordUserAdaptation(`Large text ${isEnabled ? 'enabled' : 'disabled'}`);
        }
    }

    toggleReducedMotion() {
        document.body.classList.toggle('reduced-motion');
        const isEnabled = document.body.classList.contains('reduced-motion');
        
        if (window.accessibilityLab) {
            window.accessibilityLab.recordUserAdaptation(`Reduced motion ${isEnabled ? 'enabled' : 'disabled'}`);
        }
    }

    adjustVolume(volume) {
        this.speechVolume = Math.max(0.1, Math.min(1.0, volume));
    }

    adjustRate(rate) {
        this.speechRate = Math.max(0.5, Math.min(2.0, rate));
    }

    showUnsupportedMessage() {
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #f44336;
            color: white;
            padding: 12px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 1000;
        `;
        message.textContent = 'Voice control not supported in this browser';
        document.body.appendChild(message);
        
        setTimeout(() => {
            document.body.removeChild(message);
        }, 5000);
    }
}

// Initialize voice control when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.voiceControl = new VoiceControl();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VoiceControl;
}
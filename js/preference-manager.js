/**
 * Preference Manager
 * Saves and manages user accessibility preferences
 * Implements progressive enhancement and graceful degradation
 */

class PreferenceManager {
    constructor() {
        this.preferences = this.loadPreferences();
        this.defaultPreferences = {
            theme: 'auto', // auto, light, dark, high-contrast
            textSize: 'normal', // small, normal, large, xl
            motion: 'auto', // auto, reduced, none
            complexity: 'normal', // simple, normal, detailed
            voiceEnabled: false,
            focusIndicators: 'enhanced', // standard, enhanced, high-contrast
            lineHeight: 'normal', // tight, normal, loose
            colorBlindness: 'none', // none, protanopia, deuteranopia, tritanopia
            dyslexiaMode: false,
            bionicReading: false,
            screenReaderOptimized: false,
            keyboardNavigation: 'standard', // standard, enhanced, custom
            touchTargetSize: 'standard', // small, standard, large, xl
            animationSpeed: 'normal', // slow, normal, fast, none
            soundEnabled: true,
            hapticFeedback: true,
            autoplay: false,
            reducedData: false
        };
        
        this.observers = new Set();
        this.init();
    }

    init() {
        this.detectSystemPreferences();
        this.applyPreferences();
        this.setupPreferenceDetection();
        this.createUI();
        this.setupExportImport();
    }

    loadPreferences() {
        try {
            const saved = localStorage.getItem('portfolio-accessibility-preferences');
            return saved ? JSON.parse(saved) : {};
        } catch (error) {
            console.warn('Failed to load preferences:', error);
            return {};
        }
    }

    savePreferences() {
        try {
            localStorage.setItem('portfolio-accessibility-preferences', JSON.stringify(this.preferences));
            this.notifyObservers('preferencesChanged', this.preferences);
        } catch (error) {
            console.warn('Failed to save preferences:', error);
        }
    }

    detectSystemPreferences() {
        // Detect system color scheme preference
        if (!this.preferences.theme || this.preferences.theme === 'auto') {
            if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
                this.preferences.theme = 'dark';
            } else if (window.matchMedia('(prefers-contrast: high)').matches) {
                this.preferences.theme = 'high-contrast';
            } else {
                this.preferences.theme = 'light';
            }
        }

        // Detect reduced motion preference
        if (!this.preferences.motion || this.preferences.motion === 'auto') {
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                this.preferences.motion = 'reduced';
            } else {
                this.preferences.motion = 'normal';
            }
        }

        // Detect high contrast preference
        if (window.matchMedia('(prefers-contrast: high)').matches) {
            this.preferences.focusIndicators = 'high-contrast';
        }

        // Listen for system preference changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (this.preferences.theme === 'auto') {
                this.preferences.theme = e.matches ? 'dark' : 'light';
                this.applyTheme();
            }
        });

        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
            if (this.preferences.motion === 'auto') {
                this.preferences.motion = e.matches ? 'reduced' : 'normal';
                this.applyMotionPreferences();
            }
        });
    }

    applyPreferences() {
        this.applyTheme();
        this.applyTextSize();
        this.applyMotionPreferences();
        this.applyComplexity();
        this.applyFocusIndicators();
        this.applyColorBlindnessFilter();
        this.applyDyslexiaMode();
        this.applyBionicReading();
        this.applyTouchTargets();
        this.applyLineHeight();
        this.announcePreferences();
    }

    applyTheme() {
        const body = document.body;
        body.classList.remove('theme-light', 'theme-dark', 'theme-high-contrast');
        
        switch(this.preferences.theme) {
            case 'dark':
                body.classList.add('theme-dark');
                break;
            case 'high-contrast':
                body.classList.add('theme-high-contrast');
                break;
            default:
                body.classList.add('theme-light');
        }
        
        // Update meta theme-color
        const themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (themeColorMeta) {
            const colors = {
                light: '#ffffff',
                dark: '#1a1a1a',
                'high-contrast': '#000000'
            };
            themeColorMeta.content = colors[this.preferences.theme] || colors.light;
        }
    }

    applyTextSize() {
        const root = document.documentElement;
        const sizes = {
            small: '14px',
            normal: '16px',
            large: '20px',
            xl: '24px'
        };
        
        root.style.setProperty('--text-size-base', sizes[this.preferences.textSize] || sizes.normal);
        document.body.classList.toggle('large-text', this.preferences.textSize === 'large' || this.preferences.textSize === 'xl');
    }

    applyMotionPreferences() {
        const root = document.documentElement;
        
        switch(this.preferences.motion) {
            case 'reduced':
                root.style.setProperty('--animation-duration', '0.1s');
                document.body.classList.add('reduced-motion');
                break;
            case 'none':
                root.style.setProperty('--animation-duration', '0s');
                document.body.classList.add('no-motion');
                break;
            default:
                root.style.setProperty('--animation-duration', '0.3s');
                document.body.classList.remove('reduced-motion', 'no-motion');
        }
    }

    applyComplexity() {
        if (window.accessibilityLab && window.accessibilityLab.setComplexity) {
            window.accessibilityLab.setComplexity(this.preferences.complexity || 'normal');
        }
    }

    applyFocusIndicators() {
        const root = document.documentElement;
        
        switch(this.preferences.focusIndicators) {
            case 'enhanced':
                root.style.setProperty('--focus-width', '3px');
                break;
            case 'high-contrast':
                root.style.setProperty('--focus-width', '4px');
                root.style.setProperty('--focus-color', '#ff0000');
                document.body.classList.add('high-contrast-focus');
                break;
            default:
                root.style.setProperty('--focus-width', '2px');
        }
    }

    applyColorBlindnessFilter() {
        const filters = {
            protanopia: 'url(#protanopia)',
            deuteranopia: 'url(#deuteranopia)', 
            tritanopia: 'url(#tritanopia)',
            none: 'none'
        };
        
        if (this.preferences.colorBlindness !== 'none') {
            this.createColorBlindnessFilters();
            document.documentElement.style.filter = filters[this.preferences.colorBlindness];
        } else {
            document.documentElement.style.filter = 'none';
        }
    }

    createColorBlindnessFilters() {
        if (document.getElementById('colorblind-filters')) return;
        
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.id = 'colorblind-filters';
        svg.style.position = 'absolute';
        svg.style.width = '0';
        svg.style.height = '0';
        
        svg.innerHTML = `
            <defs>
                <filter id="protanopia">
                    <feColorMatrix values="0.567,0.433,0,0,0 0.558,0.442,0,0,0 0,0.242,0.758,0,0 0,0,0,1,0"/>
                </filter>
                <filter id="deuteranopia">
                    <feColorMatrix values="0.625,0.375,0,0,0 0.7,0.3,0,0,0 0,0.3,0.7,0,0 0,0,0,1,0"/>
                </filter>
                <filter id="tritanopia">
                    <feColorMatrix values="0.95,0.05,0,0,0 0,0.433,0.567,0,0 0,0.475,0.525,0,0 0,0,0,1,0"/>
                </filter>
            </defs>
        `;
        
        document.body.appendChild(svg);
    }

    applyDyslexiaMode() {
        if (this.preferences.dyslexiaMode) {
            this.loadDyslexiaFont();
            document.body.classList.add('dyslexia-mode');
        } else {
            document.body.classList.remove('dyslexia-mode');
        }
    }

    loadDyslexiaFont() {
        if (document.getElementById('dyslexia-font')) return;
        
        const link = document.createElement('link');
        link.id = 'dyslexia-font';
        link.href = 'https://fonts.googleapis.com/css2?family=OpenDyslexic:wght@400;700&display=swap';
        link.rel = 'stylesheet';
        document.head.appendChild(link);
        
        const style = document.createElement('style');
        style.textContent = `
            .dyslexia-mode {
                font-family: 'OpenDyslexic', Arial, sans-serif !important;
                letter-spacing: 0.1em !important;
                word-spacing: 0.2em !important;
            }
        `;
        document.head.appendChild(style);
    }

    applyBionicReading() {
        if (this.preferences.bionicReading && window.accessibilityLab) {
            window.accessibilityLab.runDemo('bionic');
        }
    }

    applyTouchTargets() {
        const root = document.documentElement;
        const sizes = {
            small: '36px',
            standard: '44px',
            large: '52px',
            xl: '60px'
        };
        
        root.style.setProperty('--touch-target', sizes[this.preferences.touchTargetSize] || sizes.standard);
    }

    applyLineHeight() {
        const root = document.documentElement;
        const heights = {
            tight: '1.4',
            normal: '1.6',
            loose: '1.8'
        };
        
        root.style.setProperty('--line-height-normal', heights[this.preferences.lineHeight] || heights.normal);
    }

    setupPreferenceDetection() {
        // Detect user behavior patterns and suggest preferences
        this.behaviorDetector = {
            clickMisses: 0,
            rapidClicks: 0,
            longDwells: 0,
            frequentScrolling: 0
        };

        // Track click accuracy
        document.addEventListener('click', (e) => {
            const target = e.target;
            const rect = target.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const distance = Math.sqrt(
                Math.pow(e.clientX - centerX, 2) + Math.pow(e.clientY - centerY, 2)
            );
            
            if (distance > 30) {
                this.behaviorDetector.clickMisses++;
                if (this.behaviorDetector.clickMisses > 5) {
                    this.suggestLargerTargets();
                }
            }
        });

        // Track scroll behavior
        let scrollCount = 0;
        document.addEventListener('scroll', () => {
            scrollCount++;
            clearTimeout(this.scrollTimeout);
            this.scrollTimeout = setTimeout(() => {
                if (scrollCount > 20) {
                    this.suggestReducedMotion();
                }
                scrollCount = 0;
            }, 5000);
        });
    }

    suggestLargerTargets() {
        if (this.preferences.touchTargetSize === 'standard') {
            this.showSuggestion(
                'Larger Touch Targets',
                'I noticed you might benefit from larger touch targets. Would you like me to increase button sizes?',
                () => {
                    this.setPreference('touchTargetSize', 'large');
                    this.applyTouchTargets();
                }
            );
        }
    }

    suggestReducedMotion() {
        if (this.preferences.motion === 'normal') {
            this.showSuggestion(
                'Reduced Motion',
                'I noticed frequent scrolling. Would you like me to reduce animations to help focus?',
                () => {
                    this.setPreference('motion', 'reduced');
                    this.applyMotionPreferences();
                }
            );
        }
    }

    showSuggestion(title, message, acceptAction) {
        // Don't show multiple suggestions at once
        if (document.querySelector('.preference-suggestion')) return;
        
        const suggestion = document.createElement('div');
        suggestion.className = 'preference-suggestion';
        suggestion.innerHTML = `
            <div class="suggestion-content">
                <h4>${title}</h4>
                <p>${message}</p>
                <div class="suggestion-actions">
                    <button class="suggestion-accept">Yes, please</button>
                    <button class="suggestion-decline">No thanks</button>
                </div>
            </div>
        `;
        
        const styles = `
            .preference-suggestion {
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: white;
                border: 2px solid #0066cc;
                border-radius: 12px;
                padding: 16px;
                max-width: 300px;
                box-shadow: 0 8px 24px rgba(0,0,0,0.15);
                z-index: 1000;
                animation: slideInRight 0.3s ease;
            }
            
            .suggestion-content h4 {
                margin: 0 0 8px 0;
                color: #0066cc;
                font-size: 14px;
            }
            
            .suggestion-content p {
                margin: 0 0 12px 0;
                font-size: 13px;
                color: #666666;
            }
            
            .suggestion-actions {
                display: flex;
                gap: 8px;
            }
            
            .suggestion-actions button {
                padding: 6px 12px;
                border: 1px solid #e0e0e0;
                border-radius: 6px;
                font-size: 12px;
                cursor: pointer;
            }
            
            .suggestion-accept {
                background: #0066cc;
                color: white;
                border-color: #0066cc;
            }
            
            .suggestion-decline {
                background: transparent;
                color: #666666;
            }
        `;
        
        if (!document.getElementById('suggestion-styles')) {
            const styleSheet = document.createElement('style');
            styleSheet.id = 'suggestion-styles';
            styleSheet.textContent = styles;
            document.head.appendChild(styleSheet);
        }
        
        document.body.appendChild(suggestion);
        
        suggestion.querySelector('.suggestion-accept').addEventListener('click', () => {
            acceptAction();
            document.body.removeChild(suggestion);
            this.recordUserAdaptation(`Accepted suggestion: ${title}`);
        });
        
        suggestion.querySelector('.suggestion-decline').addEventListener('click', () => {
            document.body.removeChild(suggestion);
            this.recordUserAdaptation(`Declined suggestion: ${title}`);
        });
        
        // Auto-remove after 10 seconds
        setTimeout(() => {
            if (document.body.contains(suggestion)) {
                document.body.removeChild(suggestion);
            }
        }, 10000);
    }

    createUI() {
        // Create accessibility preferences panel
        const panel = document.createElement('div');
        panel.id = 'accessibility-panel';
        panel.className = 'accessibility-panel';
        panel.style.cssText = 'position: fixed !important; bottom: 20px !important; left: 20px !important; z-index: 10000 !important; display: block !important;';
        panel.innerHTML = `
            <button class="panel-toggle" aria-label="Open accessibility preferences">
                <span class="icon">⚙️</span>
                <span class="label">Accessibility</span>
            </button>
            <div class="panel-content">
                <h3>Accessibility Preferences</h3>
                <div class="preference-groups">
                    ${this.createPreferenceGroup('Visual', this.getVisualPreferences())}
                    ${this.createPreferenceGroup('Motion', this.getMotionPreferences())}
                    ${this.createPreferenceGroup('Interaction', this.getInteractionPreferences())}
                    ${this.createPreferenceGroup('Content', this.getContentPreferences())}
                </div>
                <div class="panel-actions">
                    <button class="reset-preferences">Reset to Defaults</button>
                    <button class="export-preferences">Export Settings</button>
                </div>
            </div>
        `;
        
        this.addPanelStyles();
        document.body.appendChild(panel);
        this.setupPanelEvents();
        
        // Ensure panel is visible with a delay to override any conflicting styles
        setTimeout(() => {
            const panelElement = document.getElementById('accessibility-panel');
            if (panelElement) {
                panelElement.style.cssText = 'position: fixed !important; bottom: 20px !important; left: 20px !important; z-index: 10000 !important; display: block !important; opacity: 1 !important; visibility: visible !important;';
                console.log('Accessibility panel made visible');
            } else {
                console.error('Accessibility panel not found in DOM');
            }
        }, 100);
    }

    createPreferenceGroup(title, preferences) {
        const group = `
            <div class="preference-group">
                <h4>${title}</h4>
                ${preferences.map(pref => this.createPreferenceControl(pref)).join('')}
            </div>
        `;
        return group;
    }

    createPreferenceControl(pref) {
        switch(pref.type) {
            case 'select':
                return `
                    <div class="preference-control">
                        <label for="${pref.key}">${pref.label}</label>
                        <select id="${pref.key}" data-preference="${pref.key}">
                            ${pref.options.map(opt => 
                                `<option value="${opt.value}" ${this.preferences[pref.key] === opt.value ? 'selected' : ''}>
                                    ${opt.label}
                                </option>`
                            ).join('')}
                        </select>
                    </div>
                `;
            case 'checkbox':
                return `
                    <div class="preference-control">
                        <label>
                            <input type="checkbox" data-preference="${pref.key}" 
                                   ${this.preferences[pref.key] ? 'checked' : ''}>
                            ${pref.label}
                        </label>
                    </div>
                `;
            case 'range':
                return `
                    <div class="preference-control">
                        <label for="${pref.key}">${pref.label}</label>
                        <input type="range" id="${pref.key}" data-preference="${pref.key}"
                               min="${pref.min}" max="${pref.max}" step="${pref.step}"
                               value="${this.preferences[pref.key] || pref.default}">
                        <span class="range-value">${this.preferences[pref.key] || pref.default}</span>
                    </div>
                `;
        }
    }

    getVisualPreferences() {
        return [
            {
                key: 'theme',
                label: 'Color Theme',
                type: 'select',
                options: [
                    { value: 'auto', label: 'Auto (System)' },
                    { value: 'light', label: 'Light' },
                    { value: 'dark', label: 'Dark' },
                    { value: 'high-contrast', label: 'High Contrast' }
                ]
            },
            {
                key: 'textSize',
                label: 'Text Size',
                type: 'select',
                options: [
                    { value: 'small', label: 'Small' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'large', label: 'Large' },
                    { value: 'xl', label: 'Extra Large' }
                ]
            },
            {
                key: 'colorBlindness',
                label: 'Color Vision',
                type: 'select',
                options: [
                    { value: 'none', label: 'Normal' },
                    { value: 'protanopia', label: 'Protanopia' },
                    { value: 'deuteranopia', label: 'Deuteranopia' },
                    { value: 'tritanopia', label: 'Tritanopia' }
                ]
            },
            { key: 'dyslexiaMode', label: 'Dyslexia-friendly font', type: 'checkbox' },
            { key: 'bionicReading', label: 'Bionic reading', type: 'checkbox' }
        ];
    }

    getMotionPreferences() {
        return [
            {
                key: 'motion',
                label: 'Animation',
                type: 'select',
                options: [
                    { value: 'auto', label: 'Auto (System)' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'reduced', label: 'Reduced' },
                    { value: 'none', label: 'None' }
                ]
            }
        ];
    }

    getInteractionPreferences() {
        return [
            {
                key: 'touchTargetSize',
                label: 'Touch Target Size',
                type: 'select',
                options: [
                    { value: 'small', label: 'Small' },
                    { value: 'standard', label: 'Standard' },
                    { value: 'large', label: 'Large' },
                    { value: 'xl', label: 'Extra Large' }
                ]
            },
            {
                key: 'focusIndicators',
                label: 'Focus Indicators',
                type: 'select',
                options: [
                    { value: 'standard', label: 'Standard' },
                    { value: 'enhanced', label: 'Enhanced' },
                    { value: 'high-contrast', label: 'High Contrast' }
                ]
            },
            { key: 'voiceEnabled', label: 'Voice control', type: 'checkbox' }
        ];
    }

    getContentPreferences() {
        return [
            {
                key: 'complexity',
                label: 'Content Complexity',
                type: 'select',
                options: [
                    { value: 'simple', label: 'Simple' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'detailed', label: 'Detailed' }
                ]
            },
            {
                key: 'lineHeight',
                label: 'Line Spacing',
                type: 'select',
                options: [
                    { value: 'tight', label: 'Tight' },
                    { value: 'normal', label: 'Normal' },
                    { value: 'loose', label: 'Loose' }
                ]
            }
        ];
    }

    addPanelStyles() {
        const styles = document.createElement('style');
        styles.textContent = `
            .accessibility-panel {
                position: fixed;
                bottom: 20px;
                left: 20px;
                z-index: 10000;
            }
            
            .panel-toggle {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 12px 16px;
                background: #0066cc;
                color: white;
                border: none;
                border-radius: 25px;
                cursor: pointer;
                font-size: 16px;
                font-weight: bold;
                box-shadow: 0 4px 16px rgba(0,102,204,0.4);
                transition: all 0.3s ease;
            }
            
            .panel-toggle:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 16px rgba(0,0,0,0.3);
            }
            
            .panel-content {
                position: absolute;
                bottom: 60px;
                left: 0;
                width: 300px;
                max-height: 400px;
                background: white;
                color: #333333;
                border: 1px solid #e0e0e0;
                border-radius: 12px;
                padding: 16px;
                box-shadow: 0 8px 24px rgba(0,0,0,0.15);
                display: none;
                overflow-y: auto;
            }
            
            .panel-content.show {
                display: block;
                animation: slideInUp 0.3s ease;
            }
            
            .panel-content h3 {
                margin: 0 0 16px 0;
                font-size: 16px;
                color: #333333;
                font-weight: bold;
            }
            
            @keyframes slideInUp {
                from { transform: translateY(20px); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }
            
            .preference-group {
                margin-bottom: 16px;
                padding-bottom: 12px;
                border-bottom: 1px solid #e0e0e0;
            }
            
            .preference-group:last-child {
                border-bottom: none;
            }
            
            .preference-group h4 {
                margin: 0 0 8px 0;
                font-size: 12px;
                color: #333333;
                font-weight: bold;
                text-transform: uppercase;
                letter-spacing: 1px;
            }
            
            .preference-control {
                margin-bottom: 8px;
            }
            
            .preference-control label {
                display: block;
                font-size: 13px;
                color: #333333;
                font-weight: 500;
                margin-bottom: 4px;
            }
            
            .preference-control select,
            .preference-control input[type="range"] {
                width: 100%;
                padding: 6px 10px;
                border: 1px solid #cccccc;
                border-radius: 4px;
                font-size: 13px;
                color: #333333;
                background: #ffffff;
            }
            
            .preference-control input[type="checkbox"] {
                margin-right: 8px;
            }
            
            .range-value {
                font-size: 12px;
                color: #666666;
                font-weight: 500;
                margin-left: 8px;
            }
            
            .panel-actions {
                margin-top: 12px;
                padding-top: 12px;
                border-top: 1px solid #dddddd;
                display: flex;
                gap: 8px;
            }
            
            .panel-actions button {
                flex: 1;
                padding: 8px 12px;
                border: 1px solid #cccccc;
                border-radius: 6px;
                font-size: 12px;
                font-weight: 500;
                cursor: pointer;
                background: #ffffff;
                color: #333333;
                transition: all 0.2s ease;
            }
            
            .panel-actions button:hover {
                background: #f5f5f5;
                border-color: #0066cc;
                color: #0066cc;
            }
            
            /* Ensure panel stays fixed during any simulation modes */
            .accessibility-panel {
                position: fixed !important;
                bottom: 20px !important;
                left: 20px !important;
                z-index: 10000 !important;
            }
            
            /* Override any CSS that might affect panel position during demos */
            body.stress-detected .accessibility-panel,
            body.tremor-simulation .accessibility-panel,
            body.dyslexia-mode .accessibility-panel,
            body.aphasia-mode .accessibility-panel,
            body[data-simulation] .accessibility-panel {
                position: fixed !important;
                bottom: 20px !important;
                left: 20px !important;
                z-index: 10000 !important;
            }
        `;
        document.head.appendChild(styles);
    }

    setupPanelEvents() {
        const panel = document.getElementById('accessibility-panel');
        const toggle = panel.querySelector('.panel-toggle');
        const content = panel.querySelector('.panel-content');
        
        toggle.addEventListener('click', () => {
            content.classList.toggle('show');
        });
        
        // Close panel when clicking outside
        document.addEventListener('click', (e) => {
            if (!panel.contains(e.target)) {
                content.classList.remove('show');
            }
        });
        
        // Handle preference changes
        content.addEventListener('change', (e) => {
            const key = e.target.dataset.preference;
            if (!key) return;
            
            let value;
            if (e.target.type === 'checkbox') {
                value = e.target.checked;
            } else if (e.target.type === 'range') {
                value = parseFloat(e.target.value);
                const rangeValue = e.target.parentElement.querySelector('.range-value');
                if (rangeValue) rangeValue.textContent = value;
            } else {
                value = e.target.value;
            }
            
            this.setPreference(key, value);
        });
        
        // Reset preferences
        panel.querySelector('.reset-preferences').addEventListener('click', () => {
            this.resetPreferences();
        });
        
        // Export preferences
        panel.querySelector('.export-preferences').addEventListener('click', () => {
            this.exportPreferences();
        });
    }

    setupExportImport() {
        // Handle preference import via file drop or input
        const importHandler = (file) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const imported = JSON.parse(e.target.result);
                    this.importPreferences(imported);
                } catch (error) {
                    console.error('Failed to import preferences:', error);
                    this.showNotification('Failed to import preferences', 'error');
                }
            };
            reader.readAsText(file);
        };

        // Add drop zone to entire page
        document.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        document.addEventListener('drop', (e) => {
            e.preventDefault();
            const files = Array.from(e.dataTransfer.files);
            const prefFile = files.find(file => 
                file.name.includes('accessibility') && file.type === 'application/json'
            );
            if (prefFile) {
                importHandler(prefFile);
            }
        });
    }

    setPreference(key, value) {
        this.preferences[key] = value;
        this.savePreferences();
        
        // Apply the specific preference immediately
        switch(key) {
            case 'theme':
                this.applyTheme();
                break;
            case 'textSize':
                this.applyTextSize();
                break;
            case 'motion':
                this.applyMotionPreferences();
                break;
            case 'complexity':
                this.applyComplexity();
                break;
            case 'focusIndicators':
                this.applyFocusIndicators();
                break;
            case 'colorBlindness':
                this.applyColorBlindnessFilter();
                break;
            case 'dyslexiaMode':
                this.applyDyslexiaMode();
                break;
            case 'bionicReading':
                this.applyBionicReading();
                break;
            case 'touchTargetSize':
                this.applyTouchTargets();
                break;
            case 'lineHeight':
                this.applyLineHeight();
                break;
            case 'voiceEnabled':
                if (value && window.voiceControl) {
                    window.voiceControl.enable();
                } else if (window.voiceControl) {
                    window.voiceControl.disable();
                }
                break;
        }
        
        this.recordUserAdaptation(`Changed ${key} to ${value}`);
    }

    resetPreferences() {
        this.preferences = { ...this.defaultPreferences };
        this.savePreferences();
        this.applyPreferences();
        this.updateUI();
        this.showNotification('Preferences reset to defaults');
        this.recordUserAdaptation('Reset all preferences to defaults');
    }

    exportPreferences() {
        const data = {
            version: '1.0',
            timestamp: new Date().toISOString(),
            preferences: this.preferences,
            userAgent: navigator.userAgent,
            adaptations: window.userAdaptations || []
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `accessibility-preferences-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        
        this.showNotification('Preferences exported successfully');
        this.recordUserAdaptation('Exported accessibility preferences');
    }

    importPreferences(data) {
        if (data.preferences) {
            this.preferences = { ...this.defaultPreferences, ...data.preferences };
            this.savePreferences();
            this.applyPreferences();
            this.updateUI();
            this.showNotification('Preferences imported successfully');
            this.recordUserAdaptation('Imported accessibility preferences');
        }
    }

    updateUI() {
        // Update all form controls to reflect current preferences
        const panel = document.getElementById('accessibility-panel');
        if (!panel) return;
        
        Object.keys(this.preferences).forEach(key => {
            const control = panel.querySelector(`[data-preference="${key}"]`);
            if (control) {
                if (control.type === 'checkbox') {
                    control.checked = this.preferences[key];
                } else {
                    control.value = this.preferences[key];
                }
            }
        });
    }

    announcePreferences() {
        // Announce applied preferences to screen readers
        const announcements = [];
        
        if (this.preferences.theme !== 'light') {
            announcements.push(`${this.preferences.theme} theme active`);
        }
        
        if (this.preferences.textSize !== 'normal') {
            announcements.push(`${this.preferences.textSize} text size`);
        }
        
        if (this.preferences.motion === 'reduced') {
            announcements.push('reduced motion enabled');
        }
        
        if (announcements.length > 0) {
            const message = 'Accessibility preferences: ' + announcements.join(', ');
            setTimeout(() => {
                if (window.accessibilityLab) {
                    window.accessibilityLab.announceToScreenReader(message);
                }
            }, 1000);
        }
    }

    showNotification(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `preference-notification ${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'error' ? '#f44336' : '#4CAF50'};
            color: white;
            padding: 12px 24px;
            border-radius: 8px;
            font-size: 14px;
            z-index: 1001;
            animation: slideInDown 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }

    recordUserAdaptation(adaptation) {
        if (window.accessibilityLab) {
            window.accessibilityLab.recordUserAdaptation(adaptation);
        }
    }

    addObserver(callback) {
        this.observers.add(callback);
    }

    removeObserver(callback) {
        this.observers.delete(callback);
    }

    notifyObservers(event, data) {
        this.observers.forEach(callback => {
            try {
                callback(event, data);
            } catch (error) {
                console.error('Observer error:', error);
            }
        });
    }

    getPreference(key) {
        return this.preferences[key] !== undefined ? this.preferences[key] : this.defaultPreferences[key];
    }

    getAllPreferences() {
        return { ...this.preferences };
    }
}

// Initialize preference manager when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.preferenceManager = new PreferenceManager();
});

// Global export function for inline handlers
window.exportPreferences = function() {
    if (window.preferenceManager) {
        window.preferenceManager.exportPreferences();
    }
};

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PreferenceManager;
}
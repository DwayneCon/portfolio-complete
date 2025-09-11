/**
 * Smart Card Modal System
 * Compact, accessible modal cards for resume integration and section navigation
 */

class SmartCardSystem {
    constructor() {
        this.currentCard = null;
        this.overlay = null;
        this.modal = null;
        this.isOpen = false;
        
        this.initializeSystem();
        this.setupKeyboardHandling();
    }

    initializeSystem() {
        this.overlay = document.getElementById('smart-card-overlay');
        this.modal = this.overlay?.querySelector('.smart-card-modal');
        
        // Set up overlay click to close
        if (this.overlay) {
            this.overlay.addEventListener('click', (e) => {
                if (e.target === this.overlay) {
                    this.closeSmartCard();
                }
            });
        }
    }

    setupKeyboardHandling() {
        document.addEventListener('keydown', (e) => {
            if (this.isOpen && e.key === 'Escape') {
                this.closeSmartCard();
            }
        });
    }

    openSmartCard(cardType) {
        this.currentCard = cardType;
        this.isOpen = true;
        
        // Set modal title and content
        const titleElement = document.getElementById('modal-title');
        const contentElement = document.getElementById('modal-content');
        const actionButton = document.getElementById('modal-action');
        
        const cardData = this.getCardData(cardType);
        
        if (titleElement) titleElement.textContent = cardData.title;
        if (contentElement) contentElement.innerHTML = cardData.content;
        if (actionButton) {
            actionButton.textContent = cardData.action;
            actionButton.onclick = cardData.actionHandler;
        }
        
        // Show overlay
        if (this.overlay) {
            this.overlay.style.display = 'block';
            
            // Focus management for accessibility
            setTimeout(() => {
                const closeButton = this.overlay.querySelector('.modal-close');
                if (closeButton) closeButton.focus();
            }, 100);
            
            // Add body lock to prevent background scrolling
            document.body.style.overflow = 'hidden';
        }
    }

    closeSmartCard() {
        this.isOpen = false;
        this.currentCard = null;
        
        if (this.overlay) {
            this.overlay.style.display = 'none';
        }
        
        // Remove body lock
        document.body.style.overflow = '';
        
        // Return focus to the button that opened the modal
        const triggerButton = document.querySelector(`[onclick*="${this.currentCard}"]`);
        if (triggerButton) triggerButton.focus();
    }

    getCardData(cardType) {
        const cardData = {
            innovations: {
                title: "My Accessibility Innovations",
                action: "Try Live Demo",
                actionHandler: () => this.scrollToSection('innovation-lab'),
                content: `
                    <div class="smart-card-content">
                        <div class="innovation-grid">
                            ${this.renderInnovationsList()}
                        </div>
                        
                        <div class="resume-integration">
                            <h3>How These Innovations Connect to My Experience</h3>
                            ${this.renderExperienceConnection('innovations')}
                        </div>
                    </div>
                `
            },
            
            journey: {
                title: "From Caregiving to Code",
                action: "View Full Timeline",
                actionHandler: () => this.scrollToSection('my-journey'),
                content: `
                    <div class="smart-card-content">
                        <div class="journey-summary">
                            ${this.renderJourneySummary()}
                        </div>
                        
                        <div class="resume-integration">
                            <h3>My Professional Experience</h3>
                            ${this.renderResumeExperience()}
                        </div>
                    </div>
                `
            },
            
            approach: {
                title: "How I Build: Human-Centered + AI-Augmented",
                action: "See Process Details",
                actionHandler: () => this.scrollToSection('my-approach'),
                content: `
                    <div class="smart-card-content">
                        <div class="approach-overview">
                            ${this.renderApproachOverview()}
                        </div>
                        
                        <div class="resume-integration">
                            <h3>Technical Skills & Philosophy</h3>
                            ${this.renderSkillsAndPhilosophy()}
                        </div>
                    </div>
                `
            },
            
            resume: {
                title: "Interactive Resume",
                action: "Download PDF",
                actionHandler: () => this.downloadResume(),
                content: `
                    <div class="smart-card-content resume-card">
                        ${this.renderFullResume()}
                    </div>
                `
            }
        };
        
        return cardData[cardType] || { title: "Unknown", content: "", action: "Close", actionHandler: () => {} };
    }

    renderInnovationsList() {
        if (!window.resumeData) return '<p>Resume data not loaded</p>';
        
        return window.resumeData.projects.map(project => `
            <div class="innovation-item" data-project-id="${project.id}">
                <h4 class="innovation-title">${project.name}</h4>
                <p class="innovation-description">${project.description}</p>
                <div class="inspiration">
                    <strong>Inspired by:</strong> ${project.inspiration}
                </div>
                <div class="impact">
                    <strong>Impact:</strong> ${project.impact}
                </div>
                <div class="tech-stack">
                    <strong>Tech:</strong> ${project.technologies.join(', ')}
                </div>
            </div>
        `).join('');
    }

    renderExperienceConnection(section) {
        if (!window.resumeData) return '<p>Resume data not loaded</p>';
        
        const relevantInsights = window.resumeData.experience
            .flatMap(exp => exp.insights || [])
            .slice(0, 3);
            
        return `
            <div class="experience-insights">
                ${relevantInsights.map(insight => `
                    <div class="insight-item">
                        <span class="insight-icon" aria-hidden="true">💡</span>
                        <p>${insight}</p>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderJourneySummary() {
        if (!window.resumeData) return '<p>Resume data not loaded</p>';
        
        const { stats } = window.resumeData;
        
        return `
            <div class="journey-stats">
                <div class="stat-item">
                    <div class="stat-number">${stats.yearsExperience}</div>
                    <div class="stat-label">Years Experience</div>
                </div>
                <div class="stat-item">
                    <div class="stat-number">${stats.technicalProjects}</div>
                    <div class="stat-label">Major Projects</div>
                </div>
                <div class="stat-item">
                    <div class="stat-number">3</div>
                    <div class="stat-label">Platform Types</div>
                </div>
                <div class="stat-item">
                    <div class="stat-number">2024</div>
                    <div class="stat-label">Current AI Focus</div>
                </div>
            </div>
            
            <div class="journey-tagline">
                <p class="tagline">${window.resumeData.personal.tagline}</p>
            </div>
            
            <div class="experience-highlights">
                <h4>Experience Highlights</h4>
                <div class="highlight-item">
                    <strong>Government Systems:</strong> ${stats.governmentSystemsSupported}
                </div>
                <div class="highlight-item">
                    <strong>Clients Served:</strong> ${stats.clientsServed}
                </div>
                <div class="highlight-item">
                    <strong>AI Specialties:</strong> ${stats.aiSpecialties}
                </div>
                <div class="highlight-item">
                    <strong>Current Focus:</strong> ${stats.currentFocus}
                </div>
            </div>
        `;
    }

    renderResumeExperience() {
        if (!window.resumeData) return '<p>Resume data not loaded</p>';
        
        return window.resumeData.experience.map(exp => `
            <div class="experience-summary" data-experience-id="${exp.id}">
                <div class="exp-header">
                    <h4 class="exp-title">${exp.position}</h4>
                    <div class="exp-company">${exp.company}</div>
                    <div class="exp-duration">${exp.duration}</div>
                </div>
                <p class="exp-summary">${exp.summary}</p>
                <div class="exp-achievements">
                    <strong>Key Achievement:</strong> ${exp.achievements[0]}
                </div>
            </div>
        `).join('');
    }

    renderApproachOverview() {
        if (!window.resumeData) return '<p>Resume data not loaded</p>';
        
        const { philosophy } = window.resumeData;
        
        return `
            <div class="approach-philosophy">
                <div class="mission">
                    <h4>Mission</h4>
                    <p>${philosophy.mission}</p>
                </div>
                
                <div class="approach-method">
                    <h4>My Approach</h4>
                    <p>${philosophy.approach}</p>
                </div>
                
                <div class="ai-integration">
                    <h4>AI Integration</h4>
                    <p>${philosophy.aiIntegration.role}</p>
                    <p><em>Process:</em> ${philosophy.aiIntegration.process}</p>
                </div>
            </div>
        `;
    }

    renderSkillsAndPhilosophy() {
        if (!window.resumeData) return '<p>Resume data not loaded</p>';
        
        const { skills, philosophy } = window.resumeData;
        
        return `
            <div class="skills-overview">
                <div class="technical-skills">
                    <h4>Technical Skills</h4>
                    <div class="skill-category">
                        <strong>Languages:</strong> ${skills.technical.languages.join(', ')}
                    </div>
                    <div class="skill-category">
                        <strong>Frameworks:</strong> ${skills.technical.frameworks.join(', ')}
                    </div>
                    <div class="skill-category">
                        <strong>AI Specialties:</strong> ${skills.technical.ai.join(', ')}
                    </div>
                    <div class="skill-category">
                        <strong>Design & Fabrication:</strong> ${skills.technical.designFabrication.join(', ')}
                    </div>
                    <div class="skill-category">
                        <strong>DevOps:</strong> ${skills.technical.devops.join(', ')}
                    </div>
                </div>
                
                <div class="unique-skills">
                    <h4>What Makes Me Different</h4>
                    ${skills.unique.map(skill => `
                        <div class="unique-skill">
                            <span class="skill-icon" aria-hidden="true">⭐</span>
                            <p>${skill}</p>
                        </div>
                    `).join('')}
                </div>
                
                <div class="core-values">
                    <h4>Core Values</h4>
                    ${philosophy.values.map(value => `
                        <div class="value-item">
                            <span class="value-icon" aria-hidden="true">✓</span>
                            <p>${value}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    renderFullResume() {
        if (!window.resumeData) return '<p>Resume data not loaded</p>';
        
        const { personal, education, certifications, leadership } = window.resumeData;
        
        return `
            <div class="resume-full">
                <div class="resume-header">
                    <h3>${personal.name}</h3>
                    <p class="title">${personal.title}</p>
                    <div class="contact-info">
                        <span>${personal.email}</span> • 
                        <span>${personal.location}</span>
                    </div>
                </div>
                
                <div class="resume-section">
                    <h4>Experience</h4>
                    ${this.renderResumeExperience()}
                </div>
                
                <div class="resume-section">
                    <h4>Education</h4>
                    <div class="education-item">
                        <div class="degree">${education.degree}</div>
                        <div class="school">${education.school}, ${education.location} (${education.year})</div>
                        <div class="gpa">GPA: ${education.gpa}</div>
                    </div>
                </div>
                
                <div class="resume-section">
                    <h4>Certifications</h4>
                    ${certifications.map(cert => `
                        <div class="cert-item">
                            <strong>${cert.name}</strong> - ${cert.issuer} (${cert.year})
                        </div>
                    `).join('')}
                </div>
                
                <div class="resume-section">
                    <h4>Leadership & Volunteer Experience</h4>
                    ${leadership.map(item => `
                        <div class="leadership-item">
                            <div class="leadership-header">
                                <strong>${item.role}</strong>
                                ${item.organization ? ` - ${item.organization}` : ''}
                                ${item.sports ? ` (${item.sports})` : ''}
                                ${item.department ? ` - ${item.department}` : ''}
                            </div>
                            <div class="leadership-achievement">${item.achievement}</div>
                            <div class="leadership-impact">${item.impact}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    scrollToSection(sectionId) {
        this.closeSmartCard();
        
        setTimeout(() => {
            const section = document.getElementById(sectionId);
            if (section) {
                section.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }, 300);
    }

    downloadResume() {
        // Generate and download a PDF version of the resume
        window.open('mailto:dwaynecon@me.com?subject=Resume Request&body=Hi Dwayne, I\'d like to request a copy of your resume. I found your portfolio site particularly impressive!', '_blank');
    }

    performModalAction() {
        // This will be set by each card's action handler
        console.log('Performing modal action for:', this.currentCard);
    }
}

// Global functions for onclick handlers
function openSmartCard(cardType) {
    if (window.smartCardSystem) {
        window.smartCardSystem.openSmartCard(cardType);
    }
}

function closeSmartCard() {
    if (window.smartCardSystem) {
        window.smartCardSystem.closeSmartCard();
    }
}

function performModalAction() {
    if (window.smartCardSystem) {
        window.smartCardSystem.performModalAction();
    }
}

// Innovation card activation function
function activateInnovation(type) {
    const innovations = {
        'stress-adaptive': {
            title: 'Stress-Adaptive Interface Demo',
            description: 'This demonstrates how the interface monitors your behavior and adapts during stress',
            action: () => {
                // Simulate stress detection
                document.body.classList.add('stress-detected');
                setTimeout(() => {
                    alert('Interface adapted! Noticed: faster clicks, erratic scrolling. Response: simplified UI, larger targets, calmer colors.');
                    document.body.classList.remove('stress-detected');
                }, 1000);
            }
        },
        'cognitive-load': {
            title: 'Cognitive Load Management Demo',
            description: 'Switch between information complexity levels',
            action: () => {
                const currentMode = document.documentElement.dataset.complexityMode || 'normal';
                const modes = ['simple', 'normal', 'detailed'];
                const nextMode = modes[(modes.indexOf(currentMode) + 1) % modes.length];
                
                document.documentElement.dataset.complexityMode = nextMode;
                
                // Update text complexity example
                const adaptiveTexts = document.querySelectorAll('[data-simple]');
                adaptiveTexts.forEach(element => {
                    const text = element.dataset[nextMode] || element.dataset.normal;
                    element.textContent = text;
                });
                
                alert(`Switched to ${nextMode.toUpperCase()} mode. Notice how text complexity changed throughout the site.`);
            }
        },
        'crisis-mode': {
            title: 'Emergency Crisis Mode Demo',
            description: 'Activating emergency-safe interface',
            action: () => {
                document.body.classList.add('crisis-mode');
                alert('CRISIS MODE ACTIVATED: Everything is now 3x larger, high contrast, animations stopped. Triple-tap anywhere or press ESC 3x to try this yourself.');
                setTimeout(() => {
                    document.body.classList.remove('crisis-mode');
                }, 5000);
            }
        }
    };
    
    const innovation = innovations[type];
    if (innovation) {
        // Show a brief description then run the demo
        if (confirm(`${innovation.title}\n\n${innovation.description}\n\nClick OK to try the demo!`)) {
            innovation.action();
        }
    }
}

// Additional global functions
function toggleSimulationContext() {
    const contextExamples = document.querySelector('.context-examples');
    const toggleButton = document.querySelector('.context-toggle');
    
    if (!contextExamples || !toggleButton) return;
    
    if (contextExamples.style.display === 'none') {
        // Load and show resume context
        populateSimulationContext();
        contextExamples.style.display = 'block';
        toggleButton.textContent = 'Hide Real-World Examples';
    } else {
        contextExamples.style.display = 'none';
        toggleButton.textContent = 'Show Real-World Examples';
    }
}

function populateSimulationContext() {
    const contextExamples = document.querySelector('.context-examples');
    if (!contextExamples || !window.resumeData) return;
    
    const insights = window.resumeData.experience
        .find(exp => exp.id === 'dsp')?.insights || [];
    
    const examples = [
        {
            simulation: 'Macular Degeneration',
            context: 'Helped clients who couldn\'t see central vision navigate online banking - they needed peripheral vision strategies',
            insight: insights[0] || 'Watched brilliant people locked out by bad design'
        },
        {
            simulation: 'Hand Tremors',
            context: 'Supported clients with Parkinson\'s who couldn\'t click small targets - needed large, forgiving interfaces',
            insight: 'Created tools for shaking hands and high-stress situations'
        },
        {
            simulation: 'Dyslexia',
            context: 'Worked with adults who struggled with dense text - learned importance of clear, simple language',
            insight: insights[1] || 'Saw clients cry because they couldn\'t access services online'
        },
        {
            simulation: 'One-Handed Operation',
            context: 'Assisted clients with stroke recovery who needed single-hand navigation strategies',
            insight: 'Every interface should work for everyone, regardless of ability'
        }
    ];
    
    contextExamples.innerHTML = examples.map(example => `
        <div class="context-example">
            <h5>${example.simulation} Simulation</h5>
            <p class="context-description">${example.context}</p>
            <blockquote class="context-insight">"${example.insight}"</blockquote>
        </div>
    `).join('');
}

// Floating controls management
function showFloatingControls(simulationName) {
    const floatingControls = document.getElementById('floating-sim-controls');
    const simNameDisplay = document.getElementById('active-sim-name');
    
    if (floatingControls && simNameDisplay) {
        simNameDisplay.textContent = simulationName;
        floatingControls.style.display = 'block';
        
        // Add class to body to hide original controls
        document.body.classList.add('floating-sim-active');
        
        // Check for overlap and reposition if needed
        setTimeout(() => positionFloatingControls(), 100);
        
        // Ensure it's in expanded state
        const content = floatingControls.querySelector('.floating-controls-content');
        const minimized = floatingControls.querySelector('.floating-controls-minimized');
        if (content && minimized) {
            content.style.display = 'block';
            minimized.style.display = 'none';
        }
    }
}

function positionFloatingControls() {
    const floatingControls = document.getElementById('floating-sim-controls');
    if (!floatingControls) return;
    
    // Keep it fixed and position within viewport
    makeElementViewportAware(floatingControls, 'top-right');
}

// Global function to keep fixed elements within viewport bounds
function makeElementViewportAware(element, preferredPosition = 'top-right') {
    if (!element) return;
    
    // Keep position fixed but adjust placement within viewport
    element.style.setProperty('position', 'fixed', 'important');
    element.style.setProperty('z-index', '99998', 'important');
    
    const updatePosition = () => {
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;
        
        // Get current element dimensions
        const elementHeight = element.offsetHeight || 100;
        const elementWidth = element.offsetWidth || 200;
        
        // Calculate responsive safe positioning
        const isMobile = viewportWidth < 768;
        const isTablet = viewportWidth >= 768 && viewportWidth < 1024;
        
        const safeMargin = isMobile ? 10 : 20;
        
        // Count existing floating elements for stacking
        const floatingElements = Array.from(document.querySelectorAll('.pattern-helper, .sensory-controls, [style*="position: fixed"]'))
            .filter(el => el !== element && el.style.display !== 'none');
        
        if (isMobile) {
            // Mobile: Vertical stacking
            let stackPosition = safeMargin;
            
            // Find position in stack
            floatingElements.forEach(el => {
                if (el.offsetTop < 300) { // Elements at top of viewport
                    stackPosition = Math.max(stackPosition, el.offsetTop + el.offsetHeight + 10);
                }
            });
            
            element.style.setProperty('top', stackPosition + 'px', 'important');
            element.style.setProperty('left', safeMargin + 'px', 'important');
            element.style.setProperty('right', 'auto', 'important');
            element.style.setProperty('bottom', 'auto', 'important');
            element.style.setProperty('max-width', (viewportWidth - safeMargin * 2) + 'px', 'important');
            
        } else {
            // Desktop positioning
            switch (preferredPosition) {
                case 'top-left':
                    element.style.setProperty('top', safeMargin + 'px', 'important');
                    element.style.setProperty('left', safeMargin + 'px', 'important');
                    element.style.setProperty('right', 'auto', 'important');
                    element.style.setProperty('bottom', 'auto', 'important');
                    break;
                    
                case 'top-right':
                    element.style.setProperty('top', safeMargin + 'px', 'important');
                    element.style.setProperty('right', safeMargin + 'px', 'important');
                    element.style.setProperty('left', 'auto', 'important');
                    element.style.setProperty('bottom', 'auto', 'important');
                    break;
                    
                case 'bottom-right':
                    // Position from bottom with safe margin
                    element.style.setProperty('bottom', safeMargin + 'px', 'important');
                    element.style.setProperty('right', safeMargin + 'px', 'important');
                    element.style.setProperty('top', 'auto', 'important');
                    element.style.setProperty('left', 'auto', 'important');
                    break;
                    
                case 'bottom-left':
                    element.style.setProperty('bottom', safeMargin + 'px', 'important');
                    element.style.setProperty('left', safeMargin + 'px', 'important');
                    element.style.setProperty('top', 'auto', 'important');
                    element.style.setProperty('right', 'auto', 'important');
                    break;
                    
                case 'center-right':
                    const centerTop = Math.max(safeMargin, (viewportHeight - elementHeight) / 2);
                    element.style.setProperty('top', centerTop + 'px', 'important');
                    element.style.setProperty('right', safeMargin + 'px', 'important');
                    element.style.setProperty('left', 'auto', 'important');
                    element.style.setProperty('bottom', 'auto', 'important');
                    break;
            }
        }
        
        // Ensure element stays within viewport bounds
        const rect = element.getBoundingClientRect();
        
        // Check if element is cut off at bottom
        if (rect.bottom > viewportHeight - safeMargin) {
            const newTop = viewportHeight - elementHeight - safeMargin;
            element.style.setProperty('top', Math.max(safeMargin, newTop) + 'px', 'important');
            element.style.setProperty('bottom', 'auto', 'important');
        }
        
        // Check if element is cut off at top
        if (rect.top < safeMargin) {
            element.style.setProperty('top', safeMargin + 'px', 'important');
        }
    };
    
    // Store the update function
    element._viewportUpdateFunction = updatePosition;
    
    // Initial positioning
    updatePosition();
    
    // Add resize listener for this element
    element._resizeHandler = () => updatePosition();
    window.addEventListener('resize', element._resizeHandler);
    
    // Track this element
    viewportAwareElements.add(element);
    
    // Add draggable functionality
    makeDraggable(element);
}

// Make elements draggable
function makeDraggable(element) {
    if (!element) return;
    
    // Find or create drag handle
    let dragHandle = element.querySelector('h4, .drag-handle');
    if (!dragHandle) {
        dragHandle = element;
    }
    
    dragHandle.style.cursor = 'move';
    
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;
    
    function dragStart(e) {
        if (e.type === "touchstart") {
            initialX = e.touches[0].clientX - xOffset;
            initialY = e.touches[0].clientY - yOffset;
        } else {
            initialX = e.clientX - xOffset;
            initialY = e.clientY - yOffset;
        }
        
        if (e.target === dragHandle || dragHandle.contains(e.target)) {
            isDragging = true;
            element.style.setProperty('transition', 'none', 'important');
        }
    }
    
    function dragEnd(e) {
        initialX = currentX;
        initialY = currentY;
        isDragging = false;
    }
    
    function drag(e) {
        if (isDragging) {
            e.preventDefault();
            
            if (e.type === "touchmove") {
                currentX = e.touches[0].clientX - initialX;
                currentY = e.touches[0].clientY - initialY;
            } else {
                currentX = e.clientX - initialX;
                currentY = e.clientY - initialY;
            }
            
            xOffset = currentX;
            yOffset = currentY;
            
            // Keep within viewport bounds
            const rect = element.getBoundingClientRect();
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;
            
            let newX = currentX;
            let newY = currentY;
            
            // Prevent dragging outside viewport
            if (rect.left + currentX < 0) newX = -rect.left;
            if (rect.right + currentX > viewportWidth) newX = viewportWidth - rect.right;
            if (rect.top + currentY < 0) newY = -rect.top;
            if (rect.bottom + currentY > viewportHeight) newY = viewportHeight - rect.bottom;
            
            element.style.setProperty('transform', `translate(${newX}px, ${newY}px)`, 'important');
        }
    }
    
    // Add event listeners
    dragHandle.addEventListener('touchstart', dragStart, { passive: false });
    dragHandle.addEventListener('touchend', dragEnd, { passive: false });
    dragHandle.addEventListener('touchmove', drag, { passive: false });
    
    dragHandle.addEventListener('mousedown', dragStart);
    document.addEventListener('mouseup', dragEnd);
    document.addEventListener('mousemove', drag);
}

// Track viewport-aware elements
const viewportAwareElements = new Set();

// Handle window resize for viewport-aware elements
function handleViewportChange() {
    viewportAwareElements.forEach(element => {
        if (element._viewportUpdateFunction && document.contains(element)) {
            element._viewportUpdateFunction();
        } else {
            // Remove from set if element no longer exists
            viewportAwareElements.delete(element);
            if (element._resizeHandler) {
                window.removeEventListener('resize', element._resizeHandler);
            }
        }
    });
}

// Enhanced show function
function showFloatingControlsWithScroll(simulationName) {
    showFloatingControls(simulationName);
}

function hideFloatingControls() {
    const floatingControls = document.getElementById('floating-sim-controls');
    if (floatingControls) {
        floatingControls.style.display = 'none';
        
        // Remove class from body to show original controls again
        document.body.classList.remove('floating-sim-active');
    }
}

function toggleFloatingControls() {
    const floatingControls = document.getElementById('floating-sim-controls');
    if (!floatingControls) return;
    
    const content = floatingControls.querySelector('.floating-controls-content');
    const minimized = floatingControls.querySelector('.floating-controls-minimized');
    
    if (content && minimized) {
        const isMinimized = content.style.display === 'none';
        
        if (isMinimized) {
            // Expand
            content.style.display = 'block';
            minimized.style.display = 'none';
        } else {
            // Minimize
            content.style.display = 'none';
            minimized.style.display = 'block';
        }
    }
}

// Enhanced clearAllSimulations function
window.clearAllSimulations = function() {
    // Hide floating controls
    hideFloatingControls();
    
    // Remove all simulation classes from body
    const simulationClasses = [
        'macular-degeneration', 'cataracts', 'glaucoma',
        'dyslexia-mode', 'adhd-mode',
        'tremor-mode', 'spasticity-mode', 'one-handed-mode',
        'hearing-loss-mode', 'autism-mode',
        'stress-detected', 'crisis-mode'
    ];
    
    simulationClasses.forEach(className => {
        document.body.classList.remove(className);
        document.documentElement.classList.remove(className);
    });
    
    // Reset any simulation-specific elements
    const adaptiveTexts = document.querySelectorAll('[data-simple]');
    adaptiveTexts.forEach(element => {
        const normalText = element.dataset.normal;
        if (normalText) {
            element.textContent = normalText;
        }
    });
    
    // Remove any simulation-specific styles
    const simulationStyles = document.querySelectorAll('style[data-simulation]');
    simulationStyles.forEach(style => style.remove());
    
    console.log('All accessibility simulations cleared');
};

// Override the original accessibility lab simulation functions to show floating controls
const originalSimulations = {
    simulateMacularDegeneration: window.accessibilityLab?.simulateMacularDegeneration,
    simulateCataracts: window.accessibilityLab?.simulateCataracts,
    simulateGlaucoma: window.accessibilityLab?.simulateGlaucoma,
    simulateDyslexia: window.accessibilityLab?.simulateDyslexia,
    simulateADHD: window.accessibilityLab?.simulateADHD,
    simulateTremor: window.accessibilityLab?.simulateTremor,
    simulateSpasticity: window.accessibilityLab?.simulateSpasticity,
    simulateOneHanded: window.accessibilityLab?.simulateOneHanded,
    simulateHearingLoss: window.accessibilityLab?.simulateHearingLoss,
    simulateAutism: window.accessibilityLab?.simulateAutism
};

// Set up the mutation observer as soon as possible
(function setupMutationObserver() {
    
    // Set up mutation observer to convert fixed elements to scroll-following
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    // Check the added element itself
                    checkAndConvertElement(node);
                    
                    // Check all child elements
                    const fixedElements = node.querySelectorAll && node.querySelectorAll('*');
                    if (fixedElements) {
                        fixedElements.forEach(checkAndConvertElement);
                    }
                }
            });
        });
    });
    
    function checkAndConvertElement(element) {
        if (!element || element.nodeType !== Node.ELEMENT_NODE) return;
        
        const computedStyle = window.getComputedStyle(element);
        const hasFixedPosition = computedStyle.position === 'fixed' || 
                                element.style.position === 'fixed';
        
        if (hasFixedPosition && !element.id.includes('floating-sim-controls')) {
            // Determine position preference based on element content/class
            let position = 'top-right';
            
            const content = element.textContent || element.innerHTML || '';
            const className = element.className || '';
            
            if (content.includes('Pattern') || content.includes('Routine') || className.includes('pattern-helper')) {
                position = 'top-right'; // Pattern helper goes to top-right
            } else if (content.includes('Sensory Controls') || content.includes('🎛️') || className.includes('sensory-controls')) {
                position = 'bottom-right'; // Sensory controls go to bottom-right
            } else if (content.includes('Autism Sensory') || content.includes('Active:')) {
                position = 'top-left'; // Autism sensory indicator goes to top-left
            } else if (content.includes('Eye Tracking') || content.includes('Voice')) {
                position = 'top-left'; // Other controls go to top-left
            } else if (className.includes('indicator') || content.includes('Active')) {
                position = 'bottom-left'; // Other indicators go to bottom-left
            }
            makeElementViewportAware(element, position);
        }
    }
    
    // Check existing fixed elements on the page
    function scanExistingFixedElements() {
        const allElements = document.querySelectorAll('*');
        allElements.forEach(element => {
            checkAndConvertElement(element);
        });
    }
    
    // Scan immediately and after a delay to catch dynamically created elements
    scanExistingFixedElements();
    setTimeout(scanExistingFixedElements, 2000);
    
    
    // Start observing immediately if body exists, otherwise wait for DOM
    if (document.body) {
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    } else {
        document.addEventListener('DOMContentLoaded', () => {
            observer.observe(document.body, {
                childList: true,
                subtree: true
            });
        });
    }
    
    // Make the observer available globally for debugging
    window.fixedElementObserver = observer;
    window.checkAndConvertElement = checkAndConvertElement;
})();

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    window.smartCardSystem = new SmartCardSystem();
    
    // Initialize simulation context if resume data is available
    if (window.resumeData) {
        populateSimulationContext();
    }

    // Enhance simulation functions to show floating controls
    setTimeout(() => {
        if (window.accessibilityLab) {
            const simulations = {
                'simulateMacularDegeneration': 'Macular Degeneration',
                'simulateCataracts': 'Cataracts', 
                'simulateGlaucoma': 'Glaucoma',
                'simulateDyslexia': 'Dyslexia',
                'simulateADHD': 'ADHD',
                'simulateTremor': 'Hand Tremors',
                'simulateSpasticity': 'Spasticity',
                'simulateOneHanded': 'One-Handed',
                'simulateHearingLoss': 'Hearing Loss',
                'simulateAutism': 'Autism Sensory'
            };
            
            Object.keys(simulations).forEach(funcName => {
                const originalFunc = window.accessibilityLab[funcName];
                if (originalFunc) {
                    window.accessibilityLab[funcName] = function(...args) {
                        const result = originalFunc.apply(this, args);
                        showFloatingControlsWithScroll(simulations[funcName]);
                        return result;
                    };
                }
            });
        }
    }, 1000);
});
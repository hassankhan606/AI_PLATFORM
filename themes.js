// js/themes.js
const SUBJECT_KEYWORDS = {
    math: ['math', 'calculate', 'equation', 'algebra', 'geometry', 'calculus', 'numbers'],
    science: ['science', 'physics', 'chemistry', 'biology', 'experiment', 'scientific'],
    english: ['english', 'grammar', 'literature', 'writing', 'reading', 'essay'],
    history: ['history', 'historical', 'ancient', 'war', 'civilization'],
    geography: ['geography', 'map', 'country', 'continent', 'ocean', 'mountain'],
    biology: ['biology', 'cell', 'organism', 'animal', 'plant', 'evolution'],
    art: ['art', 'drawing', 'painting', 'creative', 'design', 'color'],
    music: ['music', 'song', 'instrument', 'melody', 'rhythm'],
    coding: ['coding', 'programming', 'code', 'algorithm', 'software', 'computer'],
    astronomy: ['astronomy', 'space', 'planet', 'star', 'galaxy', 'universe'],
    literature: ['literature', 'book', 'novel', 'poetry', 'author', 'story'],
    robotics: ['robotics', 'robot', 'ai', 'machine', 'automation'],
    chemistry: ['chemistry', 'chemical', 'element', 'reaction', 'molecule'],
    physics: ['physics', 'force', 'energy', 'motion', 'quantum'],
    economics: ['economics', 'money', 'market', 'business', 'trade'],
    psychology: ['psychology', 'mind', 'behavior', 'mental', 'cognitive'],
    architecture: ['architecture', 'building', 'design', 'structure'],
    'space-exploration': ['space exploration', 'rocket', 'astronaut', 'nasa'],
    environment: ['environment', 'climate', 'nature', 'eco', 'sustainability'],
    'ai-future-tech': ['ai', 'artificial intelligence', 'future', 'tech', 'technology']
};

export function initThemes(app) {
    // Load saved theme for current user
    const currentUser = localStorage.getItem('eduai_currentUser');
    if (currentUser) {
        const settings = JSON.parse(localStorage.getItem('eduai_settings') || '{}');
        const userSettings = settings[currentUser];
        if (userSettings && userSettings.theme) {
            applyTheme(userSettings.theme);
        }
    }
    
    // Initialize subject theme detection for chat
    app.detectSubjectTheme = detectSubjectTheme;
}

export function detectSubjectTheme(message) {
    const lowerMessage = message.toLowerCase();
    
    for (const [subject, keywords] of Object.entries(SUBJECT_KEYWORDS)) {
        if (keywords.some(keyword => lowerMessage.includes(keyword))) {
            return subject;
        }
    }
    
    return null; // No specific subject detected
}

export function applyTheme(themeName) {
    // Remove existing theme classes
    document.body.className = document.body.className.replace(/[\w-]*-theme/g, '');
    
    // Add new theme class
    document.body.classList.add(`${themeName}-theme`);
    
    // Update current theme display
    updateThemeDisplay(themeName);
    
    // Apply 3D background effect based on theme
    applyThemeBackground(themeName);
}

function updateThemeDisplay(themeName) {
    const themeNameEl = document.querySelector('.theme-name');
    const themeColors = document.querySelector('.theme-colors');
    
    if (themeNameEl) {
        themeNameEl.textContent = capitalizeFirst(themeName.replace('-', ' '));
    }
    
    if (themeColors) {
        const computedStyle = getComputedStyle(document.body);
        themeColors.innerHTML = `
            <span class="color-dot" style="background-color: ${computedStyle.getPropertyValue('--primary-color')}"></span>
            <span class="color-dot" style="background-color: ${computedStyle.getPropertyValue('--secondary-color')}"></span>
            <span class="color-dot" style="background-color: ${computedStyle.getPropertyValue('--accent-color')}"></span>
        `;
    }
    
    // Save theme preference
    const currentUser = localStorage.getItem('eduai_currentUser');
    if (currentUser) {
        const settings = JSON.parse(localStorage.getItem('eduai_settings') || '{}');
        settings[currentUser] = { ...settings[currentUser], theme: themeName };
        localStorage.setItem('eduai_settings', JSON.stringify(settings));
    }
}

function applyThemeBackground(themeName) {
    // Remove existing background effects
    const existingEffect = document.getElementById('theme-background-effect');
    if (existingEffect) {
        existingEffect.remove();
    }
    
    // Create theme-specific background effects
    const effect = document.createElement('div');
    effect.id = 'theme-background-effect';
    effect.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: -1;
        opacity: 0.1;
    `;
    
    switch (themeName) {
        case 'galaxy':
        case 'astronomy':
        case 'space-exploration':
            effect.innerHTML = createStarfield();
            break;
        case 'nature':
        case 'environment':
            effect.innerHTML = createNatureBackground();
            break;
        case 'neon':
        case 'ai-future-tech':
            effect.innerHTML = createNeonGrid();
            break;
        case 'math':
            effect.innerHTML = createMathPattern();
            break;
        case 'science':
            effect.innerHTML = createScienceBackground();
            break;
        default:
            effect.innerHTML = createDefaultBackground();
    }
    
    document.body.appendChild(effect);
}

function createStarfield() {
    let stars = '';
    for (let i = 0; i < 50; i++) {
        const size = Math.random() * 3 + 1;
        const left = Math.random() * 100;
        const top = Math.random() * 100;
        const opacity = Math.random() * 0.8 + 0.2;
        const animationDelay = Math.random() * 5;
        
        stars += `
            <div style="
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background: white;
                border-radius: 50%;
                left: ${left}%;
                top: ${top}%;
                opacity: ${opacity};
                animation: float 3s ease-in-out ${animationDelay}s infinite;
            "></div>
        `;
    }
    return stars;
}

function createNatureBackground() {
    return `
        <div style="
            position: absolute;
            width: 100%;
            height: 100%;
            background: radial-gradient(circle at 20% 80%, rgba(0, 184, 148, 0.1) 0%, transparent 50%),
                       radial-gradient(circle at 80% 20%, rgba(46, 204, 113, 0.1) 0%, transparent 50%);
        "></div>
    `;
}

function createNeonGrid() {
    return `
        <div style="
            position: absolute;
            width: 100%;
            height: 100%;
            background-image: 
                linear-gradient(rgba(255, 0, 255, 0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px);
            background-size: 50px 50px;
            animation: pulse 4s ease-in-out infinite;
        "></div>
    `;
}

function createMathPattern() {
    return `
        <div style="
            position: absolute;
            width: 100%;
            height: 100%;
            background-image: 
                radial-gradient(circle at 25% 25%, rgba(231, 76, 60, 0.1) 0%, transparent 50%),
                radial-gradient(circle at 75% 75%, rgba(52, 152, 219, 0.1) 0%, transparent 50%);
            opacity: 0.3;
        "></div>
    `;
}

function createScienceBackground() {
    return `
        <div style="
            position: absolute;
            width: 100%;
            height: 100%;
            background: 
                radial-gradient(circle at 30% 30%, rgba(52, 152, 219, 0.1) 0%, transparent 50%),
                radial-gradient(circle at 70% 70%, rgba(26, 188, 156, 0.1) 0%, transparent 50%);
        "></div>
    `;
}

function createDefaultBackground() {
    return `
        <div style="
            position: absolute;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, 
                rgba(79, 109, 255, 0.05) 0%, 
                rgba(108, 92, 231, 0.05) 50%, 
                rgba(162, 155, 254, 0.05) 100%);
        "></div>
    `;
}

function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).replace(/-/g, ' ');
}
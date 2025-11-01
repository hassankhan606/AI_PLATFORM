// js/app.js - COMPLETE FIXED VERSION
import { initAuth } from './auth.js';
import { initUI } from './ui.js';
import { initThemes } from './themes.js';
import { initChat } from './chat.js';
import { loadUserData } from './storage.js';

class EduAIApp {
    constructor() {
        this.currentUser = null;
        this.currentSection = 'chat';
        this.isSidebarOpen = true;
        this.init();
    }

    async init() {
        // Initialize modules
        await this.initModules();
        
        // Check authentication status
        await this.checkAuth();
        
        // Initialize event listeners
        this.initEventListeners();
        
        // Hide loading screen
        this.hideLoadingScreen();
        
        console.log('EduAI App initialized successfully');
    }

    async initModules() {
        // Initialize all modules
        initAuth(this);
        initUI(this);
        initThemes(this);
        initChat(this);
        
        // Load user data if authenticated
        if (this.currentUser) {
            await loadUserData(this.currentUser);
        }
    }

    async checkAuth() {
        const currentUser = localStorage.getItem('eduai_currentUser');
        if (currentUser) {
            this.currentUser = currentUser;
            document.getElementById('auth-modal').classList.add('hidden');
            document.getElementById('app').classList.remove('hidden');
            
            // Update UI with user data
            this.updateUserUI();
        } else {
            document.getElementById('auth-modal').classList.remove('hidden');
            document.getElementById('app').classList.add('hidden');
        }
    }

    updateUserUI() {
        const users = JSON.parse(localStorage.getItem('eduai_users') || '[]');
        const user = users.find(u => u.username === this.currentUser);
        
        if (user) {
            document.getElementById('username').textContent = user.username;
            document.getElementById('user-age').textContent = `Age: ${user.age}`;
            
            if (user.avatar) {
                document.getElementById('user-avatar').src = user.avatar;
            }
        }
    }

    initEventListeners() {
        // Global navigation handler
        document.addEventListener('click', (e) => {
            if (e.target.closest('.nav-item')) {
                e.preventDefault();
                const navItem = e.target.closest('.nav-item');
                const section = navItem.getAttribute('data-section');
                this.switchSection(section);
            }
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'k':
                        e.preventDefault();
                        document.getElementById('chat-input').focus();
                        break;
                    case 'd':
                        e.preventDefault();
                        this.switchSection('drawing');
                        break;
                    case 'q':
                        e.preventDefault();
                        this.switchSection('quiz');
                        break;
                }
            }
        });

        // Window resize handling
        window.addEventListener('resize', this.handleResize.bind(this));
    }

    handleResize() {
        if (window.innerWidth < 768) {
            this.isSidebarOpen = false;
            document.getElementById('sidebar').classList.remove('active');
        } else {
            this.isSidebarOpen = true;
            document.getElementById('sidebar').classList.add('active');
        }
    }

    switchSection(section) {
        console.log('Switching to section:', section);
        
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(s => {
            s.classList.remove('active');
        });
        
        // Show target section
        const targetSection = document.getElementById(`${section}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
            
            // Initialize section functionality
            this.initializeSection(section);
        }
        
        // Update navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeNav = document.querySelector(`[data-section="${section}"]`);
        if (activeNav) {
            activeNav.classList.add('active');
        }
        
        this.currentSection = section;
        
        // Close sidebar on mobile
        if (window.innerWidth < 768) {
            this.isSidebarOpen = false;
            document.getElementById('sidebar').classList.remove('active');
        }
    }

    async initializeSection(section) {
        try {
            switch (section) {
                case 'todo':
                    const { initTodo } = await import('./todo.js');
                    initTodo(this);
                    break;
                case 'drawing':
                    const { initDrawing } = await import('./drawing.js');
                    initDrawing(this);
                    break;
                case 'quiz':
                    const { initQuiz } = await import('./quiz.js');
                    initQuiz(this);
                    break;
                case 'story':
                    const { initStory } = await import('./story.js');
                    initStory(this);
                    break;
                case 'funfacts':
                    const { initFunFacts } = await import('./funfacts.js');
                    initFunFacts(this);
                    break;
                case 'news':
                    const { initNews } = await import('./news.js');
                    initNews(this);
                    break;
                case 'imagegen':
                    const { initImageGen } = await import('./imagegen.js');
                    initImageGen(this);
                    break;
                case 'settings':
                    const { initSettings } = await import('./settings.js');
                    initSettings(this);
                    break;
            }
        } catch (error) {
            console.error(`Error initializing ${section}:`, error);
        }
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
        }, 500);
    }

    logout() {
        localStorage.removeItem('eduai_currentUser');
        this.currentUser = null;
        document.getElementById('auth-modal').classList.remove('hidden');
        document.getElementById('app').classList.add('hidden');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.eduaiApp = new EduAIApp();
});

export default EduAIApp;
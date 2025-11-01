// js/ui.js
export function initUI(app) {
    initNavigation(app);
    initThemeModal();
    initAvatarUpload();
    initSidebarToggle();
}

function initNavigation(app) {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const section = item.getAttribute('data-section');
            app.switchSection(section);
        });
    });
    
    // Quick action buttons in chat
    const quickButtons = document.querySelectorAll('.quick-btn');
    quickButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const prompt = btn.getAttribute('data-prompt');
            document.getElementById('chat-input').value = prompt;
            document.getElementById('chat-input').focus();
        });
    });
}

function initThemeModal() {
    const themeToggle = document.getElementById('theme-toggle');
    const themeModal = document.getElementById('theme-modal');
    const closeThemeModal = document.getElementById('close-theme-modal');
    const categoryBtns = document.querySelectorAll('.category-btn');
    const themeCards = document.querySelectorAll('.theme-card');
    
    // Open theme modal
    themeToggle.addEventListener('click', () => {
        themeModal.style.display = 'flex';
        setTimeout(() => themeModal.style.opacity = '1', 10);
    });
    
    // Close theme modal
    closeThemeModal.addEventListener('click', () => {
        themeModal.style.opacity = '0';
        setTimeout(() => themeModal.style.display = 'none', 300);
    });
    
    // Close modal when clicking outside
    themeModal.addEventListener('click', (e) => {
        if (e.target === themeModal) {
            themeModal.style.opacity = '0';
            setTimeout(() => themeModal.style.display = 'none', 300);
        }
    });
    
    // Switch between theme categories
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.getAttribute('data-category');
            
            // Update active category button
            categoryBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Show corresponding theme category
            document.querySelectorAll('.theme-category').forEach(cat => {
                cat.classList.remove('active');
            });
            document.getElementById(`${category}-themes`).classList.add('active');
        });
    });
    
    // Theme selection
    themeCards.forEach(card => {
        card.addEventListener('click', () => {
            const theme = card.getAttribute('data-theme');
            applyTheme(theme);
            
            // Close modal after selection
            themeModal.style.opacity = '0';
            setTimeout(() => themeModal.style.display = 'none', 300);
        });
    });
}

function initAvatarUpload() {
    const avatarUpload = document.getElementById('avatar-upload');
    const userAvatar = document.getElementById('user-avatar');
    
    avatarUpload.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    userAvatar.src = event.target.result;
                    
                    // Save to localStorage
                    const currentUser = localStorage.getItem('eduai_currentUser');
                    if (currentUser) {
                        const users = JSON.parse(localStorage.getItem('eduai_users') || '[]');
                        const userIndex = users.findIndex(u => u.username === currentUser);
                        if (userIndex !== -1) {
                            users[userIndex].avatar = event.target.result;
                            localStorage.setItem('eduai_users', JSON.stringify(users));
                        }
                    }
                };
                reader.readAsDataURL(file);
            }
        });
        
        input.click();
    });
}

function initSidebarToggle() {
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.getElementById('sidebar');
    
    sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('active');
        
        // Create overlay for mobile
        if (window.innerWidth < 768) {
            let overlay = document.querySelector('.sidebar-overlay');
            if (!overlay) {
                overlay = document.createElement('div');
                overlay.className = 'sidebar-overlay';
                document.body.appendChild(overlay);
                
                overlay.addEventListener('click', () => {
                    sidebar.classList.remove('active');
                    overlay.classList.remove('active');
                });
            }
            overlay.classList.toggle('active');
        }
    });
}

function applyTheme(themeName) {
    // Remove existing theme classes
    document.body.className = document.body.className.replace(/[\w-]*-theme/g, '');
    
    // Add new theme class
    document.body.classList.add(`${themeName}-theme`);
    
    // Update current theme display
    const themeNameEl = document.querySelector('.theme-name');
    const themeColors = document.querySelector('.theme-colors');
    
    themeNameEl.textContent = themeName.charAt(0).toUpperCase() + themeName.slice(1);
    
    // Update theme colors display
    const computedStyle = getComputedStyle(document.body);
    themeColors.innerHTML = `
        <span class="color-dot" style="background-color: ${computedStyle.getPropertyValue('--primary-color')}"></span>
        <span class="color-dot" style="background-color: ${computedStyle.getPropertyValue('--secondary-color')}"></span>
        <span class="color-dot" style="background-color: ${computedStyle.getPropertyValue('--accent-color')}"></span>
    `;
    
    // Save theme preference
    const currentUser = localStorage.getItem('eduai_currentUser');
    if (currentUser) {
        const settings = JSON.parse(localStorage.getItem('eduai_settings') || '{}');
        settings[currentUser] = { ...settings[currentUser], theme: themeName };
        localStorage.setItem('eduai_settings', JSON.stringify(settings));
    }
    
    // Show theme transition animation
    const transitionEl = document.createElement('div');
    transitionEl.className = 'theme-transition active';
    document.body.appendChild(transitionEl);
    
    setTimeout(() => {
        transitionEl.classList.remove('active');
        setTimeout(() => transitionEl.remove(), 500);
    }, 500);
}
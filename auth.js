// js/auth.js
export function initAuth(app) {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const authTabs = document.querySelectorAll('.auth-tab');
    const authModal = document.getElementById('auth-modal');
    
    // Switch between login and signup tabs
    authTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.getAttribute('data-tab');
            
            // Update active tab
            authTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Show corresponding form
            document.querySelectorAll('.auth-form').forEach(form => {
                form.classList.remove('active');
            });
            document.getElementById(`${targetTab}-form`).classList.add('active');
        });
    });
    
    // Login form submission
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const identifier = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        
        try {
            const user = await authenticateUser(identifier, password);
            if (user) {
                setCurrentUser(user.username);
                app.currentUser = user.username;
                authModal.classList.add('hidden');
                document.getElementById('app').classList.remove('hidden');
                app.updateUserUI();
                
                // Show success message
                showAuthMessage('Login successful!', 'success');
            } else {
                showAuthMessage('Invalid username/email or password', 'error');
            }
        } catch (error) {
            showAuthMessage('Authentication failed. Please try again.', 'error');
        }
    });
    
    // Signup form submission
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const username = document.getElementById('signup-username').value;
        const email = document.getElementById('signup-email').value;
        const age = parseInt(document.getElementById('signup-age').value);
        const password = document.getElementById('signup-password').value;
        
        // Basic validation
        if (username.length < 3) {
            showAuthMessage('Username must be at least 3 characters long', 'error');
            return;
        }
        
        if (password.length < 6) {
            showAuthMessage('Password must be at least 6 characters long', 'error');
            return;
        }
        
        if (age < 4 || age > 18) {
            showAuthMessage('Age must be between 4 and 18', 'error');
            return;
        }
        
        try {
            const user = await createUser(username, email, age, password);
            setCurrentUser(user.username);
            app.currentUser = user.username;
            authModal.classList.add('hidden');
            document.getElementById('app').classList.remove('hidden');
            app.updateUserUI();
            
            // Show welcome message
            showAuthMessage(`Welcome to EduAI, ${username}!`, 'success');
        } catch (error) {
            showAuthMessage(error.message, 'error');
        }
    });
    
    // Logout functionality
    document.getElementById('logout-btn').addEventListener('click', () => {
        app.logout();
        showAuthMessage('Logged out successfully', 'success');
    });
}

function showAuthMessage(message, type) {
    // Remove existing messages
    const existingMessage = document.querySelector('.auth-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create new message
    const messageEl = document.createElement('div');
    messageEl.className = `auth-message auth-message-${type}`;
    messageEl.textContent = message;
    messageEl.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        animation: slideInFromRight 0.3s ease;
        ${type === 'success' ? 'background: #00b894;' : 'background: #e74c3c;'}
    `;
    
    document.body.appendChild(messageEl);
    
    // Remove message after 3 seconds
    setTimeout(() => {
        messageEl.style.animation = 'slideInFromRight 0.3s ease reverse';
        setTimeout(() => messageEl.remove(), 300);
    }, 3000);
}

// Import storage functions
import { createUser, authenticateUser, setCurrentUser } from './storage.js';
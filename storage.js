// js/storage.js
// Web Crypto API for secure password hashing
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

// User management
export async function createUser(username, email, age, password) {
    const users = JSON.parse(localStorage.getItem('eduai_users') || '[]');
    
    // Check if user already exists
    if (users.find(u => u.username === username || u.email === email)) {
        throw new Error('User already exists');
    }
    
    const passwordHash = await hashPassword(password);
    const newUser = {
        username,
        email,
        age,
        passwordHash,
        avatar: null,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    localStorage.setItem('eduai_users', JSON.stringify(users));
    
    return newUser;
}

export async function authenticateUser(identifier, password) {
    const users = JSON.parse(localStorage.getItem('eduai_users') || '[]');
    const passwordHash = await hashPassword(password);
    
    const user = users.find(u => 
        (u.username === identifier || u.email === identifier) && 
        u.passwordHash === passwordHash
    );
    
    return user;
}

export function setCurrentUser(username) {
    localStorage.setItem('eduai_currentUser', username);
}

// Data storage functions
export function saveChat(username, message, isUser = true) {
    const chats = JSON.parse(localStorage.getItem('eduai_chats') || '{}');
    if (!chats[username]) {
        chats[username] = [];
    }
    
    // Keep only last 50 messages
    if (chats[username].length >= 50) {
        chats[username].shift();
    }
    
    chats[username].push({
        message,
        isUser,
        timestamp: new Date().toISOString()
    });
    
    localStorage.setItem('eduai_chats', JSON.stringify(chats));
}

export function getChats(username) {
    const chats = JSON.parse(localStorage.getItem('eduai_chats') || '{}');
    return chats[username] || [];
}

export function clearChats(username) {
    const chats = JSON.parse(localStorage.getItem('eduai_chats') || '{}');
    chats[username] = [];
    localStorage.setItem('eduai_chats', JSON.stringify(chats));
}

export function saveTodo(username, todo) {
    const todos = JSON.parse(localStorage.getItem('eduai_todos') || '{}');
    if (!todos[username]) {
        todos[username] = [];
    }
    
    const newTodo = {
        id: Date.now().toString(),
        text: todo,
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    todos[username].push(newTodo);
    localStorage.setItem('eduai_todos', JSON.stringify(todos));
    
    return newTodo;
}

export function getTodos(username) {
    const todos = JSON.parse(localStorage.getItem('eduai_todos') || '{}');
    return todos[username] || [];
}

export function updateTodo(username, todoId, updates) {
    const todos = JSON.parse(localStorage.getItem('eduai_todos') || '{}');
    if (todos[username]) {
        const todoIndex = todos[username].findIndex(t => t.id === todoId);
        if (todoIndex !== -1) {
            todos[username][todoIndex] = { ...todos[username][todoIndex], ...updates };
            localStorage.setItem('eduai_todos', JSON.stringify(todos));
            return todos[username][todoIndex];
        }
    }
    return null;
}

export function deleteTodo(username, todoId) {
    const todos = JSON.parse(localStorage.getItem('eduai_todos') || '{}');
    if (todos[username]) {
        todos[username] = todos[username].filter(t => t.id !== todoId);
        localStorage.setItem('eduai_todos', JSON.stringify(todos));
    }
}

export function saveDrawing(username, drawingData) {
    const drawings = JSON.parse(localStorage.getItem('eduai_drawings') || '{}');
    if (!drawings[username]) {
        drawings[username] = [];
    }
    
    const newDrawing = {
        id: Date.now().toString(),
        data: drawingData,
        createdAt: new Date().toISOString()
    };
    
    drawings[username].push(newDrawing);
    localStorage.setItem('eduai_drawings', JSON.stringify(drawings));
    
    return newDrawing;
}

export function getDrawings(username) {
    const drawings = JSON.parse(localStorage.getItem('eduai_drawings') || '{}');
    return drawings[username] || [];
}

export function saveSettings(username, settings) {
    const allSettings = JSON.parse(localStorage.getItem('eduai_settings') || '{}');
    allSettings[username] = { ...allSettings[username], ...settings };
    localStorage.setItem('eduai_settings', JSON.stringify(allSettings));
}

export function getSettings(username) {
    const allSettings = JSON.parse(localStorage.getItem('eduai_settings') || '{}');
    return allSettings[username] || { theme: 'classic', darkMode: false, voiceEnabled: true };
}

export function loadUserData(username) {
    return {
        chats: getChats(username),
        todos: getTodos(username),
        drawings: getDrawings(username),
        settings: getSettings(username)
    };
}

// Export data functions
export function exportChatsToTxt(username) {
    const chats = getChats(username);
    let text = `EduAI Chat Export - ${username}\n\n`;
    text += `Generated on: ${new Date().toLocaleString()}\n\n`;
    
    chats.forEach(chat => {
        const sender = chat.isUser ? 'You' : 'EduAI';
        const time = new Date(chat.timestamp).toLocaleString();
        text += `[${time}] ${sender}: ${chat.message}\n\n`;
    });
    
    return text;
}

export async function exportChatsToPDF(username) {
    // This would use pdf-lib to create a PDF
    // For now, return a placeholder
    console.log('PDF export would be implemented with pdf-lib');
    return null;
}


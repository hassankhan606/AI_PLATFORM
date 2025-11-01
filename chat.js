// js/chat.js
import { saveChat, getChats, clearChats, exportChatsToTxt } from './storage.js';
import { showNotification, createConfetti } from './ui-helpers.js';
import { detectSubjectTheme, applyTheme } from './themes.js';
import { API_CONFIG } from './api-config.js';

export function initChat(app) {
    const chatInput = document.getElementById('chat-input');
    const sendButton = document.getElementById('send-message');
    const chatContainer = document.getElementById('chat-container');
    const clearButton = document.getElementById('clear-chat');
    const exportButton = document.getElementById('export-chat');
    const voiceButton = document.getElementById('voice-toggle');
    
    // Load previous chats
    loadChatHistory(app.currentUser);
    
    // Send message on button click
    sendButton.addEventListener('click', () => sendMessage(app));
    
    // Send message on Enter key (with Shift for new line)
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(app);
        }
    });
    
    // Auto-resize textarea
    chatInput.addEventListener('input', () => {
        chatInput.style.height = 'auto';
        chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
    });
    
    // Clear chat
    clearButton.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear the chat history?')) {
            clearChats(app.currentUser);
            chatContainer.innerHTML = createWelcomeMessage();
            showNotification('Chat history cleared', 'success');
        }
    });
    
    // Export chat
    exportButton.addEventListener('click', () => {
        exportChat(app.currentUser);
    });
    
    // Voice input
    voiceButton.addEventListener('click', () => {
        toggleVoiceInput(app);
    });
}

async function sendMessage(app) {
    const chatInput = document.getElementById('chat-input');
    const message = chatInput.value.trim();
    
    if (!message) return;
    
    // Add user message to chat
    addMessageToChat(message, true, app.currentUser);
    
    // Clear input and reset height
    chatInput.value = '';
    chatInput.style.height = 'auto';
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        // Generate AI response from API
        const response = await generateAIResponse(message, app);
        removeTypingIndicator();
        addMessageToChat(response, false, app.currentUser);
        
        // Auto-detect and apply subject theme
        const detectedTheme = detectSubjectTheme(message);
        if (detectedTheme) {
            applyTheme(detectedTheme);
            showNotification(`Switched to ${detectedTheme.replace('-', ' ')} theme!`, 'info');
        }
    } catch (error) {
        removeTypingIndicator();
        const fallbackResponse = getFallbackResponse(message);
        addMessageToChat(fallbackResponse, false, app.currentUser);
        showNotification('Using offline mode. Connect to internet for AI features.', 'warning');
    }
}

// --- Replace this function inside chat.js ---
async function generateAIResponse(message, app) {
    // Use OpenAI API from config.js
    const { openai } = EDUAI_CONFIG;

    if (!openai.apiKey || openai.apiKey.startsWith('your_')) {
        console.warn('Missing OpenAI API key, using fallback.');
        throw new Error('No API key');
    }

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${openai.apiKey}`,
            },
            body: JSON.stringify({
                model: openai.model,
                messages: [{ role: 'user', content: message }],
                max_tokens: openai.maxTokens,
                temperature: openai.temperature,
            }),
        });

        const data = await response.json();

        // Handle API errors
        if (!data.choices || !data.choices[0].message.content) {
            console.error('Invalid OpenAI response:', data);
            throw new Error('Invalid OpenAI response');
        }

        return data.choices[0].message.content.trim();
    } catch (error) {
        console.error('OpenAI API error:', error);
        throw error;
    }
}


function getFallbackResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Enhanced fallback responses
    const responses = {
        greetings: [
            "Hello! I'm EduAI, your learning companion. How can I help you today?",
            "Hi there! Ready to learn something new?",
            "Hey! Great to see you. What would you like to explore today?"
        ],
        math: [
            "Math is fascinating! While I'm in offline mode, I can still help with basic math concepts.",
            "I love math problems! Try asking me about addition, subtraction, or multiplication.",
            "Mathematics is everywhere! What specific math topic interests you?"
        ],
        science: [
            "Science helps us understand the world! I can share interesting science facts.",
            "That's a great scientific question! Connect online for detailed explanations.",
            "The beauty of science is in discovery! What science topic are you curious about?"
        ],
        stories: [
            "I'd love to create a story with you! What kind of characters should we include?",
            "Story time! Let me help you build an amazing story together.",
            "Once upon a time... Oh, you want me to continue? Let's build this story together!"
        ],
        help: [
            "I'm here to help with your learning journey! You can ask me about any subject.",
            "Need assistance? I can help with homework, explanations, or creative projects!",
            "I'm your learning companion! Try asking about math, science, stories, or take a quiz!"
        ],
        default: [
            "That's interesting! Tell me more about what you'd like to learn.",
            "I'd be happy to help with that. Could you provide more details?",
            "Great question! Connect to the internet for the most up-to-date information."
        ]
    };
    
    // Determine response category
    let category = 'default';
    
    if (/(hello|hi|hey|greetings)/.test(lowerMessage)) {
        category = 'greetings';
    } else if (/(math|calculate|equation|algebra|geometry)/.test(lowerMessage)) {
        category = 'math';
    } else if (/(science|experiment|physics|chemistry|biology)/.test(lowerMessage)) {
        category = 'science';
    } else if (/(story|tale|narrative|character)/.test(lowerMessage)) {
        category = 'stories';
    } else if (/(help|assist|support)/.test(lowerMessage)) {
        category = 'help';
    }
    
    const possibleResponses = responses[category];
    return possibleResponses[Math.floor(Math.random() * possibleResponses.length)];
}

// REST OF THE FILE REMAINS EXACTLY THE SAME (no changes below this line)
function addMessageToChat(message, isUser, username) {
    const chatContainer = document.getElementById('chat-container');
    const messageEl = document.createElement('div');
    const timestamp = new Date().toISOString();
    
    messageEl.className = `message ${isUser ? 'user' : 'ai'} fade-in-up`;
    messageEl.innerHTML = `
        <div class="message-avatar">
            <i class="fas ${isUser ? 'fa-user' : 'fa-robot'}"></i>
        </div>
        <div class="message-content">
            <div class="message-text">${formatMessage(message)}</div>
            <div class="message-time">${formatTime(timestamp)}</div>
        </div>
    `;
    
    chatContainer.appendChild(messageEl);
    chatContainer.scrollTop = chatContainer.scrollHeight;
    
    // Save to storage
    saveChat(username, message, isUser);
}

function formatMessage(message) {
    // Convert URLs to links
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return message.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener">$1</a>')
                  .replace(/\n/g, '<br>');
}

function formatTime(timestamp) {
    return new Date(timestamp).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function showTypingIndicator() {
    const chatContainer = document.getElementById('chat-container');
    const typingEl = document.createElement('div');
    typingEl.className = 'message ai';
    typingEl.innerHTML = `
        <div class="message-avatar">
            <i class="fas fa-robot"></i>
        </div>
        <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    typingEl.id = 'typing-indicator';
    chatContainer.appendChild(typingEl);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTypingIndicator() {
    const typingEl = document.getElementById('typing-indicator');
    if (typingEl) {
        typingEl.remove();
    }
}

function loadChatHistory(username) {
    const chats = getChats(username);
    const chatContainer = document.getElementById('chat-container');
    
    if (chats.length === 0) {
        chatContainer.innerHTML = createWelcomeMessage();
    } else {
        chatContainer.innerHTML = '';
        chats.forEach(chat => {
            addMessageToChat(chat.message, chat.isUser, username);
        });
    }
}

function createWelcomeMessage() {
    return `
        <div class="welcome-message">
            <div class="eduai-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="welcome-text">
                <h3>Hello! I'm EduAI, your learning companion</h3>
                <p>I can help you with homework, answer questions, create stories, and much more. What would you like to learn today?</p>
                <div class="quick-actions">
                    <button class="quick-btn" data-prompt="Help me with math homework">Math Help</button>
                    <button class="quick-btn" data-prompt="Tell me a science fact">Science Facts</button>
                    <button class="quick-btn" data-prompt="Create a story about space">Story Time</button>
                    <button class="quick-btn" data-prompt="Quiz me on history">Take a Quiz</button>
                </div>
            </div>
        </div>
    `;
}

function exportChat(username) {
    const chatText = exportChatsToTxt(username);
    const blob = new Blob([chatText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `eduai-chat-${username}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotification('Chat exported successfully!', 'success');
}

function toggleVoiceInput(app) {
    // Voice input implementation would go here
    showNotification('Voice input feature coming soon!', 'info');
}
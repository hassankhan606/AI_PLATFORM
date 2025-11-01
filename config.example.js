// js/config.example.js
// EduAI Configuration File
// Copy this file to config.js and add your API keys

const EDUAI_CONFIG = {
    // OpenAI API Configuration (Optional)
    openai: {
        apiKey: '',
        model: 'gpt-3.5-turbo',
        maxTokens: 500,
        temperature: 0.7
    },
    
    // Hugging Face API Configuration (Optional)
    huggingface: {
        apiKey: 'your_huggingface_api_key_here',
        model: 'microsoft/DialoGPT-large'
    },
    
    // Unsplash API for Image Generation
    unsplash: {
        accessKey: '',
        secretKey: ''
    },
    
    // Pixabay API Alternative
    pixabay: {
        apiKey: ''
    },
    
    // NewsAPI for News Hub
    newsapi: {
        apiKey: ''
    },
    
    // CurrentsAPI Alternative
    currentsapi: {
        apiKey: ''
    },
    
    // Open Trivia DB for Quizzes
    opentdb: {
        baseUrl: 'https://opentdb.com/api.php'
    },
    
    // NumbersAPI for Fun Facts
    numbersapi: {
        baseUrl: 'http://numbersapi.com'
    },
    
    // Application Settings
    app: {
        name: 'EduAI',
        version: '1.0.0',
        maxChatHistory: 50,
        autoSave: true,
        offlineMode: true
    }
};

// Example usage:
/*
// For OpenAI chat
async function generateAIResponse(prompt) {
    if (!EDUAI_CONFIG.openai.apiKey || EDUAI_CONFIG.openai.apiKey === 'your_openai_api_key_here') {
        return generateFallbackResponse(prompt);
    }
    
    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${EDUAI_CONFIG.openai.apiKey}`
            },
            body: JSON.stringify({
                model: EDUAI_CONFIG.openai.model,
                messages: [{ role: 'user', content: prompt }],
                max_tokens: EDUAI_CONFIG.openai.maxTokens,
                temperature: EDUAI_CONFIG.openai.temperature
            })
        });
        
        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        console.error('OpenAI API error:', error);
        return generateFallbackResponse(prompt);
    }
}

// For Unsplash images
async function generateImage(prompt) {
    if (!EDUAI_CONFIG.unsplash.accessKey || EDUAI_CONFIG.unsplash.accessKey === 'your_unsplash_access_key_here') {
        return getFallbackImage(prompt);
    }
    
    try {
        const response = await fetch(`https://api.unsplash.com/photos/random?query=${encodeURIComponent(prompt)}&client_id=${EDUAI_CONFIG.unsplash.accessKey}`);
        const data = await response.json();
        return data.urls.regular;
    } catch (error) {
        console.error('Unsplash API error:', error);
        return getFallbackImage(prompt);
    }
}
*/

// Export for use in other modules
// window.EDUAI_CONFIG = EDUAI_CONFIG;
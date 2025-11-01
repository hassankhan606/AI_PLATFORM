// js/config.js - API Configuration
const EDUAI_CONFIG = {
    // OpenAI API (Optional - for enhanced chat)
    openai: {
        apiKey: '', // Add your OpenAI API key here
        model: 'gpt-3.5-turbo',
        maxTokens: 500,
        temperature: 0.7
    },
    
    // Free APIs that work without keys
    trivia: {
        baseUrl: 'https://opentdb.com/api.php'
    },
    
    numbers: {
        baseUrl: 'http://numbersapi.com'
    },
    
    // News API (Optional)
    news: {
        apiKey: '', // Add NewsAPI key if you have one
        baseUrl: 'https://newsapi.org/v2'
    },
    
    // Application Settings
    app: {
        name: 'EduAI',
        version: '1.0.0',
        offlineMode: true
    }
};

// Free API functions that work without keys
class FreeAPIs {
    static async getTriviaQuestions(category = 9, difficulty = 'easy') {
        try {
            const response = await fetch(
                `${EDUAI_CONFIG.trivia.baseUrl}?amount=5&category=${category}&difficulty=${difficulty}&type=multiple`
            );
            const data = await response.json();
            return data.results || [];
        } catch (error) {
            console.warn('Trivia API failed, using fallback:', error);
            return null;
        }
    }
    
    static async getMathFact() {
        try {
            const response = await fetch(`${EDUAI_CONFIG.numbers.baseUrl}/random/math?json`);
            const data = await response.json();
            return data.text;
        } catch (error) {
            console.warn('Numbers API failed:', error);
            return "Mathematics is the language of the universe.";
        }
    }
    
    static async getScienceFact() {
        try {
            const response = await fetch(`${EDUAI_CONFIG.numbers.baseUrl}/random/science?json`);
            const data = await response.json();
            return data.text;
        } catch (error) {
            console.warn('Science API failed:', error);
            return "Science helps us understand the world around us.";
        }
    }
}

// Export for use in other modules
window.EDUAI_CONFIG = EDUAI_CONFIG;
window.FreeAPIs = FreeAPIs;
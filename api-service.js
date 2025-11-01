// js/api-service.js
class ApiService {
    constructor() {
        this.config = window.EDUAI_CONFIG || {};
    }

    async getQuizQuestions(category, difficulty = 'easy', amount = 5) {
        try {
            // Use Open Trivia DB API
            const baseUrl = this.config.opentdb?.baseUrl || 'https://opentdb.com/api.php';
            const url = `${baseUrl}?amount=${amount}&category=${this.getCategoryId(category)}&difficulty=${difficulty}&type=multiple`;
            
            const response = await fetch(url);
z
            if (!response.ok) {
                throw new Error(`API request failed: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.response_code !== 0) {
                throw new Error('Failed to fetch questions');
            }
            
            return this.formatQuizQuestions(data.results);
            
        } catch (error) {
            console.error('Quiz API Error:', error);
            // Return fallback questions if API fails
            return this.getFallbackQuestions(category, amount);
        }
    }

    getCategoryId(category) {
        const categoryMap = {
            'math': 19, // Mathematics
            'science': 17, // Science & Nature
            'history': 23, // History
            'geography': 22, // Geography
            'general': 9 // General Knowledge
        };
        return categoryMap[category] || 9;
    }

    formatQuizQuestions(apiQuestions) {
        return apiQuestions.map(apiQuestion => {
            // Decode HTML entities
            const decodeHtml = (html) => {
                const txt = document.createElement('textarea');
                txt.innerHTML = html;
                return txt.value;
            };

            const options = [
                ...apiQuestion.incorrect_answers.map(decodeHtml),
                decodeHtml(apiQuestion.correct_answer)
            ].sort(() => Math.random() - 0.5);

            const correctIndex = options.indexOf(decodeHtml(apiQuestion.correct_answer));

            return {
                question: decodeHtml(apiQuestion.question),
                options: options,
                correct: correctIndex,
                explanation: `This question was about ${apiQuestion.category}.`
            };
        });
    }

    getFallbackQuestions(category, amount) {
        // Return questions from your existing hardcoded data as fallback
        const fallbackQuestions = {
            math: [
                {
                    question: "What is 15 × 4?",
                    options: ["45", "50", "60", "65"],
                    correct: 2,
                    explanation: "15 × 4 = 60"
                },
                {
                    question: "What is the area of a square with side length 5?",
                    options: ["20", "25", "30", "35"],
                    correct: 1,
                    explanation: "Area = side × side = 5 × 5 = 25"
                }
            ],
            science: [
                {
                    question: "Which planet is known as the Red Planet?",
                    options: ["Venus", "Mars", "Jupiter", "Saturn"],
                    correct: 1,
                    explanation: "Mars appears red due to iron oxide on its surface."
                }
            ],
            history: [
                {
                    question: "In which year did World War II end?",
                    options: ["1944", "1945", "1946", "1947"],
                    correct: 1,
                    explanation: "World War II ended in 1945."
                }
            ],
            geography: [
                {
                    question: "What is the largest ocean on Earth?",
                    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
                    correct: 3,
                    explanation: "The Pacific Ocean is the largest and deepest ocean."
                }
            ],
            general: [
                {
                    question: "How many colors are in a rainbow?",
                    options: ["5", "6", "7", "8"],
                    correct: 2,
                    explanation: "Rainbows have 7 colors: red, orange, yellow, green, blue, indigo, violet."
                }
            ]
        };

        const questions = fallbackQuestions[category] || fallbackQuestions.general;
        return [...questions].sort(() => Math.random() - 0.5).slice(0, amount);
    }

    async getNewsArticles(category = 'general', pageSize = 10) {
        try {
            // Try NewsAPI first
            if (this.config.newsapi?.apiKey && this.config.newsapi.apiKey !== '') {
                const response = await fetch(
                    `https://newsapi.org/v2/top-headlines?category=${category}&pageSize=${pageSize}&apiKey=${this.config.newsapi.apiKey}`
                );
                
                if (response.ok) {
                    const data = await response.json();
                    return data.articles.map(article => ({
                        title: article.title,
                        description: article.description,
                        url: article.url,
                        image: article.urlToImage,
                        publishedAt: article.publishedAt,
                        source: article.source?.name
                    }));
                }
            }

            // Fallback to CurrentsAPI
            if (this.config.currentsapi?.apiKey && this.config.currentsapi.apiKey !== '') {
                const response = await fetch(
                    `https://api.currentsapi.services/v1/latest-news?category=${category}&language=en&apiKey=${this.config.currentsapi.apiKey}`
                );
                
                if (response.ok) {
                    const data = await response.json();
                    return data.news.map(article => ({
                        title: article.title,
                        description: article.description,
                        url: article.url,
                        image: article.image,
                        publishedAt: article.published,
                        source: article.author
                    }));
                }
            }

            throw new Error('No working news API available');

        } catch (error) {
            console.error('News API Error:', error);
            return this.getFallbackNews();
        }
    }

    getFallbackNews() {
        // Return some educational news as fallback
        return [
            {
                title: "The Importance of STEM Education",
                description: "STEM education continues to be crucial for preparing students for future careers in technology and innovation.",
                url: "#",
                image: "",
                publishedAt: new Date().toISOString(),
                source: "EduAI News"
            },
            {
                title: "New Learning Techniques Show Promise",
                description: "Recent studies show that interactive learning improves knowledge retention by up to 60%.",
                url: "#",
                image: "",
                publishedAt: new Date().toISOString(),
                source: "Education Today"
            }
        ];
    }

    async generateAIChatResponse(prompt) {
        try {
            if (!this.config.openai?.apiKey || this.config.openai.apiKey === '') {
                return this.generateFallbackResponse(prompt);
            }

            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.config.openai.apiKey}`
                },
                body: JSON.stringify({
                    model: this.config.openai.model,
                    messages: [{ role: 'user', content: prompt }],
                    max_tokens: this.config.openai.maxTokens,
                    temperature: this.config.openai.temperature
                })
            });

            if (!response.ok) {
                throw new Error(`OpenAI API error: ${response.status}`);
            }

            const data = await response.json();
            return data.choices[0].message.content;

        } catch (error) {
            console.error('AI Chat Error:', error);
            return this.generateFallbackResponse(prompt);
        }
    }

    generateFallbackResponse(prompt) {
        // Simple fallback responses for when API is not available
        const responses = [
            "That's an interesting question! While I'm currently in offline mode, I'd recommend checking reliable educational resources for more detailed information.",
            "Great question! For the most accurate and up-to-date information, I suggest consulting educational websites or your teacher.",
            "I'd love to help with that! When online features are available, I can provide more comprehensive answers to such questions."
        ];
        return responses[Math.floor(Math.random() * responses.length)];
    }
}

// Create global instance
window.apiService = new ApiService();

export default ApiService;
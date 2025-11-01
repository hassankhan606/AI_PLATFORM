// js/quiz.js - MODIFIED VERSION
import { showNotification, createConfetti } from './ui-helpers.js';

const QUIZ_CATEGORIES = {
    math: { name: 'Mathematics', icon: 'calculator', color: '#e74c3c' },
    science: { name: 'Science', icon: 'flask', color: '#3498db' },
    history: { name: 'History', icon: 'monument', color: '#e67e22' },
    geography: { name: 'Geography', icon: 'globe-americas', color: '#27ae60' },
    general: { name: 'General Knowledge', icon: 'brain', color: '#34495e' }
};

let currentQuiz = null;

export function initQuiz(app) {
    console.log('Initializing Quiz section...');
    initializeQuizHandlers();
}

function initializeQuizHandlers() {
    const categoryCards = document.querySelectorAll('.category-card');
    const nextButton = document.getElementById('next-question');
    const restartButton = document.getElementById('restart-quiz');
    const newQuizButton = document.getElementById('new-quiz');
    
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.getAttribute('data-category');
            startQuiz(category);
        });
    });
    
    if (nextButton) nextButton.addEventListener('click', showNextQuestion);
    if (restartButton) restartButton.addEventListener('click', () => startQuiz(currentQuiz.category));
    if (newQuizButton) newQuizButton.addEventListener('click', showCategorySelection);
}

async function startQuiz(category) {
    try {
        showLoadingState(true);
        
        // Get questions from API
        const questions = await window.apiService.getQuizQuestions(category, 'easy', 5);
        
        currentQuiz = {
            category,
            questions: questions,
            currentQuestionIndex: 0,
            score: 0,
            userAnswers: []
        };
        
        showCategorySelection(false);
        showQuizGame(true);
        showResults(false);
        showLoadingState(false);
        
        showQuestion(0);
        
    } catch (error) {
        console.error('Failed to start quiz:', error);
        showNotification('Failed to load quiz questions. Using offline questions.', 'warning');
        showLoadingState(false);
        // Fallback to original startQuiz logic if needed
        startQuizFallback(category);
    }
}

function startQuizFallback(category) {
    // Original hardcoded logic as fallback
    const fallbackQuestions = {
        math: [
            {
                question: "What is 15 × 4?",
                options: ["45", "50", "60", "65"],
                correct: 2,
                explanation: "15 × 4 = 60"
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
    const quizQuestions = [...questions].sort(() => Math.random() - 0.5).slice(0, 5);
    
    currentQuiz = {
        category,
        questions: quizQuestions,
        currentQuestionIndex: 0,
        score: 0,
        userAnswers: []
    };
    
    showCategorySelection(false);
    showQuizGame(true);
    showResults(false);
    
    showQuestion(0);
}

function showQuestion(index) {
    const question = currentQuiz.questions[index];
    const questionText = document.getElementById('question-text');
    const optionsContainer = document.getElementById('options-container');
    const currentQuestionEl = document.getElementById('current-question');
    const totalQuestionsEl = document.getElementById('total-questions');
    const progressFill = document.getElementById('quiz-progress');
    const nextButton = document.getElementById('next-question');
    
    if (!questionText || !optionsContainer) return;
    
    currentQuestionEl.textContent = index + 1;
    totalQuestionsEl.textContent = currentQuiz.questions.length;
    
    // Update progress bar
    const progress = ((index) / currentQuiz.questions.length) * 100;
    progressFill.style.width = `${progress}%`;
    
    questionText.textContent = question.question;
    
    optionsContainer.innerHTML = question.options.map((option, optionIndex) => `
        <div class="option-card" data-option="${optionIndex}">
            <div class="option-letter">${String.fromCharCode(65 + optionIndex)}</div>
            <div class="option-text">${option}</div>
        </div>
    `).join('');
    
    nextButton.classList.add('hidden');
    
    // Add click handlers to options
    const optionCards = document.querySelectorAll('.option-card');
    optionCards.forEach(card => {
        card.addEventListener('click', () => selectOption(card, question.correct));
    });
}

function selectOption(selectedCard, correctIndex) {
    const optionCards = document.querySelectorAll('.option-card');
    const selectedIndex = parseInt(selectedCard.getAttribute('data-option'));
    const nextButton = document.getElementById('next-question');
    
    // Disable all options
    optionCards.forEach(card => {
        card.style.pointerEvents = 'none';
    });
    
    // Show correct/incorrect states
    optionCards.forEach((card, index) => {
        if (index === correctIndex) {
            card.classList.add('correct');
        } else if (index === selectedIndex && index !== correctIndex) {
            card.classList.add('incorrect');
        }
    });
    
    // Update score
    if (selectedIndex === correctIndex) {
        currentQuiz.score++;
        showNotification('Correct! 🎉', 'success');
    } else {
        showNotification(`Incorrect. The correct answer was ${String.fromCharCode(65 + correctIndex)}`, 'error');
    }
    
    currentQuiz.userAnswers.push(selectedIndex);
    nextButton.classList.remove('hidden');
}

function showNextQuestion() {
    currentQuiz.currentQuestionIndex++;
    
    if (currentQuiz.currentQuestionIndex < currentQuiz.questions.length) {
        showQuestion(currentQuiz.currentQuestionIndex);
    } else {
        showResults();
    }
}

function showResults() {
    const finalScoreEl = document.getElementById('final-score');
    const totalScoreEl = document.getElementById('total-score');
    const resultsMessageEl = document.getElementById('results-message');
    
    finalScoreEl.textContent = currentQuiz.score;
    totalScoreEl.textContent = currentQuiz.questions.length;
    
    const percentage = (currentQuiz.score / currentQuiz.questions.length) * 100;
    
    if (percentage >= 80) {
        resultsMessageEl.textContent = "Excellent work! You're a superstar! 🌟";
        createConfetti();
    } else if (percentage >= 60) {
        resultsMessageEl.textContent = "Great job! You're doing well! 👍";
    } else {
        resultsMessageEl.textContent = "Keep practicing! You'll get better! 📚";
    }
    
    showQuizGame(false);
    showResults(true);
}

function showCategorySelection(show = true) {
    const categories = document.querySelector('.quiz-categories');
    if (categories) categories.classList.toggle('hidden', !show);
}

function showQuizGame(show = true) {
    const game = document.querySelector('.quiz-game');
    if (game) game.classList.toggle('hidden', !show);
}

function showResults(show = true) {
    const results = document.querySelector('.quiz-results');
    if (results) results.classList.toggle('hidden', !show);
}

function showLoadingState(show = true) {
    let loadingEl = document.getElementById('quiz-loading');
    
    if (!loadingEl && show) {
        loadingEl = document.createElement('div');
        loadingEl.id = 'quiz-loading';
        loadingEl.className = 'loading-state';
        loadingEl.innerHTML = `
            <div class="loading-spinner"></div>
            <p>Loading quiz questions...</p>
        `;
        document.querySelector('.quiz-game').appendChild(loadingEl);
    }
    
    if (loadingEl) {
        loadingEl.style.display = show ? 'flex' : 'none';
    }
    
    // Disable/enable category cards during loading
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.style.pointerEvents = show ? 'none' : 'all';
        card.style.opacity = show ? '0.6' : '1';
    });
}
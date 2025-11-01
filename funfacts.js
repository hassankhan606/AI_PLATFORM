// js/funfacts.js
import { showNotification } from './ui-helpers.js';
import { API_CONFIG } from './api-config.js';

// Keep fallback facts for offline mode
const FALLBACK_FACTS = {
    math: [
        "The number 0.999... (repeating) is exactly equal to 1.",
        "A 'jiffy' is an actual unit of time: 1/100th of a second.",
        "There are more possible iterations of a game of chess than there are atoms in the known universe."
    ],
    science: [
        "A teaspoon of neutron star would weigh about 6 billion tons.",
        "Light takes 8 minutes and 20 seconds to travel from the Sun to Earth.",
        "There are more atoms in a single glass of water than glasses of water in all the oceans on Earth."
    ],
    animals: [
        "Octopuses have three hearts and blue blood.",
        "A group of flamingos is called a 'flamboyance'.",
        "Butterflies taste with their feet."
    ],
    space: [
        "One day on Venus is longer than one year on Earth.",
        "There is a planet made of diamonds twice the size of Earth.",
        "The footprints on the Moon will be there for 100 million years."
    ],
    history: [
        "The shortest war in history was between Britain and Zanzibar in 1896. Zanzibar surrendered after 38 minutes.",
        "Ancient Romans used urine as mouthwash.",
        "Cleopatra lived closer in time to the Moon landing than to the construction of the Great Pyramid."
    ]
};

export function initFunFacts(app) {
    const funfactsSection = document.getElementById('funfacts-section');
    
    funfactsSection.innerHTML = `
        <div class="funfacts-container">
            <div class="funfacts-header">
                <h2>Fun Facts</h2>
                <p>Discover amazing facts from around the world!</p>
            </div>
            
            <div class="facts-categories">
                <h3>Choose a Category</h3>
                <div class="category-buttons">
                    <button class="fact-category-btn active" data-category="random">
                        <i class="fas fa-random"></i> Random
                    </button>
                    <button class="fact-category-btn" data-category="math">
                        <i class="fas fa-calculator"></i> Math
                    </button>
                    <button class="fact-category-btn" data-category="science">
                        <i class="fas fa-flask"></i> Science
                    </button>
                    <button class="fact-category-btn" data-category="animals">
                        <i class="fas fa-paw"></i> Animals
                    </button>
                    <button class="fact-category-btn" data-category="space">
                        <i class="fas fa-rocket"></i> Space
                    </button>
                    <button class="fact-category-btn" data-category="history">
                        <i class="fas fa-landmark"></i> History
                    </button>
                </div>
            </div>
            
            <div class="fact-display">
                <div class="fact-card">
                    <div class="fact-icon">
                        <i class="fas fa-lightbulb"></i>
                    </div>
                    <div class="fact-content">
                        <h3 id="fact-category-name">Did You Know?</h3>
                        <p id="fact-text">Click a category to see a fun fact!</p>
                    </div>
                    <div class="fact-actions">
                        <button id="new-fact" class="fact-btn">
                            <i class="fas fa-sync"></i> New Fact
                        </button>
                        <button id="save-fact" class="fact-btn">
                            <i class="fas fa-bookmark"></i> Save
                        </button>
                        <button id="share-fact" class="fact-btn">
                            <i class="fas fa-share"></i> Share
                        </button>
                    </div>
                </div>
            </div>
            
            <div class="saved-facts">
                <h3>Saved Facts</h3>
                <div class="saved-facts-list" id="saved-facts-list">
                    <p class="no-facts">No saved facts yet. Start exploring!</p>
                </div>
            </div>
        </div>
    `;
    
    initializeFunFactsHandlers(app);
    loadSavedFacts(app.currentUser);
}

function initializeFunFactsHandlers(app) {
    const categoryButtons = document.querySelectorAll('.fact-category-btn');
    const newFactButton = document.getElementById('new-fact');
    const saveFactButton = document.getElementById('save-fact');
    const shareFactButton = document.getElementById('share-fact');
    
    let currentCategory = 'random';
    let currentFact = '';
    
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.getAttribute('data-category');
            setCategory(category);
            
            categoryButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            showRandomFact(category, app);
        });
    });
    
    newFactButton.addEventListener('click', () => {
        showRandomFact(currentCategory, app);
    });
    
    saveFactButton.addEventListener('click', () => {
        saveCurrentFact(app);
    });
    
    shareFactButton.addEventListener('click', () => {
        shareCurrentFact();
    });
}

function setCategory(category) {
    currentCategory = category;
    const categoryName = document.getElementById('fact-category-name');
    
    const categoryNames = {
        random: 'Did You Know?',
        math: 'Math Fact',
        science: 'Science Fact', 
        animals: 'Animal Fact',
        space: 'Space Fact',
        history: 'History Fact'
    };
    
    categoryName.textContent = categoryNames[category] || 'Fun Fact';
}

async function showRandomFact(category, app) {
    const factText = document.getElementById('fact-text');
    
    // Show loading state
    factText.textContent = 'Loading amazing fact...';
    factText.style.opacity = '0.7';
    
    try {
        // Try to get fact from API
        const response = await API_CONFIG.get('/facts', {
            category: category,
            age: app.userAge || 12
        });
        
        currentFact = response.fact;
        factText.textContent = currentFact;
        factText.style.opacity = '1';
        
        // Add animation
        factText.style.animation = 'none';
        setTimeout(() => {
            factText.style.animation = 'fadeIn 0.5s ease';
        }, 10);
        
    } catch (error) {
        console.error('Failed to fetch fact:', error);
        
        // Use fallback facts
        let facts = [];
        
        if (category === 'random') {
            // Combine all facts
            Object.values(FALLBACK_FACTS).forEach(categoryFacts => {
                facts = facts.concat(categoryFacts);
            });
        } else {
            facts = FALLBACK_FACTS[category] || [];
        }
        
        if (facts.length === 0) {
            currentFact = 'No facts available for this category.';
        } else {
            currentFact = facts[Math.floor(Math.random() * facts.length)];
        }
        
        factText.textContent = currentFact;
        factText.style.opacity = '1';
        
        showNotification('Using offline facts. Connect for fresh content!', 'warning');
    }
}

// REST OF THE FILE REMAINS EXACTLY THE SAME (no changes below this line)
function saveCurrentFact(app) {
    if (!currentFact) {
        showNotification('No fact to save', 'error');
        return;
    }
    
    const savedFacts = JSON.parse(localStorage.getItem('eduai_savedFacts') || '{}');
    if (!savedFacts[app.currentUser]) {
        savedFacts[app.currentUser] = [];
    }
    
    // Check if fact is already saved
    if (savedFacts[app.currentUser].some(fact => fact.text === currentFact)) {
        showNotification('Fact already saved', 'info');
        return;
    }
    
    const factData = {
        id: Date.now().toString(),
        text: currentFact,
        category: currentCategory,
        savedAt: new Date().toISOString()
    };
    
    savedFacts[app.currentUser].push(factData);
    localStorage.setItem('eduai_savedFacts', JSON.stringify(savedFacts));
    
    showNotification('Fact saved!', 'success');
    loadSavedFacts(app.currentUser);
}

function shareCurrentFact() {
    if (!currentFact) {
        showNotification('No fact to share', 'error');
        return;
    }
    
    if (navigator.share) {
        navigator.share({
            title: 'EduAI Fun Fact',
            text: currentFact,
            url: window.location.href
        }).catch(() => {
            copyFactToClipboard();
        });
    } else {
        copyFactToClipboard();
    }
}

function copyFactToClipboard() {
    navigator.clipboard.writeText(currentFact).then(() => {
        showNotification('Fact copied to clipboard!', 'success');
    }).catch(() => {
        showNotification('Failed to copy fact', 'error');
    });
}

function loadSavedFacts(username) {
    const savedFacts = JSON.parse(localStorage.getItem('eduai_savedFacts') || '{}');
    const userFacts = savedFacts[username] || [];
    const savedList = document.getElementById('saved-facts-list');
    
    if (userFacts.length === 0) {
        savedList.innerHTML = '<p class="no-facts">No saved facts yet. Start exploring!</p>';
        return;
    }
    
    savedList.innerHTML = userFacts.slice(-10).reverse().map(fact => `
        <div class="saved-fact-item">
            <div class="fact-content">
                <p>${fact.text}</p>
                <small>${new Date(fact.savedAt).toLocaleDateString()} • ${fact.category}</small>
            </div>
            <button class="delete-fact" data-id="${fact.id}">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
    
    // Add delete handlers
    const deleteButtons = document.querySelectorAll('.delete-fact');
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const factId = btn.getAttribute('data-id');
            deleteSavedFact(username, factId);
        });
    });
}

function deleteSavedFact(username, factId) {
    const savedFacts = JSON.parse(localStorage.getItem('eduai_savedFacts') || '{}');
    if (savedFacts[username]) {
        savedFacts[username] = savedFacts[username].filter(fact => fact.id !== factId);
        localStorage.setItem('eduai_savedFacts', JSON.stringify(savedFacts));
        loadSavedFacts(username);
        showNotification('Fact removed', 'info');
    }
}
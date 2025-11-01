// js/story.js
import { showNotification } from './ui-helpers.js';

const STORY_TEMPLATES = [
    {
        title: "Adventure Story",
        prompt: "Write an exciting adventure story about a brave hero on a quest.",
        genre: "adventure"
    },
    {
        title: "Mystery Story", 
        prompt: "Create a mysterious story about a detective solving a strange case.",
        genre: "mystery"
    },
    {
        title: "Science Fiction",
        prompt: "Write a science fiction story set in the future with amazing technology.",
        genre: "scifi"
    }
];

export function initStory(app) {
    console.log('Initializing Story section...');
    initializeStoryHandlers();
}

function initializeStoryHandlers() {
    const templateButtons = document.querySelectorAll('.use-template');
    const backButton = document.getElementById('back-to-templates');
    const generateButton = document.getElementById('generate-story');
    const regenerateButton = document.getElementById('regenerate-story');
    const saveButton = document.getElementById('save-story');
    
    templateButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const templateCard = e.target.closest('.template-card');
            const genre = templateCard.getAttribute('data-genre');
            const template = STORY_TEMPLATES.find(t => t.genre === genre);
            
            document.querySelector('.story-templates').classList.add('hidden');
            document.querySelector('.story-creator').classList.remove('hidden');
            
            document.getElementById('story-title').textContent = template.title;
            document.getElementById('story-prompt').value = template.prompt;
        });
    });
    
    backButton.addEventListener('click', () => {
        document.querySelector('.story-templates').classList.remove('hidden');
        document.querySelector('.story-creator').classList.add('hidden');
        document.querySelector('.story-output').classList.add('hidden');
    });
    
    generateButton.addEventListener('click', generateStory);
    if (regenerateButton) regenerateButton.addEventListener('click', generateStory);
    if (saveButton) saveButton.addEventListener('click', () => {
        showNotification('Story saved successfully!', 'success');
    });
}

function generateStory() {
    const prompt = document.getElementById('story-prompt').value;
    
    if (!prompt.trim()) {
        showNotification('Please enter a story prompt', 'error');
        return;
    }
    
    document.querySelector('.story-output').classList.remove('hidden');
    const storyContent = document.getElementById('story-content');
    
    storyContent.innerHTML = `
        <div class="loading-story">
            <div class="loading-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
            <p>Creating your amazing story...</p>
        </div>
    `;
    
    // Simulate AI story generation
    setTimeout(() => {
        const stories = {
            adventure: `Once upon a time, a brave adventurer named Alex embarked on an epic quest to find the legendary Crystal of Wisdom. The journey took Alex through enchanted forests and across treacherous mountains. Along the way, Alex encountered magical creatures and solved ancient riddles. After many challenges, Alex found the crystal and returned home as a hero, using its wisdom to help the kingdom prosper.`,
            
            mystery: `Detective Miller arrived in the quiet town of Ravenswood to investigate the strange disappearance of the town's oldest artifact. Everyone in town seemed to be hiding something. As clues emerged, a shocking truth was revealed that would change the town forever.`,
            
            scifi: `In the year 2247, cadet Kaelen discovered an alien signal from Jupiter's moon Europa. The signal contained technology that could revolutionize space travel. But the United Earth Government wanted to weaponize it, forcing Kaelen to make a difficult choice that would determine humanity's future.`
        };
        
        const genre = prompt.toLowerCase().includes('adventure') ? 'adventure' :
                     prompt.toLowerCase().includes('mystery') ? 'mystery' :
                     prompt.toLowerCase().includes('sci') ? 'scifi' : 'adventure';
        
        storyContent.innerHTML = `
            <div class="story-text">
                <p>${stories[genre]}</p>
                <p><strong>Prompt used:</strong> "${prompt}"</p>
            </div>
        `;
        
        showNotification('Story generated successfully!', 'success');
    }, 2000);
}
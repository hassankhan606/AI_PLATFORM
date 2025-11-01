// js/imagegen.js
import { showNotification } from './ui-helpers.js';
import { API_CONFIG } from './api-config.js';

const IMAGE_CATEGORIES = {
    animals: {
        name: "Animals",
        keywords: ["lion", "elephant", "dolphin", "eagle", "panda", "tiger"],
        icon: "paw"
    },
    nature: {
        name: "Nature", 
        keywords: ["mountain", "forest", "ocean", "waterfall", "sunset", "flowers"],
        icon: "tree"
    },
    space: {
        name: "Space",
        keywords: ["galaxy", "planet", "nebula", "astronaut", "rocket", "stars"],
        icon: "rocket"
    },
    art: {
        name: "Art",
        keywords: ["painting", "sculpture", "digital art", "colorful", "abstract", "creative"],
        icon: "palette"
    }
};

// Enhanced sample images with Unsplash
const SAMPLE_IMAGES = {
    animals: [
        "https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=400&h=400&fit=crop",  // Lion
        "https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=400&h=400&fit=crop",  // Elephant
        "https://images.unsplash.com/photo-1568145675395-66a6558c449e?w=400&h=400&fit=crop"   // Dolphin
    ],
    nature: [
        "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop",  // Mountain
        "https://images.unsplash.com/photo-1448375240586-882707db888b?w=400&h=400&fit=crop",  // Forest
        "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=400&h=400&fit=crop"   // Ocean
    ],
    space: [
        "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=400&h=400&fit=crop",  // Galaxy
        "https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=400&h=400&fit=crop",  // Planet
        "https://images.unsplash.com/photo-1465101162946-4377e57745c3?w=400&h=400&fit=crop"   // Nebula
    ],
    art: [
        "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&h=400&fit=crop",  // Painting
        "https://images.unsplash.com/photo-1563089145-599997674d42?w=400&h=400&fit=crop",     // Sculpture
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400&h=400&fit=crop"      // Digital Art
    ]
};

export function initImageGen(app) {
    const imagegenSection = document.getElementById('imagegen-section');
    
    imagegenSection.innerHTML = `
        <div class="imagegen-container">
            <div class="imagegen-header">
                <h2>Image Creator</h2>
                <p>Generate amazing images using AI or explore sample galleries</p>
            </div>
            
            <div class="imagegen-tabs">
                <button class="imagegen-tab active" data-tab="generate">
                    <i class="fas fa-robot"></i> AI Generate
                </button>
                <button class="imagegen-tab" data-tab="gallery">
                    <i class="fas fa-images"></i> Sample Gallery
                </button>
            </div>
            
            <div class="tab-content">
                <!-- Generate Tab -->
                <div class="tab-pane active" id="generate-tab">
                    <div class="prompt-input">
                        <label for="image-prompt">Describe what you want to create:</label>
                        <textarea id="image-prompt" placeholder="A majestic dragon flying over a medieval castle at sunset..." rows="3"></textarea>
                        <div class="prompt-suggestions">
                            <span>Try:</span>
                            <button class="suggestion-btn" data-prompt="A friendly robot teaching children in a colorful classroom">Robot Teacher</button>
                            <button class="suggestion-btn" data-prompt="A magical forest with glowing plants and fairies">Magic Forest</button>
                            <button class="suggestion-btn" data-prompt="A spaceship landing on an alien planet with two moons">Alien Planet</button>
                        </div>
                    </div>
                    
                    <div class="style-options">
                        <h4>Style Options</h4>
                        <div class="style-buttons">
                            <button class="style-btn active" data-style="realistic">Realistic</button>
                            <button class="style-btn" data-style="cartoon">Cartoon</button>
                            <button class="style-btn" data-style="painting">Painting</button>
                            <button class="style-btn" data-style="fantasy">Fantasy</button>
                        </div>
                    </div>
                    
                    <div class="generate-actions">
                        <button id="generate-image" class="generate-btn primary">
                            <i class="fas fa-magic"></i> Generate Image
                        </button>
                        <button id="clear-prompt" class="generate-btn">
                            <i class="fas fa-eraser"></i> Clear
                        </button>
                    </div>
                    
                    <div class="generation-results">
                        <div class="loading-generation hidden">
                            <div class="loading-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                            <p>Creating your image... This may take a moment.</p>
                        </div>
                        
                        <div class="generated-images" id="generated-images">
                            <p class="no-images">Your generated images will appear here</p>
                        </div>
                    </div>
                </div>
                
                <!-- Gallery Tab -->
                <div class="tab-pane" id="gallery-tab">
                    <div class="gallery-categories">
                        <h4>Browse Categories</h4>
                        <div class="category-filters">
                            ${Object.entries(IMAGE_CATEGORIES).map(([key, category]) => `
                                <button class="category-filter ${key === 'animals' ? 'active' : ''}" data-category="${key}">
                                    <i class="fas fa-${category.icon}"></i>
                                    ${category.name}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                    
                    <div class="gallery-images">
                        <div class="images-grid" id="gallery-images">
                            <!-- Images will be loaded here -->
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="saved-images">
                <h3>Your Generated Images</h3>
                <div class="saved-grid" id="saved-images">
                    <p class="no-saved">No saved images yet. Start creating!</p>
                </div>
            </div>
        </div>
    `;
    
    initializeImageGenHandlers(app);
    loadGallery('animals');
    loadSavedImages(app.currentUser);
}

function initializeImageGenHandlers(app) {
    const tabs = document.querySelectorAll('.imagegen-tab');
    const suggestionButtons = document.querySelectorAll('.suggestion-btn');
    const styleButtons = document.querySelectorAll('.style-btn');
    const generateButton = document.getElementById('generate-image');
    const clearButton = document.getElementById('clear-prompt');
    const categoryFilters = document.querySelectorAll('.category-filter');
    
    let currentStyle = 'realistic';
    let currentCategory = 'animals';
    
    // Tab switching
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.getAttribute('data-tab');
            
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            document.querySelectorAll('.tab-pane').forEach(pane => {
                pane.classList.remove('active');
            });
            document.getElementById(`${tabName}-tab`).classList.add('active');
        });
    });
    
    // Prompt suggestions
    suggestionButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const prompt = btn.getAttribute('data-prompt');
            document.getElementById('image-prompt').value = prompt;
        });
    });
    
    // Style selection
    styleButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            styleButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentStyle = btn.getAttribute('data-style');
        });
    });
    
    // Generate image
    generateButton.addEventListener('click', () => {
        generateImage(app);
    });
    
    // Clear prompt
    clearButton.addEventListener('click', () => {
        document.getElementById('image-prompt').value = '';
    });
    
    // Gallery category filters
    categoryFilters.forEach(filter => {
        filter.addEventListener('click', () => {
            const category = filter.getAttribute('data-category');
            
            categoryFilters.forEach(f => f.classList.remove('active'));
            filter.classList.add('active');
            
            loadGallery(category);
            currentCategory = category;
        });
    });
}

async function generateImage(app) {
    const prompt = document.getElementById('image-prompt').value.trim();
    const loadingElement = document.querySelector('.loading-generation');
    const resultsElement = document.getElementById('generated-images');
    
    if (!prompt) {
        showNotification('Please enter a description for your image', 'error');
        return;
    }
    
    // Show loading state
    loadingElement.classList.remove('hidden');
    resultsElement.innerHTML = '';
    
    try {
        // Generate image using API
        const response = await API_CONFIG.post('/generate-image', {
            prompt: prompt,
            style: currentStyle
        });
        
        loadingElement.classList.add('hidden');
        
        if (response.success && response.image_url) {
            displayGeneratedImage(response.image_url, prompt, currentStyle, app);
            showNotification('Image generated successfully!', 'success');
        } else {
            throw new Error('Image generation failed');
        }
        
    } catch (error) {
        console.error('Image generation error:', error);
        loadingElement.classList.add('hidden');
        
        // Use placeholder as fallback
        const placeholderUrl = `https://via.placeholder.com/512/4f6dff/ffffff?text=${encodeURIComponent(prompt.substring(0, 30))}`;
        displayGeneratedImage(placeholderUrl, prompt, currentStyle, app);
        showNotification('Using placeholder. Connect for AI image generation!', 'warning');
    }
}

function displayGeneratedImage(imageUrl, prompt, style, app) {
    const resultsElement = document.getElementById('generated-images');
    
    const imageElement = document.createElement('div');
    imageElement.className = 'generated-image-item';
    imageElement.innerHTML = `
        <div class="image-container">
            <img src="${imageUrl}" alt="${prompt}" onerror="this.src='https://via.placeholder.com/512/4f6dff/ffffff?text=Image+Error'">
            <div class="image-overlay">
                <button class="image-action save-image" title="Save Image">
                    <i class="fas fa-save"></i>
                </button>
                <button class="image-action download-image" title="Download">
                    <i class="fas fa-download"></i>
                </button>
            </div>
        </div>
        <div class="image-info">
            <p class="image-prompt">${prompt}</p>
            <small>Style: ${style}</small>
        </div>
    `;
    
    resultsElement.innerHTML = '';
    resultsElement.appendChild(imageElement);
    
    // Add event listeners for the new image
    const saveButton = imageElement.querySelector('.save-image');
    const downloadButton = imageElement.querySelector('.download-image');
    
    saveButton.addEventListener('click', () => {
        saveGeneratedImage(app, prompt, imageUrl, style);
    });
    
    downloadButton.addEventListener('click', () => {
        downloadImage(imageUrl, prompt);
    });
}

// REST OF THE FILE REMAINS EXACTLY THE SAME (no changes below this line)
function loadGallery(category) {
    const galleryImages = document.getElementById('gallery-images');
    const sampleImages = SAMPLE_IMAGES[category] || [];
    
    if (sampleImages.length === 0) {
        galleryImages.innerHTML = '<p class="no-images">No images available for this category.</p>';
        return;
    }
    
    galleryImages.innerHTML = sampleImages.map(imageUrl => `
        <div class="gallery-image-item">
            <div class="image-container">
                <img src="${imageUrl}" alt="${IMAGE_CATEGORIES[category].name}" onerror="this.src='https://via.placeholder.com/400/4f6dff/ffffff?text=Image+Error'">
                <div class="image-overlay">
                    <button class="image-action download-image" title="Download">
                        <i class="fas fa-download"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    // Add download handlers
    const downloadButtons = document.querySelectorAll('.gallery-image-item .download-image');
    downloadButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            const imageUrl = sampleImages[index];
            downloadImage(imageUrl, `${IMAGE_CATEGORIES[category].name} ${index + 1}`);
        });
    });
}

function saveGeneratedImage(app, prompt, imageUrl, style) {
    const savedImages = JSON.parse(localStorage.getItem('eduai_generatedImages') || '{}');
    if (!savedImages[app.currentUser]) {
        savedImages[app.currentUser] = [];
    }
    
    const imageData = {
        id: Date.now().toString(),
        prompt: prompt,
        imageUrl: imageUrl,
        style: style,
        created: new Date().toISOString()
    };
    
    savedImages[app.currentUser].push(imageData);
    localStorage.setItem('eduai_generatedImages', JSON.stringify(savedImages));
    
    showNotification('Image saved to your collection!', 'success');
    loadSavedImages(app.currentUser);
}

function downloadImage(imageUrl, filename) {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `eduai-${filename.replace(/\s+/g, '-').toLowerCase()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showNotification('Image downloaded!', 'success');
}

function loadSavedImages(username) {
    const savedImages = JSON.parse(localStorage.getItem('eduai_generatedImages') || '{}');
    const userImages = savedImages[username] || [];
    const savedGrid = document.getElementById('saved-images');
    
    if (userImages.length === 0) {
        savedGrid.innerHTML = '<p class="no-saved">No saved images yet. Start creating!</p>';
        return;
    }
    
    savedGrid.innerHTML = userImages.slice(-6).reverse().map(image => `
        <div class="saved-image-item">
            <div class="image-container">
                <img src="${image.imageUrl}" alt="${image.prompt}" onerror="this.src='https://via.placeholder.com/200/4f6dff/ffffff?text=Image+Error'">
                <div class="image-overlay">
                    <button class="image-action download-image" title="Download">
                        <i class="fas fa-download"></i>
                    </button>
                    <button class="image-action delete-image" data-id="${image.id}" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="image-info">
                <p class="image-prompt">${image.prompt.substring(0, 50)}${image.prompt.length > 50 ? '...' : ''}</p>
                <small>${image.style} • ${new Date(image.created).toLocaleDateString()}</small>
            </div>
        </div>
    `).join('');
    
    // Add event listeners
    const downloadButtons = document.querySelectorAll('.saved-image-item .download-image');
    const deleteButtons = document.querySelectorAll('.saved-image-item .delete-image');
    
    downloadButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            const image = userImages[userImages.length - 1 - index];
            downloadImage(image.imageUrl, image.prompt);
        });
    });
    
    deleteButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const imageId = btn.getAttribute('data-id');
            deleteSavedImage(username, imageId);
        });
    });
}

function deleteSavedImage(username, imageId) {
    const savedImages = JSON.parse(localStorage.getItem('eduai_generatedImages') || '{}');
    if (savedImages[username]) {
        savedImages[username] = savedImages[username].filter(img => img.id !== imageId);
        localStorage.setItem('eduai_generatedImages', JSON.stringify(savedImages));
        loadSavedImages(username);
        showNotification('Image deleted', 'info');
    }
}
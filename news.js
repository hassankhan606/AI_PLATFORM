// js/news.js - MODIFIED VERSION
import { showNotification } from './ui-helpers.js';

// Enhanced fallback news data
const FALLBACK_NEWS = {
    education: [
        {
            title: "Interactive Learning Platforms Show Remarkable Student Engagement",
            summary: "New research indicates that students using AI-powered educational tools demonstrate 45% higher engagement rates and improved knowledge retention.",
            source: "Education Today",
            date: new Date().toISOString().split('T')[0],
            url: "#",
            image: "https://images.unsplash.com/photo-1580894894513-541e068a3e2b?w=400&h=250&fit=crop"
        },
        {
            title: "Schools Worldwide Embrace Digital Learning Tools",
            summary: "Educational institutions are rapidly adopting AI assistants and interactive platforms to enhance student learning experiences.",
            source: "EdTech Review", 
            date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
            url: "#",
            image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=400&h=250&fit=crop"
        }
    ],
    technology: [
        {
            title: "AI Tutors Revolutionize Personalized Learning",
            summary: "Artificial intelligence is transforming education by providing customized learning paths and instant feedback to students worldwide.",
            source: "Tech Education Review",
            date: new Date().toISOString().split('T')[0],
            url: "#",
            image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=250&fit=crop"
        }
    ],
    science: [
        {
            title: "Young Innovators Develop Sustainable Energy Solutions",
            summary: "Student science fair projects showcase creative approaches to environmental challenges and renewable energy.",
            source: "Science News for Students",
            date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
            url: "#", 
            image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&h=250&fit=crop"
        }
    ]
};

const NEWS_CATEGORIES = {
    education: {
        name: "Education",
        icon: "graduation-cap",
        sources: [
            "Education News",
            "Student Achievements", 
            "Learning Tips",
            "School Updates"
        ]
    },
    technology: {
        name: "Technology",
        icon: "laptop-code",
        sources: [
            "Tech Innovations",
            "Digital Learning",
            "Educational Apps",
            "Future Tech"
        ]
    },
    science: {
        name: "Science",
        icon: "atom",
        sources: [
            "Discoveries",
            "Space News",
            "Environmental Science",
            "Medical Advances"
        ]
    }
};

export function initNews(app) {
    const newsSection = document.getElementById('news-section');
    
    newsSection.innerHTML = `
        <div class="news-container">
            <div class="news-header">
                <h2>News Hub</h2>
                <p>Stay updated with educational news and discoveries</p>
            </div>
            
            <div class="news-categories">
                <h3>News Categories</h3>
                <div class="category-tabs">
                    ${Object.entries(NEWS_CATEGORIES).map(([key, category]) => `
                        <button class="news-tab ${key === 'education' ? 'active' : ''}" data-category="${key}">
                            <i class="fas fa-${category.icon}"></i>
                            ${category.name}
                        </button>
                    `).join('')}
                </div>
            </div>
            
            <div class="news-feed">
                <div class="news-controls">
                    <div class="refresh-controls">
                        <button id="refresh-news" class="news-btn">
                            <i class="fas fa-sync"></i> Refresh
                        </button>
                        <span class="last-updated">Last updated: Just now</span>
                    </div>
                    <div class="view-controls">
                        <button class="view-btn active" data-view="grid">
                            <i class="fas fa-th"></i>
                        </button>
                        <button class="view-btn" data-view="list">
                            <i class="fas fa-list"></i>
                        </button>
                    </div>
                </div>
                
                <div class="news-grid" id="news-grid">
                    <div class="loading-news">
                        <div class="loading-dots">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                        <p>Loading news articles...</p>
                    </div>
                </div>
            </div>
            
            <div class="news-sources">
                <h3>Trusted Sources</h3>
                <div class="sources-list">
                    ${Object.values(NEWS_CATEGORIES).flatMap(category => 
                        category.sources.map(source => `
                            <span class="source-tag">${source}</span>
                        `)
                    ).join('')}
                </div>
            </div>
        </div>
    `;
    
    initializeNewsHandlers(app);
    loadNews('education', app);
}

function initializeNewsHandlers(app) {
    const newsTabs = document.querySelectorAll('.news-tab');
    const refreshButton = document.getElementById('refresh-news');
    const viewButtons = document.querySelectorAll('.view-btn');
    
    let currentCategory = 'education';
    let currentView = 'grid';
    
    newsTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const category = tab.getAttribute('data-category');
            
            newsTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            loadNews(category, app);
            currentCategory = category;
        });
    });
    
    refreshButton.addEventListener('click', () => {
        loadNews(currentCategory, app);
        showNotification('News feed refreshed', 'success');
    });
    
    viewButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.getAttribute('data-view');
            
            viewButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            setViewMode(view);
            currentView = view;
        });
    });
}

async function loadNews(category, app) {
    const newsGrid = document.getElementById('news-grid');
    
    // Show loading state
    newsGrid.innerHTML = `
        <div class="loading-news">
            <div class="loading-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
            <p>Loading ${NEWS_CATEGORIES[category].name} news...</p>
        </div>
    `;
    
    try {
        // Use our API service to get news
        const newsItems = await window.apiService.getNewsArticles(category, 6);
        
        // Transform API data to match our format
        const formattedNews = newsItems.map(article => ({
            title: article.title || 'No title available',
            summary: article.description || 'No summary available',
            source: article.source || 'News Source',
            date: article.publishedAt || new Date().toISOString(),
            url: article.url || '#',
            image: article.image || getFallbackImage(category)
        }));
        
        displayNewsItems(formattedNews, category);
        showNotification(`Loaded ${formattedNews.length} news articles`, 'success');
        
    } catch (error) {
        console.error('Failed to fetch news:', error);
        
        // Use fallback news
        const newsItems = FALLBACK_NEWS[category] || [];
        displayNewsItems(newsItems, category);
        showNotification('Using offline news. Connect for live updates!', 'warning');
    }
    
    // Update last updated time
    const lastUpdated = document.querySelector('.last-updated');
    lastUpdated.textContent = `Last updated: ${new Date().toLocaleTimeString()}`;
}

function getFallbackImage(category) {
    const categoryImages = {
        education: 'https://images.unsplash.com/photo-1580894894513-541e068a3e2b?w=400&h=250&fit=crop',
        technology: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&h=250&fit=crop',
        science: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=400&h=250&fit=crop'
    };
    return categoryImages[category] || categoryImages.education;
}

function displayNewsItems(newsItems, category) {
    const newsGrid = document.getElementById('news-grid');
    
    if (newsItems.length === 0) {
        newsGrid.innerHTML = `
            <div class="no-news">
                <i class="fas fa-newspaper"></i>
                <h3>No News Available</h3>
                <p>Check back later for updates in ${NEWS_CATEGORIES[category].name}</p>
            </div>
        `;
        return;
    }
    
    newsGrid.innerHTML = newsItems.map(news => `
        <div class="news-card">
            <div class="news-image">
                <img src="${news.image}" alt="${news.title}" onerror="this.src='${getFallbackImage(category)}'">
            </div>
            <div class="news-content">
                <div class="news-meta">
                    <span class="news-source">${news.source}</span>
                    <span class="news-date">${formatNewsDate(news.date)}</span>
                </div>
                <h4 class="news-title">${news.title}</h4>
                <p class="news-summary">${news.summary}</p>
                <div class="news-actions">
                    <button class="read-more" data-title="${news.title}" data-summary="${news.summary}">
                        Read More
                    </button>
                    <button class="bookmark-news" data-title="${news.title}">
                        <i class="far fa-bookmark"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    // Add event listeners
    const readMoreButtons = document.querySelectorAll('.read-more');
    const bookmarkButtons = document.querySelectorAll('.bookmark-news');
    
    readMoreButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const title = btn.getAttribute('data-title');
            const summary = btn.getAttribute('data-summary');
            showFullArticle(title, summary);
        });
    });
    
    bookmarkButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const title = btn.getAttribute('data-title');
            bookmarkArticle(title);
        });
    });
}

function setViewMode(view) {
    const newsGrid = document.getElementById('news-grid');
    
    if (view === 'list') {
        newsGrid.classList.add('list-view');
    } else {
        newsGrid.classList.remove('list-view');
    }
}

function formatNewsDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function showFullArticle(title, summary) {
    const modal = document.createElement('div');
    modal.className = 'news-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        padding: 20px;
    `;
    
    modal.innerHTML = `
        <div class="modal-content" style="
            background: white;
            border-radius: 12px;
            max-width: 600px;
            max-height: 90vh;
            overflow-y: auto;
            width: 100%;
        ">
            <div class="modal-header" style="
                padding: 20px;
                border-bottom: 1px solid #eee;
                display: flex;
                justify-content: space-between;
                align-items: center;
            ">
                <h3 style="margin: 0;">${title}</h3>
                <button class="close-modal" style="
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: #666;
                ">×</button>
            </div>
            <div class="modal-body" style="padding: 20px;">
                <div class="article-content">
                    <p><strong>Summary:</strong> ${summary}</p>
                    <p>This educational news article provides valuable insights for students and educators. In a full implementation, this would contain the complete article content fetched from reliable news sources.</p>
                    <p>Staying updated with educational news helps students understand current developments in learning methodologies, technological advancements, and scientific discoveries that impact their educational journey.</p>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.addEventListener('click', () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

function bookmarkArticle(title) {
    showNotification(`"${title}" bookmarked!`, 'success');
    
    // Save to localStorage
    const bookmarks = JSON.parse(localStorage.getItem('eduai_newsBookmarks') || '[]');
    if (!bookmarks.includes(title)) {
        bookmarks.push(title);
        localStorage.setItem('eduai_newsBookmarks', JSON.stringify(bookmarks));
    }
}
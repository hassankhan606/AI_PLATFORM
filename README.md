# docs/README.md
# EduAI - AI-Powered Educational Platform

EduAI is a comprehensive, frontend-only educational platform designed for children aged 4-18. It serves as a global AI teacher, friend, and creative assistant with a beautiful 3D-styled interface.

## 🌟 Features

### Core Features
- **AI Chat Companion** - Smart conversations with subject detection
- **Interactive Learning Tools** - Drawing, stories, quizzes, and more
- **20 Subject Themes** - Dynamic UI that adapts to learning topics
- **Voice Integration** - Speech-to-text and text-to-speech
- **Offline Capable** - Works without internet connection
- **Child-Safe** - No tracking or external data collection

### Learning Tools
- ✅ **To-Do List** - Task management for students
- ✅ **Drawing Board** - Creative canvas with save/export
- ✅ **Image Creator** - AI-powered image generation
- ✅ **Story Maker** - Interactive story creation
- ✅ **Fun Facts** - Educational facts across categories
- ✅ **News Hub** - Child-friendly educational news
- ✅ **Random Quiz** - Subject-based knowledge testing
- ✅ **Settings** - Personalization and preferences

## 🚀 Quick Start

1. **Download** all files to a folder named `EduAI/`
2. **Open** `index.html` in a modern web browser
3. **Create** an account or login
4. **Start exploring** the various learning tools!

## 🎨 Themes

EduAI features 20 subject-based themes that automatically switch based on detected topics:

- **Global Themes**: Classic, Galaxy, Nature, Neon
- **Subject Themes**: Math, Science, English, History, Geography, Biology, Art, Music, Coding, Astronomy, Literature, Robotics, Chemistry, Physics, Economics, Psychology, Architecture, Space Exploration, Environment, AI & Future Tech

## ⌨️ Keyboard Shortcuts

- `Ctrl+K` - Focus chat input
- `Ctrl+D` - Open drawing board  
- `Ctrl+Q` - Start random quiz

## 🔧 Configuration

To enable AI features, create a `js/config.js` file based on `js/config.example.js` and add your API keys:

```javascript
const EDUAI_CONFIG = {
    openai: { apiKey: 'your_key_here' },
    unsplash: { accessKey: 'your_key_here' },
    // ... other APIs
};
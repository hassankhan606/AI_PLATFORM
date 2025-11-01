// js/settings.js
import { showNotification, createConfetti } from './ui-helpers.js';
import { getVoiceManager } from './voice.js';

export class SettingsManager {
    constructor(app) {
        this.app = app;
        this.settings = this.getDefaultSettings();
        this.currentCategory = 'general';
    }

    init() {
        console.log('⚙️ Initializing Enhanced Settings Manager...');
        this.loadSettings();
        this.initializeSettingsHandlers();
        this.setupSettingsUI();
        this.applySettings();
        showNotification('Settings loaded! ⚙️', 'success');
    }

    getDefaultSettings() {
        return {
            // General Settings
            voiceEnabled: true,
            autoSave: true,
            notifications: true,
            language: 'en',
            autoSendVoice: true,
            
            // Appearance Settings
            themeMode: 'auto',
            fontSize: 'medium',
            animations: true,
            reduceMotion: false,
            highContrast: false,
            
            // Privacy Settings
            dataCollection: false,
            analytics: false,
            saveHistory: true,
            
            // Voice Settings
            voiceRate: 1.0,
            voicePitch: 1.0,
            voiceVolume: 1.0,
            voiceLanguage: 'en-US',
            
            // Accessibility
            screenReader: false,
            largeText: false,
            colorBlind: false
        };
    }

    loadSettings() {
        try {
            const saved = JSON.parse(localStorage.getItem('eduai_settings') || '{}');
            const userSettings = saved[this.app.currentUser] || {};
            this.settings = { ...this.getDefaultSettings(), ...userSettings };
        } catch (error) {
            console.error('Error loading settings:', error);
            this.settings = this.getDefaultSettings();
        }
    }

    saveSettings() {
        try {
            const allSettings = JSON.parse(localStorage.getItem('eduai_settings') || '{}');
            allSettings[this.app.currentUser] = this.settings;
            localStorage.setItem('eduai_settings', JSON.stringify(allSettings));
            
            this.applySettings();
            showNotification('Settings saved successfully! ✅', 'success');
        } catch (error) {
            console.error('Error saving settings:', error);
            showNotification('Error saving settings', 'error');
        }
    }

    initializeSettingsHandlers() {
        // Settings category switching
        this.setupCategoryNavigation();
        
        // Settings inputs
        this.setupInputHandlers();
        
        // Action buttons
        this.setupActionButtons();
        
        // Import/Export
        this.setupDataManagement();
    }

    setupCategoryNavigation() {
        const categories = document.querySelectorAll('.settings-category');
        categories.forEach(category => {
            category.addEventListener('click', () => {
                const categoryName = category.getAttribute('data-category');
                this.switchCategory(categoryName);
            });
        });
    }

    switchCategory(categoryName) {
        // Update active category
        document.querySelectorAll('.settings-category').forEach(c => {
            c.classList.remove('active');
        });
        document.querySelector(`[data-category="${categoryName}"]`).classList.add('active');
        
        // Update active panel
        document.querySelectorAll('.settings-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`${categoryName}-settings`).classList.add('active');
        
        this.currentCategory = categoryName;
    }

    setupInputHandlers() {
        // Monitor all settings inputs for changes
        const inputs = document.querySelectorAll('.settings-panel input, .settings-panel select, .settings-panel textarea');
        inputs.forEach(input => {
            input.addEventListener('change', (e) => {
                this.handleSettingChange(e.target);
            });
            
            // For range inputs, update on input for live preview
            if (input.type === 'range') {
                input.addEventListener('input', (e) => {
                    this.updateRangeValue(e.target);
                    this.handleSettingChange(e.target);
                });
            }
        });
    }

    handleSettingChange(input) {
        const settingName = input.id;
        let value;
        
        switch (input.type) {
            case 'checkbox':
                value = input.checked;
                break;
            case 'range':
                value = parseFloat(input.value);
                break;
            case 'number':
                value = parseInt(input.value);
                break;
            default:
                value = input.value;
        }
        
        this.settings[settingName] = value;
        this.saveSettings();
        
        // Special handling for certain settings
        this.handleSpecialSettings(settingName, value);
    }

    handleSpecialSettings(settingName, value) {
        switch (settingName) {
            case 'fontSize':
                this.applyFontSize(value);
                break;
            case 'themeMode':
                this.applyThemeMode(value);
                break;
            case 'voiceRate':
            case 'voicePitch':
            case 'voiceVolume':
                this.updateVoiceSettings();
                break;
            case 'reduceMotion':
                this.applyMotionSettings(value);
                break;
            case 'highContrast':
                this.applyContrastSettings(value);
                break;
        }
    }

    setupActionButtons() {
        // Clear data
        document.getElementById('clear-data').addEventListener('click', () => {
            this.clearUserData();
        });
        
        // Export data
        document.getElementById('export-data').addEventListener('click', () => {
            this.exportUserData();
        });
        
        // Import data
        document.getElementById('import-data').addEventListener('click', () => {
            this.importUserData();
        });
        
        // Reset settings
        document.getElementById('reset-settings').addEventListener('click', () => {
            this.resetSettings();
        });
    }

    setupDataManagement() {
        // Create import file input if not exists
        if (!document.getElementById('import-file')) {
            const importInput = document.createElement('input');
            importInput.type = 'file';
            importInput.id = 'import-file';
            importInput.accept = '.json';
            importInput.style.display = 'none';
            importInput.addEventListener('change', (e) => {
                this.handleFileImport(e.target.files[0]);
            });
            document.body.appendChild(importInput);
        }
    }

    clearUserData() {
        if (!confirm('🚨 Are you sure you want to clear ALL your data? This action cannot be undone!')) {
            return;
        }
        
        // Clear user-specific data but keep settings structure
        const keysToKeep = ['eduai_settings', 'eduai_users'];
        const allKeys = Object.keys(localStorage);
        
        allKeys.forEach(key => {
            if (!keysToKeep.includes(key)) {
                localStorage.removeItem(key);
            }
        });
        
        // Clear user settings but keep structure
        const settings = JSON.parse(localStorage.getItem('eduai_settings') || '{}');
        if (settings[this.app.currentUser]) {
            delete settings[this.app.currentUser];
            localStorage.setItem('eduai_settings', JSON.stringify(settings));
        }
        
        createConfetti();
        showNotification('All user data cleared successfully! 🧹', 'success');
        
        setTimeout(() => {
            location.reload();
        }, 2000);
    }

    exportUserData() {
        try {
            const userData = this.gatherUserData();
            const dataStr = JSON.stringify(userData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(dataBlob);
            link.download = `eduai-backup-${this.app.currentUser}-${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            
            URL.revokeObjectURL(link.href);
            showNotification('Data exported successfully! 📁', 'success');
        } catch (error) {
            console.error('Export error:', error);
            showNotification('Error exporting data', 'error');
        }
    }

    importUserData() {
        document.getElementById('import-file').click();
    }

    async handleFileImport(file) {
        if (!file) return;
        
        try {
            const text = await file.text();
            const userData = JSON.parse(text);
            
            if (!this.validateImportData(userData)) {
                showNotification('Invalid data file', 'error');
                return;
            }
            
            if (confirm('Replace your current data with imported data?')) {
                this.applyImportedData(userData);
                showNotification('Data imported successfully! 🔄', 'success');
                setTimeout(() => location.reload(), 1000);
            }
        } catch (error) {
            console.error('Import error:', error);
            showNotification('Error importing data', 'error');
        }
    }

    validateImportData(data) {
        return data && data.profile && data.exportedAt;
    }

    applyImportedData(userData) {
        // Implement based on your data structure
        // This would restore chats, todos, drawings, etc.
        console.log('Applying imported data:', userData);
    }

    resetSettings() {
        if (confirm('Reset all settings to default values?')) {
            this.settings = this.getDefaultSettings();
            this.saveSettings();
            this.populateSettingsForm();
            showNotification('Settings reset to defaults! 🔄', 'success');
        }
    }

    gatherUserData() {
        return {
            profile: this.getUserProfile(),
            settings: this.settings,
            chats: this.getChats(),
            todos: this.getTodos(),
            drawings: this.getDrawings(),
            facts: this.getSavedFacts(),
            exportedAt: new Date().toISOString(),
            version: '1.0'
        };
    }

    getUserProfile() {
        const users = JSON.parse(localStorage.getItem('eduai_users') || '[]');
        return users.find(u => u.username === this.app.currentUser) || {};
    }

    getChats() {
        return JSON.parse(localStorage.getItem('eduai_chats') || '{}')[this.app.currentUser] || [];
    }

    getTodos() {
        return JSON.parse(localStorage.getItem('eduai_todos') || '{}')[this.app.currentUser] || [];
    }

    getDrawings() {
        return JSON.parse(localStorage.getItem('eduai_drawings') || '{}')[this.app.currentUser] || [];
    }

    getSavedFacts() {
        return JSON.parse(localStorage.getItem('eduai_savedFacts') || '{}')[this.app.currentUser] || [];
    }

    setupSettingsUI() {
        this.populateSettingsForm();
        this.createMissingSettings();
        this.setupSearchFunctionality();
    }

    populateSettingsForm() {
        // Populate all settings inputs with current values
        Object.keys(this.settings).forEach(key => {
            const input = document.getElementById(key);
            if (input) {
                if (input.type === 'checkbox') {
                    input.checked = this.settings[key];
                } else {
                    input.value = this.settings[key];
                }
                this.updateRangeValue(input);
            }
        });
    }

    createMissingSettings() {
        // Ensure all settings have corresponding UI elements
        // This can be expanded based on your needs
    }

    setupSearchFunctionality() {
        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.placeholder = 'Search settings...';
        searchInput.className = 'settings-search';
        searchInput.style.cssText = `
            width: 100%;
            padding: 10px;
            margin-bottom: 20px;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 14px;
        `;
        
        searchInput.addEventListener('input', (e) => {
            this.filterSettings(e.target.value);
        });
        
        const settingsContent = document.querySelector('.settings-content');
        if (settingsContent) {
            settingsContent.insertBefore(searchInput, settingsContent.firstChild);
        }
    }

    filterSettings(query) {
        const panels = document.querySelectorAll('.settings-panel');
        panels.forEach(panel => {
            const text = panel.textContent.toLowerCase();
            const matches = text.includes(query.toLowerCase());
            panel.style.display = matches ? 'block' : 'none';
        });
    }

    updateRangeValue(input) {
        if (input.type === 'range') {
            const valueDisplay = input.parentElement.querySelector('.range-value');
            if (valueDisplay) {
                valueDisplay.textContent = input.value;
            }
        }
    }

    applySettings() {
        this.applyFontSize(this.settings.fontSize);
        this.applyThemeMode(this.settings.themeMode);
        this.applyMotionSettings(this.settings.reduceMotion);
        this.applyContrastSettings(this.settings.highContrast);
        this.updateVoiceSettings();
    }

    applyFontSize(size) {
        const sizes = {
            small: '12px',
            medium: '14px',
            large: '16px',
            xlarge: '18px'
        };
        document.documentElement.style.fontSize = sizes[size] || '14px';
    }

    applyThemeMode(mode) {
        // This would integrate with your theme system
        console.log('Applying theme mode:', mode);
    }

    applyMotionSettings(reduceMotion) {
        if (reduceMotion) {
            document.documentElement.style.setProperty('--animation-duration', '0.01s');
        } else {
            document.documentElement.style.removeProperty('--animation-duration');
        }
    }

    applyContrastSettings(highContrast) {
        if (highContrast) {
            document.body.classList.add('high-contrast');
        } else {
            document.body.classList.remove('high-contrast');
        }
    }

    updateVoiceSettings() {
        const voiceManager = getVoiceManager();
        if (voiceManager) {
            voiceManager.updateSettings({
                voiceRate: this.settings.voiceRate,
                voicePitch: this.settings.voicePitch,
                voiceVolume: this.settings.voiceVolume,
                voiceLanguage: this.settings.voiceLanguage,
                autoSend: this.settings.autoSendVoice
            });
        }
    }

    // Public method to update specific setting
    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
    }

    // Public method to get specific setting
    getSetting(key) {
        return this.settings[key];
    }
}

// Initialize settings manager
let settingsManager = null;

export function initSettings(app) {
    settingsManager = new SettingsManager(app);
    settingsManager.init();
    return settingsManager;
}

export function getSettingsManager() {
    return settingsManager;
}
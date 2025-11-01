// js/voice.js
import { showNotification, createConfetti } from './ui-helpers.js';

export class VoiceManager {
    constructor() {
        this.recognition = null;
        this.synthesis = null;
        this.isListening = false;
        this.isSpeaking = false;
        this.isPaused = false;
        this.voices = [];
        this.preferredVoice = null;
        this.currentUtterance = null;
        this.interimTranscript = '';
        this.speechTimeout = null;
        
        this.settings = {
            voiceEnabled: true,
            voiceRate: 1.0,
            voicePitch: 1.0,
            voiceVolume: 1.0,
            autoSend: true,
            voiceLanguage: 'en-US'
        };
    }

    async init() {
        console.log('🎤 Initializing Enhanced Voice Manager...');
        
        try {
            await this.initSpeechRecognition();
            await this.initSpeechSynthesis();
            this.loadSettings();
            
            if (this.isVoiceSupported()) {
                showNotification('Voice features activated! 🎤', 'success');
            } else {
                showNotification('Limited voice support in your browser', 'warning');
            }
            
            return true;
        } catch (error) {
            console.error('Voice initialization error:', error);
            showNotification('Voice features unavailable', 'error');
            return false;
        }
    }

    initSpeechRecognition() {
        return new Promise((resolve, reject) => {
            if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
                reject(new Error('Speech recognition not supported'));
                return;
            }

            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = false;
            this.recognition.interimResults = true;
            this.recognition.lang = this.settings.voiceLanguage;
            this.recognition.maxAlternatives = 3;
            
            this.recognition.onstart = () => {
                console.log('🎤 Speech recognition started');
                this.isListening = true;
                this.interimTranscript = '';
                this.onListeningStart?.();
            };
            
            this.recognition.onresult = (event) => {
                let finalTranscript = '';
                this.interimTranscript = '';
                
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        finalTranscript += transcript;
                    } else {
                        this.interimTranscript += transcript;
                    }
                }
                
                this.onTranscript?.(finalTranscript, this.interimTranscript, event.results[0].isFinal);
                
                // Auto-stop if we have a complete sentence
                if (finalTranscript && this.settings.autoSend) {
                    this.handleAutoSend(finalTranscript);
                }
            };
            
            this.recognition.onerror = (event) => {
                console.error('🎤 Speech recognition error:', event.error);
                this.isListening = false;
                this.onError?.(event.error);
                this.handleRecognitionError(event.error);
            };
            
            this.recognition.onend = () => {
                console.log('🎤 Speech recognition ended');
                this.isListening = false;
                this.onListeningEnd?.();
                
                // If we have a final transcript, process it
                if (this.interimTranscript && !this.interimTranscript.endsWith('...')) {
                    this.onTranscript?.(this.interimTranscript, '', true);
                }
            };
            
            resolve();
        });
    }

    initSpeechSynthesis() {
        return new Promise((resolve) => {
            if (!('speechSynthesis' in window)) {
                resolve(); // Resolve anyway, just without synthesis
                return;
            }

            this.synthesis = window.speechSynthesis;
            
            // Load voices
            this.loadVoices();
            
            // Some browsers load voices asynchronously
            this.synthesis.onvoiceschanged = () => {
                this.loadVoices();
                resolve();
            };
            
            // Set timeout in case voices never load
            setTimeout(resolve, 1000);
        });
    }

    loadVoices() {
        if (!this.synthesis) return;
        
        this.voices = this.synthesis.getVoices();
        
        // Prefer natural-sounding English voices
        this.preferredVoice = this.voices.find(voice => 
            voice.lang.includes('en') && 
            (voice.name.includes('Google') || voice.name.includes('Natural') || !voice.localService)
        ) || this.voices[0];
        
        console.log(`🎤 Loaded ${this.voices.length} voices`);
    }

    loadSettings() {
        try {
            const savedSettings = JSON.parse(localStorage.getItem('eduai_voice_settings') || '{}');
            this.settings = { ...this.settings, ...savedSettings };
        } catch (error) {
            console.error('Error loading voice settings:', error);
        }
    }

    saveSettings() {
        try {
            localStorage.setItem('eduai_voice_settings', JSON.stringify(this.settings));
        } catch (error) {
            console.error('Error saving voice settings:', error);
        }
    }

    startListening() {
        if (!this.recognition) {
            showNotification('🎤 Speech recognition not supported', 'error');
            return false;
        }
        
        if (this.isListening) {
            this.stopListening();
            return false;
        }
        
        if (this.isSpeaking) {
            this.stopSpeaking();
        }
        
        try {
            // Request microphone permission
            navigator.mediaDevices.getUserMedia({ audio: true })
                .then(() => {
                    this.recognition.start();
                })
                .catch((error) => {
                    console.error('Microphone permission denied:', error);
                    showNotification('🎤 Microphone access is required for voice input', 'error');
                });
            
            return true;
        } catch (error) {
            console.error('Error starting speech recognition:', error);
            this.handleRecognitionError(error);
            return false;
        }
    }

    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }

    speak(text, options = {}) {
        if (!this.synthesis || !this.settings.voiceEnabled) {
            return false;
        }
        
        if (this.isSpeaking && !this.isPaused) {
            this.stopSpeaking();
        }
        
        try {
            this.currentUtterance = new SpeechSynthesisUtterance(text);
            
            // Apply settings and options
            const voiceOptions = { ...this.settings, ...options };
            this.currentUtterance.voice = options.voice || this.preferredVoice;
            this.currentUtterance.rate = voiceOptions.voiceRate;
            this.currentUtterance.pitch = voiceOptions.voicePitch;
            this.currentUtterance.volume = voiceOptions.voiceVolume;
            this.currentUtterance.lang = this.settings.voiceLanguage;
            
            this.currentUtterance.onstart = () => {
                this.isSpeaking = true;
                this.isPaused = false;
                this.onSpeakingStart?.(text);
            };
            
            this.currentUtterance.onend = () => {
                this.isSpeaking = false;
                this.isPaused = false;
                this.currentUtterance = null;
                this.onSpeakingEnd?.(text);
            };
            
            this.currentUtterance.onerror = (event) => {
                console.error('🎤 Speech synthesis error:', event.error);
                this.isSpeaking = false;
                this.isPaused = false;
                this.currentUtterance = null;
                this.onError?.(event.error);
            };
            
            this.currentUtterance.onpause = () => {
                this.isPaused = true;
            };
            
            this.currentUtterance.onresume = () => {
                this.isPaused = false;
            };
            
            this.synthesis.speak(this.currentUtterance);
            return true;
        } catch (error) {
            console.error('Error starting speech synthesis:', error);
            showNotification('🎤 Error with text-to-speech', 'error');
            return false;
        }
    }

    pauseSpeaking() {
        if (this.synthesis && this.isSpeaking && !this.isPaused) {
            this.synthesis.pause();
        }
    }

    resumeSpeaking() {
        if (this.synthesis && this.isPaused) {
            this.synthesis.resume();
        }
    }

    stopSpeaking() {
        if (this.synthesis && (this.isSpeaking || this.isPaused)) {
            this.synthesis.cancel();
            this.isSpeaking = false;
            this.isPaused = false;
            this.currentUtterance = null;
        }
    }

    handleAutoSend(transcript) {
        const shouldAutoSend = transcript.length > 10 || 
                             transcript.trim().endsWith('?') || 
                             transcript.includes('question');
        
        if (shouldAutoSend && this.settings.autoSend) {
            clearTimeout(this.speechTimeout);
            this.speechTimeout = setTimeout(() => {
                this.onAutoSend?.(transcript);
            }, 1000);
        }
    }

    handleRecognitionError(error) {
        let message = 'Voice input error';
        
        switch (error) {
            case 'not-allowed':
            case 'permission-denied':
                message = '🎤 Microphone access denied. Please allow microphone access in your browser settings.';
                break;
            case 'audio-capture':
                message = '🎤 No microphone found. Please check your audio device.';
                break;
            case 'network':
                message = '🎤 Network error occurred. Please check your connection.';
                break;
            case 'no-speech':
                message = '🎤 No speech detected. Please try again.';
                break;
            case 'aborted':
                message = '🎤 Voice input was aborted.';
                break;
            default:
                message = `🎤 Voice error: ${error}`;
        }
        
        showNotification(message, 'error');
    }

    // Voice effects
    speakWithEffect(text, effect = 'normal') {
        const effects = {
            robot: { rate: 0.8, pitch: 0.5 },
            fast: { rate: 1.5, pitch: 1.2 },
            slow: { rate: 0.6, pitch: 0.8 },
            excited: { rate: 1.2, pitch: 1.3 }
        };
        
        return this.speak(text, effects[effect] || {});
    }

    // Utility methods
    getSupportedVoices() {
        return this.voices || [];
    }

    isVoiceSupported() {
        return !!(this.recognition || this.synthesis);
    }

    setLanguage(lang) {
        this.settings.voiceLanguage = lang;
        if (this.recognition) {
            this.recognition.lang = lang;
        }
        this.saveSettings();
    }

    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        this.saveSettings();
    }

    // Event handlers
    onListeningStart = null;
    onListeningEnd = null;
    onTranscript = null;
    onSpeakingStart = null;
    onSpeakingEnd = null;
    onError = null;
    onAutoSend = null;
}

// Global voice manager instance
let voiceManager = null;

export async function initVoice(app) {
    voiceManager = new VoiceManager();
    const success = await voiceManager.init();
    
    if (!success) {
        return null;
    }

    // Set up event handlers for the chat system
    voiceManager.onTranscript = (finalTranscript, interimTranscript, isFinal) => {
        const chatInput = document.getElementById('chat-input');
        
        if (interimTranscript) {
            // Show interim results with typing indicator
            chatInput.value = interimTranscript;
            chatInput.style.fontStyle = 'italic';
            chatInput.style.color = '#666';
        }
        
        if (isFinal && finalTranscript) {
            // Final transcript
            chatInput.value = finalTranscript;
            chatInput.style.fontStyle = 'normal';
            chatInput.style.color = '';
            chatInput.focus();
            
            // Highlight the input briefly
            chatInput.style.backgroundColor = '#e8f5e8';
            setTimeout(() => {
                chatInput.style.backgroundColor = '';
            }, 1000);
        }
    };
    
    voiceManager.onAutoSend = (transcript) => {
        const sendButton = document.getElementById('send-message');
        if (sendButton) {
            showNotification('🎤 Sending voice message...', 'info');
            setTimeout(() => {
                sendButton.click();
            }, 500);
        }
    };
    
    voiceManager.onListeningStart = () => {
        this.updateVoiceUI('listening');
        showNotification('🎤 Listening... Speak now!', 'info');
    };
    
    voiceManager.onListeningEnd = () => {
        this.updateVoiceUI('idle');
    };
    
    voiceManager.onError = (error) => {
        this.updateVoiceUI('error');
    };
    
    // Initialize voice toggle button
    this.setupVoiceControls(app);
    
    return voiceManager;
}

function setupVoiceControls(app) {
    const voiceButton = document.getElementById('voice-toggle');
    if (!voiceButton) return;

    // Add voice controls UI
    this.createVoiceControlsUI();

    voiceButton.addEventListener('click', () => {
        if (voiceManager.isVoiceSupported()) {
            voiceManager.startListening();
        } else {
            showNotification('🎤 Voice features not supported in your browser', 'error');
        }
    });

    // Add keyboard shortcut (V key for voice)
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'v' && !e.shiftKey) {
            e.preventDefault();
            voiceButton.click();
        }
    });
}

function createVoiceControlsUI() {
    // Add voice settings to settings panel if not exists
    const voiceSettings = document.getElementById('voice-settings');
    if (!voiceSettings) {
        const settingsPanel = document.querySelector('.settings-panel[data-category="general"]');
        if (settingsPanel) {
            settingsPanel.innerHTML += `
                <div class="setting-item">
                    <h4>Voice Settings</h4>
                    <label>
                        <input type="checkbox" id="voice-auto-send" checked>
                        Auto-send voice messages
                    </label>
                    <label>
                        Speech Rate:
                        <input type="range" id="voice-rate" min="0.5" max="2" step="0.1" value="1.0">
                    </label>
                    <label>
                        Speech Pitch:
                        <input type="range" id="voice-pitch" min="0.5" max="2" step="0.1" value="1.0">
                    </label>
                </div>
            `;
        }
    }
}

function updateVoiceUI(state) {
    const voiceButton = document.getElementById('voice-toggle');
    if (!voiceButton) return;

    const states = {
        idle: { icon: 'fa-microphone', color: '', tooltip: 'Start voice input' },
        listening: { icon: 'fa-microphone-slash', color: '#e74c3c', tooltip: 'Stop listening' },
        speaking: { icon: 'fa-volume-up', color: '#27ae60', tooltip: 'Speaking...' },
        error: { icon: 'fa-microphone-slash', color: '#e74c3c', tooltip: 'Voice error' }
    };

    const currentState = states[state] || states.idle;
    
    voiceButton.innerHTML = `<i class="fas ${currentState.icon}"></i>`;
    voiceButton.style.color = currentState.color;
    voiceButton.title = currentState.tooltip;
}

export function getVoiceManager() {
    return voiceManager;
}

// Voice commands recognition
export const VoiceCommands = {
    commands: {
        'clear chat': () => document.getElementById('clear-chat')?.click(),
        'new drawing': () => document.getElementById('clear-canvas')?.click(),
        'take quiz': () => document.querySelector('[data-section="quiz"]')?.click(),
        'show facts': () => document.querySelector('[data-section="funfacts"]')?.click(),
        'go home': () => document.querySelector('[data-section="chat"]')?.click()
    },

    processCommand(transcript) {
        const lowerTranscript = transcript.toLowerCase();
        for (const [command, action] of Object.entries(this.commands)) {
            if (lowerTranscript.includes(command)) {
                action();
                return true;
            }
        }
        return false;
    }
};
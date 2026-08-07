/**
 * VoiceFlow - Text to Speech Converter
 * A modern, accessible text-to-speech application using the Web Speech API
 */

(function() {
  'use strict';

  // ========================================
  // State Management
  // ========================================
  const state = {
    speech: new SpeechSynthesisUtterance(),
    voices: [],
    selectedVoiceIndex: 0,
    isSpeaking: false,
    isPaused: false,
    currentText: '',
    theme: 'light',
    maxCharacters: 5000
  };

  // ========================================
  // DOM Elements
  // ========================================
  const elements = {
    // Header
    themeToggle: document.getElementById('themeToggle'),
    currentYear: document.getElementById('currentYear'),

    // Input
    textInput: document.getElementById('textInput'),
    charCount: document.getElementById('charCount'),
    clearBtn: document.getElementById('clearBtn'),

    // Controls
    voiceSelect: document.getElementById('voiceSelect'),
    rateInput: document.getElementById('rateInput'),
    rateValue: document.getElementById('rateValue'),
    pitchInput: document.getElementById('pitchInput'),
    pitchValue: document.getElementById('pitchValue'),
    volumeInput: document.getElementById('volumeInput'),
    volumeValue: document.getElementById('volumeValue'),

    // Actions
    speakBtn: document.getElementById('speakBtn'),
    pauseBtn: document.getElementById('pauseBtn'),
    stopBtn: document.getElementById('stopBtn'),

    // Status
    statusIndicator: document.getElementById('statusIndicator'),
    statusText: document.querySelector('.status-text'),

    // Button icons
    playIcon: document.querySelector('.play-icon'),
    pauseIcon: document.querySelector('.pause-icon'),
    stopIcon: document.querySelector('.stop-icon'),
    btnText: document.querySelector('.btn-text'),
    btnLoader: document.querySelector('.btn-loader')
  };

  // ========================================
  // Utility Functions
  // ========================================
  const utils = {
    // Debounce function for performance
    debounce(func, wait) {
      let timeout;
      return function executedFunction(...args) {
        const later = () => {
          clearTimeout(timeout);
          func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
      };
    },

    // Format number to fixed decimal places
    formatValue(value, decimals = 1) {
      return parseFloat(value).toFixed(decimals);
    },

    // Sanitize text for speech
    sanitizeText(text) {
      return text.trim().replace(/\s+/g, ' ');
    },

    // Get current timestamp for unique IDs
    getTimestamp() {
      return Date.now();
    }
  };

  // ========================================
  // Theme Management
  // ========================================
  const themeManager = {
    init() {
      // Load saved theme or detect system preference
      const savedTheme = localStorage.getItem('voiceflow-theme');
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

      if (savedTheme) {
        state.theme = savedTheme;
      } else if (prefersDark) {
        state.theme = 'dark';
      }

      this.applyTheme(state.theme);
      this.bindEvents();
    },

    applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      state.theme = theme;
      localStorage.setItem('voiceflow-theme', theme);
    },

    toggle() {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      this.applyTheme(newTheme);
    },

    bindEvents() {
      elements.themeToggle.addEventListener('click', () => this.toggle());

      // Listen for system theme changes
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('voiceflow-theme')) {
          this.applyTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  };

  // ========================================
  // Voice Management
  // ========================================
  const voiceManager = {
    init() {
      this.loadVoices();
      this.bindEvents();

      // Chrome loads voices asynchronously
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = () => this.loadVoices();
      }
    },

    loadVoices() {
      state.voices = speechSynthesis.getVoices();

      if (state.voices.length === 0) {
        // Voices not loaded yet, will be called again via onvoiceschanged
        return;
      }

      // Populate select dropdown
      elements.voiceSelect.innerHTML = '';

      state.voices.forEach((voice, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${voice.name} ${voice.lang} ${voice.default ? '✓' : ''}`;
        option.dataset.lang = voice.lang;
        elements.voiceSelect.appendChild(option);
      });

      // Select first voice by default or previously selected
      if (state.selectedVoiceIndex < state.voices.length) {
        elements.voiceSelect.value = state.selectedVoiceIndex;
        state.speech.voice = state.voices[state.selectedVoiceIndex];
      } else if (state.voices.length > 0) {
        state.selectedVoiceIndex = 0;
        elements.voiceSelect.value = 0;
        state.speech.voice = state.voices[0];
      }

      // Enable voice select
      elements.voiceSelect.disabled = false;
    },

    bindEvents() {
      elements.voiceSelect.addEventListener('change', (e) => {
        const index = parseInt(e.target.value, 10);
        if (!isNaN(index) && state.voices[index]) {
          state.selectedVoiceIndex = index;
          state.speech.voice = state.voices[index];
        }
      });
    },

    // Get voice by language code
    getVoiceByLang(lang) {
      return state.voices.find(v => v.lang.startsWith(lang));
    }
  };

  // ========================================
  // Speech Controller
  // ========================================
  const speechController = {
    init() {
      this.configureSpeech();
      this.bindEvents();
    },

    configureSpeech() {
      state.speech.rate = parseFloat(elements.rateInput.value);
      state.speech.pitch = parseFloat(elements.pitchInput.value);
      state.speech.volume = parseFloat(elements.volumeInput.value);
    },

    bindEvents() {
      // Rate control
      elements.rateInput.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        state.speech.rate = value;
        elements.rateValue.textContent = utils.formatValue(value);
      });

      // Pitch control
      elements.pitchInput.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        state.speech.pitch = value;
        elements.pitchValue.textContent = utils.formatValue(value);
      });

      // Volume control
      elements.volumeInput.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        state.speech.volume = value;
        elements.volumeValue.textContent = utils.formatValue(value);
      });

      // Speech event handlers
      state.speech.onstart = () => this.onStart();
      state.speech.onend = () => this.onEnd();
      state.speech.onpause = () => this.onPause();
      state.speech.onresume = () => this.onResume();
      state.speech.onerror = (e) => this.onError(e);
      state.speech.onboundary = (e) => this.onBoundary(e);
    },

    speak(text) {
      if (!text || !text.trim()) {
        this.showError('Please enter some text to speak');
        return false;
      }

      // Cancel any ongoing speech
      speechSynthesis.cancel();

      state.currentText = text;
      state.speech.text = text;
      state.isSpeaking = true;
      state.isPaused = false;

      try {
        speechSynthesis.speak(state.speech);
        return true;
      } catch (error) {
        this.showError('Speech synthesis failed. Please try again.');
        console.error('Speech error:', error);
        return false;
      }
    },

    pause() {
      if (state.isSpeaking && !state.isPaused) {
        speechSynthesis.pause();
        state.isPaused = true;
      }
    },

    resume() {
      if (state.isSpeaking && state.isPaused) {
        speechSynthesis.resume();
        state.isPaused = false;
      }
    },

    stop() {
      speechSynthesis.cancel();
      state.isSpeaking = false;
      state.isPaused = false;
      this.updateUIForState('stopped');
    },

    onStart() {
      state.isSpeaking = true;
      state.isPaused = false;
      this.updateUIForState('speaking');
    },

    onEnd() {
      state.isSpeaking = false;
      state.isPaused = false;
      this.updateUIForState('stopped');
    },

    onPause() {
      state.isPaused = true;
      this.updateUIForState('paused');
    },

    onResume() {
      state.isPaused = false;
      this.updateUIForState('speaking');
    },

    onError(event) {
      console.error('Speech synthesis error:', event.error);
      state.isSpeaking = false;
      state.isPaused = false;

      let message = 'An error occurred during speech synthesis.';
      switch (event.error) {
        case 'interrupted':
          message = 'Speech was interrupted.';
          break;
        case 'canceled':
          message = 'Speech was canceled.';
          break;
        case 'audio-busy':
          message = 'Audio system is busy. Please try again.';
          break;
        case 'network':
          message = 'Network error occurred.';
          break;
        case 'synthesis-unavailable':
          message = 'Speech synthesis is unavailable.';
          break;
        case 'synthesis-failed':
          message = 'Speech synthesis failed.';
          break;
        case 'language-unavailable':
          message = 'Selected language is not available.';
          break;
        case 'voice-unavailable':
          message = 'Selected voice is not available.';
          break;
        case 'text-too-long':
          message = 'Text is too long to synthesize.';
          break;
        case 'invalid-argument':
          message = 'Invalid argument provided.';
          break;
      }

      this.showError(message);
      this.updateUIForState('error');
    },

    onBoundary(event) {
      // Could be used for highlighting text as it's spoken
      // console.log('Boundary:', event.name, event.charIndex, event.elapsedTime);
    },

    updateUIForState(stateName) {
      const { speakBtn, pauseBtn, stopBtn, playIcon, pauseIcon, stopIcon, btnText, btnLoader, statusIndicator, statusText } = elements;

      // Reset all icons
      playIcon.style.display = 'none';
      pauseIcon.style.display = 'none';
      stopIcon.style.display = 'none';
      btnLoader.style.display = 'none';

      // Reset button states
      speakBtn.disabled = false;
      pauseBtn.disabled = true;
      stopBtn.disabled = true;

      // Remove status classes
      statusIndicator.classList.remove('speaking', 'paused', 'error');

      switch (stateName) {
        case 'speaking':
          pauseIcon.style.display = 'block';
          btnLoader.style.display = 'flex';
          btnText.textContent = 'Speaking...';
          pauseBtn.disabled = false;
          stopBtn.disabled = false;
          statusIndicator.classList.add('speaking');
          statusText.textContent = 'Speaking...';
          break;

        case 'paused':
          playIcon.style.display = 'block';
          btnText.textContent = 'Resume';
          pauseBtn.disabled = true;
          stopBtn.disabled = false;
          statusIndicator.classList.add('paused');
          statusText.textContent = 'Paused';
          break;

        case 'stopped':
          playIcon.style.display = 'block';
          btnText.textContent = 'Listen';
          pauseBtn.disabled = true;
          stopBtn.disabled = true;
          statusText.textContent = 'Ready';
          break;

        case 'error':
          playIcon.style.display = 'block';
          btnText.textContent = 'Listen';
          pauseBtn.disabled = true;
          stopBtn.disabled = true;
          statusIndicator.classList.add('error');
          statusText.textContent = 'Error';
          break;

        case 'loading':
          btnLoader.style.display = 'flex';
          btnText.textContent = 'Loading...';
          speakBtn.disabled = true;
          pauseBtn.disabled = true;
          stopBtn.disabled = true;
          statusText.textContent = 'Loading...';
          break;
      }
    },

    showError(message) {
      // Create toast notification
      const toast = document.createElement('div');
      toast.className = 'toast toast-error';
      toast.setAttribute('role', 'alert');
      toast.setAttribute('aria-live', 'polite');
      toast.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 20px; height: 20px; flex-shrink: 0;">
          <circle cx="12" cy="12" r="10"/>
          <line x1="15" y1="9" x2="9" y2="15"/>
          <line x1="9" y1="9" x2="15" y2="15"/>
        </svg>
        <span>${message}</span>
      `;

      // Add toast styles if not already added
      if (!document.getElementById('toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
        style.textContent = `
          .toast {
            position: fixed;
            bottom: 24px;
            right: 24px;
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 12px 16px;
            background: var(--color-bg-card);
            border: 1px solid var(--color-border-light);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-xl);
            z-index: var(--z-toast);
            animation: slideIn 0.3s ease;
            max-width: 360px;
          }
          .toast-error {
            border-left: 4px solid var(--color-accent-error);
          }
          .toast-error svg {
            color: var(--color-accent-error);
          }
          @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
          @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
          }
        `;
        document.head.appendChild(style);
      }

      document.body.appendChild(toast);

      // Auto remove after 5 seconds
      setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
      }, 5000);
    }
  };

  // ========================================
  // Input Manager
  // ========================================
  const inputManager = {
    init() {
      this.bindEvents();
      this.updateCharCount();
    },

    bindEvents() {
      // Text input
      elements.textInput.addEventListener('input', utils.debounce(() => {
        this.updateCharCount();
        this.updateSpeakButtonState();
      }, 100));

      // Clear button
      elements.clearBtn.addEventListener('click', () => this.clearText());

      // Keyboard shortcut: Ctrl+Enter to speak
      elements.textInput.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          this.handleSpeak();
        }
      });

      // Global keyboard shortcut
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && document.activeElement !== elements.textInput) {
          e.preventDefault();
          this.handleSpeak();
        }
      });
    },

    updateCharCount() {
      const text = elements.textInput.value;
      const length = text.length;
      const max = state.maxCharacters;

      elements.charCount.textContent = `${length.toLocaleString()} / ${max.toLocaleString()} characters`;

      // Update warning states
      elements.charCount.classList.remove('warning', 'error');
      if (length > max * 0.9) {
        elements.charCount.classList.add('warning');
      }
      if (length > max) {
        elements.charCount.classList.add('error');
      }
    },

    updateSpeakButtonState() {
      const hasText = elements.textInput.value.trim().length > 0;
      elements.speakBtn.disabled = !hasText || state.isSpeaking;
    },

    clearText() {
      elements.textInput.value = '';
      this.updateCharCount();
      this.updateSpeakButtonState();
      elements.textInput.focus();
    },

    handleSpeak() {
      if (state.isSpeaking && state.isPaused) {
        speechController.resume();
      } else if (!state.isSpeaking) {
        const text = utils.sanitizeText(elements.textInput.value);
        if (text) {
          speechController.speak(text);
        }
      }
    }
  };

  // ========================================
  // Action Handlers
  // ========================================
  const actionHandlers = {
    init() {
      this.bindEvents();
    },

    bindEvents() {
      // Speak button
      elements.speakBtn.addEventListener('click', () => {
        if (state.isSpeaking && state.isPaused) {
          speechController.resume();
        } else if (!state.isSpeaking) {
          const text = utils.sanitizeText(elements.textInput.value);
          if (text) {
            speechController.speak(text);
          }
        }
      });

      // Pause button
      elements.pauseBtn.addEventListener('click', () => {
        if (state.isSpeaking && !state.isPaused) {
          speechController.pause();
        }
      });

      // Stop button
      elements.stopBtn.addEventListener('click', () => {
        speechController.stop();
      });
    }
  };

  // ========================================
  // Footer
  // ========================================
  const footerManager = {
    init() {
      if (elements.currentYear) {
        elements.currentYear.textContent = new Date().getFullYear();
      }
    }
  };

  // ========================================
  // Accessibility Enhancements
  // ========================================
  const a11y = {
    init() {
      this.announcePageLoad();
      this.handleFocusManagement();
    },

    announcePageLoad() {
      // Announce to screen readers that the app is ready
      const announcement = document.createElement('div');
      announcement.setAttribute('role', 'status');
      announcement.setAttribute('aria-live', 'polite');
      announcement.className = 'visually-hidden';
      announcement.textContent = 'VoiceFlow text to speech converter loaded. Press Control Enter to speak.';
      document.body.appendChild(announcement);

      setTimeout(() => announcement.remove(), 3000);
    },

    handleFocusManagement() {
      // Trap focus in modals if any (future enhancement)
      // Ensure focus visible styles work
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          document.body.classList.add('keyboard-nav');
        }
      });

      document.addEventListener('mousedown', () => {
        document.body.classList.remove('keyboard-nav');
      });
    }
  };

  // ========================================
  // Performance Monitoring
  // ========================================
  const performance = {
    init() {
      // Log performance metrics in development
      if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.addEventListener('load', () => {
          setTimeout(() => {
            const perfData = window.performance.timing;
            const loadTime = perfData.loadEventEnd - perfData.navigationStart;
            console.log(`[VoiceFlow] Page load time: ${loadTime}ms`);
          }, 0);
        });
      }
    }
  };

  // ========================================
  // Error Boundary
  // ========================================
  const errorBoundary = {
    init() {
      window.addEventListener('error', (event) => {
        console.error('[VoiceFlow] Uncaught error:', event.error);
        // Could send to error reporting service
      });

      window.addEventListener('unhandledrejection', (event) => {
        console.error('[VoiceFlow] Unhandled promise rejection:', event.reason);
        event.preventDefault();
      });
    }
  };

  // ========================================
  // Service Worker Registration (PWA support)
  // ========================================
  const pwa = {
    init() {
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          // Service worker registration would go here
          // navigator.serviceWorker.register('/sw.js');
        });
      }
    }
  };

  // ========================================
  // Main Application Initialization
  // ========================================
  const app = {
    init() {
      console.log('[VoiceFlow] Initializing...');

      // Initialize all modules
      themeManager.init();
      voiceManager.init();
      speechController.init();
      inputManager.init();
      actionHandlers.init();
      footerManager.init();
      a11y.init();
      performance.init();
      errorBoundary.init();
      pwa.init();

      // Check for Web Speech API support
      if (!('speechSynthesis' in window)) {
        this.showUnsupportedMessage();
        return;
      }

      console.log('[VoiceFlow] Initialized successfully');
    },

    showUnsupportedMessage() {
      const message = document.createElement('div');
      message.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px;
        background: var(--color-bg-primary);
        color: var(--color-text-primary);
        text-align: center;
        z-index: 10000;
      `;
      message.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="width: 64px; height: 64px; margin-bottom: 16px; color: var(--color-accent-warning);">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <h2 style="font-size: 1.5rem; margin-bottom: 8px;">Web Speech API Not Supported</h2>
        <p style="color: var(--color-text-secondary); max-width: 400px;">
          Your browser doesn't support the Web Speech API. Please try using a modern browser like Chrome, Edge, Firefox, or Safari.
        </p>
      `;
      document.body.appendChild(message);

      // Disable all controls
      document.querySelectorAll('button, select, input, textarea').forEach(el => {
        el.disabled = true;
      });
    }
  };

  // ========================================
  // Start Application
  // ========================================
  // Wait for DOM to be ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
  } else {
    app.init();
  }

  // Expose for debugging (development only)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.VoiceFlow = {
      state,
      elements,
      speechController,
      voiceManager,
      themeManager
    };
  }
})();
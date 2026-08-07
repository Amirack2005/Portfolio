/**
 * SoundWave - Modern Music Player
 * A feature-rich music player with playlist, keyboard shortcuts, and modern UI
 */

(function() {
  'use strict';

  // ========================================
  // State Management
  // ========================================
  const state = {
    // Playback
    isPlaying: false,
    currentTrackIndex: 0,
    currentTime: 0,
    duration: 0,
    volume: 0.8,
    isMuted: false,
    previousVolume: 0.8,

    // Playback modes
    isShuffled: false,
    repeatMode: 'off', // 'off', 'all', 'one'

    // Playlist
    playlist: [
      {
        title: 'The White Lady',
        artist: 'Christopher Larkin',
        src: 'Media/17 - The White Lady.mp3',
        duration: '3:42',
        cover: 'Media/cover.jpg'
      },
      {
        title: 'Hollow Knight',
        artist: 'Christopher Larkin',
        src: 'Media/17 - The White Lady.mp3', // Using same file for demo
        duration: '2:15',
        cover: 'Media/cover.jpg'
      },
      {
        title: 'City of Tears',
        artist: 'Christopher Larkin',
        src: 'Media/17 - The White Lady.mp3',
        duration: '4:33',
        cover: 'Media/cover.jpg'
      },
      {
        title: 'Greenpath',
        artist: 'Christopher Larkin',
        src: 'Media/17 - The White Lady.mp3',
        duration: '3:28',
        cover: 'Media/cover.jpg'
      },
      {
        title: 'Resting Grounds',
        artist: 'Christopher Larkin',
        src: 'Media/17 - The White Lady.mp3',
        duration: '2:56',
        cover: 'Media/cover.jpg'
      }
    ],

    // UI
    theme: 'light',
    isPlaylistOpen: false,
    isSeeking: false
  };

  // ========================================
  // DOM Elements
  // ========================================
  const elements = {
    // Header
    themeToggle: document.getElementById('themeToggle'),
    currentYear: document.getElementById('currentYear'),

    // Player
    song: document.getElementById('song'),
    albumArt: document.getElementById('albumArt'),
    albumArtWrapper: document.querySelector('.album-art-wrapper'),
    trackTitle: document.getElementById('trackTitle'),
    trackArtist: document.getElementById('trackArtist'),
    trackDuration: document.getElementById('trackDuration'),

    // Progress
    progress: document.getElementById('progress'),
    progressTooltip: document.getElementById('progressTooltip'),
    currentTime: document.getElementById('currentTime'),
    totalTime: document.getElementById('totalTime'),

    // Controls
    playPauseBtn: document.getElementById('playPauseBtn'),
    playOverlayBtn: document.getElementById('playOverlayBtn'),
    prevBtn: document.getElementById('prevBtn'),
    nextBtn: document.getElementById('nextBtn'),
    shuffleBtn: document.getElementById('shuffleBtn'),
    repeatBtn: document.getElementById('repeatBtn'),
    volumeBtn: document.getElementById('volumeBtn'),
    volumeSlider: document.getElementById('volumeSlider'),
    playlistBtn: document.getElementById('playlistBtn'),

    // Icons
    playIcon: document.querySelector('.play-icon'),
    pauseIcon: document.querySelector('.pause-icon'),
    volumeHighIcon: document.querySelector('.volume-high-icon'),
    volumeLowIcon: document.querySelector('.volume-low-icon'),
    volumeMuteIcon: document.querySelector('.volume-mute-icon'),

    // Playlist
    playlistPanel: document.getElementById('playlistPanel'),
    playlist: document.getElementById('playlist'),
    playlistItems: document.querySelectorAll('.playlist-item'),
    closePlaylistBtn: document.getElementById('closePlaylistBtn')
  };

  // ========================================
  // Utility Functions
  // ========================================
  const utils = {
    // Format time in seconds to MM:SS or HH:MM:SS
    formatTime(seconds) {
      if (isNaN(seconds) || !isFinite(seconds)) return '0:00';
      const hrs = Math.floor(seconds / 3600);
      const mins = Math.floor((seconds % 3600) / 60);
      const secs = Math.floor(seconds % 60);
      if (hrs > 0) {
        return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      }
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    // Debounce function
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

    // Throttle function
    throttle(func, limit) {
      let inThrottle;
      return function(...args) {
        if (!inThrottle) {
          func.apply(this, args);
          inThrottle = true;
          setTimeout(() => inThrottle = false, limit);
        }
      };
    },

    // Get random integer
    getRandomInt(min, max) {
      return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // Shuffle array (Fisher-Yates)
    shuffleArray(array) {
      const shuffled = [...array];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled;
    }
  };

  // ========================================
  // Theme Management
  // ========================================
  const themeManager = {
    init() {
      const savedTheme = localStorage.getItem('soundwave-theme');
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
      localStorage.setItem('soundwave-theme', theme);
    },

    toggle() {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      this.applyTheme(newTheme);
    },

    bindEvents() {
      elements.themeToggle.addEventListener('click', () => this.toggle());

      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('soundwave-theme')) {
          this.applyTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  };

  // ========================================
  // Playlist Management
  // ========================================
  const playlistManager = {
    init() {
      this.renderPlaylist();
      this.bindEvents();
    },

    renderPlaylist() {
      elements.playlist.innerHTML = '';

      state.playlist.forEach((track, index) => {
        const li = document.createElement('li');
        li.className = `playlist-item ${index === state.currentTrackIndex ? 'active' : ''}`;
        li.dataset.index = index;
        li.innerHTML = `
          <div class="playlist-item-info">
            <span class="playlist-item-number">${index + 1}</span>
            <div class="playlist-item-details">
              <span class="playlist-item-title">${track.title}</span>
              <span class="playlist-item-artist">${track.artist}</span>
            </div>
          </div>
          <span class="playlist-item-duration">${track.duration}</span>
          <button class="playlist-item-play" aria-label="Play ${track.title}">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </button>
        `;
        elements.playlist.appendChild(li);
      });

      // Re-query playlist items
      elements.playlistItems = document.querySelectorAll('.playlist-item');
    },

    bindEvents() {
      // Playlist item click
      elements.playlist.addEventListener('click', (e) => {
        const item = e.target.closest('.playlist-item');
        if (item) {
          const index = parseInt(item.dataset.index, 10);
          this.playTrack(index);
          this.closePlaylist();
        }
      });

      // Playlist item play button
      elements.playlist.addEventListener('click', (e) => {
        const playBtn = e.target.closest('.playlist-item-play');
        if (playBtn) {
          e.stopPropagation();
          const item = playBtn.closest('.playlist-item');
          const index = parseInt(item.dataset.index, 10);
          this.playTrack(index);
        }
      });

      // Playlist toggle
      elements.playlistBtn.addEventListener('click', () => this.togglePlaylist());
      elements.closePlaylistBtn.addEventListener('click', () => this.closePlaylist());

      // Close playlist when clicking outside
      document.addEventListener('click', (e) => {
        if (state.isPlaylistOpen &&
            !elements.playlistPanel.contains(e.target) &&
            !elements.playlistBtn.contains(e.target)) {
          this.closePlaylist();
        }
      });
    },

    playTrack(index) {
      if (index >= 0 && index < state.playlist.length) {
        state.currentTrackIndex = index;
        player.loadTrack(index);
        player.play();
        this.updateActiveItem();
      }
    },

    updateActiveItem() {
      elements.playlistItems.forEach((item, index) => {
        if (index === state.currentTrackIndex) {
          item.classList.add('active');
        } else {
          item.classList.remove('active');
        }
      });
    },

    togglePlaylist() {
      state.isPlaylistOpen = !state.isPlaylistOpen;
      elements.playlistPanel.classList.toggle('open', state.isPlaylistOpen);
      elements.playlistBtn.setAttribute('aria-expanded', state.isPlaylistOpen);
    },

    closePlaylist() {
      state.isPlaylistOpen = false;
      elements.playlistPanel.classList.remove('open');
      elements.playlistBtn.setAttribute('aria-expanded', 'false');
    },

    getNextIndex() {
      if (state.isShuffled) {
        // In shuffle mode, pick random track (not current)
        let nextIndex;
        do {
          nextIndex = utils.getRandomInt(0, state.playlist.length - 1);
        } while (nextIndex === state.currentTrackIndex && state.playlist.length > 1);
        return nextIndex;
      }
      return (state.currentTrackIndex + 1) % state.playlist.length;
    },

    getPrevIndex() {
      if (state.isShuffled) {
        // In shuffle mode, pick random track (not current)
        let prevIndex;
        do {
          prevIndex = utils.getRandomInt(0, state.playlist.length - 1);
        } while (prevIndex === state.currentTrackIndex && state.playlist.length > 1);
        return prevIndex;
      }
      return (state.currentTrackIndex - 1 + state.playlist.length) % state.playlist.length;
    }
  };

  // ========================================
  // Player Core
  // ========================================
  const player = {
    init() {
      this.bindEvents();
      this.loadTrack(0);
      this.updateVolumeUI();
    },

    bindEvents() {
      // Play/Pause
      elements.playPauseBtn.addEventListener('click', () => this.togglePlay());
      elements.playOverlayBtn.addEventListener('click', () => this.togglePlay());

      // Navigation
      elements.prevBtn.addEventListener('click', () => this.prevTrack());
      elements.nextBtn.addEventListener('click', () => this.nextTrack());

      // Progress
      elements.progress.addEventListener('input', (e) => this.handleProgressInput(e));
      elements.progress.addEventListener('change', (e) => this.handleProgressChange(e));
      elements.progress.addEventListener('mousedown', () => { state.isSeeking = true; });
      elements.progress.addEventListener('mouseup', () => { state.isSeeking = false; });
      elements.progress.addEventListener('touchstart', () => { state.isSeeking = true; }, { passive: true });
      elements.progress.addEventListener('touchend', () => { state.isSeeking = false; });

      // Progress bar wrapper click for seeking
      document.querySelector('.progress-bar-wrapper').addEventListener('click', (e) => {
        if (e.target !== elements.progress) {
          const rect = elements.progress.getBoundingClientRect();
          const percent = (e.clientX - rect.left) / rect.width;
          this.seek(percent * state.duration);
        }
      });

      // Volume
      elements.volumeBtn.addEventListener('click', () => this.toggleMute());
      elements.volumeSlider.addEventListener('input', (e) => this.setVolume(e.target.value));

      // Shuffle
      elements.shuffleBtn.addEventListener('click', () => this.toggleShuffle());

      // Repeat
      elements.repeatBtn.addEventListener('click', () => this.cycleRepeatMode());

      // Audio events
      elements.song.addEventListener('loadedmetadata', () => this.onLoadedMetadata());
      elements.song.addEventListener('timeupdate', () => this.onTimeUpdate());
      elements.song.addEventListener('ended', () => this.onEnded());
      elements.song.addEventListener('play', () => this.onPlay());
      elements.song.addEventListener('pause', () => this.onPause());
      elements.song.addEventListener('error', (e) => this.onError(e));
      elements.song.addEventListener('waiting', () => this.onWaiting());
      elements.song.addEventListener('canplay', () => this.onCanPlay());
    },

    loadTrack(index) {
      const track = state.playlist[index];
      if (!track) return;

      // Update UI
      elements.trackTitle.textContent = track.title;
      elements.trackArtist.textContent = track.artist;
      elements.trackDuration.textContent = track.duration;
      elements.albumArt.src = track.cover;
      elements.albumArt.alt = `${track.title} - Album Cover`;

      // Load audio
      elements.song.src = track.src;
      elements.song.load();

      // Update playlist active state
      playlistManager.updateActiveItem();

      // Reset progress
      elements.progress.value = 0;
      elements.currentTime.textContent = '0:00';
      elements.totalTime.textContent = track.duration;
    },

    play() {
      const playPromise = elements.song.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error('Playback failed:', error);
          this.showError('Playback failed. Please try again.');
        });
      }
    },

    pause() {
      elements.song.pause();
    },

    togglePlay() {
      if (state.isPlaying) {
        this.pause();
      } else {
        this.play();
      }
    },

    prevTrack() {
      const prevIndex = playlistManager.getPrevIndex();
      this.loadTrack(prevIndex);
      this.play();
    },

    nextTrack() {
      const nextIndex = playlistManager.getNextIndex();
      this.loadTrack(nextIndex);
      this.play();
    },

    seek(time) {
      elements.song.currentTime = Math.max(0, Math.min(time, state.duration));
    },

    setVolume(value) {
      const volume = parseFloat(value);
      state.volume = volume;
      state.isMuted = volume === 0;
      elements.song.volume = volume;
      this.updateVolumeUI();
    },

    toggleMute() {
      if (state.isMuted) {
        state.volume = state.previousVolume;
        elements.song.volume = state.previousVolume;
        elements.volumeSlider.value = state.previousVolume;
      } else {
        state.previousVolume = state.volume;
        state.volume = 0;
        elements.song.volume = 0;
        elements.volumeSlider.value = 0;
      }
      state.isMuted = !state.isMuted;
      this.updateVolumeUI();
    },

    updateVolumeUI() {
      const { volumeHighIcon, volumeLowIcon, volumeMuteIcon } = elements;

      // Hide all icons
      volumeHighIcon.style.display = 'none';
      volumeLowIcon.style.display = 'none';
      volumeMuteIcon.style.display = 'none';

      if (state.isMuted || state.volume === 0) {
        volumeMuteIcon.style.display = 'block';
      } else if (state.volume < 0.5) {
        volumeLowIcon.style.display = 'block';
      } else {
        volumeHighIcon.style.display = 'block';
      }
    },

    toggleShuffle() {
      state.isShuffled = !state.isShuffled;
      elements.shuffleBtn.classList.toggle('active', state.isShuffled);
      elements.shuffleBtn.setAttribute('aria-pressed', state.isShuffled);
    },

    cycleRepeatMode() {
      const modes = ['off', 'all', 'one'];
      const currentIndex = modes.indexOf(state.repeatMode);
      state.repeatMode = modes[(currentIndex + 1) % modes.length];

      elements.repeatBtn.classList.toggle('active', state.repeatMode !== 'off');
      elements.repeatBtn.setAttribute('aria-pressed', state.repeatMode !== 'off');

      // Update icon for repeat one
      const svg = elements.repeatBtn.querySelector('svg');
      if (state.repeatMode === 'one') {
        svg.innerHTML = `
          <polyline points="4 17 10 17 10 12"/>
          <path d="M10 12a5 5 0 0 1 5-5 5 5 0 0 1 5 5"/>
          <polyline points="20 7 14 7 14 12"/>
          <path d="M14 12a5 5 0 0 0-5 5 5 5 0 0 0 5 5"/>
          <text x="12" y="17" font-size="8" text-anchor="middle" fill="currentColor" font-weight="bold">1</text>
        `;
      } else {
        svg.innerHTML = `
          <polyline points="4 17 10 17 10 12"/>
          <path d="M10 12a5 5 0 0 1 5-5 5 5 0 0 1 5 5"/>
          <polyline points="20 7 14 7 14 12"/>
          <path d="M14 12a5 5 0 0 0-5 5 5 5 0 0 0 5 5"/>
        `;
      }
    },

    onLoadedMetadata() {
      state.duration = elements.song.duration;
      elements.progress.max = state.duration;
      elements.totalTime.textContent = utils.formatTime(state.duration);
    },

    onTimeUpdate() {
      if (state.isSeeking) return;

      state.currentTime = elements.song.currentTime;
      elements.progress.value = state.currentTime;
      elements.currentTime.textContent = utils.formatTime(state.currentTime);

      // Update progress fill
      const percent = (state.currentTime / state.duration) * 100;
      elements.progress.style.setProperty('--progress-width', `${percent}%`);

      // Update tooltip
      elements.progressTooltip.textContent = utils.formatTime(state.currentTime);
      elements.progressTooltip.style.left = `${percent}%`;
    },

    handleProgressInput(e) {
      state.isSeeking = true;
      const time = parseFloat(e.target.value);
      elements.currentTime.textContent = utils.formatTime(time);
      elements.progressTooltip.textContent = utils.formatTime(time);
      elements.progressTooltip.style.left = `${(time / state.duration) * 100}%`;
    },

    handleProgressChange(e) {
      state.isSeeking = false;
      const time = parseFloat(e.target.value);
      this.seek(time);
    },

    onEnded() {
      state.isPlaying = false;
      this.updatePlayPauseUI();

      switch (state.repeatMode) {
        case 'one':
          // Repeat current track
          elements.song.currentTime = 0;
          this.play();
          break;
        case 'all':
          // Play next track
          this.nextTrack();
          break;
        default:
          // Stop at end of playlist
          if (state.currentTrackIndex === state.playlist.length - 1) {
            elements.song.currentTime = 0;
            elements.progress.value = 0;
            elements.currentTime.textContent = '0:00';
          } else {
            this.nextTrack();
          }
          break;
      }
    },

    onPlay() {
      state.isPlaying = true;
      this.updatePlayPauseUI();
      elements.albumArtWrapper.classList.add('playing');
    },

    onPause() {
      state.isPlaying = false;
      this.updatePlayPauseUI();
      elements.albumArtWrapper.classList.remove('playing');
    },

    updatePlayPauseUI() {
      const { playIcon, pauseIcon, playPauseBtn } = elements;

      if (state.isPlaying) {
        playIcon.style.display = 'none';
        pauseIcon.style.display = 'block';
        playPauseBtn.setAttribute('aria-label', 'Pause');
        playPauseBtn.title = 'Pause';
      } else {
        playIcon.style.display = 'block';
        pauseIcon.style.display = 'none';
        playPauseBtn.setAttribute('aria-label', 'Play');
        playPauseBtn.title = 'Play';
      }
    },

    onError(event) {
      console.error('Audio error:', event);
      this.showError('Failed to load audio. Please try another track.');
    },

    onWaiting() {
      // Could show loading state
    },

    onCanPlay() {
      // Ready to play
    },

    showError(message) {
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

      setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => toast.remove(), 300);
      }, 5000);
    }
  };

  // ========================================
  // Keyboard Shortcuts
  // ========================================
  const keyboardManager = {
    init() {
      document.addEventListener('keydown', (e) => this.handleKeydown(e));
    },

    handleKeydown(e) {
      // Ignore if typing in input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          player.togglePlay();
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (e.ctrlKey || e.metaKey) {
            player.nextTrack();
          } else {
            player.seek(state.currentTime + 5);
          }
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (e.ctrlKey || e.metaKey) {
            player.prevTrack();
          } else {
            player.seek(state.currentTime - 5);
          }
        case 'ArrowUp':
          e.preventDefault();
          player.setVolume(Math.min(1, state.volume + 0.1));
          elements.volumeSlider.value = state.volume;
          break;
        case 'ArrowDown':
          e.preventDefault();
          player.setVolume(Math.max(0, state.volume - 0.1));
          elements.volumeSlider.value = state.volume;
          break;
        case 'KeyM':
          e.preventDefault();
          player.toggleMute();
          break;
        case 'KeyS':
          e.preventDefault();
          player.toggleShuffle();
          break;
        case 'KeyR':
          e.preventDefault();
          player.cycleRepeatMode();
          break;
        case 'KeyP':
          e.preventDefault();
          playlistManager.togglePlaylist();
          break;
        case 'Escape':
          if (state.isPlaylistOpen) {
            playlistManager.closePlaylist();
          }
          break;
        case 'Home':
          e.preventDefault();
          player.seek(0);
          break;
        case 'End':
          e.preventDefault();
          player.seek(state.duration);
          break;
      }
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
  // Accessibility
  // ========================================
  const a11y = {
    init() {
      this.announcePageLoad();
      this.handleFocusManagement();
    },

    announcePageLoad() {
      const announcement = document.createElement('div');
      announcement.setAttribute('role', 'status');
      announcement.setAttribute('aria-live', 'polite');
      announcement.className = 'visually-hidden';
      announcement.textContent = 'SoundWave music player loaded. Press Space to play, Arrow keys to navigate.';
      document.body.appendChild(announcement);

      setTimeout(() => announcement.remove(), 3000);
    },

    handleFocusManagement() {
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
  // Error Boundary
  // ========================================
  const errorBoundary = {
    init() {
      window.addEventListener('error', (event) => {
        console.error('[SoundWave] Uncaught error:', event.error);
      });

      window.addEventListener('unhandledrejection', (event) => {
        console.error('[SoundWave] Unhandled promise rejection:', event.reason);
        event.preventDefault();
      });
    }
  };

  // ========================================
  // Main Application
  // ========================================
  const app = {
    init() {
      console.log('[SoundWave] Initializing...');

      themeManager.init();
      playlistManager.init();
      player.init();
      keyboardManager.init();
      footerManager.init();
      a11y.init();
      errorBoundary.init();

      console.log('[SoundWave] Initialized successfully');
    }
  };

  // ========================================
  // Start Application
  // ========================================
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => app.init());
  } else {
    app.init();
  }

  // Expose for debugging (development only)
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.SoundWave = {
      state,
      elements,
      player,
      playlistManager,
      themeManager
    };
  }
})();
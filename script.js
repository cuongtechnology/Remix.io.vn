// DJ Music Player App
const API_BASE = window.location.origin;

class DJPlayer {
    constructor() {
        this.audio = new Audio();
        this.currentTrackIndex = 0;
        this.isPlaying = false;
        this.isShuffled = false;
        
        // Audio Context for Visualizer and EQ
        this.audioContext = null;
        this.audioSource = null;
        this.analyser = null;
        this.bassFilter = null;
        this.midFilter = null;
        this.trebleFilter = null;
        this.gainNode = null;
        
        // Wake Lock for keeping screen active
        this.wakeLock = null;
        
        // Playlist - will be loaded from backend
        this.playlist = [];
        
        this.init();
    }
    
    async init() {
        this.setupAudioContext();
        await this.loadMusicFromBackend();
        this.renderPlaylist();
        this.setupEventListeners();
        this.setupVisualizer();
        
        if (this.playlist.length > 0) {
            this.loadTrack(0);
        }
    }
    
    async loadMusicFromBackend() {
        console.log('Loading music from backend...');
        console.log('API_BASE:', API_BASE);
        
        try {
            const url = `${API_BASE}/api/music`;
            console.log('Fetching from:', url);
            
            const response = await fetch(url);
            console.log('Response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('API Response:', data);
            
            if (data.success && data.data && data.data.length > 0) {
                console.log(`Found ${data.data.length} tracks`);
                
                this.playlist = data.data.map(track => {
                    const mapped = {
                        id: track.id,
                        title: track.title,
                        artist: track.artist || 'Unknown Artist',
                        duration: this.formatTime(track.duration || 0),
                        url: `${API_BASE}/api/stream/${track.file_path}`,
                        thumbnail: track.thumbnail_path ? `${API_BASE}/api/thumbnail/${track.thumbnail_path.split('/').pop()}` : null,
                        emoji: this.getEmojiForSource(track.source)
                    };
                    console.log('Mapped track:', mapped);
                    return mapped;
                });
                
                console.log('Playlist loaded successfully:', this.playlist.length, 'tracks');
            } else {
                console.warn('No music in database');
                // Fallback to demo tracks if no music in database
                this.playlist = [
                    {
                        title: "No Music Yet",
                        artist: "Please add music via Admin Panel",
                        duration: "0:00",
                        url: "",
                        emoji: "🎵"
                    }
                ];
            }
        } catch (error) {
            console.error('Error loading music:', error);
            console.error('Error details:', error.message);
            console.error('Stack:', error.stack);
            
            // Show error in UI
            alert(`Failed to load music: ${error.message}\n\nCheck browser console for details.`);
            
            // Fallback to demo message
            this.playlist = [
                {
                    title: "Error Loading Music",
                    artist: `${error.message}`,
                    duration: "0:00",
                    url: "",
                    emoji: "⚠️"
                }
            ];
        }
    }
    
    getEmojiForSource(source) {
        const emojiMap = {
            'youtube': '📺',
            'upload': '📁',
            'soundcloud': '🎧',
            'spotify': '🎵'
        };
        return emojiMap[source] || '🎵';
    }
    
    setupAudioContext() {
        // Initialize Web Audio API
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Create audio nodes
        this.audioSource = this.audioContext.createMediaElementSource(this.audio);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        
        // Create EQ filters
        this.bassFilter = this.audioContext.createBiquadFilter();
        this.bassFilter.type = 'lowshelf';
        this.bassFilter.frequency.value = 200;
        this.bassFilter.gain.value = 0;
        
        this.midFilter = this.audioContext.createBiquadFilter();
        this.midFilter.type = 'peaking';
        this.midFilter.frequency.value = 1000;
        this.midFilter.Q.value = 0.5;
        this.midFilter.gain.value = 0;
        
        this.trebleFilter = this.audioContext.createBiquadFilter();
        this.trebleFilter.type = 'highshelf';
        this.trebleFilter.frequency.value = 3000;
        this.trebleFilter.gain.value = 0;
        
        this.gainNode = this.audioContext.createGain();
        
        // Connect nodes
        this.audioSource
            .connect(this.bassFilter)
            .connect(this.midFilter)
            .connect(this.trebleFilter)
            .connect(this.gainNode)
            .connect(this.analyser)
            .connect(this.audioContext.destination);
    }
    
    renderPlaylist() {
        const playlistEl = document.getElementById('playlist');
        playlistEl.innerHTML = this.playlist.map((track, index) => `
            <div class="playlist-item" data-index="${index}">
                <div class="playlist-item-cover">${track.emoji}</div>
                <div class="playlist-item-info">
                    <div class="playlist-item-title">${track.title}</div>
                    <div class="playlist-item-artist">${track.artist}</div>
                </div>
                <div class="playlist-item-duration">${track.duration}</div>
            </div>
        `).join('');
    }
    
    setupEventListeners() {
        // Play/Pause button
        document.getElementById('playBtn').addEventListener('click', () => this.togglePlay());
        
        // Previous/Next buttons
        document.getElementById('prevBtn').addEventListener('click', () => this.previousTrack());
        document.getElementById('nextBtn').addEventListener('click', () => this.nextTrack());
        
        // Volume control
        const volumeSlider = document.getElementById('volumeSlider');
        volumeSlider.addEventListener('input', (e) => {
            const volume = e.target.value / 100;
            this.audio.volume = volume;
            this.gainNode.gain.value = volume;
            document.getElementById('volumeValue').textContent = e.target.value + '%';
        });
        
        // EQ controls
        document.getElementById('bassKnob').addEventListener('input', (e) => {
            const value = (e.target.value - 100) / 5;
            this.bassFilter.gain.value = value;
            document.getElementById('bassValue').textContent = value > 0 ? '+' + value.toFixed(1) : value.toFixed(1);
        });
        
        document.getElementById('midKnob').addEventListener('input', (e) => {
            const value = (e.target.value - 100) / 5;
            this.midFilter.gain.value = value;
            document.getElementById('midValue').textContent = value > 0 ? '+' + value.toFixed(1) : value.toFixed(1);
        });
        
        document.getElementById('trebleKnob').addEventListener('input', (e) => {
            const value = (e.target.value - 100) / 5;
            this.trebleFilter.gain.value = value;
            document.getElementById('trebleValue').textContent = value > 0 ? '+' + value.toFixed(1) : value.toFixed(1);
        });
        
        // Progress slider
        const progressSlider = document.getElementById('progressSlider');
        progressSlider.addEventListener('input', (e) => {
            const time = (e.target.value / 100) * this.audio.duration;
            this.audio.currentTime = time;
        });
        
        // Playlist items
        document.getElementById('playlist').addEventListener('click', (e) => {
            const item = e.target.closest('.playlist-item');
            if (item) {
                const index = parseInt(item.dataset.index);
                this.loadTrack(index);
                this.play();
            }
        });
        
        // Shuffle button
        document.getElementById('shuffleBtn').addEventListener('click', () => this.shuffle());
        
        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', () => this.refreshPlaylist());
        
        // Audio events
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.nextTrack());
        this.audio.addEventListener('loadedmetadata', () => {
            this.updateDuration();
            this.showStatus('✓ Ready to play', 'ready');
        });
        
        this.audio.addEventListener('loadstart', () => {
            this.showStatus('⏳ Loading audio...', 'loading');
        });
        
        this.audio.addEventListener('canplay', () => {
            this.showStatus('✓ Ready', 'ready');
        });
        
        this.audio.addEventListener('error', (e) => {
            console.error('Audio error:', e);
            let errorMsg = '❌ Failed to load audio';
            if (this.audio.error) {
                switch(this.audio.error.code) {
                    case 1: errorMsg = '❌ Loading aborted'; break;
                    case 2: errorMsg = '❌ Network error'; break;
                    case 3: errorMsg = '❌ Decode failed'; break;
                    case 4: errorMsg = '❌ Format not supported'; break;
                }
            }
            this.showStatus(errorMsg, 'error');
        });
        
        this.audio.addEventListener('stalled', () => {
            console.warn('Audio stalled');
            this.showStatus('⚠️ Connection slow...', 'loading');
        });
        
        this.audio.addEventListener('waiting', () => {
            this.showStatus('⏳ Buffering...', 'loading');
        });
        
        this.audio.addEventListener('playing', () => {
            this.showStatus('▶️ Playing', 'ready');
        });
        
        this.audio.addEventListener('pause', () => {
            this.showStatus('⏸️ Paused', 'ready');
        });
        
        // Set initial volume
        this.audio.volume = 0.7;
        this.gainNode.gain.value = 0.7;
    }
    
    async refreshPlaylist() {
        const refreshBtn = document.getElementById('refreshBtn');
        
        // Visual feedback
        refreshBtn.style.transform = 'rotate(360deg)';
        refreshBtn.style.pointerEvents = 'none';
        
        // Reload music from backend
        await this.loadMusicFromBackend();
        this.renderPlaylist();
        
        // If no music was playing, load first track
        if (this.playlist.length > 0 && !this.audio.src) {
            this.loadTrack(0);
        }
        
        // Reset button
        setTimeout(() => {
            refreshBtn.style.transform = 'rotate(0deg)';
            refreshBtn.style.pointerEvents = 'auto';
        }, 500);
        
        // Show notification
        const notification = document.createElement('div');
        notification.className = 'refresh-notification';
        notification.textContent = `✅ Playlist refreshed! ${this.playlist.length} tracks loaded`;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
    
    setupVisualizer() {
        const canvas = document.getElementById('visualizer');
        const ctx = canvas.getContext('2d');
        
        // Set canvas size
        const resizeCanvas = () => {
            canvas.width = canvas.offsetWidth * window.devicePixelRatio;
            canvas.height = canvas.offsetHeight * window.devicePixelRatio;
            ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        };
        
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
        
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        
        const draw = () => {
            requestAnimationFrame(draw);
            
            this.analyser.getByteFrequencyData(dataArray);
            
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            const barWidth = (canvas.offsetWidth / bufferLength) * 2.5;
            let barHeight;
            let x = 0;
            
            const gradient = ctx.createLinearGradient(0, 0, canvas.offsetWidth, 0);
            gradient.addColorStop(0, '#00f2ff');
            gradient.addColorStop(0.5, '#ff00ff');
            gradient.addColorStop(1, '#ffcc00');
            
            for (let i = 0; i < bufferLength; i++) {
                barHeight = (dataArray[i] / 255) * canvas.offsetHeight * 0.8;
                
                ctx.fillStyle = gradient;
                ctx.fillRect(x, canvas.offsetHeight - barHeight, barWidth, barHeight);
                
                // Add glow effect
                ctx.shadowBlur = 20;
                ctx.shadowColor = '#00f2ff';
                
                x += barWidth + 1;
            }
        };
        
        draw();
        
        // Animate frequency bars
        this.animateFrequencyBars(dataArray, bufferLength);
    }
    
    animateFrequencyBars(dataArray, bufferLength) {
        const bars = document.querySelectorAll('.freq-bar');
        
        const animate = () => {
            requestAnimationFrame(animate);
            
            this.analyser.getByteFrequencyData(dataArray);
            
            bars.forEach((bar, i) => {
                const index = Math.floor((i / bars.length) * bufferLength);
                const value = dataArray[index];
                const height = (value / 255) * 100;
                bar.style.height = Math.max(height, 20) + '%';
            });
        };
        
        animate();
    }
    
    loadTrack(index) {
        if (index < 0 || index >= this.playlist.length) return;
        
        this.currentTrackIndex = index;
        const track = this.playlist[index];
        
        if (!track.url) {
            console.warn('No URL for track:', track);
            this.showStatus('❌ No audio file available', 'error');
            return;
        }
        
        // Show loading status
        this.showStatus('⏳ Loading...', 'loading');
        
        // Update UI
        document.getElementById('trackTitle').textContent = track.title;
        document.getElementById('trackArtist').textContent = track.artist;
        
        // Update playlist UI
        document.querySelectorAll('.playlist-item').forEach((item, i) => {
            item.classList.toggle('active', i === index);
        });
        
        // Load audio
        this.audio.src = track.url;
        
        // Update Media Session (for lock screen controls)
        this.updateMediaSession(track);
        
        // Send play count to backend
        if (track.id) {
            this.incrementPlayCount(track.id);
        }
    }
    
    updateMediaSession(track) {
        if ('mediaSession' in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: track.title,
                artist: track.artist,
                album: track.album || 'DJ Mix',
                artwork: track.thumbnail ? [
                    { src: track.thumbnail, sizes: '96x96', type: 'image/jpeg' },
                    { src: track.thumbnail, sizes: '128x128', type: 'image/jpeg' },
                    { src: track.thumbnail, sizes: '192x192', type: 'image/jpeg' },
                    { src: track.thumbnail, sizes: '256x256', type: 'image/jpeg' },
                    { src: track.thumbnail, sizes: '384x384', type: 'image/jpeg' },
                    { src: track.thumbnail, sizes: '512x512', type: 'image/jpeg' }
                ] : [
                    { 
                        src: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 512 512'><rect fill='%230a0a0f' width='512' height='512'/><text x='256' y='340' text-anchor='middle' font-size='280' fill='%2300f2ff'>🎧</text></svg>",
                        sizes: '512x512',
                        type: 'image/svg+xml'
                    }
                ]
            });
            
            // Set up action handlers for lock screen
            navigator.mediaSession.setActionHandler('play', () => this.play());
            navigator.mediaSession.setActionHandler('pause', () => this.pause());
            navigator.mediaSession.setActionHandler('previoustrack', () => this.previousTrack());
            navigator.mediaSession.setActionHandler('nexttrack', () => this.nextTrack());
            
            // Seek support
            navigator.mediaSession.setActionHandler('seekbackward', (details) => {
                this.audio.currentTime = Math.max(this.audio.currentTime - (details.seekOffset || 10), 0);
            });
            
            navigator.mediaSession.setActionHandler('seekforward', (details) => {
                this.audio.currentTime = Math.min(this.audio.currentTime + (details.seekOffset || 10), this.audio.duration);
            });
            
            console.log('Media Session updated for lock screen controls');
        }
    }
    
    showStatus(message, type) {
        const statusEl = document.getElementById('trackStatus');
        statusEl.textContent = message;
        statusEl.className = `track-status ${type}`;
        statusEl.style.display = 'block';
        
        // Auto-hide after 5 seconds for non-loading states
        if (type !== 'loading') {
            setTimeout(() => {
                statusEl.style.display = 'none';
            }, 5000);
        }
    }
    
    async incrementPlayCount(musicId) {
        try {
            await fetch(`${API_BASE}/api/music/${musicId}/play`, {
                method: 'POST'
            });
        } catch (error) {
            console.error('Error incrementing play count:', error);
        }
    }
    
    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    async play() {
        // Resume audio context if suspended
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        this.audio.play();
        this.isPlaying = true;
        
        // Update play button icon
        document.querySelector('.play-icon').style.display = 'none';
        document.querySelector('.pause-icon').style.display = 'block';
        
        // Request wake lock to prevent screen sleep during playback
        await this.requestWakeLock();
    }
    
    pause() {
        this.audio.pause();
        this.isPlaying = false;
        
        // Update play button icon
        document.querySelector('.play-icon').style.display = 'block';
        document.querySelector('.pause-icon').style.display = 'none';
        
        // Release wake lock when paused
        this.releaseWakeLock();
    }
    
    async requestWakeLock() {
        try {
            if ('wakeLock' in navigator) {
                this.wakeLock = await navigator.wakeLock.request('screen');
                console.log('Wake Lock active - screen will stay on');
                
                this.wakeLock.addEventListener('release', () => {
                    console.log('Wake Lock released');
                });
            }
        } catch (err) {
            console.warn('Wake Lock not supported or failed:', err);
        }
    }
    
    releaseWakeLock() {
        if (this.wakeLock !== null) {
            this.wakeLock.release()
                .then(() => {
                    this.wakeLock = null;
                })
                .catch(err => {
                    console.warn('Wake Lock release failed:', err);
                });
        }
    }
    
    nextTrack() {
        let nextIndex = this.currentTrackIndex + 1;
        if (nextIndex >= this.playlist.length) {
            nextIndex = 0;
        }
        this.loadTrack(nextIndex);
        this.play();
    }
    
    previousTrack() {
        let prevIndex = this.currentTrackIndex - 1;
        if (prevIndex < 0) {
            prevIndex = this.playlist.length - 1;
        }
        this.loadTrack(prevIndex);
        this.play();
    }
    
    shuffle() {
        // Shuffle playlist
        for (let i = this.playlist.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.playlist[i], this.playlist[j]] = [this.playlist[j], this.playlist[i]];
        }
        
        this.renderPlaylist();
        this.loadTrack(0);
        
        // Re-attach event listeners to new playlist items
        document.getElementById('playlist').addEventListener('click', (e) => {
            const item = e.target.closest('.playlist-item');
            if (item) {
                const index = parseInt(item.dataset.index);
                this.loadTrack(index);
                this.play();
            }
        });
        
        // Visual feedback
        const shuffleBtn = document.getElementById('shuffleBtn');
        shuffleBtn.style.transform = 'rotate(360deg)';
        setTimeout(() => {
            shuffleBtn.style.transform = 'rotate(0deg)';
        }, 300);
    }
    
    updateProgress() {
        const progress = (this.audio.currentTime / this.audio.duration) * 100;
        document.getElementById('progressSlider').value = progress || 0;
        
        // Update waveform progress
        const waveformProgress = document.querySelector('.waveform-progress');
        if (waveformProgress) {
            waveformProgress.style.setProperty('--progress', progress + '%');
            waveformProgress.querySelector('::before')?.style.setProperty('width', progress + '%');
        }
        
        // Update current time
        document.getElementById('currentTime').textContent = this.formatTime(this.audio.currentTime);
    }
    
    updateDuration() {
        document.getElementById('duration').textContent = this.formatTime(this.audio.duration);
    }
    
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
}

// Register Service Worker for PWA support
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registered:', registration.scope);
            })
            .catch(error => {
                console.warn('Service Worker registration failed:', error);
            });
    });
}

// Initialize player when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.djPlayer = new DJPlayer();
});

// Prevent page zoom on mobile
document.addEventListener('gesturestart', (e) => {
    e.preventDefault();
});

// Handle visibility change - auto refresh when coming back from admin
let wasHidden = false;
document.addEventListener('visibilitychange', async () => {
    if (document.hidden) {
        wasHidden = true;
    } else if (wasHidden && window.djPlayer) {
        // Page became visible again - refresh playlist
        console.log('Page visible again, refreshing playlist...');
        window.djPlayer.refreshPlaylist();
        wasHidden = false;
        
        // Re-acquire wake lock if playing
        if (window.djPlayer.isPlaying) {
            await window.djPlayer.requestWakeLock();
        }
    }
});

// Auto-refresh when page gets focus (coming back from admin panel)
window.addEventListener('focus', () => {
    if (window.djPlayer && document.hasFocus()) {
        // Check if we came from admin panel
        if (document.referrer.includes('/admin')) {
            console.log('Returned from admin, refreshing playlist...');
            window.djPlayer.refreshPlaylist();
        }
    }
});

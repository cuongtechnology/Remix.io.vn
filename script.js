// DJ Music Player App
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
        
        // Playlist
        this.playlist = [
            {
                title: "Electric Dreams",
                artist: "DJ Neon",
                duration: "4:32",
                url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                emoji: "⚡"
            },
            {
                title: "Midnight Groove",
                artist: "DJ Shadow",
                duration: "5:18",
                url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
                emoji: "🌙"
            },
            {
                title: "Neon Lights",
                artist: "DJ Pulse",
                duration: "4:45",
                url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
                emoji: "💫"
            },
            {
                title: "Cyber Wave",
                artist: "DJ Matrix",
                duration: "5:02",
                url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
                emoji: "🎵"
            },
            {
                title: "Future Beats",
                artist: "DJ Synth",
                duration: "4:28",
                url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
                emoji: "🔮"
            },
            {
                title: "Digital Paradise",
                artist: "DJ Vibe",
                duration: "5:12",
                url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
                emoji: "🌟"
            },
            {
                title: "Bass Drop",
                artist: "DJ Thunder",
                duration: "4:56",
                url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
                emoji: "💥"
            },
            {
                title: "Retro Vibes",
                artist: "DJ Cosmic",
                duration: "5:08",
                url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
                emoji: "🎸"
            }
        ];
        
        this.init();
    }
    
    init() {
        this.setupAudioContext();
        this.renderPlaylist();
        this.setupEventListeners();
        this.setupVisualizer();
        this.loadTrack(0);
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
        
        // Audio events
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.nextTrack());
        this.audio.addEventListener('loadedmetadata', () => this.updateDuration());
        
        // Set initial volume
        this.audio.volume = 0.7;
        this.gainNode.gain.value = 0.7;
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
        
        this.audio.src = track.url;
        
        // Update UI
        document.getElementById('trackTitle').textContent = track.title;
        document.getElementById('trackArtist').textContent = track.artist;
        
        // Update playlist UI
        document.querySelectorAll('.playlist-item').forEach((item, i) => {
            item.classList.toggle('active', i === index);
        });
    }
    
    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    play() {
        // Resume audio context if suspended
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
        
        this.audio.play();
        this.isPlaying = true;
        
        // Update play button icon
        document.querySelector('.play-icon').style.display = 'none';
        document.querySelector('.pause-icon').style.display = 'block';
    }
    
    pause() {
        this.audio.pause();
        this.isPlaying = false;
        
        // Update play button icon
        document.querySelector('.play-icon').style.display = 'block';
        document.querySelector('.pause-icon').style.display = 'none';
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

// Initialize player when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.djPlayer = new DJPlayer();
});

// Prevent page zoom on mobile
document.addEventListener('gesturestart', (e) => {
    e.preventDefault();
});

// Handle visibility change to pause/play
document.addEventListener('visibilitychange', () => {
    if (document.hidden && window.djPlayer && window.djPlayer.isPlaying) {
        // Keep playing in background
    }
});

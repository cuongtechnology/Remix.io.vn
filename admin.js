// Admin Panel JavaScript
const API_BASE = window.location.origin;

class AdminPanel {
    constructor() {
        this.currentTab = 'download';
        this.musicLibrary = [];
        this.init();
    }
    
    init() {
        this.setupTabs();
        this.setupDownloadTab();
        this.setupUploadTab();
        this.setupLibraryTab();
        this.setupModal();
        this.loadStats();
        this.loadMusicLibrary();
        this.startActiveDownloadsMonitor();
    }
    
    // Tab Management
    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                this.switchTab(tab);
            });
        });
    }
    
    switchTab(tab) {
        this.currentTab = tab;
        
        // Update buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });
        
        // Update content
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tab}-tab`);
        });
        
        // Load data if needed
        if (tab === 'library') {
            this.loadMusicLibrary();
        }
    }
    
    // Stats
    async loadStats() {
        try {
            const response = await fetch(`${API_BASE}/api/stats`);
            const data = await response.json();
            
            if (data.success) {
                const stats = data.data;
                document.getElementById('totalTracks').textContent = stats.total_tracks;
                document.getElementById('totalDuration').textContent = this.formatDuration(stats.total_duration);
                document.getElementById('totalPlays').textContent = stats.total_plays;
            }
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }
    
    // Download Tab
    setupDownloadTab() {
        const previewBtn = document.getElementById('previewBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const urlInput = document.getElementById('youtubeUrl');
        
        previewBtn.addEventListener('click', () => this.previewYouTube());
        downloadBtn.addEventListener('click', () => this.downloadYouTube());
        
        urlInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.previewYouTube();
            }
        });
        
        // Test URL links
        document.querySelectorAll('.test-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                document.getElementById('youtubeUrl').value = link.dataset.url;
                this.previewYouTube();
            });
        });
    }
    
    async previewYouTube() {
        const url = document.getElementById('youtubeUrl').value.trim();
        
        if (!url) {
            this.showStatus('downloadStatus', 'Please enter a YouTube URL', 'error');
            return;
        }
        
        this.showStatus('downloadStatus', '⏳ Fetching video info... (May take 10-30 seconds)', 'info');
        
        try {
            const response = await fetch(`${API_BASE}/api/download/youtube/info`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.displayPreview(data.data);
                document.getElementById('downloadStatus').style.display = 'none';
            } else {
                this.showStatus('downloadStatus', 
                    '⚠️ Preview failed. You can still try to download directly. Error: ' + (data.error || 'Failed to get video info'), 
                    'error');
            }
        } catch (error) {
            this.showStatus('downloadStatus', 
                '⚠️ Preview failed. You can still try to download directly. Error: ' + error.message, 
                'error');
        }
    }
    
    displayPreview(info) {
        const preview = document.getElementById('videoPreview');
        document.getElementById('previewThumbnail').src = info.thumbnail;
        document.getElementById('previewTitle').textContent = info.title;
        document.getElementById('previewArtist').textContent = info.artist || 'Unknown Artist';
        document.getElementById('previewDuration').textContent = this.formatDuration(info.duration);
        preview.style.display = 'block';
    }
    
    async downloadYouTube() {
        const url = document.getElementById('youtubeUrl').value.trim();
        
        if (!url) {
            this.showStatus('downloadStatus', 'Please enter a YouTube URL', 'error');
            return;
        }
        
        // Disable buttons during download
        const downloadBtn = document.getElementById('downloadBtn');
        const previewBtn = document.getElementById('previewBtn');
        downloadBtn.disabled = true;
        previewBtn.disabled = true;
        
        this.showStatus('downloadStatus', '⏳ Submitting download...', 'info');
        
        try {
            // Submit download (returns immediately with task_id)
            const response = await fetch(`${API_BASE}/api/download/youtube`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url })
            });
            
            const data = await response.json();
            
            if (data.success && data.task_id) {
                this.showStatus('downloadStatus', 
                    '✅ Download queued! You can leave this page. Download continues in background.', 
                    'success');
                
                // Clear input
                document.getElementById('youtubeUrl').value = '';
                document.getElementById('videoPreview').style.display = 'none';
                
                // Start polling status
                this.pollDownloadStatus(data.task_id);
                
                // Re-enable buttons after a moment
                setTimeout(() => {
                    downloadBtn.disabled = false;
                    previewBtn.disabled = false;
                }, 2000);
                
            } else {
                this.showStatus('downloadStatus', '❌ ' + (data.error || 'Failed to queue download'), 'error');
                downloadBtn.disabled = false;
                previewBtn.disabled = false;
            }
        } catch (error) {
            this.showStatus('downloadStatus', '❌ Error: ' + error.message, 'error');
            downloadBtn.disabled = false;
            previewBtn.disabled = false;
        }
    }
    
    async pollDownloadStatus(taskId) {
        let pollCount = 0;
        const maxPolls = 60; // Poll for max 5 minutes (60 * 5s = 300s)
        
        const poll = async () => {
            try {
                const response = await fetch(`${API_BASE}/api/download/status/${taskId}`);
                const data = await response.json();
                
                if (data.success && data.data) {
                    const status = data.data;
                    
                    // Update status message
                    if (status.status === 'queued') {
                        this.showStatus('downloadStatus', 
                            '⏳ Queued... Waiting for available slot', 'info');
                    } else if (status.status === 'downloading') {
                        this.showStatus('downloadStatus', 
                            `⏳ Downloading... ${status.progress}% - ${status.message}`, 'info');
                    } else if (status.status === 'processing') {
                        this.showStatus('downloadStatus', 
                            `⏳ Processing... ${status.progress}% - ${status.message}`, 'info');
                    } else if (status.status === 'completed') {
                        this.showStatus('downloadStatus', 
                            '✅ Download completed! Refreshing library...', 'success');
                        
                        // Refresh library
                        await this.loadStats();
                        await this.loadMusicLibrary();
                        
                        const musicList = await this.getMusicCount();
                        this.showStatus('downloadStatus', 
                            `✅ Success! Track added to library. Total: ${musicList}`, 'success');
                        
                        return; // Stop polling
                    } else if (status.status === 'failed') {
                        this.showStatus('downloadStatus', 
                            `❌ Download failed: ${status.error || status.message}`, 'error');
                        return; // Stop polling
                    }
                    
                    // Continue polling if still in progress
                    pollCount++;
                    if (pollCount < maxPolls) {
                        setTimeout(poll, 5000); // Poll every 5 seconds
                    } else {
                        this.showStatus('downloadStatus', 
                            '⏳ Download taking longer than expected. Check back later.', 'info');
                    }
                }
            } catch (error) {
                console.error('Polling error:', error);
            }
        };
        
        // Start polling after 2 seconds
        setTimeout(poll, 2000);
    }
    
    async getMusicCount() {
        try {
            const response = await fetch(`${API_BASE}/api/music`);
            const data = await response.json();
            return data.success ? data.count : 0;
        } catch {
            return 0;
        }
    }
    
    // Upload Tab
    setupUploadTab() {
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');
        
        uploadZone.addEventListener('click', () => fileInput.click());
        
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = 'var(--primary-color)';
        });
        
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.style.borderColor = '';
        });
        
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.style.borderColor = '';
            const files = e.dataTransfer.files;
            this.uploadFiles(files);
        });
        
        fileInput.addEventListener('change', (e) => {
            this.uploadFiles(e.target.files);
        });
    }
    
    async uploadFiles(files) {
        if (!files || files.length === 0) return;
        
        const progressDiv = document.getElementById('uploadProgress');
        const resultsDiv = document.getElementById('uploadResults');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        
        progressDiv.style.display = 'block';
        resultsDiv.innerHTML = '';
        
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const formData = new FormData();
            formData.append('file', file);
            
            progressText.textContent = `Uploading ${i + 1} of ${files.length}: ${file.name}`;
            progressFill.style.width = `${((i) / files.length) * 100}%`;
            
            try {
                const response = await fetch(`${API_BASE}/api/upload`, {
                    method: 'POST',
                    body: formData
                });
                
                const data = await response.json();
                
                if (data.success) {
                    resultsDiv.innerHTML += `
                        <div class="status-message success">
                            ✅ ${file.name} uploaded successfully
                        </div>
                    `;
                } else {
                    resultsDiv.innerHTML += `
                        <div class="status-message error">
                            ❌ ${file.name}: ${data.error}
                        </div>
                    `;
                }
            } catch (error) {
                resultsDiv.innerHTML += `
                    <div class="status-message error">
                        ❌ ${file.name}: ${error.message}
                    </div>
                `;
            }
        }
        
        progressFill.style.width = '100%';
        progressText.textContent = 'Upload complete!';
        
        setTimeout(() => {
            progressDiv.style.display = 'none';
            this.loadStats();
            this.loadMusicLibrary();
        }, 2000);
        
        // Clear file input
        document.getElementById('fileInput').value = '';
    }
    
    // Library Tab
    setupLibraryTab() {
        const refreshBtn = document.getElementById('refreshBtn');
        const searchInput = document.getElementById('searchInput');
        
        refreshBtn.addEventListener('click', () => this.loadMusicLibrary());
        
        searchInput.addEventListener('input', (e) => {
            this.filterLibrary(e.target.value);
        });
    }
    
    async loadMusicLibrary() {
        const libraryDiv = document.getElementById('musicLibrary');
        libraryDiv.innerHTML = '<div class="loading-spinner">Loading music library...</div>';
        
        try {
            const response = await fetch(`${API_BASE}/api/music`);
            const data = await response.json();
            
            if (data.success) {
                this.musicLibrary = data.data;
                this.renderLibrary(this.musicLibrary);
            } else {
                libraryDiv.innerHTML = '<div class="status-message error">Failed to load library</div>';
            }
        } catch (error) {
            libraryDiv.innerHTML = `<div class="status-message error">Error: ${error.message}</div>`;
        }
    }
    
    renderLibrary(music) {
        const libraryDiv = document.getElementById('musicLibrary');
        
        if (music.length === 0) {
            libraryDiv.innerHTML = `
                <div class="status-message info">
                    No music tracks yet. Start by downloading from YouTube or uploading files!
                </div>
            `;
            return;
        }
        
        libraryDiv.innerHTML = music.map(track => `
            <div class="music-item" data-id="${track.id}">
                <img src="${track.thumbnail_path ? `/api/thumbnail/${track.thumbnail_path.split('/').pop()}` : 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%2300f2ff" width="100" height="100"/><text x="50" y="55" text-anchor="middle" font-size="40" fill="white">🎵</text></svg>'}" 
                     class="music-thumbnail" alt="${track.title}">
                <div class="music-info">
                    <div class="music-title">${track.title}</div>
                    <div class="music-artist">${track.artist || 'Unknown Artist'}</div>
                    <div class="music-meta">
                        <span>⏱️ ${this.formatDuration(track.duration)}</span>
                        <span>▶️ ${track.play_count || 0} plays</span>
                        <span>📁 ${track.source || 'unknown'}</span>
                    </div>
                </div>
                <div class="music-actions">
                    <button class="icon-btn" onclick="adminPanel.editMusic(${track.id})" title="Edit">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
                        </svg>
                    </button>
                    <button class="icon-btn delete" onclick="adminPanel.deleteMusic(${track.id})" title="Delete">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                        </svg>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    filterLibrary(query) {
        if (!query) {
            this.renderLibrary(this.musicLibrary);
            return;
        }
        
        const filtered = this.musicLibrary.filter(track => {
            const searchText = `${track.title} ${track.artist} ${track.album}`.toLowerCase();
            return searchText.includes(query.toLowerCase());
        });
        
        this.renderLibrary(filtered);
    }
    
    // Modal
    setupModal() {
        const modal = document.getElementById('editModal');
        const closeBtn = document.getElementById('modalClose');
        const cancelBtn = document.getElementById('cancelEdit');
        const saveBtn = document.getElementById('saveEdit');
        
        closeBtn.addEventListener('click', () => this.closeModal());
        cancelBtn.addEventListener('click', () => this.closeModal());
        saveBtn.addEventListener('click', () => this.saveEdit());
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal();
            }
        });
    }
    
    async editMusic(id) {
        const track = this.musicLibrary.find(t => t.id === id);
        if (!track) return;
        
        document.getElementById('editMusicId').value = id;
        document.getElementById('editTitle').value = track.title || '';
        document.getElementById('editArtist').value = track.artist || '';
        document.getElementById('editAlbum').value = track.album || '';
        document.getElementById('editGenre').value = track.genre || '';
        document.getElementById('editYear').value = track.year || '';
        
        document.getElementById('editModal').classList.add('active');
    }
    
    async saveEdit() {
        const id = document.getElementById('editMusicId').value;
        const data = {
            title: document.getElementById('editTitle').value,
            artist: document.getElementById('editArtist').value,
            album: document.getElementById('editAlbum').value,
            genre: document.getElementById('editGenre').value,
            year: document.getElementById('editYear').value || null
        };
        
        try {
            const response = await fetch(`${API_BASE}/api/music/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.closeModal();
                this.loadMusicLibrary();
                this.loadStats();
            } else {
                alert('Failed to update music: ' + result.error);
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    }
    
    closeModal() {
        document.getElementById('editModal').classList.remove('active');
    }
    
    async deleteMusic(id) {
        if (!confirm('Are you sure you want to delete this track? This cannot be undone.')) {
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE}/api/music/${id}`, {
                method: 'DELETE'
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.loadMusicLibrary();
                this.loadStats();
            } else {
                alert('Failed to delete: ' + data.error);
            }
        } catch (error) {
            alert('Error: ' + error.message);
        }
    }
    
    // Utilities
    formatDuration(seconds) {
        if (!seconds || seconds === 0) return '0:00';
        const hours = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        
        if (hours > 0) {
            return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    showStatus(elementId, message, type) {
        const element = document.getElementById(elementId);
        element.textContent = message;
        element.className = `status-message ${type}`;
        element.style.display = 'block';
    }
    
    // Active Downloads Monitor
    startActiveDownloadsMonitor() {
        // Initial load
        this.updateActiveDownloads();
        
        // Refresh every 10 seconds
        this.activeDownloadsInterval = setInterval(() => {
            this.updateActiveDownloads();
        }, 10000);
    }
    
    async updateActiveDownloads() {
        try {
            const response = await fetch(`${API_BASE}/api/download/active`);
            const data = await response.json();
            
            if (data.success && data.data) {
                const activeCount = data.data.length;
                const activeDownloadsElement = document.getElementById('activeDownloads');
                const banner = document.getElementById('activeDownloadsBanner');
                const bannerText = document.getElementById('bannerText');
                
                // Update count
                if (activeDownloadsElement) {
                    activeDownloadsElement.textContent = activeCount;
                }
                
                // Show/hide banner based on active downloads
                if (banner && bannerText) {
                    if (activeCount > 0) {
                        banner.style.display = 'flex';
                        
                        // Get the most recent active download for banner text
                        const activeDownloads = data.data;
                        const latestDownload = activeDownloads[activeDownloads.length - 1];
                        
                        if (latestDownload.status === 'downloading') {
                            bannerText.textContent = `Downloading: ${latestDownload.progress}% - ${latestDownload.message || 'In progress...'}`;
                        } else if (latestDownload.status === 'processing') {
                            bannerText.textContent = `Processing: ${latestDownload.progress}% - ${latestDownload.message || 'Converting audio...'}`;
                        } else if (latestDownload.status === 'queued') {
                            bannerText.textContent = `${activeCount} download${activeCount > 1 ? 's' : ''} queued, waiting to start...`;
                        } else {
                            bannerText.textContent = `${activeCount} download${activeCount > 1 ? 's' : ''} in progress...`;
                        }
                    } else {
                        banner.style.display = 'none';
                    }
                }
                
                // Also refresh stats if there were active downloads before but now none
                // This ensures the total tracks count updates when downloads complete
                if (activeCount === 0 && this.lastActiveCount > 0) {
                    await this.loadStats();
                    await this.loadMusicLibrary();
                }
                
                this.lastActiveCount = activeCount;
            }
        } catch (error) {
            console.error('Error updating active downloads:', error);
        }
    }
    
    // Clean up interval on page unload
    destroy() {
        if (this.activeDownloadsInterval) {
            clearInterval(this.activeDownloadsInterval);
        }
    }
}

// Initialize admin panel
let adminPanel;
document.addEventListener('DOMContentLoaded', () => {
    adminPanel = new AdminPanel();
});

// Clean up on page unload
window.addEventListener('beforeunload', () => {
    if (adminPanel) {
        adminPanel.destroy();
    }
});

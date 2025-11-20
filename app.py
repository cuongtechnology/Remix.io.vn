"""
Flask Backend API for DJ Music Player
Handles music management, downloads, and admin operations
"""

from flask import Flask, request, jsonify, send_from_directory, send_file
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
import threading
from datetime import datetime

from database import (
    init_database, add_music, get_all_music, get_music_by_id,
    update_music, delete_music, increment_play_count,
    add_download_history, search_music
)
from music_downloader import MusicDownloader
from download_manager import download_manager

app = Flask(__name__, static_folder='.')
CORS(app)

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'mp3', 'wav', 'ogg', 'flac', 'm4a', 'aac', 'wma'}
MAX_CONTENT_LENGTH = 100 * 1024 * 1024  # 100MB max file size

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = MAX_CONTENT_LENGTH

# Create necessary directories
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Initialize database
init_database()

# Initialize downloader
downloader = MusicDownloader()

def allowed_file(filename):
    """Check if file extension is allowed"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# ==================== API ROUTES ====================

@app.route('/')
def index():
    """Serve the main application"""
    return send_file('index.html')

@app.route('/admin')
def admin():
    """Serve the admin panel"""
    return send_file('admin.html')

@app.route('/sw.js')
def service_worker():
    """Serve service worker with correct MIME type"""
    response = send_file('sw.js')
    response.headers['Content-Type'] = 'application/javascript'
    response.headers['Service-Worker-Allowed'] = '/'
    return response

@app.route('/manifest.json')
def manifest():
    """Serve PWA manifest"""
    response = send_file('manifest.json')
    response.headers['Content-Type'] = 'application/json'
    return response

@app.route('/<path:path>')
def serve_static(path):
    """Serve static files"""
    return send_from_directory('.', path)

# ==================== MUSIC API ====================

@app.route('/api/music', methods=['GET'])
def get_music():
    """Get all music tracks"""
    try:
        music_list = get_all_music()
        return jsonify({
            'success': True,
            'data': music_list,
            'count': len(music_list)
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/music/<int:music_id>', methods=['GET'])
def get_music_detail(music_id):
    """Get specific music track details"""
    try:
        music = get_music_by_id(music_id)
        if music:
            return jsonify({'success': True, 'data': music})
        else:
            return jsonify({'success': False, 'error': 'Music not found'}), 404
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/music/<int:music_id>', methods=['PUT'])
def update_music_track(music_id):
    """Update music track information"""
    try:
        data = request.get_json()
        update_music(music_id, data)
        return jsonify({'success': True, 'message': 'Music updated successfully'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/music/<int:music_id>', methods=['DELETE'])
def delete_music_track(music_id):
    """Delete a music track"""
    try:
        delete_music(music_id)
        return jsonify({'success': True, 'message': 'Music deleted successfully'})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/music/<int:music_id>/play', methods=['POST'])
def play_music(music_id):
    """Increment play count for a track"""
    try:
        increment_play_count(music_id)
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/music/search', methods=['GET'])
def search_music_api():
    """Search music by query"""
    try:
        query = request.args.get('q', '')
        if not query:
            return jsonify({'success': False, 'error': 'Query parameter required'}), 400
        
        results = search_music(query)
        return jsonify({
            'success': True,
            'data': results,
            'count': len(results)
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# ==================== AUDIO STREAMING ====================

@app.route('/api/stream/<path:filename>')
def stream_audio(filename):
    """Stream audio file"""
    try:
        # Security: ensure the file is within allowed directories
        if filename.startswith('music/'):
            directory = 'music'
            file = filename[6:]  # Remove 'music/' prefix
        elif filename.startswith('uploads/'):
            directory = 'uploads'
            file = filename[8:]  # Remove 'uploads/' prefix
        else:
            return jsonify({'error': 'Invalid file path'}), 400
        
        return send_from_directory(directory, file)
    except Exception as e:
        return jsonify({'error': str(e)}), 404

@app.route('/api/thumbnail/<path:filename>')
def serve_thumbnail(filename):
    """Serve thumbnail image"""
    try:
        return send_from_directory('thumbnails', filename)
    except Exception as e:
        return jsonify({'error': str(e)}), 404

# ==================== DOWNLOAD API ====================

@app.route('/api/download/youtube', methods=['POST'])
def download_youtube():
    """Add YouTube download to background queue"""
    try:
        data = request.get_json()
        url = data.get('url')
        
        if not url:
            return jsonify({'success': False, 'error': 'URL is required'}), 400
        
        # Validate YouTube URL
        if 'youtube.com' not in url and 'youtu.be' not in url:
            return jsonify({'success': False, 'error': 'Invalid YouTube URL'}), 400
        
        # Add to download queue (returns immediately)
        task_id = download_manager.add_download(url)
        
        return jsonify({
            'success': True,
            'message': 'Download queued successfully!',
            'task_id': task_id
        })
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/download/status/<task_id>', methods=['GET'])
def get_download_status(task_id):
    """Get status of a download task"""
    try:
        status = download_manager.get_task_status(task_id)
        
        if status:
            return jsonify({'success': True, 'data': status})
        else:
            return jsonify({'success': False, 'error': 'Task not found'}), 404
            
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/download/tasks', methods=['GET'])
def get_download_tasks():
    """Get all download tasks"""
    try:
        tasks = download_manager.get_all_tasks()
        return jsonify({
            'success': True,
            'data': tasks,
            'count': len(tasks)
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/download/active', methods=['GET'])
def get_active_downloads():
    """Get currently active downloads"""
    try:
        active = download_manager.get_active_downloads()
        return jsonify({
            'success': True,
            'data': active,
            'count': len(active)
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/download/youtube/info', methods=['POST'])
def get_youtube_info():
    """Get YouTube video info without downloading"""
    try:
        data = request.get_json()
        url = data.get('url')
        
        if not url:
            return jsonify({'success': False, 'error': 'URL is required'}), 400
        
        info = downloader.get_youtube_info(url)
        
        if info:
            return jsonify({'success': True, 'data': info})
        else:
            return jsonify({'success': False, 'error': 'Failed to get video info'}), 400
            
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# ==================== UPLOAD API ====================

@app.route('/api/upload', methods=['POST'])
def upload_file():
    """Upload music file"""
    try:
        if 'file' not in request.files:
            return jsonify({'success': False, 'error': 'No file provided'}), 400
        
        file = request.files['file']
        
        if file.filename == '':
            return jsonify({'success': False, 'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({
                'success': False,
                'error': f'File type not allowed. Allowed types: {", ".join(ALLOWED_EXTENSIONS)}'
            }), 400
        
        # Secure the filename
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        filename = f"{timestamp}_{filename}"
        
        file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(file_path)
        
        # Extract metadata
        music_data = downloader.extract_metadata_from_upload(file_path)
        
        # Add to database
        music_id = add_music(music_data)
        
        if music_id:
            return jsonify({
                'success': True,
                'message': 'File uploaded successfully',
                'music_id': music_id
            })
        else:
            return jsonify({'success': False, 'error': 'Failed to add music to database'}), 500
            
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# ==================== STATS API ====================

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get database statistics"""
    try:
        music_list = get_all_music()
        
        total_tracks = len(music_list)
        total_duration = sum(track.get('duration', 0) for track in music_list)
        total_plays = sum(track.get('play_count', 0) for track in music_list)
        
        # Get sources breakdown
        sources = {}
        for track in music_list:
            source = track.get('source', 'unknown')
            sources[source] = sources.get(source, 0) + 1
        
        return jsonify({
            'success': True,
            'data': {
                'total_tracks': total_tracks,
                'total_duration': total_duration,
                'total_plays': total_plays,
                'sources': sources
            }
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# ==================== ERROR HANDLERS ====================

@app.errorhandler(413)
def too_large(e):
    """Handle file too large error"""
    return jsonify({'success': False, 'error': 'File too large. Maximum size is 100MB'}), 413

@app.errorhandler(404)
def not_found(e):
    """Handle 404 errors"""
    return jsonify({'success': False, 'error': 'Resource not found'}), 404

@app.errorhandler(500)
def internal_error(e):
    """Handle 500 errors"""
    return jsonify({'success': False, 'error': 'Internal server error'}), 500

# ==================== MAIN ====================

if __name__ == '__main__':
    print("=" * 60)
    print("🎧 DJ Music Player Backend Starting...")
    print("=" * 60)
    print(f"Server running on: http://0.0.0.0:5000")
    print(f"Admin panel: http://0.0.0.0:5000/admin")
    print(f"Music directory: {os.path.abspath('music')}")
    print(f"Upload directory: {os.path.abspath(UPLOAD_FOLDER)}")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=5000, debug=True, threaded=True)

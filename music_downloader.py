"""
Music Downloader Module
Supports downloading from YouTube and other sources using yt-dlp
Extracts metadata and thumbnails
"""

import os
import yt_dlp
from mutagen.mp3 import MP3
from mutagen.id3 import ID3, TIT2, TPE1, TALB, TDRC, APIC, COMM
from mutagen.easyid3 import EasyID3
from PIL import Image
import requests
from io import BytesIO
import json

MUSIC_DIR = 'music'
THUMBNAILS_DIR = 'thumbnails'

# Create directories if they don't exist
os.makedirs(MUSIC_DIR, exist_ok=True)
os.makedirs(THUMBNAILS_DIR, exist_ok=True)

class MusicDownloader:
    """Handle music downloads from various sources"""
    
    def __init__(self):
        # Common options to bypass bot detection
        self.common_options = {
            'quiet': False,
            'no_warnings': False,
            'extract_flat': False,
            'extractor_args': {
                'youtube': {
                    'skip': ['hls', 'dash'],
                    'player_client': ['android', 'web'],
                }
            },
            'user_agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'sleep_interval': 1,
            'max_sleep_interval': 3,
        }
        
        self.download_options = {
            **self.common_options,
            'format': 'bestaudio/best',
            'postprocessors': [{
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'mp3',
                'preferredquality': '320',
            }],
            'outtmpl': os.path.join(MUSIC_DIR, '%(id)s.%(ext)s'),
            'writethumbnail': True,
        }
    
    def download_from_youtube(self, url):
        """Download music from YouTube URL"""
        try:
            print(f"Downloading from YouTube: {url}")
            
            # Get video info first with bot bypass options
            info_options = {**self.common_options, 'quiet': True}
            with yt_dlp.YoutubeDL(info_options) as ydl:
                info = ydl.extract_info(url, download=False)
            
            video_id = info.get('id', 'unknown')
            title = info.get('title', 'Unknown Title')
            artist = info.get('artist') or info.get('uploader', 'Unknown Artist')
            album = info.get('album', '')
            duration = int(info.get('duration', 0))
            description = info.get('description', '')
            
            # Get thumbnail URL
            thumbnail_url = None
            thumbnails = info.get('thumbnails', [])
            if thumbnails:
                # Get highest quality thumbnail
                thumbnail_url = thumbnails[-1]['url']
            
            # Download the audio
            with yt_dlp.YoutubeDL(self.download_options) as ydl:
                ydl.download([url])
            
            # Find the downloaded file
            file_path = os.path.join(MUSIC_DIR, f"{video_id}.mp3")
            
            if not os.path.exists(file_path):
                # Try to find with different extension
                for ext in ['mp3', 'm4a', 'webm']:
                    potential_path = os.path.join(MUSIC_DIR, f"{video_id}.{ext}")
                    if os.path.exists(potential_path):
                        file_path = potential_path
                        break
            
            # Download and save thumbnail
            thumbnail_path = None
            if thumbnail_url:
                thumbnail_path = self.download_thumbnail(thumbnail_url, video_id)
            
            # Extract metadata from file
            metadata = self.extract_metadata(file_path)
            
            # Merge with YouTube metadata
            music_data = {
                'title': title,
                'artist': artist,
                'album': album,
                'duration': duration,
                'file_path': file_path,
                'thumbnail_path': thumbnail_path,
                'source': 'youtube',
                'source_url': url,
                'format': 'mp3',
                'description': description[:500] if description else None,  # Limit description length
                'bitrate': metadata.get('bitrate'),
                'sample_rate': metadata.get('sample_rate'),
            }
            
            # Write metadata to file
            self.write_metadata(file_path, music_data, thumbnail_path)
            
            print(f"Successfully downloaded: {title}")
            return music_data
            
        except Exception as e:
            print(f"Error downloading from YouTube: {e}")
            raise e
    
    def download_thumbnail(self, url, video_id):
        """Download and save thumbnail image"""
        try:
            response = requests.get(url, timeout=10)
            if response.status_code == 200:
                img = Image.open(BytesIO(response.content))
                
                # Resize to reasonable size (max 500x500)
                img.thumbnail((500, 500), Image.Resampling.LANCZOS)
                
                # Save as JPEG
                thumbnail_path = os.path.join(THUMBNAILS_DIR, f"{video_id}.jpg")
                img.convert('RGB').save(thumbnail_path, 'JPEG', quality=85)
                
                return thumbnail_path
        except Exception as e:
            print(f"Error downloading thumbnail: {e}")
        
        return None
    
    def extract_metadata(self, file_path):
        """Extract metadata from audio file"""
        metadata = {}
        
        try:
            if file_path.endswith('.mp3'):
                audio = MP3(file_path)
                metadata['duration'] = int(audio.info.length)
                metadata['bitrate'] = audio.info.bitrate
                metadata['sample_rate'] = audio.info.sample_rate
                
                # Try to get ID3 tags
                try:
                    id3 = EasyID3(file_path)
                    metadata['title'] = id3.get('title', [None])[0]
                    metadata['artist'] = id3.get('artist', [None])[0]
                    metadata['album'] = id3.get('album', [None])[0]
                    metadata['genre'] = id3.get('genre', [None])[0]
                    metadata['year'] = id3.get('date', [None])[0]
                except:
                    pass
        except Exception as e:
            print(f"Error extracting metadata: {e}")
        
        return metadata
    
    def write_metadata(self, file_path, metadata, thumbnail_path=None):
        """Write metadata to audio file"""
        try:
            if not file_path.endswith('.mp3'):
                return
            
            audio = MP3(file_path, ID3=ID3)
            
            # Add ID3 tag if it doesn't exist
            try:
                audio.add_tags()
            except:
                pass
            
            # Write basic metadata
            if metadata.get('title'):
                audio.tags.add(TIT2(encoding=3, text=metadata['title']))
            
            if metadata.get('artist'):
                audio.tags.add(TPE1(encoding=3, text=metadata['artist']))
            
            if metadata.get('album'):
                audio.tags.add(TALB(encoding=3, text=metadata['album']))
            
            if metadata.get('year'):
                audio.tags.add(TDRC(encoding=3, text=str(metadata['year'])))
            
            if metadata.get('description'):
                audio.tags.add(COMM(encoding=3, lang='eng', desc='', text=metadata['description']))
            
            # Add thumbnail as album art
            if thumbnail_path and os.path.exists(thumbnail_path):
                with open(thumbnail_path, 'rb') as img_file:
                    audio.tags.add(
                        APIC(
                            encoding=3,
                            mime='image/jpeg',
                            type=3,  # Cover (front)
                            desc='Cover',
                            data=img_file.read()
                        )
                    )
            
            audio.save()
            print(f"Metadata written to: {file_path}")
            
        except Exception as e:
            print(f"Error writing metadata: {e}")
    
    def extract_metadata_from_upload(self, file_path):
        """Extract metadata from uploaded file"""
        metadata = self.extract_metadata(file_path)
        
        # Get file info
        file_size = os.path.getsize(file_path)
        file_ext = os.path.splitext(file_path)[1].lower()
        
        music_data = {
            'title': metadata.get('title') or os.path.basename(file_path),
            'artist': metadata.get('artist') or 'Unknown Artist',
            'album': metadata.get('album'),
            'duration': metadata.get('duration', 0),
            'file_path': file_path,
            'source': 'upload',
            'format': file_ext.replace('.', ''),
            'bitrate': metadata.get('bitrate'),
            'sample_rate': metadata.get('sample_rate'),
            'genre': metadata.get('genre'),
            'year': metadata.get('year'),
        }
        
        return music_data
    
    def get_youtube_info(self, url):
        """Get video info without downloading"""
        try:
            info_options = {**self.common_options, 'quiet': True}
            with yt_dlp.YoutubeDL(info_options) as ydl:
                info = ydl.extract_info(url, download=False)
                
                return {
                    'title': info.get('title') or 'Unknown Title',
                    'artist': info.get('artist') or info.get('uploader') or info.get('channel') or 'Unknown Artist',
                    'duration': info.get('duration', 0),
                    'thumbnail': info.get('thumbnail') or (info.get('thumbnails', [{}])[-1].get('url') if info.get('thumbnails') else None),
                    'description': info.get('description', '')[:200],
                }
        except Exception as e:
            print(f"Error getting YouTube info: {e}")
            return None

if __name__ == '__main__':
    # Test the downloader
    downloader = MusicDownloader()
    # Example: downloader.download_from_youtube('https://www.youtube.com/watch?v=...')

"""
Background Download Manager
Handles async downloads with status tracking
"""

import threading
import queue
import time
from datetime import datetime
from enum import Enum
from dataclasses import dataclass
from typing import Optional, Dict, List
import traceback

from music_downloader import MusicDownloader
from database import add_music, add_download_history

class DownloadStatus(Enum):
    QUEUED = "queued"
    DOWNLOADING = "downloading"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"

@dataclass
class DownloadTask:
    id: str
    url: str
    status: DownloadStatus
    progress: int = 0
    message: str = ""
    error: Optional[str] = None
    music_id: Optional[int] = None
    created_at: datetime = None
    completed_at: Optional[datetime] = None
    
    def __post_init__(self):
        if self.created_at is None:
            self.created_at = datetime.now()
    
    def to_dict(self):
        return {
            'id': self.id,
            'url': self.url,
            'status': self.status.value,
            'progress': self.progress,
            'message': self.message,
            'error': self.error,
            'music_id': self.music_id,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None
        }

class DownloadManager:
    """Manages background downloads with queue"""
    
    def __init__(self, max_workers=2):
        self.download_queue = queue.Queue()
        self.tasks: Dict[str, DownloadTask] = {}
        self.max_workers = max_workers
        self.workers = []
        self.running = True
        self.downloader = MusicDownloader()
        
        # Start worker threads
        self._start_workers()
    
    def _start_workers(self):
        """Start worker threads"""
        for i in range(self.max_workers):
            worker = threading.Thread(
                target=self._worker,
                name=f"DownloadWorker-{i}",
                daemon=True
            )
            worker.start()
            self.workers.append(worker)
            print(f"Started download worker: {worker.name}")
    
    def _worker(self):
        """Worker thread that processes downloads"""
        while self.running:
            try:
                # Get task from queue with timeout
                task_id = self.download_queue.get(timeout=1)
                
                if task_id not in self.tasks:
                    continue
                
                task = self.tasks[task_id]
                
                print(f"Worker {threading.current_thread().name} processing: {task.url}")
                
                # Update status to downloading
                task.status = DownloadStatus.DOWNLOADING
                task.progress = 10
                task.message = "Fetching video info..."
                
                try:
                    # Download with progress callback
                    task.progress = 20
                    task.message = "Downloading audio..."
                    
                    music_data = self.downloader.download_from_youtube(task.url)
                    
                    task.progress = 80
                    task.message = "Processing metadata..."
                    
                    # Add to database
                    music_id = add_music(music_data)
                    
                    if music_id:
                        task.status = DownloadStatus.COMPLETED
                        task.progress = 100
                        task.message = "Download completed successfully!"
                        task.music_id = music_id
                        task.completed_at = datetime.now()
                        
                        # Log success
                        add_download_history('youtube', task.url, music_id, 'success')
                        print(f"✅ Download completed: {music_data.get('title')} (ID: {music_id})")
                    else:
                        raise Exception("Failed to add music to database")
                    
                except Exception as e:
                    error_msg = str(e)
                    task.status = DownloadStatus.FAILED
                    task.error = error_msg
                    task.message = f"Download failed: {error_msg}"
                    task.completed_at = datetime.now()
                    
                    # Log failure
                    add_download_history('youtube', task.url, None, 'failed', error_msg)
                    print(f"❌ Download failed: {task.url}")
                    print(f"Error: {error_msg}")
                    traceback.print_exc()
                
                finally:
                    self.download_queue.task_done()
                    
            except queue.Empty:
                continue
            except Exception as e:
                print(f"Worker error: {e}")
                traceback.print_exc()
    
    def add_download(self, url: str) -> str:
        """Add a download task to the queue"""
        # Generate unique task ID
        task_id = f"dl_{int(time.time() * 1000)}"
        
        # Create task
        task = DownloadTask(
            id=task_id,
            url=url,
            status=DownloadStatus.QUEUED,
            message="Queued for download..."
        )
        
        # Store task
        self.tasks[task_id] = task
        
        # Add to queue
        self.download_queue.put(task_id)
        
        print(f"📥 Added download task: {task_id} - {url}")
        
        return task_id
    
    def get_task_status(self, task_id: str) -> Optional[Dict]:
        """Get status of a download task"""
        if task_id in self.tasks:
            return self.tasks[task_id].to_dict()
        return None
    
    def get_all_tasks(self, limit: int = 50) -> List[Dict]:
        """Get all tasks (recent first)"""
        tasks = sorted(
            self.tasks.values(),
            key=lambda t: t.created_at,
            reverse=True
        )
        return [task.to_dict() for task in tasks[:limit]]
    
    def get_active_downloads(self) -> List[Dict]:
        """Get currently active downloads"""
        active = [
            task.to_dict()
            for task in self.tasks.values()
            if task.status in [DownloadStatus.QUEUED, DownloadStatus.DOWNLOADING, DownloadStatus.PROCESSING]
        ]
        return active
    
    def cleanup_old_tasks(self, max_age_hours: int = 24):
        """Remove old completed tasks"""
        now = datetime.now()
        to_remove = []
        
        for task_id, task in self.tasks.items():
            if task.status in [DownloadStatus.COMPLETED, DownloadStatus.FAILED]:
                if task.completed_at:
                    age = (now - task.completed_at).total_seconds() / 3600
                    if age > max_age_hours:
                        to_remove.append(task_id)
        
        for task_id in to_remove:
            del self.tasks[task_id]
        
        if to_remove:
            print(f"🗑️ Cleaned up {len(to_remove)} old tasks")
    
    def shutdown(self):
        """Shutdown the download manager"""
        print("Shutting down download manager...")
        self.running = False
        
        # Wait for queue to empty
        self.download_queue.join()
        
        # Wait for workers
        for worker in self.workers:
            worker.join(timeout=5)
        
        print("Download manager shut down")

# Global instance
download_manager = DownloadManager(max_workers=2)

if __name__ == '__main__':
    # Test
    manager = DownloadManager(max_workers=1)
    
    # Add test download
    task_id = manager.add_download("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    print(f"Task ID: {task_id}")
    
    # Monitor progress
    while True:
        status = manager.get_task_status(task_id)
        if status:
            print(f"Status: {status['status']} - {status['progress']}% - {status['message']}")
            
            if status['status'] in ['completed', 'failed']:
                break
        
        time.sleep(2)
    
    manager.shutdown()

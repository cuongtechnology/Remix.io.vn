"""
Database module for DJ Music Player
Handles SQLite3 database operations for music management
"""

import sqlite3
import os
from datetime import datetime
import json

DATABASE_PATH = 'music_database.db'

def get_db_connection():
    """Create and return a database connection"""
    conn = sqlite3.connect(DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_database():
    """Initialize database with required tables"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Create music table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS music (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            artist TEXT,
            album TEXT,
            duration INTEGER,
            file_path TEXT NOT NULL UNIQUE,
            thumbnail_path TEXT,
            source TEXT,
            source_url TEXT,
            format TEXT,
            bitrate INTEGER,
            sample_rate INTEGER,
            genre TEXT,
            year INTEGER,
            description TEXT,
            tags TEXT,
            play_count INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create playlists table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS playlists (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create playlist_items table (many-to-many relationship)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS playlist_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            playlist_id INTEGER NOT NULL,
            music_id INTEGER NOT NULL,
            position INTEGER NOT NULL,
            added_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (playlist_id) REFERENCES playlists (id) ON DELETE CASCADE,
            FOREIGN KEY (music_id) REFERENCES music (id) ON DELETE CASCADE,
            UNIQUE(playlist_id, music_id)
        )
    ''')
    
    # Create download history table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS download_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            source TEXT NOT NULL,
            source_url TEXT NOT NULL,
            music_id INTEGER,
            status TEXT NOT NULL,
            error_message TEXT,
            downloaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (music_id) REFERENCES music (id) ON DELETE SET NULL
        )
    ''')
    
    # Create indexes for better performance
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_music_title ON music(title)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_music_artist ON music(artist)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_music_created_at ON music(created_at DESC)')
    cursor.execute('CREATE INDEX IF NOT EXISTS idx_playlist_items_playlist ON playlist_items(playlist_id)')
    
    conn.commit()
    conn.close()
    
    print("Database initialized successfully!")

def add_music(music_data):
    """Add a new music track to the database"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    try:
        cursor.execute('''
            INSERT INTO music (
                title, artist, album, duration, file_path, thumbnail_path,
                source, source_url, format, bitrate, sample_rate, genre,
                year, description, tags
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            music_data.get('title'),
            music_data.get('artist'),
            music_data.get('album'),
            music_data.get('duration'),
            music_data.get('file_path'),
            music_data.get('thumbnail_path'),
            music_data.get('source'),
            music_data.get('source_url'),
            music_data.get('format'),
            music_data.get('bitrate'),
            music_data.get('sample_rate'),
            music_data.get('genre'),
            music_data.get('year'),
            music_data.get('description'),
            json.dumps(music_data.get('tags', [])) if music_data.get('tags') else None
        ))
        
        music_id = cursor.lastrowid
        conn.commit()
        return music_id
        
    except sqlite3.IntegrityError as e:
        conn.rollback()
        print(f"Error adding music: {e}")
        return None
    finally:
        conn.close()

def get_all_music():
    """Get all music tracks from database"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        SELECT id, title, artist, album, duration, file_path, thumbnail_path,
               source, source_url, format, genre, year, description, tags,
               play_count, created_at
        FROM music
        ORDER BY created_at DESC
    ''')
    
    rows = cursor.fetchall()
    conn.close()
    
    music_list = []
    for row in rows:
        music = dict(row)
        if music['tags']:
            try:
                music['tags'] = json.loads(music['tags'])
            except:
                music['tags'] = []
        music_list.append(music)
    
    return music_list

def get_music_by_id(music_id):
    """Get a specific music track by ID"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('SELECT * FROM music WHERE id = ?', (music_id,))
    row = cursor.fetchone()
    conn.close()
    
    if row:
        music = dict(row)
        if music['tags']:
            try:
                music['tags'] = json.loads(music['tags'])
            except:
                music['tags'] = []
        return music
    return None

def update_music(music_id, music_data):
    """Update music track information"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    fields = []
    values = []
    
    for key, value in music_data.items():
        if key not in ['id', 'created_at']:
            if key == 'tags' and isinstance(value, list):
                value = json.dumps(value)
            fields.append(f"{key} = ?")
            values.append(value)
    
    if fields:
        fields.append("updated_at = ?")
        values.append(datetime.now().isoformat())
        values.append(music_id)
        
        query = f"UPDATE music SET {', '.join(fields)} WHERE id = ?"
        cursor.execute(query, values)
        conn.commit()
    
    conn.close()

def delete_music(music_id):
    """Delete a music track from database"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Get file paths before deleting
    cursor.execute('SELECT file_path, thumbnail_path FROM music WHERE id = ?', (music_id,))
    row = cursor.fetchone()
    
    if row:
        file_path = row['file_path']
        thumbnail_path = row['thumbnail_path']
        
        # Delete from database
        cursor.execute('DELETE FROM music WHERE id = ?', (music_id,))
        conn.commit()
        
        # Delete files
        if file_path and os.path.exists(file_path):
            try:
                os.remove(file_path)
            except Exception as e:
                print(f"Error deleting file {file_path}: {e}")
        
        if thumbnail_path and os.path.exists(thumbnail_path):
            try:
                os.remove(thumbnail_path)
            except Exception as e:
                print(f"Error deleting thumbnail {thumbnail_path}: {e}")
    
    conn.close()

def increment_play_count(music_id):
    """Increment play count for a music track"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        UPDATE music 
        SET play_count = play_count + 1, updated_at = ?
        WHERE id = ?
    ''', (datetime.now().isoformat(), music_id))
    
    conn.commit()
    conn.close()

def add_download_history(source, source_url, music_id=None, status='success', error_message=None):
    """Add download history record"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute('''
        INSERT INTO download_history (source, source_url, music_id, status, error_message)
        VALUES (?, ?, ?, ?, ?)
    ''', (source, source_url, music_id, status, error_message))
    
    conn.commit()
    conn.close()

def search_music(query):
    """Search music by title, artist, or album"""
    conn = get_db_connection()
    cursor = conn.cursor()
    
    search_query = f"%{query}%"
    cursor.execute('''
        SELECT * FROM music
        WHERE title LIKE ? OR artist LIKE ? OR album LIKE ?
        ORDER BY play_count DESC, created_at DESC
    ''', (search_query, search_query, search_query))
    
    rows = cursor.fetchall()
    conn.close()
    
    music_list = []
    for row in rows:
        music = dict(row)
        if music['tags']:
            try:
                music['tags'] = json.loads(music['tags'])
            except:
                music['tags'] = []
        music_list.append(music)
    
    return music_list

if __name__ == '__main__':
    # Initialize database when run directly
    init_database()

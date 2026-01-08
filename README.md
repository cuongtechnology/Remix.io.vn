# 🎧 DJ Music Player - Live Mix

Web app nghe nhạc DJ với giao diện giả lập trình phát nhạc chuyên nghiệp. Thiết kế mobile-first, one-page application với khả năng phát nhạc không giới hạn. **Có Admin Panel để quản lý nhạc, tải từ YouTube, và upload file.**

## ✨ Tính năng

### 🎵 Chức năng chính (Frontend)
- **Playlist động**: Tải nhạc từ database SQLite
- **Phát không giới hạn**: Tự động chuyển bài, lặp lại playlist
- **Visualizer âm nhạc**: Hiệu ứng đồ họa theo nhịp nhạc thời gian thực
- **EQ 3 băng tần**: Điều chỉnh Bass, Mid, Treble
- **Điều khiển volume**: Thanh trượt âm lượng mượt mà
- **Play count tracking**: Theo dõi số lượt phát

### 🎛️ Admin Panel (Backend)
- **Download từ YouTube**: Sử dụng yt-dlp để tải nhạc chất lượng cao
- **⭐ Background Downloads**: Tải nhạc trong nền, user có thể rời khỏi trang
- **Queue Management**: Hệ thống hàng đợi với 2 worker threads xử lý song song
- **Real-time Progress**: Cập nhật trạng thái tải xuống theo thời gian thực
- **Active Downloads Monitor**: Hiển thị số lượng downloads đang chạy
- **Upload file**: Hỗ trợ MP3, WAV, FLAC, OGG, M4A, AAC (max 100MB)
- **Metadata extraction**: Tự động trích xuất thông tin bài hát
- **Thumbnail management**: Tải và lưu ảnh thumbnail
- **Music library**: Quản lý, chỉnh sửa, xóa nhạc
- **Search function**: Tìm kiếm nhạc theo tên, nghệ sĩ, album
- **Statistics**: Hiển thị thống kê tổng quan

### 🎨 Giao diện
- **Mobile-first design**: Tối ưu cho điện thoại di động
- **Responsive**: Hoạt động tốt trên mọi thiết bị
- **Dark theme**: Giao diện tối với hiệu ứng neon
- **Gradient effects**: Màu sắc chuyển động đẹp mắt
- **Smooth animations**: Hiệu ứng chuyển động mượt mà

## 🚀 Cài đặt & Chạy

### Yêu cầu hệ thống
- Python 3.8+
- pip
- ffmpeg (cho yt-dlp)

### Cài đặt dependencies

```bash
# Clone hoặc tải project
cd /path/to/webapp

# Cài đặt Python packages
pip install -r requirements.txt

# Cài đặt ffmpeg (nếu chưa có)
# Ubuntu/Debian:
sudo apt install ffmpeg

# macOS:
brew install ffmpeg

# Windows: Download từ https://ffmpeg.org/
```

### Chạy ứng dụng

```bash
# Khởi động Flask server
python app.py

# Server sẽ chạy tại:
# - Frontend: http://localhost:5000
# - Admin Panel: http://localhost:5000/admin
```

## 🎮 Hướng dẫn sử dụng

### Điều khiển cơ bản (Player)
1. **Play/Pause**: Nhấn nút giữa màn hình
2. **Next/Previous**: Nút mũi tên hai bên
3. **Chọn bài**: Click vào bài trong playlist
4. **Shuffle**: Nhấn nút shuffle ở góc playlist
5. **Admin**: Click icon ⚙️ ở góc phải để vào Admin Panel

### Điều chỉnh âm thanh
1. **Volume**: Kéo thanh volume ở dưới nút điều khiển
2. **Bass**: Kéo thanh trượt Bass lên/xuống (-20 đến +20)
3. **Mid**: Kéo thanh trượt Mid lên/xuống (-20 đến +20)
4. **Treble**: Kéo thanh trượt Treble lên/xuống (-20 đến +20)

### Tua bài hát
- Kéo thanh tiến trình ở giữa màn hình

### Admin Panel

#### Download từ YouTube (Background Download)
1. Vào tab "Download from YouTube"
2. Paste URL YouTube
3. Click "Preview" để xem trước thông tin (optional)
4. Click "Download" để tải về
5. ✅ **Nhận thông báo ngay lập tức: "Download queued! You can leave this page."**
6. **Có thể rời khỏi trang** - Download tiếp tục trong nền
7. Theo dõi tiến trình qua:
   - Active Downloads counter (số lượng downloads đang chạy)
   - Banner hiển thị tiến độ % và trạng thái
   - Status updates mỗi 5 giây
8. Nhạc sẽ tự động thêm vào library khi hoàn thành

#### Upload File
1. Vào tab "Upload Files"
2. Click vào vùng upload hoặc kéo thả file
3. Chọn file âm thanh (MP3, WAV, FLAC, etc.)
4. File sẽ được upload và metadata tự động trích xuất

#### Quản lý Library
1. Vào tab "Music Library"
2. Xem danh sách tất cả bài hát
3. Click "Edit" (✏️) để chỉnh sửa thông tin
4. Click "Delete" (🗑️) để xóa bài
5. Sử dụng Search để tìm kiếm

## 🔧 Công nghệ sử dụng

### Frontend
- **HTML5**: Cấu trúc semantic
- **CSS3**: Animations, gradients, flexbox
- **JavaScript (ES6+)**: Class-based OOP, Fetch API
- **Web Audio API**: EQ filters, analyser, visualizer
- **Canvas API**: Frequency visualizer

### Backend
- **Flask**: Web framework
- **SQLite3**: Database
- **yt-dlp**: YouTube downloader
- **Mutagen**: Audio metadata extraction
- **Pillow**: Image processing
- **Flask-CORS**: Cross-origin support

## 📄 Cấu trúc file

```
webapp/
├── app.py                               # Flask backend server
├── database.py                          # SQLite database operations
├── music_downloader.py                  # YouTube & file handling
├── download_manager.py                  # ⭐ Background download queue system
├── index.html                           # Frontend player
├── styles.css                           # Player styling
├── script.js                            # Player logic
├── admin.html                           # Admin panel UI
├── admin.css                            # Admin styling
├── admin.js                             # Admin logic
├── requirements.txt                     # Python dependencies
├── .gitignore                          # Git ignore rules
├── README.md                           # Documentation
├── IOS_GUIDE.md                        # iOS usage guide
├── BACKGROUND_DOWNLOAD_IMPLEMENTATION.md # Background download technical docs
├── DEPLOYMENT_STATUS.md                # Deployment status & completion summary
├── music/                              # Downloaded music (auto-created)
├── uploads/                            # Uploaded files (auto-created)
├── thumbnails/                         # Thumbnail images (auto-created)
└── music_database.db                   # SQLite database (auto-created)
```

## 🎯 Tính năng đặc biệt

### Web Audio API Features
- **Real-time frequency analysis**: Phân tích tần số thời gian thực
- **3-band EQ**: Bộ lọc âm thanh 3 băng tần chuyên nghiệp
- **Gain control**: Điều khiển độ to riêng biệt
- **Visualizer**: Hiển thị phổ âm thanh động

### Backend Features
- **yt-dlp integration**: Tải nhạc chất lượng cao từ YouTube
- **⭐ Background download system**: Queue-based với worker threads
- **⭐ Non-blocking API**: User submit và rời khỏi ngay lập tức
- **⭐ Real-time progress tracking**: Cập nhật trạng thái mỗi 5 giây
- **⭐ 2 concurrent workers**: Xử lý 2 downloads đồng thời
- **Metadata extraction**: Tự động lấy title, artist, album, duration
- **Thumbnail download**: Tự động tải và resize ảnh thumbnail
- **ID3 tag writing**: Ghi metadata vào file MP3
- **Play count tracking**: Thống kê số lượt nghe

### Performance Optimizations
- **RequestAnimationFrame**: Animations mượt 60fps
- **Canvas rendering**: Hiệu suất cao cho visualizer
- **Background downloads**: Download không block UI
- **Database indexing**: Truy vấn nhanh
- **File streaming**: Không tải toàn bộ file vào RAM

## 🌟 API Endpoints

### Music API
- `GET /api/music` - Lấy tất cả bài hát
- `GET /api/music/<id>` - Lấy chi tiết bài hát
- `PUT /api/music/<id>` - Cập nhật thông tin
- `DELETE /api/music/<id>` - Xóa bài hát
- `POST /api/music/<id>/play` - Tăng play count
- `GET /api/music/search?q=<query>` - Tìm kiếm

### Download API
- `POST /api/download/youtube` - Submit download (returns task_id immediately)
- `POST /api/download/youtube/info` - Lấy info video
- `GET /api/download/status/<task_id>` - ⭐ Poll download progress
- `GET /api/download/active` - ⭐ Get all active downloads
- `GET /api/download/tasks` - ⭐ Get all task history

### Upload API
- `POST /api/upload` - Upload file

### Streaming API
- `GET /api/stream/<path>` - Stream audio file
- `GET /api/thumbnail/<filename>` - Lấy thumbnail

### Stats API
- `GET /api/stats` - Thống kê tổng quan

## 📱 Tương thích

- ✅ Chrome/Edge (Desktop & Mobile)
- ✅ Safari (iOS & macOS)
- ✅ Firefox
- ✅ Samsung Internet
- ✅ Opera

## 🔐 Bảo mật

- File paths được validate để tránh path traversal
- Uploaded files được scan extension
- File size limit: 100MB
- Secure filename handling
- CORS configured properly

## 🛠️ Troubleshooting

### yt-dlp lỗi "Unable to extract"
```bash
# Update yt-dlp
pip install --upgrade yt-dlp
```

### ffmpeg not found
```bash
# Cài đặt ffmpeg
sudo apt install ffmpeg  # Ubuntu/Debian
brew install ffmpeg      # macOS
```

### Permission denied trên music/uploads folders
```bash
# Cấp quyền write
chmod -R 755 music/ uploads/ thumbnails/
```

### Database locked error
```bash
# Đóng các connection cũ và restart server
rm music_database.db
python app.py
```

## 🔮 Future Enhancements

### ✅ Completed Features
- ✅ Download từ YouTube (yt-dlp)
- ✅ Upload nhạc từ máy tính
- ✅ SQLite database
- ✅ Admin Panel
- ✅ Metadata extraction
- ✅ **Background download system**
- ✅ **Queue management với worker threads**
- ✅ **Real-time progress monitoring**
- ✅ **iOS lock screen controls**
- ✅ **PWA support**

### 🚀 Planned Features
- [ ] Pause/Resume downloads
- [ ] Retry failed downloads
- [ ] Priority queue
- [ ] Progress persistence across restarts
- [ ] Playlist/batch downloads
- [ ] Playlist management
- [ ] User authentication
- [ ] Favorite tracks
- [ ] Crossfade between tracks
- [ ] More DJ effects (echo, reverb, flanger)
- [ ] Session recording
- [ ] Social sharing
- [ ] Dark/Light theme toggle
- [ ] Multiple language support

## 📞 Support

Mọi thắc mắc hoặc đề xuất tính năng, vui lòng liên hệ!

## 📝 License

MIT License - Free to use and modify

---

**Made with ❤️ for music lovers! 🎧✨**

**Enjoy your music!**

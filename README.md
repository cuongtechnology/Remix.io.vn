# 🎧 DJ Music Player - Live Mix

Web app nghe nhạc DJ với giao diện giả lập trình phát nhạc chuyên nghiệp. Thiết kế mobile-first, one-page application với khả năng phát nhạc không giới hạn.

## ✨ Tính năng

### 🎵 Chức năng chính
- **Playlist đầy đủ**: 8 bài nhạc DJ với khả năng phát liên tục
- **Phát không giới hạn**: Tự động chuyển bài, lặp lại playlist
- **Visualizer âm nhạc**: Hiệu ứng đồ họa theo nhịp nhạc thời gian thực
- **EQ 3 băng tần**: Điều chỉnh Bass, Mid, Treble
- **Điều khiển volume**: Thanh trượt âm lượng mượt mà

### 🎨 Giao diện
- **Mobile-first design**: Tối ưu cho điện thoại di động
- **Responsive**: Hoạt động tốt trên mọi thiết bị
- **Dark theme**: Giao diện tối với hiệu ứng neon
- **Gradient effects**: Màu sắc chuyển động đẹp mắt
- **Smooth animations**: Hiệu ứng chuyển động mượt mà

### 🎛️ Tính năng DJ
- **Waveform display**: Hiển thị dạng sóng âm thanh
- **Frequency bars**: 8 thanh tần số nhảy theo nhịp
- **EQ controls**: Điều chỉnh âm thanh chuyên nghiệp
- **Live indicator**: Hiển thị trạng thái phát trực tiếp
- **Shuffle mode**: Trộn ngẫu nhiên danh sách phát

## 🚀 Cài đặt & Chạy

### Chạy local
```bash
# Mở file index.html trực tiếp trong trình duyệt
# Hoặc sử dụng Live Server
python -m http.server 8000
```

### Chạy trên web server
```bash
# Upload 3 file: index.html, styles.css, script.js lên web hosting
# Truy cập qua URL của bạn
```

## 🎮 Hướng dẫn sử dụng

### Điều khiển cơ bản
1. **Play/Pause**: Nhấn nút giữa màn hình
2. **Next/Previous**: Nút mũi tên hai bên
3. **Chọn bài**: Click vào bài trong playlist
4. **Shuffle**: Nhấn nút shuffle ở góc playlist

### Điều chỉnh âm thanh
1. **Volume**: Kéo thanh volume ở dưới nút điều khiển
2. **Bass**: Kéo thanh trượt Bass lên/xuống
3. **Mid**: Kéo thanh trượt Mid lên/xuống
4. **Treble**: Kéo thanh trượt Treble lên/xuống

### Tua bài hát
- Kéo thanh tiến trình ở giữa màn hình

## 🎵 Playlist

Web app đi kèm với 8 bài nhạc mẫu:
1. ⚡ Electric Dreams - DJ Neon (4:32)
2. 🌙 Midnight Groove - DJ Shadow (5:18)
3. 💫 Neon Lights - DJ Pulse (4:45)
4. 🎵 Cyber Wave - DJ Matrix (5:02)
5. 🔮 Future Beats - DJ Synth (4:28)
6. 🌟 Digital Paradise - DJ Vibe (5:12)
7. 💥 Bass Drop - DJ Thunder (4:56)
8. 🎸 Retro Vibes - DJ Cosmic (5:08)

## 🔧 Công nghệ sử dụng

- **HTML5**: Cấu trúc semantic
- **CSS3**: Animations, gradients, flexbox
- **JavaScript (ES6+)**: Class-based OOP
- **Web Audio API**: EQ filters, analyser, visualizer
- **Canvas API**: Frequency visualizer

## 📱 Tương thích

- ✅ Chrome/Edge (Desktop & Mobile)
- ✅ Safari (iOS & macOS)
- ✅ Firefox
- ✅ Samsung Internet
- ✅ Opera

## 🎨 Customization

### Thay đổi màu sắc
Chỉnh sửa CSS variables trong `styles.css`:
```css
:root {
    --primary-color: #00f2ff;
    --secondary-color: #ff00ff;
    --accent-color: #ffcc00;
}
```

### Thêm nhạc mới
Thêm track vào array `playlist` trong `script.js`:
```javascript
{
    title: "Tên bài hát",
    artist: "Tên DJ",
    duration: "X:XX",
    url: "https://link-to-music.mp3",
    emoji: "🎵"
}
```

## 📄 Cấu trúc file

```
webapp/
├── index.html      # Cấu trúc HTML
├── styles.css      # Styling & animations
├── script.js       # Logic & functionality
└── README.md       # Documentation
```

## 🎯 Tính năng đặc biệt

### Web Audio API Features
- **Real-time frequency analysis**: Phân tích tần số thời gian thực
- **3-band EQ**: Bộ lọc âm thanh 3 băng tần chuyên nghiệp
- **Gain control**: Điều khiển độ to riêng biệt
- **Visualizer**: Hiển thị phổ âm thanh động

### Performance Optimizations
- **RequestAnimationFrame**: Animations mượt 60fps
- **Canvas rendering**: Hiệu suất cao cho visualizer
- **Debounced events**: Tối ưu event handlers
- **Lazy loading**: Tải nhạc khi cần thiết

## 🌟 Highlights

- ⚡ **Hiệu suất cao**: Chạy mượt mà trên mọi thiết bị
- 🎨 **Thiết kế đẹp**: Giao diện neon với gradients
- 🎵 **Âm thanh chất lượng**: Web Audio API với EQ
- 📱 **Mobile-first**: Tối ưu cho điện thoại
- 🔄 **Auto-play**: Tự động chuyển bài

## 🔮 Future Enhancements

- [ ] Upload nhạc từ máy tính
- [ ] Lưu playlist yêu thích
- [ ] Thêm crossfade giữa các bài
- [ ] Thêm các hiệu ứng DJ (echo, reverb, flanger)
- [ ] Ghi lại mix session
- [ ] Chia sẻ playlist

## 📞 Support

Mọi thắc mắc hoặc đề xuất tính năng, vui lòng liên hệ!

---

**Enjoy your music! 🎧✨**

# 📱 Hướng dẫn sử dụng trên iOS

## 🎯 Vấn đề: Nhạc bị tắt khi khóa màn hình

### **Nguyên nhân:**
iOS Safari tự động pause audio khi:
- Lock screen (khóa màn hình)
- Switch sang app khác
- Screen timeout (tắt màn hình tự động)

### **Giải pháp đã implement:**

---

## ✅ **Option 1: Sử dụng ngay trên Safari** (Đã có Media Session)

### **Tính năng mới:**
- ✅ **Lock Screen Controls**: Điều khiển từ màn hình khóa
- ✅ **Media Info**: Hiển thị tên bài, nghệ sĩ, artwork
- ✅ **Play/Pause**: Nút play/pause trên lock screen
- ✅ **Next/Previous**: Chuyển bài từ lock screen
- ✅ **Seek**: Tua nhanh/lùi 10 giây

### **Cách dùng:**
1. Mở Safari
2. Truy cập: https://5000-io7s8fr7selykhjsqou3f-5634da27.sandbox.novita.ai
3. Chơi nhạc
4. **Khóa màn hình**
5. Swipe lên để xem controls
6. Thấy:
   ```
   ┌─────────────────────────┐
   │  🎧                      │
   │  Tattoo                  │
   │  Loreen                  │
   │                          │
   │  ⏮️  ⏪  ▶️  ⏩  ⏭️      │
   └─────────────────────────┘
   ```

### **Hạn chế:**
- ⚠️ Có thể vẫn pause sau 1-2 phút (giới hạn của iOS Safari)
- ⚠️ Không chạy background liên tục
- ⚠️ Cần unlock để resume nếu bị pause

---

## ✅ **Option 2: Cài đặt như PWA** (Recommended - Best Experience)

### **Tại sao nên cài PWA?**
- ✅ Chạy như native app
- ✅ Background audio tốt hơn
- ✅ Full screen (không có browser bar)
- ✅ Icon trên Home Screen
- ✅ Offline support
- ✅ Faster loading (có cache)

### **Cách cài đặt PWA:**

#### **Bước 1: Mở Safari**
- Truy cập: https://5000-io7s8fr7selykhjsqou3f-5634da27.sandbox.novita.ai

#### **Bước 2: Add to Home Screen**
1. Tap nút **Share** (ô vuông có mũi tên lên) ở bottom bar
2. Scroll xuống tìm **"Add to Home Screen"**
3. Tap vào đó
4. Đặt tên: **"DJ Player"** (hoặc tên khác)
5. Tap **"Add"**

#### **Bước 3: Mở từ Home Screen**
1. Tìm icon **🎧 DJ Player** trên Home Screen
2. Tap để mở
3. App chạy full screen như native app

#### **Bước 4: Test Lock Screen**
1. Play nhạc trong PWA
2. Lock màn hình
3. Nhạc tiếp tục chạy! ✅
4. Swipe lên để control từ lock screen

---

## 🎮 **Lock Screen Controls**

### **Trên Lock Screen bạn có thể:**

```
┌───────────────────────────────┐
│                               │
│         🎧 Album Art          │
│                               │
│         Track Title           │
│         Artist Name           │
│         Album Name            │
│                               │
│    ⏮️      ⏪     ▶️    ⏩     ⏭️    │
│  Previous  -10s  Play  +10s  Next │
│                               │
│    ═══════●════════           │
│    0:45          3:42         │
│                               │
│         Volume Slider         │
└───────────────────────────────┘
```

### **Các phím tắt:**
- **▶️ Play/Pause**: Phát/Dừng nhạc
- **⏭️ Next**: Bài tiếp theo
- **⏮️ Previous**: Bài trước đó
- **⏩ Seek Forward**: Tua +10 giây
- **⏪ Seek Backward**: Lùi -10 giây
- **Volume**: Điều chỉnh âm lượng
- **Progress Bar**: Kéo để tua đến vị trí bất kỳ

---

## 🔧 **Troubleshooting**

### **Vấn đề 1: Vẫn bị pause sau vài phút**
**Nguyên nhân:** iOS battery optimization  
**Giải pháp:**
1. Sử dụng PWA (Option 2 ở trên)
2. Giữ screen sáng (Wake Lock đã enable)
3. Kết nối sạc khi nghe lâu

### **Vấn đề 2: Controls không xuất hiện trên lock screen**
**Nguyên nhân:** Media Session chưa khởi tạo  
**Giải pháp:**
1. Reload page (kéo xuống để refresh)
2. Clear Safari cache
3. Thử PWA mode

### **Vấn đề 3: Artwork không hiển thị**
**Nguyên nhân:** Track không có thumbnail  
**Giải pháp:**
- Sẽ hiển thị default icon 🎧
- Upload tracks có album art
- Download từ YouTube (có thumbnail)

### **Vấn đề 4: Next/Previous không hoạt động**
**Nguyên nhân:** JavaScript error  
**Giải pháp:**
1. Check console log (Safari Developer)
2. Refresh page
3. Clear cache và thử lại

---

## 📊 **So sánh Safari vs PWA**

| Feature | Safari | PWA (Installed) |
|---------|--------|-----------------|
| Lock Screen Controls | ✅ Yes | ✅ Yes |
| Background Audio | ⚠️ Limited | ✅ Better |
| Full Screen | ❌ No | ✅ Yes |
| Offline Support | ❌ No | ✅ Yes |
| Home Screen Icon | ❌ No | ✅ Yes |
| Auto Pause | ⚠️ 1-2 mins | ⚠️ 5-10 mins |
| Battery Impact | 😐 Normal | 😊 Optimized |

---

## 🎯 **Best Practices cho iOS**

### **Để có trải nghiệm tốt nhất:**

1. **Cài đặt PWA** (Add to Home Screen)
2. **Sử dụng headphones/AirPods** (kết nối Bluetooth)
3. **Keep screen on** khi nghe lâu (Wake Lock tự động)
4. **Download tracks trước** để offline playback
5. **Update iOS** lên version mới nhất

### **Tips:**
- 💡 Lock screen controls chỉ xuất hiện khi nhạc đang chạy
- 💡 Swipe lên từ bottom để control center
- 💡 AirPods có auto-play/pause khi đeo/tháo
- 💡 CarPlay cũng sẽ hiển thị controls
- 💡 Siri có thể control: "Hey Siri, play/pause"

---

## 🚀 **Features đã implement**

### **Media Session API:**
```javascript
✅ navigator.mediaSession.metadata
✅ navigator.mediaSession.setActionHandler('play')
✅ navigator.mediaSession.setActionHandler('pause')
✅ navigator.mediaSession.setActionHandler('nexttrack')
✅ navigator.mediaSession.setActionHandler('previoustrack')
✅ navigator.mediaSession.setActionHandler('seekforward')
✅ navigator.mediaSession.setActionHandler('seekbackward')
```

### **Wake Lock API:**
```javascript
✅ navigator.wakeLock.request('screen')
✅ Auto-release on pause
✅ Re-acquire on visibility change
```

### **Service Worker:**
```javascript
✅ Cache static assets
✅ Offline UI support
✅ Background sync
```

### **PWA Manifest:**
```json
✅ Standalone display mode
✅ Custom icons
✅ Theme colors
✅ Orientation lock
```

---

## 📱 **Kiểm tra support**

### **Test trong Console:**
```javascript
// Check Media Session support
console.log('Media Session:', 'mediaSession' in navigator);

// Check Wake Lock support
console.log('Wake Lock:', 'wakeLock' in navigator);

// Check Service Worker support
console.log('Service Worker:', 'serviceWorker' in navigator);

// Check current state
console.log('Playing:', window.djPlayer?.isPlaying);
console.log('Wake Lock:', window.djPlayer?.wakeLock !== null);
```

---

## 🔗 **Links**

- **Player:** https://5000-io7s8fr7selykhjsqou3f-5634da27.sandbox.novita.ai
- **Admin:** https://5000-io7s8fr7selykhjsqou3f-5634da27.sandbox.novita.ai/admin
- **Test:** https://5000-io7s8fr7selykhjsqou3f-5634da27.sandbox.novita.ai/test.html

---

## ⚠️ **Lưu ý quan trọng**

### **Giới hạn của iOS:**
1. **Safari background audio** có giới hạn thời gian
2. **Battery saver** có thể pause audio
3. **Low Power Mode** giảm background processing
4. **System resources** iOS ưu tiên native apps

### **Workarounds:**
- ✅ Sử dụng PWA mode (tốt nhất)
- ✅ Kết nối headphones/speakers
- ✅ Disable Low Power Mode
- ✅ Keep app in foreground khi có thể
- ✅ Giữ screen sáng (Wake Lock)

---

**Tóm lại:** Sử dụng PWA mode (Add to Home Screen) để có trải nghiệm tốt nhất trên iOS! 🎧✨

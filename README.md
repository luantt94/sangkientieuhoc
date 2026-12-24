# Luyện Toán lớp 4

Web luyện tập Toán 4 cho học sinh (React + Vite), nội dung bám theo giáo án 35 tuần.

## Chạy

```bash
npm install
npm run dev      # mở http://localhost:5173
npm run build    # xuất bản tĩnh ra thư mục dist/
```

## Cấu trúc

- `src/lib/topics.js` — danh sách chương/chủ đề và hàm sinh câu hỏi ngẫu nhiên (thêm chủ đề mới tại đây)
- `src/lib/utils.js` — tiện ích, kiểm tra đáp án (số, phân số, trắc nghiệm)
- `src/lib/docSo.js` — đọc số bằng chữ tiếng Việt
- `src/lib/progress.js` — lưu điểm, hồ sơ (tên, ảnh đại diện), cài đặt vào trình duyệt
- `src/lib/ui.js` — biểu tượng chủ đề, linh vật Cú Mèo và các câu khen/động viên
- `src/lib/sound.js` — âm thanh đúng/sai (Web Audio, không cần file)
- `src/lessons/theory.jsx` — phần lý thuyết từng chủ đề (ghi nhớ, hình minh hoạ, ví dụ); `blocks.jsx` là các khối trình bày
- `src/components/figures.jsx` — bộ hình SVG: bảng hàng–lớp, tia số, đặt tính, sơ đồ đoạn thẳng, phân số, góc, hình học…
- `src/components/LessonPage.jsx` — trang bài học 3 tab: Lý thuyết / Luyện tập / Video
- `src/components/VideoStudio.jsx` — tạo video bài giảng: nhập thông tin, xem trước, tải về (.mp4 hoặc .webm)
- `src/video/scripts.js` — kịch bản video từng chủ đề (số liệu ví dụ người dùng nhập được, các bước giải)
- `src/video/timeline.js` — dựng các cảnh: mở đầu → ghi nhớ → hình minh hoạ → ví dụ → câu hỏi thực hành → kết thúc
- `src/video/figures.js`, `canvasKit.js` — vẽ hình 2D/3D trên Canvas; `audio.js` — nhạc nền, hiệu ứng, giọng đọc; `player.js` — phát và ghi video
- `src/video/tts.js` — giọng đọc tiếng Việt chạy trong trình duyệt (Piper + onnxruntime-web). Lần đầu tải mô hình giọng (~60 MB) từ Hugging Face, sau đó lưu trong trình duyệt; chuyển ký hiệu toán (×, :, phân số, đơn vị…) thành lời đọc
- `src/components/Worksheet.jsx` — phiếu bài tập: tất cả câu hỏi trên một trang, nộp bài để chấm

Mỗi câu hỏi là một object: `{ type: 'input' | 'choice', text, answer, choices?, explain?, visual? }`.
Phân số trong đề viết dạng `[[3/4]]` để hiển thị phân số đứng.

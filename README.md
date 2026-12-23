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
- `src/lib/progress.js` — lưu điểm cao nhất vào trình duyệt
- `src/components/` — giao diện làm bài, hình minh hoạ (phân số, góc)

Mỗi câu hỏi là một object: `{ type: 'input' | 'choice', text, answer, choices?, explain?, visual? }`.
Phân số trong đề viết dạng `[[3/4]]` để hiển thị phân số đứng.

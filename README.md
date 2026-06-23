# Chemistry AI Lesson Planner

**By Hồng Thủy Đặng - THPT Nguyễn Du**

MVP desktop app hỗ trợ giáo viên Hóa học THPT, trước mắt tập trung **Hóa học 10 - Kết nối tri thức**, để đọc giáo án `.docx`, gợi ý mã AI theo QĐ 3439, gợi ý mã Năng lực số, cho giáo viên duyệt mã, tạo giáo án và xuất Word.

## Điểm quan trọng

App không chỉ viết giáo án. App có **Competency Engine** để gắn mã đúng theo hành vi học sinh:

- `[10.C2.1]` khi HS dùng AI để học.
- `[10.C3.1]` khi HS viết/điều chỉnh prompt.
- `[10.A1.2]` khi HS kiểm chứng, phản biện AI.
- `[10.B2.1]` khi HS dùng AI có trách nhiệm.
- `[10.D1.1]` khi HS đề xuất giải pháp/hệ thống AI.

Không gắn mã AI nếu chỉ xem video, dùng máy chiếu, Canva thường, Quizizz/Kahoot, bảng tuần hoàn điện tử, hoặc xử lý dữ liệu số không dùng AI.

## Cài đặt cho lập trình viên

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run db:push
npm run db:seed
npm run dev
```

## Build app Windows

```bash
npm run dist
```

File cài đặt sẽ nằm trong thư mục `release/`.

## Cấu hình Gemini API key

Mở app → Cài đặt → Nhập Gemini API key → Kiểm tra kết nối → Lưu.

API key được lưu bằng mã hóa AES-GCM cục bộ trong thư mục dữ liệu app. Không đưa API key vào frontend, log, hay file Word.

## Cấu trúc chính

- `src/server/competency/matcher.ts`: bộ máy gắn mã AI/NLS.
- `src/server/data/seedData.ts`: seed mã AI, NLS, rules, warnings, test cases.
- `src/server/export/docxBuilder.ts`: xuất file Word và tô màu mã.
- `src/server/ai/gemini.ts`: gọi Gemini API từ backend.
- `src/renderer/App.tsx`: giao diện React.
- `prisma/schema.prisma`: database schema.

## Trạng thái MVP

Đây là bộ code MVP nền tảng, có đủ kiến trúc, API, seed data, competency engine, UI cơ bản và Word export. Lập trình viên cần chạy, test, chỉnh tiếp UI/UX, hoàn thiện đóng gói `.exe` trên máy Windows thật.

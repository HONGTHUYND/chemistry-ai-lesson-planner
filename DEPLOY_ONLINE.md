# Hướng dẫn deploy Chemistry AI Lesson Planner lên Render

## 1. Kiểm tra repo GitHub

Trong repo GitHub cần có các file/thư mục chính:

- `package.json`
- `render.yaml`
- `src/`
- `prisma/`
- `README.md`

Nếu thiếu `render.yaml`, hãy upload file `render.yaml` này vào thư mục gốc của repo, cùng cấp với `package.json`.

## 2. Đăng nhập Render

Truy cập Render và đăng nhập bằng GitHub.

Chọn:

```text
New → Web Service
```

Sau đó chọn repo:

```text
HONGTHUYND/chemistry-ai-lesson-planner
```

## 3. Cấu hình Web Service

Nếu Render tự đọc file `render.yaml`, cô chỉ cần bấm tạo service.

Nếu Render yêu cầu nhập thủ công, điền như sau:

### Name

```text
chemistry-ai-lesson-planner
```

### Environment / Runtime

```text
Node
```

### Branch

```text
main
```

### Root Directory

Để trống.

### Build Command

```bash
npm install && npm run build:web
```

### Start Command

```bash
npm run start:web
```

### Instance Type

Chọn gói Free.

## 4. Environment Variables

Thêm biến môi trường:

| Key | Value |
|---|---|
| `NODE_VERSION` | `20` |
| `PORT` | `10000` |

Nếu app yêu cầu Gemini API key từ server, có thể thêm:

| Key | Value |
|---|---|
| `GEMINI_API_KEY` | API key của cô |

Tuy nhiên, không đưa API key vào GitHub. Chỉ nhập API key trong Render hoặc trong màn hình Cài đặt của app nếu app hỗ trợ.

## 5. Deploy

Bấm:

```text
Create Web Service
```

Render sẽ chạy các bước:

```text
Installing dependencies
Building
Starting service
```

Khi trạng thái là `Live`, Render sẽ cấp link dạng:

```text
https://chemistry-ai-lesson-planner.onrender.com
```

Đó là link mở trực tuyến.

## 6. Nếu deploy lỗi

Chụp lại phần log lỗi cuối cùng trên Render và gửi lại để kiểm tra.

Các lỗi thường gặp:

| Lỗi | Cách hiểu |
|---|---|
| `package.json not found` | Code chưa nằm ở thư mục gốc repo |
| `missing script build:web` | `package.json` chưa có script `build:web` |
| `missing script start:web` | `package.json` chưa có script `start:web` |
| `Cannot find module` | Thiếu dependency |
| `Port error` | Cần dùng biến môi trường `PORT = 10000` |

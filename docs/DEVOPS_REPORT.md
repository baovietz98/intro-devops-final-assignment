# Báo cáo Final Assignment - Intro to DevOps

## 1. Mục tiêu

Mục tiêu của bài là xây dựng một pipeline DevOps hoàn chỉnh cho một ứng dụng REST API đơn giản. Hệ thống bao gồm source code, repository Git, Docker, CI/CD pipeline, kiểm thử tự động, linting, monitoring và tài liệu triển khai.

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Source code | Node.js 20 |
| REST API | Native HTTP module |
| Unit test | Node.js test runner |
| Linting | Custom lint script |
| Container | Docker |
| Orchestration local | Docker Compose |
| CI/CD | CircleCI |
| Monitoring | Prometheus |
| Dashboard | Grafana |
| Notification | Slack webhook qua CircleCI environment variable |

## 3. Kiến trúc hệ thống

```mermaid
flowchart TD
  A[Developer] --> B[GitHub Repository]
  B --> C[CircleCI]
  C --> D[Lint]
  C --> E[Unit Test]
  C --> F[Docker Build]
  F --> G[Docker Image]
  G --> H[Docker Compose]
  H --> I[Node.js REST API]
  J[Prometheus] --> I
  K[Grafana] --> J
  C --> L[Notification]
```

Giải thích:

- Developer sử dụng Antigravity/IDE để viết code.
- Code được quản lý bằng Git và push lên GitHub.
- CircleCI tự động chạy pipeline khi có thay đổi trên repository.
- Dockerfile đóng gói ứng dụng thành container.
- Docker Compose chạy API, Prometheus và Grafana.
- Prometheus thu thập metric từ API.
- Grafana hiển thị dashboard phục vụ giám sát.

## 4. REST API

Ứng dụng cung cấp các endpoint:

| Method | Endpoint | Mục đích |
|---|---|---|
| GET | `/` | Thông tin service |
| GET | `/health` | Kiểm tra trạng thái ứng dụng |
| GET | `/api/tasks` | Lấy danh sách task |
| POST | `/api/tasks` | Tạo task mới |
| GET | `/metrics` | Xuất metrics theo định dạng Prometheus |

Ví dụ kiểm tra health:

```bash
curl http://localhost:3000/health
```

Kết quả mẫu:

```json
{
  "status": "ok",
  "uptimeSeconds": 12
}
```

## 5. Docker hóa dự án

File `Dockerfile` thực hiện các bước:

1. Dùng base image `node:20-alpine`.
2. Copy source code vào container.
3. Tạo user riêng để chạy ứng dụng an toàn hơn.
4. Expose port `3000`.
5. Cấu hình `HEALTHCHECK`.
6. Start API bằng `node src/index.js`.

Lệnh build:

```bash
docker build -t intro-devops-api .
```

Lệnh chạy:

```bash
docker run -p 3000:3000 intro-devops-api
```

## 6. Docker Compose

File `docker-compose.yml` chạy 3 service:

| Service | Port | Mục đích |
|---|---:|---|
| api | 3000 | Node.js REST API |
| prometheus | 9090 | Thu thập metrics |
| grafana | 3001 | Dashboard giám sát |

Lệnh chạy:

```bash
docker compose up --build
```

## 7. CI/CD Pipeline

Pipeline chính sử dụng CircleCI tại `.circleci/config.yml`.

Các job:

| Job | Chức năng |
|---|---|
| test | Checkout, kiểm tra Node version, lint, unit test |
| docker-build | Build Docker image và smoke test endpoint `/health` |

Workflow:

1. `test` chạy trước.
2. Nếu `test` pass thì `docker-build` chạy.
3. Nếu cấu hình `SLACK_WEBHOOK_URL`, pipeline gửi thông báo kết quả.

Pipeline tự động chạy lại khi có thay đổi được push lên GitHub repository.

## 8. Kiểm thử và linting

Unit test nằm trong `test/server.test.js`, kiểm tra:

- `/health` trả về trạng thái ok.
- `/api/tasks` trả về danh sách task.
- `POST /api/tasks` tạo task mới.
- `/metrics` trả về dữ liệu Prometheus.

Lint script nằm trong `scripts/lint.js`, kiểm tra:

- Không dùng tab.
- Không có trailing whitespace.
- File kết thúc bằng newline.

Lệnh chạy:

```bash
npm run lint
npm test
```

## 9. Monitoring

Endpoint `/metrics` xuất các chỉ số:

- `app_http_requests_total`: tổng request theo method, route và status.
- `app_tasks_total`: tổng số task.
- `process_uptime_seconds`: thời gian process chạy.

Prometheus đọc cấu hình từ `monitoring/prometheus.yml`.

Alert rules:

- `ApiDown`: cảnh báo khi API down.
- `HighServerErrorRate`: cảnh báo khi API trả về lỗi 5xx.

Grafana tự động load datasource và dashboard từ thư mục `monitoring/grafana`.

## 10. Hướng dẫn tái tạo

1. Clone repository:

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```

2. Chạy test:

```bash
npm run lint
npm test
```

3. Chạy bằng Docker Compose:

```bash
docker compose up --build
```

4. Mở các trang:

- API: `http://localhost:3000`
- Prometheus: `http://localhost:9090/targets`
- Grafana: `http://localhost:3001`

5. Đăng nhập Grafana:

- Username: `admin`
- Password: `admin`

## 11. Kết luận

Project đã hoàn thiện một workflow DevOps cơ bản nhưng đầy đủ: quản lý source code bằng Git, tự động kiểm tra bằng CI/CD, đóng gói ứng dụng bằng Docker, chạy hệ thống bằng Docker Compose và giám sát liên tục bằng Prometheus/Grafana. Đây là mô hình có thể mở rộng cho các dự án thực tế bằng cách bổ sung database, deploy lên cloud và cấu hình notification production.

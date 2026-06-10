# Final Assignment - Intro to DevOps

Project này là một REST API mẫu dùng để hoàn thiện bài cuối khóa Intro to DevOps. Bài làm thể hiện đầy đủ các phần: Git repository, Docker, Docker Compose, CI/CD bằng CircleCI, kiểm thử tự động, linting, monitoring bằng Prometheus/Grafana và tài liệu triển khai.

## 1. Thông tin dự án

- Ngôn ngữ: Node.js 20
- Loại ứng dụng: REST API quản lý task đơn giản
- CI/CD chính: CircleCI
- Container: Docker
- Monitoring: Prometheus + Grafana
- Port API: `3000`
- Port Prometheus: `9090`
- Port Grafana: `3001`

## 2. Kiến trúc DevOps

```mermaid
flowchart LR
  Dev[Developer dùng Antigravity/IDE] --> Git[GitHub Repository]
  Git --> CircleCI[CircleCI Pipeline]
  CircleCI --> Lint[Lint]
  CircleCI --> Test[Unit Tests]
  CircleCI --> Build[Docker Build]
  Build --> Image[Docker Image]
  Image --> Compose[Docker Compose Runtime]
  Compose --> API[Node.js REST API]
  Prom[Prometheus] --> API
  Grafana[Grafana Dashboard] --> Prom
  CircleCI --> Notify[Slack/Email/Telegram Notification]
```

Vòng đời DevOps trong project:

1. Developer sửa code trong Antigravity/IDE.
2. Code được commit và push lên GitHub.
3. CircleCI tự động chạy pipeline khi repository có thay đổi.
4. Pipeline chạy lint, unit test và build Docker image.
5. Ứng dụng chạy bằng Docker Compose.
6. Prometheus scrape metrics từ endpoint `/metrics`.
7. Grafana hiển thị dashboard theo dõi trạng thái API.
8. Pipeline gửi thông báo nếu cấu hình `SLACK_WEBHOOK_URL`.

## 3. Cấu trúc thư mục

```text
.
├── .circleci/config.yml
├── Dockerfile
├── Jenkinsfile
├── docker-compose.yml
├── monitoring/
│   ├── prometheus.yml
│   ├── alert-rules.yml
│   └── grafana/
├── scripts/lint.js
├── src/
│   ├── index.js
│   └── server.js
├── test/server.test.js
└── docs/
```

## 4. Chạy local

Yêu cầu:

- Node.js 20+
- Docker Desktop
- Git

Chạy API trực tiếp:

```bash
npm start
```

Kiểm tra API:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/api/tasks
curl http://localhost:3000/metrics
```

Chạy lint và test:

```bash
npm run lint
npm test
```

## 5. Docker hóa ứng dụng

Build Docker image:

```bash
docker build -t intro-devops-api .
```

Chạy container:

```bash
docker run -p 3000:3000 intro-devops-api
```

Chạy toàn bộ hệ thống bằng Docker Compose:

```bash
docker compose up --build
```

Sau khi chạy:

- API: `http://localhost:3000`
- Health check: `http://localhost:3000/health`
- Metrics: `http://localhost:3000/metrics`
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3001`

Tài khoản Grafana mặc định:

- Username: `admin`
- Password: `admin`

## 6. CI/CD Pipeline

Pipeline chính nằm tại `.circleci/config.yml`.

Các stage chính:

1. Checkout source code từ GitHub repository.
2. Chạy `npm run lint`.
3. Chạy `npm test`.
4. Build Docker image.
5. Smoke test Docker image bằng endpoint `/health`.
6. Gửi thông báo qua Slack webhook nếu có biến môi trường `SLACK_WEBHOOK_URL`.

Thiết lập CircleCI:

1. Push project lên GitHub.
2. Đăng nhập CircleCI.
3. Chọn repository này và bấm Set Up Project.
4. CircleCI sẽ đọc file `.circleci/config.yml`.
5. Nếu muốn thông báo Slack, thêm environment variable `SLACK_WEBHOOK_URL` trong Project Settings.

Project cũng có `Jenkinsfile` nếu muốn demo bằng Jenkins thay vì CircleCI.

## 7. Monitoring

Ứng dụng expose metrics tại:

```text
GET /metrics
```

Prometheus scrape endpoint này bằng cấu hình trong `monitoring/prometheus.yml`.

Grafana được provision sẵn:

- Datasource: Prometheus
- Dashboard: Intro DevOps API
- Chỉ số theo dõi: request rate, API availability, tổng số task

Alert rules nằm trong `monitoring/alert-rules.yml`, gồm:

- `ApiDown`: API không scrape được trong 1 phút.
- `HighServerErrorRate`: API có HTTP 5xx trong 2 phút.

## 8. Git repository

Các lệnh khởi tạo repository:

```bash
git init
git add .
git commit -m "Complete Intro to DevOps final assignment"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Thay `<your-username>` và `<your-repo>` bằng tài khoản GitHub của bạn.

## 9. Nội dung cần nộp

- Link GitHub repository public.
- File tài liệu trong `docs/DEVOPS_REPORT.md`.
- Ảnh chụp màn hình:
  - API chạy thành công.
  - Docker Compose chạy thành công.
  - CircleCI pipeline pass.
  - Prometheus target `intro-devops-api` ở trạng thái UP.
  - Grafana dashboard hiển thị metric.
- Video demo có mic/camera, upload Google Drive và share public link.

## 10. Gợi ý demo video

Kịch bản chi tiết nằm trong `docs/demo-script.md`.

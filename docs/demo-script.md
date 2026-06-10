# Kịch bản video demo

Thời lượng gợi ý: 5 đến 8 phút.

## 1. Giới thiệu project

Nói ngắn gọn:

> Đây là bài final Intro to DevOps của em. Em xây dựng một REST API đơn giản bằng Node.js, sau đó Docker hóa ứng dụng, cấu hình CI/CD bằng CircleCI và giám sát bằng Prometheus/Grafana.

Mở repository trong Antigravity/IDE và giới thiệu các file chính:

- `src/server.js`: source code API.
- `test/server.test.js`: unit tests.
- `Dockerfile`: container hóa ứng dụng.
- `docker-compose.yml`: chạy API, Prometheus, Grafana.
- `.circleci/config.yml`: pipeline CI/CD.
- `monitoring/`: cấu hình monitoring.

## 2. Demo chạy local

Chạy:

```bash
npm run lint
npm test
npm start
```

Mở terminal khác hoặc browser:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/api/tasks
curl http://localhost:3000/metrics
```

Nói:

> Endpoint `/health` dùng cho health check. Endpoint `/metrics` xuất metrics để Prometheus scrape.

## 3. Demo Docker

Chạy:

```bash
docker compose up --build
```

Mở:

- `http://localhost:3000/health`
- `http://localhost:9090/targets`
- `http://localhost:3001`

Nói:

> Docker Compose chạy 3 service gồm API, Prometheus và Grafana. Prometheus scrape dữ liệu từ API theo cấu hình trong `monitoring/prometheus.yml`.

## 4. Demo monitoring

Trong Prometheus:

1. Mở `Status > Target health`.
2. Chỉ ra target `intro-devops-api` đang UP.
3. Query thử `app_http_requests_total`.

Trong Grafana:

1. Đăng nhập `admin/admin`.
2. Mở dashboard `Intro DevOps API`.
3. Chỉ ra các panel request rate, availability và total tasks.

## 5. Demo CI/CD

Mở CircleCI project:

1. Chỉ ra workflow `build-test-and-package`.
2. Chỉ ra job `test` gồm lint và unit test.
3. Chỉ ra job `docker-build` gồm build image và smoke test.

Nói:

> Mỗi lần push code lên GitHub, CircleCI tự động chạy pipeline. Nếu lint hoặc test fail thì pipeline dừng, giúp phát hiện lỗi sớm trước khi deploy.

## 6. Kết luận

Nói:

> Qua bài này, em đã xây dựng được một pipeline DevOps hoàn chỉnh từ code, test, Docker, CI/CD đến monitoring. Mô hình này có thể mở rộng thêm database, deploy lên cloud và cấu hình notification thực tế cho production.

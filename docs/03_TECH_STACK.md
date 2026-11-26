# 03 – Tech Stack (defaults; swap to your preference)

| Layer | Choice | Why |
|---|---|---|
| Streaming | **Condense** (Kafka-based) | mandatory |
| Simulator | Python 3.11, `confluent-kafka` or `kafka-python`, numpy | fast to write |
| Condense transforms | Language/runtime supported by Condense (**verify in docs/#condense-help**; default Python) | scoring logic in pipeline |
| Backend | FastAPI, uvicorn, aiokafka, SQLAlchemy, WebSockets | async + WS |
| DB | SQLite (dev) / Postgres (optional) | history & alerts |
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind + shadcn/ui + Recharts + Leaflet | polished fast |
| Infra | Docker Compose (backend, simulator, frontend) | reproducibility |
| CI | GitHub Actions lint/test (optional) | completeness |

Secrets only via `.env` (git-ignored); commit `.env.example`.

# AGENTS.md – Context for AI code agents

Project: FleetPulse (Configure 2026 hackathon, Condense streaming backbone).
Read all `docs/*.md` first. Specs there are the source of truth.

Hard rules:
1. Only start building backend/pipeline AFTER hackathon kickoff (27 Nov 2026 9:30 PM IST).
2. Synthetic data only; mark `sim:true`. Never control real vehicles. No personal location data.
3. Never commit secrets. Use `.env` + `.env.example`.
4. Commit small and often with honest messages. Never rewrite/fake history.
5. Log every AI-assisted work chunk in `docs/AI_USAGE_LOG.md`.
6. Keep shared Kafka usage light (≤15 vehicles, ≤1 msg/s each).
7. Put intelligence in the Condense pipeline (30% of judging).
8. If Condense behaviour is uncertain, stop and ask the human to check docs/#condense-help rather than guessing.

Repo layout:
```
simulator/  condense/  backend/  frontend/  docs/  docker-compose.yml  .env.example  LICENSE  README.md
```

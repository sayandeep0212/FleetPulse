.PHONY: sim backend frontend test clean-topics demo lint

sim:
	python -m simulator.main

backend:
	uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload

frontend:
	cd frontend && npm run dev

test:
	pytest tests/

clean-topics:
	python scripts/clean_topics.py

demo:
	python scripts/run_demo.py

lint:
	ruff check .

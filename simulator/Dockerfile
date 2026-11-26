FROM python:3.11-slim

WORKDIR /app

COPY pyproject.toml .
RUN pip install --no-cache-dir pydantic kafka-python

COPY simulator/ ./simulator/

ENV PYTHONUNBUFFERED=1

CMD ["python", "-m", "simulator.main"]

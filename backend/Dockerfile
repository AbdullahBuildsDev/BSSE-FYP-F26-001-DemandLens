# DemandLens API — container image (used by Hugging Face Spaces / any Docker host).
FROM python:3.12-slim

# System deps kept minimal; pg8000 is pure-Python so no libpq needed.
WORKDIR /app

# Install Python deps first (better layer caching).
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# App code.
COPY . .

# Writable cache dir for the Wikipedia pageviews disk cache (signals.py).
RUN mkdir -p /app/.cache && chmod 777 /app/.cache

# Hugging Face Spaces route traffic to port 7860 by default.
EXPOSE 7860

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "7860"]

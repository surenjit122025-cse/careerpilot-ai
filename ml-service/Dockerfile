# ==============================================================================
# CareerPilot AI — ML & Inference Service Production Dockerfile
# ==============================================================================

FROM python:3.11-slim

WORKDIR /app

# Configure optimized Python production environment
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PIP_NO_CACHE_DIR=1 \
    PORT=8000 \
    ENVIRONMENT=production

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Create secure non-root application user
RUN useradd -m -u 10001 -s /bin/bash appuser && \
    chown -R appuser:appuser /app

# Copy application source code
COPY --chown=appuser:appuser app ./app

# Run as non-root user
USER appuser

# Expose service port
EXPOSE 8000

# Health check using built-in urllib
HEALTHCHECK --interval=15s --timeout=5s --retries=3 --start-period=10s \
  CMD python -c "import urllib.request, sys; sys.exit(0 if urllib.request.urlopen('http://localhost:8000/health', timeout=3).getcode() == 200 else 1)"

# Run production Uvicorn server with multiple worker processes
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]

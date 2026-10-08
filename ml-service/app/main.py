from fastapi import FastAPI

app = FastAPI(title="CareerPilot AI ML Service")

@app.get("/health")
def health_check():
    return {
        "success": True,
        "message": "ML Service is running"
    }

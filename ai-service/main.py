"""
Smart Healthcare AI Service
FastAPI microservice for symptom checking, health risk prediction, and chatbot.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import os
import json
from dotenv import load_dotenv

load_dotenv()

from routes.symptoms   import router as symptoms_router
from routes.health     import router as health_router
from routes.chat       import router as chat_router

app = FastAPI(
    title="Smart Healthcare AI Service",
    description="AI/ML-powered healthcare predictions and assistance",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(symptoms_router, prefix="/predict", tags=["Predictions"])
app.include_router(health_router,   prefix="/predict", tags=["Predictions"])
app.include_router(chat_router,     tags=["Chatbot"])

# ── Health check ──────────────────────────────────────────────────────────────
@app.get("/")
async def root():
    return {
        "service": "Smart Healthcare AI",
        "version": "1.0.0",
        "status": "running",
        "endpoints": ["/predict/symptoms", "/predict/health-risk", "/chat", "/docs"],
    }

@app.get("/health")
async def health():
    return {"status": "OK"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=int(os.getenv("PORT", 8000)), reload=True)

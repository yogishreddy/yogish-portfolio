from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from agent import UNKNOWN, select_sources, stream
from retriever import documents, index


# FastAPI
# --------------------------------------------------

app = FastAPI(
    title="Yogish AI Portfolio",
    description="AI-powered personal portfolio backend",
    version="0.1.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://yogishreddyportfolio.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Request models
# --------------------------------------------------

class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(max_length=8000)


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=600)
    history: list[ChatMessage] = Field(default_factory=list, max_length=10)


# --------------------------------------------------
# Health endpoints
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "name": "Yogish AI Portfolio",
        "status": "running",
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "documents": len(documents),
        "keyword_only": len(documents) - sum(row["embedding"] is not None for row in index),
    }


# --------------------------------------------------
def events(request):
    return stream(request.message, [m.model_dump() for m in request.history])


@app.post("/chat")
def chat(request: ChatRequest):
    return StreamingResponse(events(request), media_type="application/x-ndjson")

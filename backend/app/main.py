from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import mothers, asha, visits, emergency, chat, esanjeevani

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MaternAI API",
    description="Maternal healthcare platform connecting ASHA workers and pregnant women with AI risk triage and care assistance.",
    version="1.0.0"
)

# Enable CORS for local Vite frontend and mobile clients
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(mothers.router)
app.include_router(asha.router)
app.include_router(visits.router)
app.include_router(emergency.router)
app.include_router(chat.router)
app.include_router(esanjeevani.router)

@app.get("/")
def root():
    return {
        "app": "MaternAI API",
        "status": "online",
        "version": "1.0.0",
        "docs": "/docs"
    }

import os
from pathlib import Path
from fastapi.responses import FileResponse

PRESENTATION_PATH = Path(r"C:\Users\sri charan uppuluri\Downloads\MaternAI_Mini_Project_Presentation.pptx")

@app.get("/download/presentation")
def download_presentation():
    if PRESENTATION_PATH.exists():
        return FileResponse(
            path=str(PRESENTATION_PATH),
            filename="MaternAI_Mini_Project_Presentation.pptx",
            media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation"
        )
    return {"error": "Presentation file not found"}

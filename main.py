from pathlib import Path
from uuid import uuid4
import os
import wave

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from PIL import Image, UnidentifiedImageError

from app.services.data_service import load_data, dataset_summary
from app.services.ghost_service import build_ghost_analysis
from app.agents.orchestrator import EcoGuardAgent

BACKEND_ROOT = Path(__file__).resolve().parents[1]
UPLOAD_DIR = BACKEND_ROOT / "data" / "uploads"
MAX_UPLOAD_BYTES = 25 * 1024 * 1024

app = FastAPI(
    title="EcoGuard AI",
    version="1.0.0",
    description="Local-first biodiversity research, Ghost Population screening and field verification planning.",
)
cors_origins = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "").split(",") if origin.strip()]
cors_origins.extend(["http://localhost:5173", "http://127.0.0.1:5173"])
app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_origin_regex=r"https://([a-z0-9-]+\.)*vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
agent = EcoGuardAgent()


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)


@app.get("/api/health")
def health():
    return {"status": "ok", "app": "EcoGuard AI", "version": "1.0.0", "offline_core": True}


@app.get("/api/overview")
def overview():
    try:
        d = agent.get_data()
        s = dataset_summary(d)
        return {
            "species_analysed": s["species_count"],
            "survey_records": s["survey_count"],
            "regions": s["region_count"],
            "sites": s["site_count"],
            "dataset": s,
        }
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/api/ghost")
def ghost():
    try:
        return build_ghost_analysis(agent.get_data())
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.get("/api/datasets")
def datasets():
    try:
        return dataset_summary(agent.get_data())
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


@app.post("/api/agent/chat")
def chat(req: ChatRequest):
    try:
        return agent.answer(req.message)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc


async def _read_upload(file: UploadFile) -> bytes:
    data = await file.read(MAX_UPLOAD_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Maximum upload size is 25 MB.")
    return data


@app.post("/api/media/image")
async def inspect_image(file: UploadFile = File(...)):
    """Validate and store a camera-trap image; does not claim species inference."""
    raw = await _read_upload(file)
    try:
        from io import BytesIO
        image = Image.open(BytesIO(raw))
        image.verify()
        image = Image.open(BytesIO(raw))
        width, height = image.size
        fmt = (image.format or "").upper()
        if fmt not in {"JPEG", "PNG", "WEBP"}:
            raise HTTPException(status_code=415, detail="Supported image formats: JPG, PNG and WEBP.")
    except UnidentifiedImageError as exc:
        raise HTTPException(status_code=415, detail="The file is not a readable JPG, PNG or WEBP image.") from exc
    except OSError as exc:
        raise HTTPException(status_code=415, detail="The image file is damaged or unsupported.") from exc

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    suffix = {"JPEG": ".jpg", "PNG": ".png", "WEBP": ".webp"}[fmt]
    stored = f"image_{uuid4().hex}{suffix}"
    (UPLOAD_DIR / stored).write_bytes(raw)
    return {
        "status": "received",
        "filename": file.filename,
        "stored_as": stored,
        "format": fmt,
        "width": width,
        "height": height,
        "size_bytes": len(raw),
        "analysis": "Image validated and catalogued. Species classification is not enabled because no trained camera-trap model weights are included.",
        "species_inference": "not_run",
    }


@app.post("/api/media/audio")
async def inspect_audio(file: UploadFile = File(...)):
    """Validate and store uncompressed WAV audio for later acoustic model inference."""
    raw = await _read_upload(file)
    from io import BytesIO
    try:
        with wave.open(BytesIO(raw), "rb") as wav:
            channels = wav.getnchannels()
            sample_rate = wav.getframerate()
            frames = wav.getnframes()
            sample_width = wav.getsampwidth()
            duration = frames / float(sample_rate) if sample_rate else 0
    except (wave.Error, EOFError) as exc:
        raise HTTPException(status_code=415, detail="Please upload a valid uncompressed WAV audio file.") from exc
    if duration <= 0 or duration > 600:
        raise HTTPException(status_code=400, detail="Audio duration must be between 0 and 600 seconds.")
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    stored = f"audio_{uuid4().hex}.wav"
    (UPLOAD_DIR / stored).write_bytes(raw)
    return {
        "status": "received",
        "filename": file.filename,
        "stored_as": stored,
        "channels": channels,
        "sample_rate_hz": sample_rate,
        "sample_width_bytes": sample_width,
        "duration_seconds": round(duration, 2),
        "size_bytes": len(raw),
        "analysis": "WAV validated and catalogued. Species classification is not enabled because no trained acoustic model weights are included.",
        "species_inference": "not_run",
    }

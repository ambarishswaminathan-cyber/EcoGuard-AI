# EcoGuard AI — Biodiversity Intelligence Platform

EcoGuard AI is a research prototype for exploring supplied biodiversity survey, detector, habitat and site datasets. The frontend is a React + Vite application; the backend is a FastAPI service.

## Product highlights

- Evidence-led dashboard with live API-backed metrics, species trend screening and field verification priorities.
- Dataset-grounded research agent for dataset audits, possible-decline screening, observation-bias explanations and field-site recommendations.
- Ghost Population screening with explicit uncertainty and calibration limitations.
- Field verification optimizer constrained by the supplied 30-unit audit budget.
- Species catalogue and dataset quality notes.
- Audio and image upload validation/cataloguing endpoints.
- JSON and CSV research exports.
- Responsive light interface inspired by the supplied EcoGuard AI dashboard reference.

## Important scientific limitations

This release does **not** include trained camera-trap image or bioacoustic model weights. Audio and image modules validate and catalogue uploads; they do not identify species. The current trend method is an exploratory detection-adjusted screening index, not a calibrated occupancy probability. The supplied data does not contain the organiser's CAL/BLIND site-role mapping, so supervised calibration and blind evaluation must not be claimed.

## Architecture

- `frontend/`: React 18, Vite, Recharts, Lucide icons.
- `backend/`: FastAPI, pandas, NumPy, Pillow.
- `backend/data/raw/`: supplied CSV research datasets.

## Local setup

### Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: `http://127.0.0.1:8000/docs`

### Frontend

```bash
cd frontend
npm install
# Windows PowerShell: Copy-Item .env.example .env.local
npm run dev
```

The frontend defaults to `http://127.0.0.1:8000` when `VITE_API_URL` is not set.

## Deployment configuration

### Vercel frontend

- Import this GitHub repository as a Vercel project.
- Root Directory: `frontend`
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment variable: `VITE_API_URL=https://ecoguard-ai-api.onrender.com`
- Apply to Production and Preview, then redeploy after changing variables.

### Render backend

The root `render.yaml` configures the FastAPI service from `backend/`.

Set `CORS_ORIGINS` in the Render service environment to the exact Vercel production origin, for example `https://your-project.vercel.app` (no trailing slash). Add any additional trusted preview origin as a comma-separated value. Save and redeploy the Render service if you change this setting.

## Smoke test

From the repository root:

```bash
python backend/smoke_test.py
```

This checks the local dataset pipeline and field-plan budget logic. It does not test a live deployment.

# EcoGuard AI — Final deployment checklist

## Data included
The six supplied CSV datasets are bundled under `backend/data/raw/`. The dashboard, trend screening, dataset audit, research agent, field-plan ranking and exports use these records directly. They are research/demo datasets, not live field telemetry.

## Deploy backend to Render
1. Push the complete repository to GitHub.
2. Create a Render Web Service from the repository.
3. Root directory: `backend`
4. Build command: `pip install -r requirements.txt`
5. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Set `PYTHON_VERSION` to `3.11.9`.
7. After deploy, test `https://YOUR-API.onrender.com/api/health` and `/api/overview`.

The API allows Vercel HTTPS origins through a Vercel origin pattern. For extra control, set `CORS_ORIGINS` to comma-separated exact origins.

## Deploy frontend to Vercel
1. Import the same GitHub repository.
2. Root directory: `frontend`.
3. Framework: Vite.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Add `VITE_API_URL=https://YOUR-API.onrender.com` to Production and Preview.
7. Redeploy after setting the variable.

## Local run on Windows
- Run `START_BACKEND.bat`, wait for "Application startup complete".
- Run `START_FRONTEND.bat` in a second terminal.
- Open `http://127.0.0.1:5173`.

## Judge demo path
1. Dashboard: explain dataset-backed counts and wave trends.
2. AI Agent: ask "Which species show a possible decline?" and "Explain observation bias".
3. Ghost Population: show exploratory detection-adjusted screening and its uncertainty caveat.
4. Field Optimizer: explain ranked verification sites under the 30-unit audit budget.
5. Species Discovery: browse the species catalogue and trend summary.
6. Reports: download JSON and CSV outputs.
7. Audio/Image: demonstrate file validation only. Do not claim species identification; trained model weights are not part of this release.

## Scientific integrity
The supplied CAL/BLIND site-role mapping is absent. Do not claim supervised calibration or blind-set evaluation. The screening index is exploratory and is not a validated occupancy probability. The included CSVs are static supplied datasets, not live sensors.

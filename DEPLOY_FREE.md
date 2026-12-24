# Free deployment guide

EcoGuard AI is a React/Vite frontend plus a FastAPI backend. Deploy the two parts separately.

## 1. Push this entire folder to a public GitHub repository

Keep the folder structure exactly as shown. Do not upload only the files inside `backend` or `frontend`.

## 2. Deploy the API on Render

1. Sign in to Render and create **New → Blueprint** (or a Web Service from the GitHub repo).
2. Select this repository. `render.yaml` configures the service as `ecoguard-ai-api` with `backend` as its root directory.
3. After deployment, copy the service URL, for example `https://ecoguard-ai-api.onrender.com`.
4. Verify `https://YOUR-API-URL/api/health` returns JSON with `"status":"ok"`.

Free web services may sleep when idle and take time to wake. Their local filesystem is ephemeral; uploaded media is not permanent. The supplied CSV datasets are included in the repository and are read-only inputs.

## 3. Deploy the frontend on Netlify

1. Sign in to Netlify and choose **Add new site → Import an existing project**.
2. Connect GitHub and select this repository.
3. Netlify reads `netlify.toml`: base directory `frontend`, build command `npm run build`, publish directory `dist`.
4. In Site configuration → Environment variables, add:
   - Key: `VITE_API_URL`
   - Value: your Render service URL, with no trailing slash (for example `https://ecoguard-ai-api.onrender.com`).
5. Trigger a new deploy after setting the variable.
6. Copy the Netlify URL and set the Render environment variable `CORS_ORIGINS` to that exact URL (no trailing slash). Redeploy/restart the Render service.

## Local run

Windows users can double-click `START_ECOGUARD.bat`. The frontend defaults to `http://127.0.0.1:8000` for local API access. For deployment, `VITE_API_URL` must point to the deployed API.

## Scientific and model limitations

The dashboard, CSV analysis, screening calculations, field-site ranking and rule-based research assistant operate on the supplied datasets. Image and audio endpoints validate and catalogue uploaded files only. They do not identify species because this project package does not include trained acoustic or camera-trap model weights. The screening index is exploratory and is not a validated occupancy estimate.

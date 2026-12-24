# EcoGuard AI UI and integration update

- Reworked the dashboard into a responsive biodiversity intelligence workspace aligned with the supplied light-green reference.
- Added a hero mission banner, live API connection state, live KPI cards, tabbed trend/species/field views, dataset-quality snapshot and research-agent quick prompts.
- Retained all existing functional workspaces: AI Agent, Audio Analysis, Image Analysis, Species Discovery, Ghost Population, Field Optimizer and Reports.
- Kept the existing FastAPI endpoints and configured the frontend to use `VITE_API_URL` with a local-development fallback.
- Added clearer scientific caveats: media uploads are validated/catalogued but not classified; trend outputs are exploratory screening, not calibrated occupancy probabilities.
- Preserved existing CSV datasets and the Render deployment configuration.

Validation performed:
- `python -m compileall -q backend/app backend/run.py` — passed.
- `python backend/smoke_test.py` — passed (10 species, 120 sites, 3 regions, 5,760 unique survey IDs, 12 selected sites / 30 units).
- Frontend production build could not be run in this environment because npm package installation timed out before Vite was available. Run `npm install` then `npm run build` before pushing the release.

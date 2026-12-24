# Build status — EcoGuard AI 1.0

## Implemented and smoke-tested
- FastAPI local service and React/Vite application source.
- CSV loading, normalisation and data-quality summary for the supplied tables.
- Exploratory detection-adjusted species screening and uncertainty proxy. Missing detector labels are excluded from the detection-rate denominator.
- 30-unit field-site plan with regional coverage reporting.
- Local evidence-backed research copilot.
- Image intake: JPG/PNG/WEBP validation, dimensions and local storage.
- Audio intake: WAV validation, duration/format metadata and local storage.
- JSON and CSV report export in the frontend.
- Windows setup launcher and separate backend/frontend launchers.

## Backend validation
`python backend/smoke_test.py` passed against the supplied CSV files. The smoke test verifies health, overview, dataset audit, Ghost Population analysis and agent chat. Upload endpoints were separately tested with generated sample PNG and WAV files.

## Not implemented — requires organiser assets
- Audio species classification: trained acoustic model and validated labelled recordings are absent.
- Camera-trap species classification: trained image model and validated labelled images are absent.
- Open-set multimodal embeddings and biological cluster discovery.
- Formal occupancy/detection model calibrated on CAL sites.
- Official CAL/BLIND site-role mapping and evaluation access controls.

These limitations are disclosed in the UI and README. Do not claim species inference from media uploads.

## Build environment note
The frontend dependencies are pinned in `frontend/package.json`. A production Vite build could not be run in the preparation environment because npm dependency installation timed out; run `npm install` followed by `npm run build` on a machine with npm registry access.

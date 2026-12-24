# Repair and completion notes

## Fixed / completed
- Sidebar navigation renders the selected workspace page instead of always rendering the dashboard.
- Species Discovery, Ghost Population and Field Optimizer use supplied CSV-backed results.
- Ghost Population chart now selects species dynamically rather than assuming only SP01–SP03.
- Missing detector outputs are kept as unknown and excluded from the detection-rate mean; coverage remains explicit.
- Field optimiser attempts affordable alternatives to meet regional minimum coverage before filling remaining budget.
- AI Agent routes dataset audit, trend screening, biodiversity screening and field-site requests to local analysis functions.
- Audio and image pages now accept uploads and validate/catalogue supported media through FastAPI endpoints. They explicitly state that species inference is not run without trained models.
- Reports export JSON and CSV.
- Added Windows setup/start scripts, pinned frontend dependencies, upload-size limits and a backend smoke-test script.

## Scientific and model limitations
- Audio species inference requires organiser-provided audio data and trained acoustic model weights.
- Camera-trap species inference requires labelled image data and trained model weights.
- Open-set species discovery and formal occupancy modelling are not implemented.
- CAL/BLIND site-role mapping was absent from the archive. No supervised calibration or BLIND evaluation is performed.

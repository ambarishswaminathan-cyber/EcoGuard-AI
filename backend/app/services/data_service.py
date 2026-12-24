from pathlib import Path
import pandas as pd
import numpy as np

DATA_DIR = Path(__file__).resolve().parents[2] / "data" / "raw"
FILES = ["detector_outputs.csv", "habitat_by_wave.csv", "reference_occupancy.csv", "sites.csv", "species.csv", "surveys.csv"]


def _clean_text(series):
    return series.astype("string").str.strip().str.upper()


def load_data():
    missing = [name for name in FILES if not (DATA_DIR / name).exists()]
    if missing:
        raise FileNotFoundError(f"Missing dataset files: {', '.join(missing)}")
    data = {Path(name).stem: pd.read_csv(DATA_DIR / name) for name in FILES}
    for key, cols in {
        "surveys": ["survey_id", "site_id", "wave", "modality", "firmware", "time_of_day"],
        "detector_outputs": ["survey_id", "species_id"],
        "habitat_by_wave": ["site_id", "wave"],
        "reference_occupancy": ["site_id", "species_id", "wave"],
        "sites": ["site_id", "region"],
        "species": ["species_id", "guild"],
    }.items():
        for col in cols:
            data[key][col] = _clean_text(data[key][col])
    # Normalize boolean-like detector labels without silently treating missing as absence.
    d = data["detector_outputs"]
    d["reported_detection"] = d["reported_detection"].astype("string").str.strip().str.lower().map({"1": 1, "true": 1, "0": 0, "false": 0})
    for col in ["model_score", "event_count"]:
        d[col] = pd.to_numeric(d[col], errors="coerce")
    d["model_score_out_of_range"] = d["model_score"].notna() & ~d["model_score"].between(0, 1)
    d["model_score"] = d["model_score"].clip(0, 1)
    for col in ["scheduled_minutes", "active_minutes", "noise_index", "obstruction_index", "rain_index"]:
        data["surveys"][col] = pd.to_numeric(data["surveys"][col], errors="coerce")
    for col in ["canopy_fraction", "fragmentation", "disturbance_index", "water_availability"]:
        data["habitat_by_wave"][col] = pd.to_numeric(data["habitat_by_wave"][col], errors="coerce")
    data["reference_occupancy"]["occupied"] = pd.to_numeric(data["reference_occupancy"]["occupied"], errors="coerce")
    return data


def dataset_summary(data):
    return {
        "files": {k: int(len(v)) for k, v in data.items()},
        "species_count": int(data["species"]["species_id"].nunique()),
        "site_count": int(data["sites"]["site_id"].nunique()),
        "region_count": int(data["sites"]["region"].nunique()),
        "survey_count": int(data["surveys"]["survey_id"].nunique()),
        "waves": sorted(data["surveys"]["wave"].dropna().unique().tolist()),
        "missing_detector_labels": int(data["detector_outputs"]["reported_detection"].isna().sum()),
        "invalid_detector_scores_clipped": int(data["detector_outputs"]["model_score_out_of_range"].sum()),
        "data_quality_notes": [
            "Text identifiers and categories are trimmed and case-normalised.",
            "Missing detector outputs remain unknown; they are not converted to non-detections.",
            "Detector scores outside [0, 1] are flagged and clipped for downstream screening.",
            "A CAL/BLIND site-role mapping was not present in the supplied CSV schemas; supervised training is gated until it is provided."
        ]
    }

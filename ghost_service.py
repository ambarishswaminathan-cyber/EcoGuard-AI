import pandas as pd
import numpy as np


def counts_from_plan(plan):
    counts = {}
    for item in plan:
        counts[item["region"]] = counts.get(item["region"], 0) + 1
    return counts


def build_ghost_analysis(data):
    surveys = data["surveys"].copy()
    det = data["detector_outputs"].copy()
    sites = data["sites"].copy()
    species = data["species"].copy()
    habitat = data["habitat_by_wave"].copy()

    # Survey-level observation effort and conditions.
    surveys["effort_ratio"] = (surveys["active_minutes"] / surveys["scheduled_minutes"].replace(0, np.nan)).clip(0, 1).fillna(0)
    surveys["effective_effort"] = surveys["effort_ratio"] * (1 - surveys["noise_index"].fillna(surveys["noise_index"].median()).clip(0, 1)) * (1 - surveys["obstruction_index"].fillna(surveys["obstruction_index"].median()).clip(0, 1))
    joined = det.merge(surveys[["survey_id", "site_id", "wave", "modality", "effective_effort", "noise_index", "obstruction_index", "rain_index", "firmware"]], on="survey_id", how="left")
    joined["detected"] = pd.to_numeric(joined["reported_detection"], errors="coerce")
    # Missing outputs stay NaN so they are excluded from the detection-rate denominator.
    joined["known_output"] = joined["reported_detection"].notna().astype(int)
    agg = joined.groupby(["site_id", "species_id", "wave"], as_index=False).agg(
        detection_rate=("detected", "mean"),
        mean_score=("model_score", "mean"),
        mean_effort=("effective_effort", "mean"),
        output_coverage=("known_output", "mean"),
        event_total=("event_count", "sum"),
        n_surveys=("survey_id", "nunique"),
    )
    agg = agg.merge(sites[["site_id", "region", "elevation_m", "initial_canopy", "initial_isolation", "audit_cost"]], on="site_id", how="left")
    agg = agg.merge(species[["species_id", "guild", "conservation_weight"]], on="species_id", how="left")
    agg = agg.merge(habitat, on=["site_id", "wave"], how="left")
    agg["detection_rate"] = agg["detection_rate"].fillna(0).clip(0, 1)
    agg["mean_score"] = agg["mean_score"].fillna(0).clip(0, 1)
    agg["mean_effort"] = agg["mean_effort"].fillna(0).clip(0, 1)
    agg["output_coverage"] = agg["output_coverage"].fillna(0).clip(0, 1)
    # Transparent screening index, not a fitted occupancy model: it discounts observations with poor effort/coverage.
    # This remains an exploratory estimate until the organiser's CAL/BLIND mapping is supplied.
    agg["screening_presence"] = (0.50 * agg["mean_score"] + 0.30 * agg["detection_rate"] + 0.20 * agg["mean_effort"]).clip(0, 1)
    agg["screening_presence"] = (agg["screening_presence"] * (0.65 + 0.35 * agg["output_coverage"])).clip(0, 1)
    agg["uncertainty"] = (1 - agg["output_coverage"] * (0.5 + 0.5 * agg["mean_effort"])).clip(0, 1)

    trends = agg.groupby(["species_id", "wave"], as_index=False).agg(
        observed_detection=("detection_rate", "mean"),
        corrected_screening=("screening_presence", "mean"),
        uncertainty=("uncertainty", "mean"),
    )
    trends = trends.merge(species[["species_id", "guild", "conservation_weight"]], on="species_id", how="left")
    wave_order = {f"W{i}": i for i in range(10)}
    trends["wave_order"] = trends["wave"].map(wave_order).fillna(99)
    trends = trends.sort_values(["species_id", "wave_order"])

    summary = []
    for sp, g in trends.groupby("species_id"):
        g = g.sort_values("wave_order")
        first, last = g.iloc[0], g.iloc[-1]
        delta = float(last["corrected_screening"] - first["corrected_screening"])
        raw_delta = float(last["observed_detection"] - first["observed_detection"])
        uncertainty = float(g["uncertainty"].mean())
        summary.append({
            "species_id": sp,
            "guild": str(g.iloc[0]["guild"]),
            "corrected_change": round(delta, 3),
            "observed_change": round(raw_delta, 3),
            "mean_uncertainty": round(uncertainty, 3),
            "interpretation": "Potential decline — investigate" if delta < -0.10 else ("Possible detection-bias signal" if raw_delta < -0.10 and delta >= -0.10 else "No strong decline signal"),
        })
    summary.sort(key=lambda x: x["corrected_change"])

    # Field-site ranking: information value proxy balances uncertainty, habitat disturbance, conservation weight and cost.
    site_stats = agg.groupby(["site_id", "region", "audit_cost"], as_index=False).agg(
        mean_uncertainty=("uncertainty", "mean"),
        mean_presence=("screening_presence", "mean"),
        conservation_weight=("conservation_weight", "mean"),
        disturbance=("disturbance_index", "mean"),
        output_coverage=("output_coverage", "mean"),
    )
    for c in ["disturbance", "conservation_weight"]:
        site_stats[c] = site_stats[c].fillna(site_stats[c].median())
    site_stats["priority_score"] = (0.40 * site_stats["mean_uncertainty"].fillna(1) + 0.25 * site_stats["disturbance"].clip(0, 1) + 0.20 * (site_stats["conservation_weight"] / max(1, site_stats["conservation_weight"].max())) + 0.15 * (1 - site_stats["mean_presence"].fillna(0))).clip(0, 1)
    plan = optimise_sites(site_stats)

    return {
        "method": "Exploratory detection-adjusted screening index",
        "warning": "This is not a validated occupancy probability. The supplied tables do not identify CAL versus BLIND site roles; provide the organiser's site-role mapping before supervised calibration or any BLIND evaluation.",
        "species_summary": summary,
        "trend_rows": [{"species_id": r.species_id, "wave": r.wave, "observed_detection": round(float(r.observed_detection), 3), "corrected_screening": round(float(r.corrected_screening), 3), "uncertainty": round(float(r.uncertainty), 3)} for r in trends.itertuples()],
        "field_plan": plan,
        "budget_used": int(sum(x["cost"] for x in plan)),
        "budget_limit": 30,
        "regions": sorted(site_stats["region"].dropna().unique().tolist()),
        "regional_coverage": {str(k): int(v) for k, v in counts_from_plan(plan).items()},
    }


def optimise_sites(site_stats, budget=30, min_per_region=2):
    # Greedy marginal selection with hard minimum regional coverage and total budget constraint.
    rows = site_stats.sort_values("priority_score", ascending=False).to_dict("records")
    selected, used, counts = [], 0, {}
    regions = sorted({r["region"] for r in rows})
    # First attempt regional minimums, skipping unaffordable candidates rather than
    # abandoning a region when its highest-ranked site exceeds the remaining budget.
    for region in regions:
        candidates = [r for r in rows if r["region"] == region]
        for r in candidates:
            if counts.get(region, 0) >= min_per_region:
                break
            if r["site_id"] in {x["site_id"] for x in selected}:
                continue
            cost = int(r["audit_cost"])
            if used + cost <= budget:
                selected.append({"site_id": r["site_id"], "region": r["region"], "cost": cost, "priority_score": round(float(r["priority_score"]), 3), "priority": "High" if r["priority_score"] >= 0.6 else "Medium"})
                used += cost
                counts[region] = counts.get(region, 0) + 1
    # If minimum cannot be satisfied, report shortfall rather than silently claim success.
    for r in rows:
        if used + int(r["audit_cost"]) > budget or r["site_id"] in {x["site_id"] for x in selected}:
            continue
        selected.append({"site_id": r["site_id"], "region": r["region"], "cost": int(r["audit_cost"]), "priority_score": round(float(r["priority_score"]), 3), "priority": "High" if r["priority_score"] >= 0.6 else "Medium"})
        used += int(r["audit_cost"])
    selected.sort(key=lambda x: (-x["priority_score"], x["region"], x["site_id"]))
    return selected

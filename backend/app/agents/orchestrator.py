from app.services.data_service import load_data, dataset_summary
from app.services.ghost_service import build_ghost_analysis


class EcoGuardAgent:
    """Deterministic research assistant backed by the supplied CSV datasets."""
    def __init__(self):
        self.data = None

    def get_data(self):
        if self.data is None:
            self.data = load_data()
        return self.data

    def answer(self, question: str):
        q = (question or "").lower().strip()
        data = self.get_data()
        summary = dataset_summary(data)

        audit_terms = ["dataset", "data quality", "audit", "survey", "records", "coverage"]
        field_terms = ["site", "field", "priority", "conservation", "recommend", "where"]
        trend_terms = ["ghost", "declin", "occup", "bias", "presence", "disappear", "trend", "species"]
        threat_terms = ["threat", "biodiversity", "ooty", "conservation", "protect", "risk"]

        if any(k in q for k in audit_terms):
            return {
                "answer": (f"Dataset audit complete: {summary['species_count']} species, {summary['site_count']} sites, "
                           f"{summary['region_count']} regions and {summary['survey_count']:,} survey records "
                           f"across waves {', '.join(summary['waves'])}. I found {summary['missing_detector_labels']} "
                           f"unknown detector labels and {summary['invalid_detector_scores_clipped']} detector scores "
                           "outside the expected 0–1 range (flagged and clipped for screening)."),
                "tool": "dataset_audit", "evidence": summary,
                "caveat": "The supplied tables are synthetic/organiser-provided research inputs; verify provenance and collection protocol before ecological conclusions."
            }

        if any(k in q for k in field_terms) and not any(k in q for k in threat_terms):
            result = build_ghost_analysis(data)
            top = result['field_plan'][:5]
            return {
                "answer": (f"The supplied-data field optimiser selected {len(result['field_plan'])} sites using "
                           f"{result['budget_used']} of {result['budget_limit']} audit units. The first five ranked "
                           "sites are listed in the evidence."),
                "tool": "field_optimiser", "evidence": top,
                "caveat": result['warning']
            }

        if any(k in q for k in trend_terms):
            result = build_ghost_analysis(data)
            top = result['species_summary'][:5]
            return {
                "answer": (f"I compared observed detections with the exploratory detection-adjusted screening index "
                           f"for {len(result['species_summary'])} species across {len(summary['waves'])} survey waves. "
                           "The evidence lists the five species with the lowest adjusted change; these are screening "
                           "signals for follow-up, not proof of population decline."),
                "tool": "ghost_population_analysis", "evidence": top,
                "caveat": result['warning']
            }

        if any(k in q for k in threat_terms):
            result = build_ghost_analysis(data)
            declines = [x for x in result['species_summary'] if x['corrected_change'] < -0.10]
            bias = [x for x in result['species_summary'] if x['observed_change'] < -0.10 and x['corrected_change'] >= -0.10]
            return {
                "answer": (f"For this Ooty research dataset, the defensible analysis is a screening of potential ecological "
                           f"signals rather than a complete threat assessment. It covers {summary['species_count']} species, "
                           f"{summary['site_count']} sites and {summary['region_count']} regions. The screening flags "
                           f"{len(declines)} species with an adjusted change below −0.10 and {len(bias)} with a possible "
                           "detection-bias pattern. Prioritise field verification at the ranked sites, protect habitat "
                           "connectivity and canopy condition, and repeat surveys with consistent effort and equipment."),
                "tool": "biodiversity_screening", "evidence": {
                    "possible_declines": declines,
                    "possible_detection_bias": bias,
                    "top_field_sites": result['field_plan'][:5],
                    "dataset_summary": summary
                },
                "caveat": (result['warning'] + " The supplied tables do not contain verified causal threat variables, "
                           "species common names, or direct evidence of poaching, invasive species, fire or road impacts; "
                           "do not present those as findings without independent field evidence.")
            }

        return {
            "answer": ("I can run a dataset audit, screen species trends for possible decline or detection bias, "
                       "and rank field-verification sites using the supplied CSVs. Audio and camera-trap image "
                       "classification are not included in this starter and need media plus trained model assets."),
            "tool": "capability_router",
            "evidence": {"available": ["dataset audit", "Ghost Population screening", "field-site ranking"],
                         "not_implemented": ["audio inference", "camera-trap image inference", "open-set embeddings"]}
        }

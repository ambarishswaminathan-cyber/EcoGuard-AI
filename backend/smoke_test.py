"""Quick local smoke tests for the EcoGuard API and supplied research data."""
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def check(method, path, **kwargs):
    response = getattr(client, method)(path, **kwargs)
    assert response.status_code == 200, f"{method.upper()} {path}: {response.status_code} {response.text}"
    return response.json()


health = check("get", "/api/health")
assert health["status"] == "ok"
overview = check("get", "/api/overview")
assert overview["species_analysed"] > 0 and overview["sites"] > 0
datasets = check("get", "/api/datasets")
assert datasets["missing_detector_labels"] >= 0
ghost = check("get", "/api/ghost")
assert len(ghost["species_summary"]) == overview["species_analysed"]
assert ghost["budget_used"] <= ghost["budget_limit"]
assert set(ghost["regions"]).issuperset(ghost["regional_coverage"].keys())
chat = check("post", "/api/agent/chat", json={"message": "Audit the supplied datasets"})
assert chat["tool"] == "dataset_audit"
print("EcoGuard smoke tests passed")
print(f"Species: {overview['species_analysed']} | Sites: {overview['sites']} | Regions: {overview['regions']}")
print(f"Survey IDs: {overview['survey_records']} | Field plan: {len(ghost['field_plan'])} sites / {ghost['budget_used']} units")

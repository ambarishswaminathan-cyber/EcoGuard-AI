<div align="center">

# 🌿 ECOGUARD AI

### INTELLIGENT BIODIVERSITY MONITORING & CONSERVATION DECISION SUPPORT

**Discover. Understand. Protect Biodiversity.**

Turning ecological observations into actionable conservation intelligence.

<br>

[🌐 LIVE APPLICATION](https://eco-guard-ai-theta.vercel.app) · [⚙️ API DOCUMENTATION](https://ecoguard-ai-api.onrender.com/docs) · [💻 SOURCE CODE](https://github.com/ambarishswaminathan-cyber/EcoGuard-AI)

<br>

![Project](https://img.shields.io/badge/Project-EcoGuard%20AI-15803d?style=for-the-badge)
![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=for-the-badge)
![Backend](https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge)
![Deployment](https://img.shields.io/badge/Deployment-Live-success?style=for-the-badge)

</div>

---

# 🌍 01 — The Vision

**What if ecological researchers could move from thousands of scattered observations to meaningful conservation decisions through one intelligent platform?**

Biodiversity monitoring generates enormous amounts of ecological information. However, identifying meaningful patterns, understanding observation bias, investigating potential species changes, and deciding where field researchers should focus their efforts remain challenging.

Traditional research workflows often require multiple disconnected tools and significant manual analysis.

**EcoGuard AI brings these capabilities together in one connected biodiversity intelligence workspace.**

It transforms ecological survey data into interpretable screening insights, research assistance, and prioritised field-verification recommendations.

Our goal is simple:

> Make biodiversity intelligence more accessible, interpretable, and actionable.

---

# 🚨 02 — The Problem We Address

Ecological monitoring faces several interconnected challenges:

| Challenge | Why It Matters |
|---|---|
| Fragmented ecological data | Information is distributed across multiple datasets. |
| Observation bias | A missing detection does not necessarily mean a species is absent. |
| Difficult trend interpretation | Researchers need to investigate potential changes across survey periods. |
| Limited field resources | Not every monitoring site can receive equal attention. |
| Complex research workflows | Analysing and communicating results can require multiple tools. |

### Our Approach

EcoGuard AI connects ecological data processing, biodiversity screening, research assistance, and field-site prioritisation into a unified platform.

---

# 💡 03 — The Solution

EcoGuard AI is designed around five core capabilities:

1. **Understand:** Explore ecological survey data and biodiversity patterns.
2. **Discover:** Investigate species and detection trends.
3. **Screen:** Examine potential changes using exploratory detection-adjusted indicators.
4. **Prioritise:** Identify field sites that deserve additional verification.
5. **Explain:** Ask questions and retrieve evidence from the supplied datasets.

The result is a research-support workflow that connects data exploration with practical field-investigation planning.

---

# ✨ 04 — Platform Capabilities

## 📊 Biodiversity Intelligence Dashboard

A unified overview of the ecological monitoring environment.

- Species statistics.
- Survey-record summaries.
- Regional monitoring overview.
- Species detection trends.
- Field-site priority indicators.
- Connected research workspace.

## 🤖 EcoGuard AI Research Agent

A dataset-grounded research assistant designed to answer questions about supplied ecological information.

Capabilities include:

- Dataset auditing.
- Potential species-decline screening.
- Observation-bias explanations.
- Field-site recommendations.
- Evidence-supported analytical responses.

Unlike a general-purpose chatbot, the implemented research agent uses deterministic analysis of the supplied datasets.

## 🐾 Species Discovery

Explore biodiversity information through structured species-level analysis.

- Species classification.
- Ecological guild exploration.
- Detection trend comparison.
- Adjusted-change indicators.
- Uncertainty reporting.

## 👻 Ghost Population Screening

An exploratory screening module designed to investigate potential changes in species observations across survey waves.

- Detection-adjusted screening indicators.
- Multi-wave trend comparison.
- Observed versus adjusted change.
- Species-level screening summaries.
- Explicit uncertainty communication.

## 📍 Intelligent Field Optimizer

A decision-support module for prioritising field verification activities.

- Site priority ranking.
- Regional representation.
- Priority scoring.
- Audit-cost consideration.
- Budget-constrained site selection.

## 🎧 Audio Analysis Interface

- WAV upload support.
- File validation.
- Media cataloguing interface.
- Designed for future bioacoustic model integration.

## 📷 Image Analysis Interface

- JPG, PNG and WEBP upload support.
- File validation.
- Media cataloguing interface.
- Designed for future camera-trap recognition integration.

## 📄 Research Reports

- JSON export.
- CSV export.
- Structured analytical outputs.
- Research-data portability.

---

# 📈 05 — Working With Real Dataset Records

EcoGuard AI processes the supplied ecological research datasets.

<div align="center">

| 10 | 120 | 3 | 5,760 |
|:---:|:---:|:---:|:---:|
| Species | Monitoring Sites | Regions | Unique Survey Records |

**Four survey waves:** W0 · W1 · W2 · W3

</div>

### Dataset Components

| Dataset | Purpose |
|---|---|
| `species.csv` | Species information and ecological guilds |
| `sites.csv` | Monitoring site information |
| `surveys.csv` | Survey records and observation conditions |
| `detector_outputs.csv` | Detector observations and model outputs |
| `habitat_by_wave.csv` | Habitat information across survey waves |
| `reference_occupancy.csv` | Reference occupancy records |

The platform applies data cleaning and validation before downstream analysis.

**Important:** Missing detector labels are preserved as unknown rather than automatically interpreted as non-detections.

---

# 🧠 06 — System Architecture

EcoGuard AI follows a modular frontend-backend architecture.

```mermaid
flowchart TD
    A[Ecological Research Datasets] --> B[Data Processing Layer]
    B --> C[FastAPI Backend]

    C --> D[Biodiversity Analytics]
    C --> E[Ghost Population Screening]
    C --> F[Field Optimizer]
    C --> G[Research Agent]

    D --> H[React Frontend]
    E --> H
    F --> H
    G --> H

    H --> I[Research Dashboard]
    H --> J[Species Discovery]
    H --> K[Research Reports]
    H --> L[Media Upload Interfaces]
```

### Architecture Components

| Layer | Implementation |
|---|---|
| User Interface | React |
| Frontend Build System | Vite |
| API Layer | FastAPI |
| Data Processing | Pandas, NumPy |
| Communication | REST API |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | GitHub |

---

# ⚙️ 07 — Technology Stack

<div align="center">

| Technology | Role |
|---|---|
| React.js | Interactive frontend |
| Vite | Frontend development and build |
| Python | Backend development |
| FastAPI | REST API framework |
| Pandas | Dataset processing |
| NumPy | Numerical operations |
| Git | Version control |
| GitHub | Source code management |
| Vercel | Frontend deployment |
| Render | Backend deployment |

</div>

---

# 🔄 08 — Research Workflow

```text
ECOLOGICAL DATA INPUT
         |
         ▼
DATA CLEANING & VALIDATION
         |
         ▼
BIODIVERSITY DATA EXPLORATION
         |
         ▼
SPECIES & DETECTION ANALYSIS
         |
         ▼
EXPLORATORY CHANGE SCREENING
         |
         ▼
FIELD-SITE PRIORITISATION
         |
         ▼
DATASET-GROUNDED RESEARCH ASSISTANCE
         |
         ▼
REPORT GENERATION
```

This workflow connects data exploration with research interpretation and field-verification planning.

---

# 🌐 09 — Live Deployment

EcoGuard AI is deployed as a publicly accessible web application.

| Component | Deployment |
|---|---|
| Frontend | [Open EcoGuard AI](https://eco-guard-ai-theta.vercel.app) |
| Backend | [Open API](https://ecoguard-ai-api.onrender.com) |
| API Documentation | [Explore API Endpoints](https://ecoguard-ai-api.onrender.com/docs) |
| Source Code | [GitHub Repository](https://github.com/ambarishswaminathan-cyber/EcoGuard-AI) |

---

# 🚀 10 — Run Locally

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### Clone the repository

```bash
git clone https://github.com/ambarishswaminathan-cyber/EcoGuard-AI.git
cd EcoGuard-AI
```

### Start the backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend:

`http://127.0.0.1:8000`

### Start the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend:

`http://127.0.0.1:5173`

Configure the frontend environment variable:

```env
VITE_API_URL=http://127.0.0.1:8000
```

---

# 🔬 11 — Scientific Integrity & Limitations

We believe responsible AI requires transparency.

EcoGuard AI is a research-support prototype, and its outputs must be interpreted within the limitations of the supplied data and implemented methods.

- Ghost Population outputs are exploratory detection-adjusted screening indicators, not validated occupancy probabilities.
- CAL/BLIND site-role mapping was not available in the supplied dataset schemas. Supervised calibration and blind-site evaluation are therefore not claimed.
- Missing detector labels remain unknown and are not automatically treated as non-detections.
- Detector scores outside the expected [0, 1] range are flagged and clipped for downstream screening.
- Audio and image interfaces currently support file validation and cataloguing; trained wildlife recognition models are not integrated.
- Potential species changes require expert interpretation and field verification.
- Dataset provenance and collection protocols should be verified before scientific or conservation decisions.

**Our commitment: Never present an exploratory screening result as a confirmed ecological finding.**

---

# 🔮 12 — Future Development Roadmap

EcoGuard AI provides a foundation for further biodiversity intelligence capabilities.

| Area | Planned Enhancement |
|---|---|
| Bioacoustics | Trained wildlife audio classification |
| Computer Vision | Camera-trap species recognition |
| Ecological Modelling | Validated occupancy modelling |
| Model Evaluation | CAL/BLIND-aware evaluation |
| Geospatial Intelligence | GIS-based biodiversity visualisation |
| Monitoring | Ecological sensor integration |
| Analytics | Advanced conservation reporting |

These are future development directions, not currently implemented capabilities.

---

# 🌱 13 — Expected Impact

EcoGuard AI aims to support conservation research through:

- More accessible ecological data exploration.
- Better interpretation of observation patterns.
- Identification of locations requiring further investigation.
- More structured research workflows.
- Evidence-informed field-verification planning.
- Greater transparency in biodiversity analysis.

Our long-term vision is to help connect ecological evidence with responsible conservation action.

---

# 🏆 14 — Project Information

| Field | Details |
|---|---|
| Project | EcoGuard AI |
| Event | Ooty Hacks 2026 |
| Mission | Mission 02 – Beyond the Canopy |
| Domain | Artificial Intelligence & Environmental Sustainability |
| Category | Biodiversity Intelligence |
| Project Type | Research & Decision-Support Platform |

---

<div align="center">

# 🌿 THE FUTURE OF CONSERVATION IS EVIDENCE-DRIVEN.

### ECOGUARD AI

**Turning Ecological Data into Conservation Insights.**

Built with a vision for biodiversity research and a sustainable future.

<br>

[🌐 EXPLORE THE LIVE PLATFORM](https://eco-guard-ai-theta.vercel.app)

</div>

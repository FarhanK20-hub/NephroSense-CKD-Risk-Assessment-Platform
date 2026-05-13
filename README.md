# NephroSense: CKD Risk Assessment Platform

An AI-powered, full-stack clinical decision support system for predicting Chronic Kidney Disease (CKD) risk using patient lab panels and SHAP-based model explainability.

[![React](https://img.shields.io/badge/React-19.0-blue.svg)](https://react.dev/) [![Flask](https://img.shields.io/badge/Flask-3.0-lightgrey.svg)](https://flask.palletsprojects.com/) [![XGBoost](https://img.shields.io/badge/XGBoost-2.0-orange.svg)](https://xgboost.readthedocs.io/) [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

## What is this?
NephroSense is a web application designed to help clinicians instantly assess a patient's risk of having Chronic Kidney Disease (CKD). By inputting a standard clinical lab panel (such as blood pressure, serum creatinine, and hemoglobin), the application provides an immediate risk probability. 

Instead of acting as a "black box," the system explains *why* it made its decision by highlighting the exact clinical markers that drove the risk score up or down. Clinicians can use it to screen individual patients during a visit or upload a CSV file of hundreds of patients to triage a massive backlog in seconds.

## How it works
The platform uses a decoupled client-server architecture:
1. **Frontend (React/Vite)**: A highly interactive, clinician-focused UI that handles complex state (Zustand), CSV parsing (PapaParse), and visualizes risk using dynamic Framer Motion gauges and Recharts.
2. **Backend (Flask)**: A stateless API that receives clinical data, standardizes it, and feeds it into a pre-trained **XGBoost classification model**.
3. **Explainability Engine (SHAP)**: Before returning the prediction, the backend runs a SHAP `TreeExplainer` to extract the mathematical influence of every clinical feature.
4. **Dynamic Guidance**: The frontend interprets the SHAP values to generate a personalized clinical action plan (e.g., if blood pressure is the driving factor, it recommends a DASH diet and ACE inhibitors).

## Tech stack

| Technology | Version | Used for | Why this over alternatives |
|------------|---------|----------|---------------------------|
| **React** | 19.2 | Frontend UI | Component-based rendering handles the complex, interactive state of the clinical forms and visualizations flawlessly. |
| **Vite** | 8.0 | Build Tool | Extremely fast Hot Module Replacement (HMR) and optimized static asset bundling compared to Webpack/CRA. |
| **Zustand** | 5.0 | State Management | Persists batch uploads in `sessionStorage` without the massive boilerplate of Redux. |
| **Tailwind CSS** | 4.3 | Styling | Allows for rapid, utility-first UI construction with customized medical-brand color tokens. |
| **Flask** | 3.0 | API Server | Lightweight, micro-framework perfect for wrapping Python machine learning models without Django's overhead. |
| **XGBoost** | 2.0 | ML Model | Gradient boosting provides state-of-the-art accuracy on tabular healthcare data, outperforming standard Random Forests. |
| **SHAP** | 0.45 | Explainable AI | The gold standard for making tree-based ML models interpretable for healthcare compliance. |

## Features
- **Instant Risk Inference**: Sub-second prediction latency for 24-feature clinical panels.
- **SHAP Feature Influence Visualization**: A bidirectional influence chart showing exactly which lab values pushed the patient toward or away from a CKD diagnosis.
- **Personalized Clinical Guidance**: Automatically generates actionable medical and lifestyle recommendations based on the single most critical risk factor identified by the AI.
- **Client-Side Bulk Triage**: Safely parses massive CSV files (up to thousands of rows) in the browser, intelligently handling missing values, before batching requests to the API.
- **Paginated Batch Results**: Renders complex, animated expanding rows efficiently using optimized React virtualization to prevent browser crashes.
- **PDF Report Generation**: Exports a clinical-grade, printable PDF summary of the patient's assessment for electronic health record (EHR) attachments.

## Prerequisites
| Tool | Minimum version | How to install |
|------|-----------------|----------------|
| **Node.js** | v18.0.0+ | [Download Node.js](https://nodejs.org/) |
| **Python** | v3.9.0+ | [Download Python](https://www.python.org/downloads/) |

## Setup

**1. Clone the repository**
```bash
git clone https://github.com/yourusername/nephrosense.git
cd nephrosense
```

**2. Setup the Backend API**
```bash
cd backend
python -m venv venv

# On Mac/Linux: source venv/bin/activate
# On Windows: venv\Scripts\activate

pip install -r requirements.txt
```

**3. Setup the Frontend**
Open a new terminal window:
```bash
cd frontend
npm install
```

**4. Start the Application**
Backend Terminal:
```bash
python app.py
```
Frontend Terminal:
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

## Environment variables
See `.env.example` in the root directory. Copy it to `frontend/.env` and update `VITE_API_URL` if your backend runs on a different port.

## Project structure
```text
ckd-webapp/
├── Archive/                    # Test patient CSV files for bulk upload validation
├── backend/
│   ├── app.py                  # Main Flask API routing and error handling
│   ├── ckd_best_model.pkl      # Serialized XGBoost model weights
│   ├── ckd_scaler.pkl          # Serialized StandardScaler for input normalization
│   ├── requirements.txt        # Python dependencies
│   └── utils/
│       └── predictor.py        # ML pipeline: imputation, scaling, inference, SHAP extraction
├── frontend/
│   ├── package.json            # Node dependencies and build scripts
│   ├── index.html              # Entry HTML file with custom medical favicon
│   ├── src/
│   │   ├── components/         # Reusable React UI components (Charts, DropZone, Forms)
│   │   ├── lib/                # API Axios client and PDF export utilities
│   │   ├── pages/              # Main view components (Assessment, Bulk, Result)
│   │   ├── store/              # Zustand global state (useAppStore.js)
│   │   └── utils/              # Dynamic guidance generator logic
│   └── ...
├── ml_pipeline/
│   ├── ckd_pipeline.py         # Original XGBoost model training script
│   ├── ckd_robustness.py       # Model evaluation script (noise injection/resilience)
│   ├── eda_plots/              # Exploratory Data Analysis visualizations
│   └── README.md               # Detailed explanation of the ML workflow
└── README.md
```

## Common errors and fixes

**Error**: `Failed to process bulk data. Please check CSV format.` (Frontend Alert)
**Cause**: The browser failed to parse the JSON returned by the backend.
**Fix**: Ensure your backend `predictor.py` has the recursive `convert_numpy` sanitizer active. Standard Python `NaN` serialization crashes the Axios JSON parser.

**Error**: `RuntimeError: Model file not found.`
**Cause**: The Flask server cannot find the `.pkl` files.
**Fix**: Ensure `ckd_best_model.pkl` and `ckd_scaler.pkl` are located directly in the `backend/` directory, not in a subfolder.

**Error**: `CORS policy: No 'Access-Control-Allow-Origin' header is present`
**Cause**: The frontend is running on a port not whitelisted by Flask CORS.
**Fix**: Open `backend/app.py` and ensure your Vite port (usually 5173) is listed in the `origins` array.

## Contributing
1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes using Conventional Commits (`git commit -m 'feat: add amazing feature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License
Distributed under the MIT License. See `LICENSE` for more information.

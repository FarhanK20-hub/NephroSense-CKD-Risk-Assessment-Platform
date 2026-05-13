# NephroSense Machine Learning Pipeline

This directory contains the original training and robustness evaluation scripts used to develop the core XGBoost model for the NephroSense application. 

These files demonstrate how the raw clinical data was ingested, cleaned, analyzed, and synthesized into the final `.pkl` model and scaler files used by the Flask backend.

## Contents

- **`ckd_pipeline.py`**: The primary model training workflow. This script loads the UCI Chronic Kidney Disease dataset, handles complex imputation for both categorical and numerical variables, scales the features, and trains the final `XGBClassifier`. It also extracts feature importances and handles the final serialization using `joblib`.
- **`ckd_robustness.py`**: A dedicated evaluation script that tests the model's resilience against noisy clinical inputs. It artificially injects variance and missing values into the test sets to ensure the model maintains high sensitivity/recall even with imperfect real-world lab data.
- **`eda_plots/`**: Exploratory Data Analysis (EDA) visualizations generated during the initial data understanding phase. These plots highlight key correlations between features (like hemoglobin and specific gravity) and their impact on CKD probability.

## Dataset
The model was trained on the `chronic_kidney_disease.arff` dataset containing 400 patient records across 24 clinical features (11 numeric, 13 categorical).

## Technical Highlights
- **Imputation Strategy**: `KNNImputer` was utilized for numerical columns to preserve the multivariate relationships inherent in blood panels, while mode-imputation handled categorical drops.
- **Handling Imbalance**: The dataset's slight imbalance was mitigated using the `scale_pos_weight` parameter in XGBoost to penalize false negatives heavily, prioritizing high clinical recall.
- **Threshold Optimization**: The prediction threshold was shifted dynamically to optimize for **Recall** (sensitivity), ensuring that edge-case high-risk patients are not misclassified as low-risk.

## How to Re-Run
If you acquire new labeled clinic data and wish to retrain the model, place the data appropriately and run:
```bash
python ckd_pipeline.py
```
This will automatically overwrite the `ckd_best_model.pkl` and `ckd_scaler.pkl` files in the backend directory.

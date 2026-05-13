import joblib
import numpy as np
import pandas as pd
import shap
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_PATH = os.path.join(BASE_DIR, 'ckd_best_model.pkl')
SCALER_PATH = os.path.join(BASE_DIR, 'ckd_scaler.pkl')

try:
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
except FileNotFoundError:
    raise RuntimeError("Model file not found. Ensure ckd_best_model.pkl is in /backend/")

explainer = shap.TreeExplainer(model)
THRESHOLD = 0.213

SHORT_FEATURE_ORDER = [
    'age', 'bp', 'sg', 'al', 'su', 'rbc', 'pc', 'pcc', 'ba', 'bgr', 
    'bu', 'sc', 'sod', 'pot', 'hemo', 'pcv', 'wbcc', 'rbcc', 'htn', 
    'dm', 'cad', 'appet', 'pe', 'ane', 'creatinine_urea_ratio', 
    'anemia_flag', 'sodium_potassium_ratio', 'electrolyte_imbalance'
]

LONG_TO_SHORT = {
    'age': 'age',
    'blood_pressure': 'bp',
    'specific_gravity': 'sg',
    'albumin': 'al',
    'sugar': 'su',
    'red_blood_cells': 'rbc',
    'pus_cell': 'pc',
    'pus_cell_clumps': 'pcc',
    'bacteria': 'ba',
    'blood_glucose_random': 'bgr',
    'blood_urea': 'bu',
    'serum_creatinine': 'sc',
    'sodium': 'sod',
    'potassium': 'pot',
    'hemoglobin': 'hemo',
    'packed_cell_volume': 'pcv',
    'wbc_count': 'wbcc',
    'rbc_count': 'rbcc',
    'hypertension': 'htn',
    'diabetes_mellitus': 'dm',
    'coronary_artery_disease': 'cad',
    'appetite': 'appet',
    'pedal_edema': 'pe',
    'anemia': 'ane',
    'creatinine_urea_ratio': 'creatinine_urea_ratio',
    'anemia_flag': 'anemia_flag',
    'sodium_potassium_ratio': 'sodium_potassium_ratio',
    'electrolyte_imbalance': 'electrolyte_imbalance'
}

SHORT_TO_LONG = {v: k for k, v in LONG_TO_SHORT.items()}

NUMERICAL_COLS = [
    'age','blood_pressure','specific_gravity','albumin','sugar',
    'blood_glucose_random','blood_urea','serum_creatinine',
    'sodium','potassium','hemoglobin','packed_cell_volume',
    'wbc_count','rbc_count'
]
CATEGORICAL_COLS = [
    'red_blood_cells','pus_cell','pus_cell_clumps','bacteria',
    'hypertension','diabetes_mellitus','coronary_artery_disease',
    'appetite','pedal_edema','anemia'
]

ENCODE_MAP = {
    'red_blood_cells'        : {'normal':1, 'abnormal':0},
    'pus_cell'               : {'normal':1, 'abnormal':0},
    'pus_cell_clumps'        : {'present':1, 'notpresent':0},
    'bacteria'               : {'present':1, 'notpresent':0},
    'hypertension'           : {'yes':1, 'no':0},
    'diabetes_mellitus'      : {'yes':1, 'no':0},
    'coronary_artery_disease': {'yes':1, 'no':0},
    'appetite'               : {'good':1, 'poor':0},
    'pedal_edema'            : {'yes':1, 'no':0},
    'anemia'                 : {'yes':1, 'no':0},
}

VALID_RANGES = {
    'age'                 : (1, 100),
    'blood_pressure'      : (40, 200),
    'blood_glucose_random': (50, 600),
    'blood_urea'          : (1, 400),
    'serum_creatinine'    : (0.1, 80),
    'sodium'              : (100, 170),
    'potassium'           : (1.0, 12.0),
    'hemoglobin'          : (2.0, 25.0),
    'packed_cell_volume'  : (10, 80),
    'wbc_count'           : (1000, 50000),
    'rbc_count'           : (1.0, 10.0),
}

def validate_input(data):
    errors = []
    for field, (low, high) in VALID_RANGES.items():
        val = data.get(field)
        if val is not None and val != "":
            try:
                val = float(val)
                if not (low <= val <= high):
                    errors.append(f"{field}: {val} out of range [{low}-{high}]")
            except ValueError:
                errors.append(f"{field}: not a number")
    return errors

def preprocess_dataframe(df):
    df = df.copy()
    
    # 1. Fill missing
    for col in NUMERICAL_COLS:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce')
            df[col] = df[col].fillna(df[col].median() if not df[col].isnull().all() else 0)
    for col in CATEGORICAL_COLS:
        if col in df.columns:
            # fillna mode might fail if all are nan
            if not df[col].isnull().all():
                df[col] = df[col].fillna(df[col].mode()[0])

    # 2. Lowercase categorical
    for col in ENCODE_MAP.keys():
        if col in df.columns:
            df[col] = df[col].astype(str).str.lower().str.strip()

    # 3. Map categorical
    for col, mapping in ENCODE_MAP.items():
        if col in df.columns:
            df[col] = df[col].map(mapping).fillna(0) # fallback to 0 if unknown
            
    # 4. Feature Engineering before scaling
    df['creatinine_urea_ratio'] = df['serum_creatinine'] / (df['blood_urea'] + 1e-5)
    df['anemia_flag'] = (df['hemoglobin'] < 12).astype(int)
    df['sodium_potassium_ratio'] = df['sodium'] / (df['potassium'] + 1e-5)
    df['electrolyte_imbalance'] = ((df['sodium'] < 136) | (df['potassium'] > 5.0)).astype(int)
    
    # Ensure all missing generated features are 0
    for new_col in ['creatinine_urea_ratio', 'anemia_flag', 'sodium_potassium_ratio', 'electrolyte_imbalance']:
        df[new_col] = df[new_col].fillna(0)

    # 5. Column ordering and renaming
    df = df.rename(columns=LONG_TO_SHORT)
    for col in SHORT_FEATURE_ORDER:
        if col not in df.columns:
            df[col] = 0
            
    df = df[SHORT_FEATURE_ORDER]
    return df

def get_shap_values(X_scaled, features_df):
    shap_vals = explainer.shap_values(X_scaled)
    if isinstance(shap_vals, list):
        shap_vals = shap_vals[1]
        
    long_names = [SHORT_TO_LONG.get(col, col) for col in SHORT_FEATURE_ORDER]
    shap_dict = dict(zip(long_names, shap_vals[0].tolist()))
    top8_shap = dict(sorted(shap_dict.items(), key=lambda x: abs(x[1]), reverse=True)[:8])
    return top8_shap

import math

def convert_numpy(obj):
    if isinstance(obj, dict):
        return {k: convert_numpy(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [convert_numpy(v) for v in obj]
    if isinstance(obj, float) and math.isnan(obj):
        return None
    if isinstance(obj, np.integer): return int(obj)
    if isinstance(obj, np.floating): 
        if np.isnan(obj): return None
        return float(obj)
    if isinstance(obj, np.ndarray): return obj.tolist()
    return obj

def predict_single_row(row_dict):
    df = pd.DataFrame([row_dict])
    df = preprocess_dataframe(df)
    X_scaled = pd.DataFrame(scaler.transform(df), columns=df.columns)
    
    prob = float(model.predict_proba(X_scaled)[0, 1])
    prediction = 1 if prob >= THRESHOLD else 0
    risk_level = "HIGH" if prediction == 1 else "LOW"
    
    top8_shap = get_shap_values(X_scaled, df)
    top_factor = list(top8_shap.keys())[0] if top8_shap else "Unknown"
    
    return {
        "probability": prob,
        "prediction": prediction,
        "risk_level": risk_level,
        "shap_values": top8_shap,
        "top_factor": top_factor,
        "threshold": THRESHOLD,
        "input_values": row_dict
    }

def predict_single(data_dict):
    val_errors = validate_input(data_dict)
    if val_errors:
        raise ValueError("Validation failed: " + "; ".join(val_errors))
        
    res = predict_single_row(data_dict)
    return {k: convert_numpy(v) for k, v in res.items()}

def predict_bulk(records):
    df = pd.DataFrame(records)
    df.columns = df.columns.str.strip().str.lower().str.replace(' ', '_')
    
    results = []
    for idx, row in df.iterrows():
        try:
            res = predict_single_row(row.to_dict())
            res = {k: convert_numpy(v) for k, v in res.items()}
            # Add patient_id if present
            if 'patient_id' in row:
                res['patient_id'] = row['patient_id']
            results.append(res)
        except Exception as e:
            results.append({
                "patient_id": row.get('patient_id', idx),
                "error": str(e),
                "prediction": None
            })
    return results

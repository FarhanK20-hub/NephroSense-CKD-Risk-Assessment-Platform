import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.impute import KNNImputer, SimpleImputer
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from xgboost import XGBClassifier
import warnings
import os

warnings.filterwarnings('ignore')

print("Starting Robustness Experiment...")

# 1. Load Data
file_path = r'c:\Users\farha\OneDrive\Desktop\health\chronic+kidney+disease\Chronic_Kidney_Disease\chronic_kidney_disease.arff'
data = []
with open(file_path, 'r') as f:
    for line in f:
        line = line.strip()
        if not line.startswith('@') and line != '':
            line = line.rstrip(',')
            line = line.replace(',,', ',')
            vals = [val.strip() for val in line.split(',')]
            if len(vals) == 25:
                data.append(vals)
            else:
                data.append(vals[:25])

columns = ['age', 'bp', 'sg', 'al', 'su', 'rbc', 'pc', 'pcc', 'ba', 'bgr', 'bu', 'sc', 'sod', 'pot', 'hemo', 'pcv', 'wbcc', 'rbcc', 'htn', 'dm', 'cad', 'appet', 'pe', 'ane', 'class']
df = pd.DataFrame(data, columns=columns)

# 2. Clean Data
for col in df.columns:
    if df[col].dtype == 'object':
        df[col] = df[col].str.strip()
df = df.replace('?', np.nan)
df = df.replace('', np.nan)
df['class'] = df['class'].map({'ckd': 1, 'notckd': 0})
df = df.dropna(subset=['class'])

numeric_cols = ['age', 'bp', 'bgr', 'bu', 'sc', 'sod', 'pot', 'hemo', 'pcv', 'wbcc', 'rbcc']
categorical_cols = ['sg', 'al', 'su', 'rbc', 'pc', 'pcc', 'ba', 'htn', 'dm', 'cad', 'appet', 'pe', 'ane']

for col in numeric_cols:
    df[col] = pd.to_numeric(df[col], errors='coerce')

binary_maps = {
    'normal': 0, 'abnormal': 1,
    'notpresent': 0, 'present': 1,
    'yes': 1, 'no': 0,
    'good': 1, 'poor': 0
}
for col in categorical_cols:
    df[col] = df[col].replace(binary_maps)
    df[col] = pd.to_numeric(df[col], errors='coerce')

df['sg'] = pd.to_numeric(df['sg'], errors='coerce')
df['al'] = pd.to_numeric(df['al'], errors='coerce')
df['su'] = pd.to_numeric(df['su'], errors='coerce')

# 3. Base Split
X_orig = df.drop('class', axis=1)
y = df['class'].astype(int)
X_train_base, X_test_base, y_train, y_test = train_test_split(X_orig, y, test_size=0.2, stratify=y, random_state=42)

def inject_noise_and_missing(X, level, std_dict):
    X_noisy = X.copy()
    if level == 0.0:
        return X_noisy
        
    # Inject Gaussian Noise to numeric columns
    for col in numeric_cols:
        # standard deviation of the column
        std_val = std_dict[col]
        if pd.isna(std_val) or std_val == 0:
            continue
        
        noise = np.random.normal(0, level * std_val, size=len(X_noisy))
        # Add noise only to non-NaN values
        mask = ~X_noisy[col].isna()
        X_noisy.loc[mask, col] = X_noisy.loc[mask, col] + noise[mask]
        
    # Inject Missing Values
    # Flatten the dataframe to 1D, randomly select `level`% to be NaN, reshape back
    # Alternatively, for each column independently drop `level`%
    for col in X_noisy.columns:
        mask = np.random.rand(len(X_noisy)) < level
        X_noisy.loc[mask, col] = np.nan
        
    return X_noisy

def add_features(data):
    data['creatinine_urea_ratio'] = data['sc'] / (data['bu'] + 1e-6)
    data['anemia_flag'] = (data['hemo'] < 12).astype(int)
    data['sodium_potassium_ratio'] = data['sod'] / (data['pot'] + 1e-6)
    data['electrolyte_imbalance'] = ((data['sod'] < 135) | (data['sod'] > 145) | (data['pot'] < 3.5) | (data['pot'] > 5.0)).astype(int)
    return data

noise_levels = [0.0, 0.1, 0.2, 0.3]
results = []
final_thresh = 0.265

# Calculate train std for noise injection
train_stds = X_train_base[numeric_cols].std()

for level in noise_levels:
    np.random.seed(42 + int(level * 10)) # Different seed per level
    print(f"\nEvaluating Noise Level: {level}")
    
    # Inject messiness
    X_train = inject_noise_and_missing(X_train_base, level, train_stds)
    X_test = inject_noise_and_missing(X_test_base, level, train_stds)
    
    # Impute
    cat_imputer = SimpleImputer(strategy='most_frequent')
    X_train[categorical_cols] = cat_imputer.fit_transform(X_train[categorical_cols])
    X_test[categorical_cols] = cat_imputer.transform(X_test[categorical_cols])

    knn_imputer = KNNImputer(n_neighbors=5)
    X_train[numeric_cols] = knn_imputer.fit_transform(X_train[numeric_cols])
    X_test[numeric_cols] = knn_imputer.transform(X_test[numeric_cols])

    X_train.fillna(0, inplace=True)
    X_test.fillna(0, inplace=True)
    
    # Feature Engineering
    X_train = add_features(X_train)
    X_test = add_features(X_test)
    
    # Scale
    scaler = StandardScaler()
    X_train_scaled = pd.DataFrame(scaler.fit_transform(X_train), columns=X_train.columns)
    X_test_scaled = pd.DataFrame(scaler.transform(X_test), columns=X_test.columns)
    
    # Train
    model = XGBClassifier(random_state=42, eval_metric='logloss')
    model.fit(X_train_scaled, y_train)
    
    # Evaluate
    y_prob = model.predict_proba(X_test_scaled)[:, 1]
    y_pred = (y_prob >= final_thresh).astype(int)
    
    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, zero_division=0)
    rec = recall_score(y_test, y_pred, zero_division=0)
    f1 = f1_score(y_test, y_pred, zero_division=0)
    
    results.append({
        'Noise Level': level,
        'Accuracy': acc,
        'Precision': prec,
        'Recall': rec,
        'F1 Score': f1
    })
    
    print(f"Accuracy: {acc:.4f} | Recall: {rec:.4f} | F1: {f1:.4f}")

# Convert results to DataFrame
res_df = pd.DataFrame(results)

# Plot
os.makedirs('eda_plots', exist_ok=True)
plt.figure(figsize=(10, 6))
plt.plot(res_df['Noise Level'], res_df['Accuracy'], marker='o', linewidth=2, label='Accuracy', color='blue')
plt.plot(res_df['Noise Level'], res_df['Recall'], marker='s', linewidth=2, label='Recall', color='green')
plt.plot(res_df['Noise Level'], res_df['F1 Score'], marker='^', linewidth=2, label='F1 Score', color='orange')
plt.title('XGBoost Robustness against Clinical Data Messiness')
plt.xlabel('Noise & Missingness Level')
plt.ylabel('Score')
plt.xticks(noise_levels, ['0.0 (Baseline)', '0.1 (10%)', '0.2 (20%)', '0.3 (30%)'])
plt.ylim(0.5, 1.05)
plt.grid(True, linestyle='--', alpha=0.7)
plt.legend()
plt.tight_layout()
plt.savefig('eda_plots/robustness_experiment.png')
plt.close()

print("\n--- Robustness Results ---")
print(res_df.to_string(index=False))
print("\nRobustness plot saved to eda_plots/robustness_experiment.png")

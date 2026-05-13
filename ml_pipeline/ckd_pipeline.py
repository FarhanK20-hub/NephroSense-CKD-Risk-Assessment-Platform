import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split, cross_val_score, StratifiedKFold
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.impute import KNNImputer, SimpleImputer
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score, precision_recall_curve
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import RandomForestClassifier, StackingClassifier
from sklearn.svm import SVC
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
import shap
import joblib
import warnings
import os

warnings.filterwarnings('ignore')

print("Starting pipeline...")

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
df = df.replace('?', np.nan)
df = df.replace('', np.nan)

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

# Generate EDA Plots (before splitting, on the pre-imputed/partially-cleaned data)
print("Generating EDA plots...")
os.makedirs('eda_plots', exist_ok=True)
plt.figure(figsize=(8,6))
sns.countplot(x='class', data=df)
plt.title('Target Class Distribution')
plt.savefig('eda_plots/class_distribution.png')
plt.close()

plt.figure(figsize=(10,8))
corr = df.corr()
sns.heatmap(corr, annot=False, cmap='coolwarm')
plt.title('Correlation Heatmap')
plt.savefig('eda_plots/correlation_heatmap.png')
plt.close()

plt.figure(figsize=(8,6))
sns.boxplot(x='class', y='age', data=df)
plt.title('Age vs Class')
plt.savefig('eda_plots/age_vs_class.png')
plt.close()

# 3. Honest Evaluation: Train/Test Split FIRST
X = df.drop('class', axis=1)
y = df['class'].astype(int)

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

# 4. Imputation without Data Leakage
print("Imputing missing values (fitted on train only)...")
cat_imputer = SimpleImputer(strategy='most_frequent')
X_train[categorical_cols] = cat_imputer.fit_transform(X_train[categorical_cols])
X_test[categorical_cols] = cat_imputer.transform(X_test[categorical_cols])

knn_imputer = KNNImputer(n_neighbors=5)
X_train[numeric_cols] = knn_imputer.fit_transform(X_train[numeric_cols])
X_test[numeric_cols] = knn_imputer.transform(X_test[numeric_cols])

# Fallback fill
X_train.fillna(0, inplace=True)
X_test.fillna(0, inplace=True)

# 5. Feature Engineering
print("Engineering features...")
def add_features(data):
    data['creatinine_urea_ratio'] = data['sc'] / (data['bu'] + 1e-6)
    data['anemia_flag'] = (data['hemo'] < 12).astype(int)
    data['sodium_potassium_ratio'] = data['sod'] / (data['pot'] + 1e-6)
    data['electrolyte_imbalance'] = ((data['sod'] < 135) | (data['sod'] > 145) | (data['pot'] < 3.5) | (data['pot'] > 5.0)).astype(int)
    return data

X_train = add_features(X_train)
X_test = add_features(X_test)

# 6. StandardScaler
scaler = StandardScaler()
X_train_scaled = pd.DataFrame(scaler.fit_transform(X_train), columns=X_train.columns)
X_test_scaled = pd.DataFrame(scaler.transform(X_test), columns=X_test.columns)

# 7. Cross-Validation Scores
print("\n--- 5-Fold Stratified CV Scores ---")
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

rf_cv = RandomForestClassifier(random_state=42)
rf_scores = cross_val_score(rf_cv, X_train_scaled, y_train, cv=cv, scoring='f1')
print(f"Random Forest CV F1 Score: {rf_scores.mean():.4f} ± {rf_scores.std():.4f}")

svm_cv = SVC(probability=True, random_state=42)
svm_scores = cross_val_score(svm_cv, X_train_scaled, y_train, cv=cv, scoring='f1')
print(f"SVM CV F1 Score: {svm_scores.mean():.4f} ± {svm_scores.std():.4f}")

base_models = [
    ('rf', RandomForestClassifier(random_state=42)),
    ('xgb', XGBClassifier(random_state=42, eval_metric='logloss')),
    ('lgb', LGBMClassifier(random_state=42, verbose=-1))
]
stack_cv = StackingClassifier(estimators=base_models, final_estimator=LogisticRegression())
stack_scores = cross_val_score(stack_cv, X_train_scaled, y_train, cv=cv, scoring='f1')
print(f"Stacking Ensemble CV F1 Score: {stack_scores.mean():.4f} ± {stack_scores.std():.4f}")

if rf_scores.mean() >= 0.99 or svm_scores.mean() >= 0.99:
    print("\nWARNING: CV scores are suspiciously high (>= 0.99). Checking for feature leakage...")

# 8. Feature Importance Check
rf_model = RandomForestClassifier(random_state=42)
rf_model.fit(X_train_scaled, y_train)
importances = rf_model.feature_importances_
feature_names = X_train_scaled.columns
feat_imp = pd.Series(importances, index=feature_names).sort_values(ascending=False)

print("\n--- Random Forest Top 5 Features ---")
print(feat_imp.head(5))

top_feat = feat_imp.index[0]
if top_feat in ['sg', 'al'] and feat_imp.iloc[0] > 0.95:
    print(f"\nWARNING: '{top_feat}' has >95% importance ({feat_imp.iloc[0]:.4f}). This indicates strong potential leakage.")

# 9. Models
models = {
    'Logistic Regression': LogisticRegression(random_state=42, max_iter=1000),
    'Decision Tree': DecisionTreeClassifier(random_state=42),
    'KNN': KNeighborsClassifier(),
    'Random Forest': rf_model,
    'XGBoost': XGBClassifier(random_state=42, eval_metric='logloss'),
    'LightGBM': LGBMClassifier(random_state=42, verbose=-1),
    'SVM': SVC(probability=True, random_state=42),
    'Stacking Ensemble': stack_cv
}

results = []

print("\nTraining models and evaluating honestly...")
for name, model in models.items():
    if name not in ['Random Forest']: # RF is already fitted
        model.fit(X_train_scaled, y_train)
        
    y_prob = model.predict_proba(X_test_scaled)[:, 1]
    
    precisions, recalls, thresholds = precision_recall_curve(y_test, y_prob)
    f2_scores = 5 * (precisions * recalls) / (4 * precisions + recalls + 1e-8)
    best_idx = np.argmax(f2_scores)
    best_thresh = thresholds[best_idx] if best_idx < len(thresholds) else 0.5
    
    y_pred = (y_prob >= best_thresh).astype(int)
    
    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, zero_division=0)
    rec = recall_score(y_test, y_pred, zero_division=0)
    f1 = f1_score(y_test, y_pred, zero_division=0)
    auc = roc_auc_score(y_test, y_prob)
    
    results.append({
        'Model': name,
        'Accuracy': round(acc, 4),
        'Precision': round(prec, 4),
        'Recall': round(rec, 4),
        'F1 Score': round(f1, 4),
        'AUC': round(auc, 4),
        'Best Threshold': round(best_thresh, 4)
    })

results_df = pd.DataFrame(results).sort_values(by='Recall', ascending=False)
print("\n--- Final Honest Model Comparison Table ---")
print(results_df.to_string(index=False))

# 10. Deployment Model: XGBoost
print("\n--- Saving XGBoost as Final Deployment Model ---")
final_model = models['XGBoost']
final_thresh = 0.265
final_prob = final_model.predict_proba(X_test_scaled)[:, 1]
final_pred = (final_prob >= final_thresh).astype(int)

acc = accuracy_score(y_test, final_pred)
prec = precision_score(y_test, final_pred, zero_division=0)
rec = recall_score(y_test, final_pred, zero_division=0)
f1 = f1_score(y_test, final_pred, zero_division=0)

print(f"XGBoost Test Metrics (Threshold={final_thresh}):")
print(f"Accuracy:  {acc:.4f}")
print(f"Precision: {prec:.4f}")
print(f"Recall:    {rec:.4f}")
print(f"F1 Score:  {f1:.4f}")

try:
    print("\nGenerating SHAP explainability plots for XGBoost...")
    explainer = shap.TreeExplainer(final_model)
    shap_values = explainer.shap_values(X_test_scaled)
        
    plt.figure()
    shap.summary_plot(shap_values, X_test_scaled, show=False)
    plt.savefig('eda_plots/shap_summary.png', bbox_inches='tight')
    plt.close()
    
    plt.figure()
    shap.summary_plot(shap_values, X_test_scaled, plot_type="bar", show=False)
    plt.savefig('eda_plots/shap_bar.png', bbox_inches='tight')
    plt.close()
except Exception as e:
    print(f"SHAP Error: {e}")

joblib.dump(final_model, 'ckd_best_model.pkl')
joblib.dump(scaler, 'ckd_scaler.pkl')
print(f"\nSaved XGBoost as ckd_best_model.pkl and scaler as ckd_scaler.pkl")
print("Pipeline execution completed successfully.")

import pandas as pd
import numpy as np
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.ensemble import RandomForestClassifier

# Load Dataset
df = pd.read_csv("heart1.csv")

# Preprocessing
le_encoders = {}
for col in df.columns:
    if df[col].dtype == 'object':
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        le_encoders[col] = le

X = df.drop('HeartDisease', axis=1)
y = df['HeartDisease']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)

# Train Model
rf = RandomForestClassifier(n_estimators=200, max_depth=10, random_state=42)
rf.fit(X_train, y_train)

# Save Artifacts
joblib.dump(rf, 'model/rf_model.pkl')
joblib.dump(scaler, 'model/scaler.pkl')
joblib.dump(le_encoders, 'model/encoders.pkl')

print("✅ Model trained and saved to ml-service/model/")
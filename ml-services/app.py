from flask import Flask, request, jsonify
import pandas as pd
import joblib
import numpy as np

app = Flask(__name__)

# Load Model Artifacts
model = joblib.load('model/rf_model.pkl')
scaler = joblib.load('model/scaler.pkl')
encoders = joblib.load('model/encoders.pkl')

def get_remedies(prediction):
    if prediction == 0:
        return ["Maintain a healthy diet.", "Regular checkups.", "Keep active."]
    else:
        return [
            "Consult a Cardiologist immediately.",
            "Reduce sodium intake (salt).",
            "Start light cardio exercises (walking) under supervision.",
            "Monitor blood pressure daily."
        ]

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json['features']
        
        # Convert JSON dictionary to DataFrame
        # We ensure the columns match the order the model expects
        input_df = pd.DataFrame([data])
        
        # 1. Encode Categorical Columns
        categorical_cols = ['Sex', 'ChestPainType', 'RestingECG', 'ExerciseAngina', 'ST_Slope']
        
        for col in categorical_cols:
            if col in input_df.columns:
                # Use the saved encoder to transform string to number
                # We use a helper to handle unseen labels safely (though dropdowns prevent this)
                val = input_df[col].values[0]
                try:
                    input_df[col] = encoders[col].transform([val])
                except ValueError:
                    # Fallback if somehow a bad value comes in
                    input_df[col] = 0 

        # 2. Scale the features
        # Ensure column order matches training
        expected_cols = ['Age', 'Sex', 'ChestPainType', 'RestingBP', 'Cholesterol', 'FastingBS', 
                         'RestingECG', 'MaxHR', 'ExerciseAngina', 'Oldpeak', 'ST_Slope']
        
        input_df = input_df[expected_cols]
        features_scaled = scaler.transform(input_df)
        
        # 3. Predict
        prediction = model.predict(features_scaled)[0]
        prob = model.predict_proba(features_scaled).max()
        
        return jsonify({
            "prediction": int(prediction),
            "confidence": float(prob),
            "remedies": get_remedies(int(prediction))
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    app.run(port=5001)
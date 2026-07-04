import os
import random
import pickle
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder

# Set random seed for reproducibility
np.random.seed(42)
random.seed(42)

def generate_synthetic_data(num_samples=1500):
    crops = ["rice", "maize", "wheat", "cotton", "sugarcane", "vegetables"]
    data = []

    for _ in range(num_samples):
        crop = random.choice(crops)
        # Generate typical range values
        temp = round(random.uniform(15.0, 42.0), 1)
        humidity = round(random.uniform(30.0, 95.0), 1)
        
        # Rainfall distribution: many days have 0 rain, some have light/heavy rain
        rain_prob = random.random()
        if rain_prob < 0.7:
            rainfall = 0.0
        elif rain_prob < 0.9:
            rainfall = round(random.uniform(1.0, 10.0), 1)
        else:
            rainfall = round(random.uniform(10.0, 50.0), 1)
            
        # Soil moisture is somewhat influenced by crop type, temp, and rainfall
        # E.g. Rice fields are kept very wet, cotton/wheat are moderate.
        if crop == "rice":
            soil_moisture = round(random.uniform(25.0, 85.0), 1)
        elif crop == "sugarcane":
            soil_moisture = round(random.uniform(20.0, 75.0), 1)
        else:
            soil_moisture = round(random.uniform(10.0, 60.0), 1)
            
        # Let's adjust soil moisture upward if it rained heavily
        if rainfall > 15:
            soil_moisture = min(100.0, soil_moisture + random.uniform(15.0, 35.0))
        elif rainfall > 0:
            soil_moisture = min(100.0, soil_moisture + random.uniform(5.0, 15.0))
            
        # Now let's calculate target logic with some stochastic noise
        # Base logic:
        # Rice requires very high soil moisture (>50% to be safe, otherwise needs water)
        # Other crops require moisture >30%
        
        moisture_threshold = 50.0 if crop in ["rice", "sugarcane"] else 30.0
        critical_threshold = 30.0 if crop in ["rice", "sugarcane"] else 20.0
        
        decision = "No irrigation"
        water_mins = 0
        
        # Determine base decisions
        if rainfall > 5.0:
            # High rain, no irrigation needed
            decision = "No irrigation"
            water_mins = 0
        elif soil_moisture < critical_threshold:
            # Critically dry
            if temp > 32.0:
                decision = "Full irrigation"
                water_mins = random.choice([25, 30, 35])
            else:
                decision = "Full irrigation"
                water_mins = random.choice([20, 25])
        elif soil_moisture < moisture_threshold:
            # Moderately dry
            if temp > 30.0:
                decision = "Full irrigation" if crop == "rice" else "Light irrigation"
                water_mins = random.choice([20, 25]) if crop == "rice" else random.choice([10, 15])
            else:
                decision = "Light irrigation"
                water_mins = random.choice([10, 12, 15])
        else:
            # Adequate moisture
            # Hot day might trigger light irrigation just to maintain
            if temp > 38.0 and soil_moisture < (moisture_threshold + 10.0):
                decision = "Light irrigation"
                water_mins = random.choice([10, 12])
            else:
                decision = "No irrigation"
                water_mins = 0
                
        # Add some random flips to simulate real-world noise (e.g. sensor errors)
        if random.random() < 0.05:
            # 5% chance of decision change
            if decision == "No irrigation":
                decision = "Light irrigation"
                water_mins = 10
            elif decision == "Full irrigation":
                decision = "Light irrigation"
                water_mins = 15
            else:
                decision = "No irrigation"
                water_mins = 0
                
        data.append({
            "crop_type": crop,
            "soil_moisture": round(soil_moisture, 1),
            "temperature": round(temp, 1),
            "humidity": round(humidity, 1),
            "rainfall": round(rainfall, 1),
            "irrigation_decision": decision,
            "water_required_mins": water_mins
        })
        
    df = pd.DataFrame(data)
    return df

def train_model():
    print("Generating synthetic crop dataset...")
    df = generate_synthetic_data(1500)
    
    # Ensure directories exist
    os.makedirs("../../dataset", exist_ok=True)
    os.makedirs("../ai", exist_ok=True)
    
    # Save CSV
    csv_path = os.path.join("..", "..", "dataset", "irrigation_data.csv")
    df.to_csv(csv_path, index=False)
    print(f"Dataset saved to {csv_path}")
    
    # Encode categorical variables
    le_crop = LabelEncoder()
    df["crop_encoded"] = le_crop.fit_transform(df["crop_type"])
    
    le_decision = LabelEncoder()
    df["decision_encoded"] = le_decision.fit_transform(df["irrigation_decision"])
    
    # Features & Targets
    X = df[["crop_encoded", "soil_moisture", "temperature", "humidity", "rainfall"]]
    y_decision = df["decision_encoded"]
    
    # We want to train a model for the decision, and we can compute duration 
    # Or train a model for duration. Let's build a classifier for decision,
    # and map water minutes directly based on the decision or train a classifier to predict decision.
    # A RandomForestClassifier for decision works beautifully.
    X_train, X_test, y_train, y_test = train_test_split(X, y_decision, test_size=0.2, random_state=42)
    
    clf = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
    clf.fit(X_train, y_train)
    
    accuracy = clf.score(X_test, y_test)
    print(f"Model trained. Accuracy on test set: {accuracy * 100:.2f}%")
    
    # Save model and mapping encoders
    model_data = {
        "model": clf,
        "le_crop": le_crop,
        "le_decision": le_decision,
        "crops": list(le_crop.classes_),
        "decisions": list(le_decision.classes_)
    }
    
    model_path = os.path.join(".", "model.pkl")
    with open(model_path, "wb") as f:
        pickle.dump(model_data, f)
    print(f"Model saved to {model_path}")

if __name__ == "__main__":
    train_model()

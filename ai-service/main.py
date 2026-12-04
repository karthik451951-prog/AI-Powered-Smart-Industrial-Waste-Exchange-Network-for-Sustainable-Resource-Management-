from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
import json
import numpy as np
from PIL import Image
import io
import tensorflow as tf

app = FastAPI(title="Waste Classification AI Service")

# Allow CORS for frontend and backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = os.path.join(os.path.dirname(__file__), 'model')
MODEL_PATH = os.path.join(MODEL_DIR, 'waste_classifier.keras')
LABELS_PATH = os.path.join(MODEL_DIR, 'class_labels.json')

model = None
class_labels = {}

@app.on_event("startup")
async def startup_event():
    global model, class_labels
    if os.path.exists(MODEL_PATH) and os.path.exists(LABELS_PATH):
        try:
            model = tf.keras.models.load_model(MODEL_PATH)
            with open(LABELS_PATH, 'r') as f:
                class_labels = json.load(f)
            print("Model and labels loaded successfully.")
        except Exception as e:
            print(f"Error loading model: {e}")
    else:
        print("Warning: Model or labels not found. Please run train_model.py first.")

def preprocess_image(image_bytes):
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert('RGB')
        img = img.resize((224, 224))
        img_array = np.array(img) / 255.0
        img_array = np.expand_dims(img_array, axis=0)
        return img_array
    except Exception as e:
        raise ValueError(f"Invalid image: {e}")

@app.get("/health")
async def health_check():
    return {"status": "ok", "model_loaded": model is not None}


@app.post("/predict-waste")
async def predict_waste(file: UploadFile = File(...)):
    global model, class_labels
    
    if model is None or not class_labels:
        raise HTTPException(
            status_code=503, 
            detail="AI Service Unavailable: Model not trained yet. Please train the model."
        )

    if not file.content_type.startswith('image/'):
        raise HTTPException(status_code=400, detail="Invalid file type. Please upload an image.")

    try:
        contents = await file.read()
        img_array = preprocess_image(contents)
        
        predictions = model.predict(img_array)
        class_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][class_idx])
        
        predicted_class = class_labels.get(str(class_idx), "unknown")

        return {
            "predicted_class": predicted_class,
            "confidence": confidence
        }

    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

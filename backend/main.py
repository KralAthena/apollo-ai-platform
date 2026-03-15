from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
import io
import pickle
import os
from engine import ApolloAnalysisEngine

app = FastAPI(title="Apollo AI API")

LATEST_MODEL = None
FEATURES = []

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictionRequest(BaseModel):
    features: dict

@app.post("/analyze")
async def analyze_data(file: UploadFile = File(...)):
    global LATEST_MODEL, FEATURES
    try:
        content = await file.read()
        ext = file.filename.split(".")[-1].lower()
        
        if ext == "csv":
            df = pd.read_csv(io.BytesIO(content))
        elif ext in ["xlsx", "xls"]:
            df = pd.read_excel(io.BytesIO(content))
        else:
            raise HTTPException(status_code=400, detail="Desteklenmeyen dosya formatı.")

        engine = ApolloAnalysisEngine(df)
        results = engine.run_full_analysis()
        
        from sklearn.ensemble import RandomForestRegressor
        target = engine.numeric_df.columns[-1]
        X = engine.numeric_df.drop(target, axis=1)
        y = engine.numeric_df[target]
        LATEST_MODEL = RandomForestRegressor(n_estimators=100).fit(X, y)
        FEATURES = X.columns.tolist()
        
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict")
async def predict(data: PredictionRequest):
    global LATEST_MODEL, FEATURES
    if LATEST_MODEL is None:
        raise HTTPException(status_code=400, detail="Önce veri analizi yapılmalıdır.")
    
    try:
        input_data = [data.features.get(f, 0) for f in FEATURES]
        input_df = pd.DataFrame([input_data], columns=FEATURES)
        prediction = LATEST_MODEL.predict(input_df)[0]
        return {"prediction": float(prediction)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health():
    return {"status": "online"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

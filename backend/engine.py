import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor, StackingRegressor, IsolationForest
from xgboost import XGBRegressor
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import r2_score, mean_absolute_error
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from scipy import stats
import shap
import json

class ApolloAnalysisEngine:
    def __init__(self, data: pd.DataFrame):
        self.df = data
        self.numeric_df = self.df.select_dtypes(include=[np.number]).dropna()
        self.results = {}

    def run_full_analysis(self):
        stats_dict = self.numeric_df.describe().to_dict()
        
        mid = len(self.numeric_df) // 2
        df_train = self.numeric_df.iloc[:mid]
        df_test = self.numeric_df.iloc[mid:]
        
        drift_clf = RandomForestRegressor(n_estimators=30, max_depth=4)
        X_drift = pd.concat([df_train, df_test]).drop(self.numeric_df.columns[-1], axis=1)
        y_drift = [0]*len(df_train) + [1]*len(df_test)
        drift_score = cross_val_score(drift_clf, X_drift, y_drift, cv=2).mean()

        target = self.numeric_df.columns[-1]
        X = self.numeric_df.drop(target, axis=1)
        y = self.numeric_df[target]
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        estimators = [
            ('xgb', XGBRegressor(n_estimators=50)),
            ('rf', RandomForestRegressor(n_estimators=50))
        ]
        stack = StackingRegressor(estimators=estimators, final_estimator=XGBRegressor())
        stack.fit(X_train, y_train)
        
        r2 = r2_score(y_test, stack.predict(X_test))
        
        explainer_model = XGBRegressor(n_estimators=50).fit(X_train, y_train)
        explainer = shap.TreeExplainer(explainer_model)
        shap_values = explainer.shap_values(X_test)
        shap_imp = pd.Series(np.abs(shap_values).mean(0), index=X_train.columns).sort_values(ascending=False).to_dict()

        scaler = stats.zscore(self.numeric_df)
        pca = PCA(n_components=3)
        coords_3d = pca.fit_transform(scaler)
        
        kmeans = KMeans(n_clusters=3, random_state=42)
        clusters = kmeans.fit_predict(scaler)
        
        cluster_data = []
        for i in range(len(coords_3d)):
            cluster_data.append({
                "x": float(coords_3d[i][0]),
                "y": float(coords_3d[i][1]),
                "z": float(coords_3d[i][2]),
                "cluster": int(clusters[i])
            })

        ranges = {}
        for col in X.columns:
            ranges[col] = {
                "min": float(X[col].min()),
                "max": float(X[col].max()),
                "avg": float(X[col].mean())
            }

        return {
            "stats": stats_dict,
            "health": {
                "score": int((1 - (drift_score - 0.5)) * 100),
                "drift_score": float(drift_score),
                "anomalies": int((np.abs(stats.zscore(self.numeric_df)) > 3).any(axis=1).sum())
            },
            "performance": {
                "r2": float(r2),
                "model": "Stacking (XGB + RF)"
            },
            "shap": shap_imp,
            "clusters_3d": cluster_data[:500],
            "simulation_meta": ranges,
            "insights": {
                "top_feature": list(shap_imp.keys())[0],
                "pca_variance": float(np.sum(pca.explained_variance_ratio_))
            }
        }

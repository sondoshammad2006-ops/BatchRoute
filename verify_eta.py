"""Replay the existing ANN notebook and persist its fitted transformations."""
import json
from pathlib import Path
import joblib
import matplotlib
import numpy as np
import pandas as pd
import torch
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

matplotlib.use("Agg")
cells = json.loads(Path("notebooks/03_ETA_Neural.ipynb").read_text(encoding="utf8"))["cells"]
scope = {}
exec("".join(cells[0]["source"]), scope)
print(pd.read_csv("data/raw/Zomato Dataset.csv").shape, scope["df"].shape)
xgb = joblib.load("models/eta_xgboost.joblib")
y = scope["y_test"]
pred = xgb.predict(scope["X_test"])
print("XGB test", mean_absolute_error(y,pred), np.sqrt(mean_squared_error(y,pred)), r2_score(y,pred), flush=True)
for cell in cells[1:]:
    if cell["cell_type"] == "code":
        exec("".join(cell["source"]), scope)
weights = "models/eta_ann.pt"
transforms = "models/eta_ann.joblib"
torch.save(scope["model_nn"].state_dict(), weights)
joblib.dump({k: scope[k] for k in ("features","nn_preprocessor","scaler","y_mean","y_std")}, transforms)
bundle = joblib.load(transforms)
model = scope["model_nn"]
model.load_state_dict(torch.load(weights, weights_only=True))
matrix = bundle["nn_preprocessor"].transform(scope["X_val"][bundle["features"]])
matrix = bundle["scaler"].transform(scope["to_dense"](matrix))
with torch.no_grad():
    replay = model(torch.tensor(matrix,dtype=torch.float32)).numpy().ravel()
np.testing.assert_allclose(replay * bundle["y_std"] + bundle["y_mean"], scope["nn_predictions"])
print("ANN validation replay passed")

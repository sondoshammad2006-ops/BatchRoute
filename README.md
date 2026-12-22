# BatchRoute

**Can one courier deliver two orders without breaking either delivery promise?**

[Try the interactive Jerusalem planner](https://batchroute-v4fvp1.v2.appdeploy.ai/) · [Explore the simulation](notebooks/08_Delivery_Promises.ipynb) · [View aggregate results](app/results.json)

BatchRoute compares separate deliveries with both possible drop-off sequences for two orders from the same restaurant. Move the restaurant and customers on the map or enter pickup times to see who waits longer, how much distance each route saves and why a shared trip was accepted or rejected.

## What happened across 4,190 orders?

In two held-out Grubhub MDRP scenarios, the dynamic policy saved **82 trips and 102.42 km** relative to individual delivery. At an assumed 10 km/L, that corresponds to **10.24 liters**. The same 676 orders missed their simulated individual promises in both runs. The trade-off was 11 more deliveries over 40 minutes.

| Policy | Trips | Distance (km) | Orders over 40 min | Missed individual promises |
| --- | ---: | ---: | ---: | ---: |
| Separate deliveries | 4,190 | 10,237.19 | 921 | 676 |
| Proximity heuristic | 4,170 | 10,203.01 | 923 | 676 |
| Direct optimization | 4,108 | 10,134.77 | 932 | 676 |
| XGBoost screening + optimization | 4,149 | 10,164.70 | 926 | 676 |

Direct optimization retained more savings than the learned screen. The classifier learned an earlier policy from synthetic labels. These results describe a retrospective simulation with available couriers, straight-line distances and known readiness. Customer satisfaction and fuel usage were not measured in the field.

## How it works

1. **Find candidates.** Match orders from the same restaurant placed within five minutes before either pickup begins.
2. **Compare routes.** Include waiting, pickup and drop-off service. Check each customer's arrival against their solo ETA and delivery promise.
3. **Make a decision.** Accept any positive distance saving that preserves a two-minute reserve and adds at most eight minutes per customer. Reserve both orders so each is served once.

The browser runs the decision logic in JavaScript with Leaflet and OpenStreetMap. Jerusalem pins are illustrative. The Python experiments use anonymized planar Grubhub coordinates. Separate Zomato experiments compare XGBoost and PyTorch for delivery-time prediction.

## Try the planner

Open [app/index.html](app/index.html) from a local checkout in a browser with internet access for the map. Select **Late pickup**, then **Nearby customers** to compare decisions. No Python setup is needed for the demo.

## Local reproduction

Use Python 3.14.2 on Windows. From the project root run the following in PowerShell.

```powershell
py -3.14 -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
curl.exe -fLsS https://codeload.github.com/grubhub/mdrplib/zip/refs/heads/master --create-dirs -o data/raw/mdrp-benchmark.zip
New-Item -ItemType Directory -Force data/processed,models
.venv\Scripts\python -m jupyterlab
```

Use the project kernel with the notebooks directory as the working directory. Run 04 then 05 for batching. They do not require Zomato. The archive contains 240 variants of ten demand seeds. Only the ten original cases enter this experiment. The local extracted copy was incomplete. See [MDRP definitions and evaluator](https://github.com/grubhub/mdrplib).

## Data flow

- **04 Grubhub Data Exploration** validates four source tables and writes mdrp_base_orders.csv and mdrp_pairs_10min.csv under data/processed. Planar distances are in meters. Travel minutes are rounded up per leg. Keep variants together by seed for future splits.
- **05 Pair Dispatch** compares two available same-shift couriers at the restaurant with one shared trip. See mdrp_same_shift_routes.csv for all three routes and mdrp_same_shift.csv for decisions. Review rows contain solo reference metrics only. The earlier shift-constrained experiment remains in 05_Archive_Shift_Constraints and mdrp_dispatch_comparison.csv.

Of 3,831 pairs within five minutes, 139 had already started pickup and 153 other pairs missed the solo deadline. Requiring 15% savings and at most five extra minutes per customer selected 286 shared trips and 3,253 separate pairs. Among selected pairs the average distance reduction was 32.91%, equivalent to a mean 0.149 L saved per pair at 10 km/L. Customers averaged 3.02 added minutes. All met the maximum deadline, but 33 pairs went from both meeting the softer target to at least one missing it. A three-minute cap yielded no batches and an eight-minute cap yielded 634 at the same savings threshold.

These retrospective comparisons use actual readiness and straight-line distances. Pairs overlap. Fuel estimates exclude approach, return and idling. Customer satisfaction and fleet savings have not been measured.

## 06 Batching classification

Run 06 after the default 04 and 05 experiments. It writes models/batch_classifier.joblib with feature order and two thresholds. Labels, validation metrics, test metrics and individual test predictions are in data/processed. The target is agreement with simulated decisions. Review cases are excluded, so results apply only to comparable pairs. Actual readiness is unavailable to the classifier.

Seeds 0–5 trained the models, 6–7 selected thresholds and 8–9 were held out. XGBoost won validation F0.5 (0.528), which emphasizes precision. Random forest had higher validation F1 (0.617). On 767 held-out pairs XGBoost identified 45 of 68 positive cases and made 42 false recommendations. Accuracy was 91.53% versus 91.13% for always separating.

For screening, XGBoost sent 147 pairs for verification and missed four valid pairs. The 15% distance filter sent 222 and missed none. Prefer geometry plus deterministic checks when preserving opportunities matters. Candidate counts do not measure runtime or realized fuel savings.

## 07 Same-shift replay and dashboard

Run 07 after 06. All four policies serve the same 4,190 orders in seeds 8 and 9. A reservation prevents either order from entering another pair. The updated optimizer accepts any positive saving subject to the delay cap, maximum deadline and no new target misses. It cut 67 trips and 84.46 km (0.82%), equivalent to 8.45 L at 10 km/L. Target misses stayed at 921. Seven existing maximum breaches remained. The classifier in 06 retains the earlier labels for comparison only. Unlimited couriers and actual readiness make this a retrospective comparison.

Open app/index.html locally. The planner uses synthetic examples. Simulation results are a frozen aggregate snapshot in planner.js. To refresh after rerunning 08, replace the results array on the first line with app/results.json. The public version contains no raw data or model weights.

## 08 Individual delivery promises

Run 08 after 07 to regenerate app/results.json and dynamic_simulation.csv. The deployed planner and results use 08. Each promise uses assumed preparation (15 min), direct travel, service (8 min) and padding (8 min). Round the duration up to five minutes and cap at 90. A shared trip must preserve two minutes of reserve and add no more than eight minutes per customer. These are uncalibrated assumptions.

The replay saved 82 trips and 102.42 km. The same 676 orders missed their simulated promises even with solo trips. Eleven additional orders exceeded 40 minutes under batching. The previous classifier remains a comparison baseline.

## ETA benchmarks

For the optional ETA workflow, obtain [Zomato Dataset.csv](https://github.com/Parth-Malik/Zomato-Delivery-Time-Prediction) under data/raw. Confirm dataset rights and the definition of delivery duration before external use.

1. **01 Data Exploration** filters questionable coordinates and calculates straight-line Haversine distances. It retains 41,513 of 45,584 rows.
2. **02 ETA Prediction** splits by ordered unique dates at 70% and 85% (27,678 / 7,009 / 6,826 rows). Initial validation MAEs were 7.554 for the dummy model, 5.806 for linear regression, 5.047 for random forest and 4.635 for XGBoost. The best grid entry (100 trees, depth 5, learning rate 0.1) scored 4.643, slightly worse than the initial model. Its train-plus-validation refit produced test MAE 4.650 min, RMSE 5.900 min and R² 0.609. The saved pipeline includes preprocessing.
3. **03 ETA Neural** trains a 64/32 ReLU network with training-only normalization and early stopping. Validation MAE was 4.667 min, RMSE 5.924 min and R² 0.598. There is no independent ANN test result. After 02, run `.venv\Scripts\python verify_eta.py` from the root to verify XGBoost, replay 03 and regenerate models/eta_ann.pt and models/eta_ann.joblib. The script executes local notebook code and loads local model files. Use trusted files only.

Vehicle and traffic feature availability at prediction time remains unverified. Neither ETA model supplies MDRP travel times.

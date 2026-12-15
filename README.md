# LunarTemp AI — prototype v0.1

A web-based lunar thermal exploration prototype. The repository currently contains:

- Static responsive dashboard (deployable on Vercel as a static site).
- Coordinate, date and local-solar-time inputs.
- An explicitly simplified exploratory temperature curve.
- Browser-local CSV observation import/export.
- Optional FastAPI + SQLite service for observation storage and a matching exploratory estimate endpoint.

## Important scientific limitation

The current estimator is a toy latitude/time envelope. It is **not** a trained AI model, a calibrated thermophysical model, a Diviner data retrieval, or a precise forecast. Do not use it for mission planning or scientific conclusions. The UI labels it as an estimate.

## Deploy the web app on Vercel

1. Import this GitHub repository into Vercel.
2. Framework preset: **Other**.
3. Build command: leave blank. Output directory: `.` (repository root).
4. Deploy. The site entry point is `index.html`.

## Run the API locally

From the repository root:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

API endpoints: `GET /api/health`, `POST /api/predict`, `GET /api/observations`, and `POST /api/observations/csv`.

## NASA / Diviner data workflow

Primary archive entry point: [NASA PDS Geosciences Node — LRO Diviner](https://pds-geosciences.wustl.edu/missions/lro/diviner.htm). Review the instrument documentation, product labels, calibration and quality flags before ingesting archive products. This first commit does **not** automatically download or parse raw PDS products. The CSV ingestion schema is a staging interface; convert calibrated archive records to columns `lat, lon, temp_c` plus optional `observed_at, source, quality_flag` only after confirming the product's units, coordinate frame, time convention and quality metadata.

## Roadmap

1. Implement a reproducible Diviner PDS product downloader and parser for a specifically selected product family.
2. Preserve product IDs, observation times, footprints, uncertainty and quality flags in a spatial/time-series database.
3. Validate a thermophysical baseline against held-out Diviner observations by region and local time.
4. Only then train and publish a prediction model with uncertainty intervals and documented limits.

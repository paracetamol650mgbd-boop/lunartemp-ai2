"""Minimal LunarTemp observation API. Estimates are explicitly exploratory, not validated forecasts."""
from datetime import datetime
from pathlib import Path
import csv, io, os, sqlite3
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
DB = os.getenv("LUNARTEMP_DB", str(Path(__file__).with_name("lunartemp.sqlite3")))
app = FastAPI(title="LunarTemp API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("CORS_ORIGINS", "*").split(","), allow_methods=["*"], allow_headers=["*"])
def connect():
    c=sqlite3.connect(DB); c.row_factory=sqlite3.Row
    c.execute("CREATE TABLE IF NOT EXISTS observations(id INTEGER PRIMARY KEY, lat REAL NOT NULL, lon REAL NOT NULL, temp_c REAL NOT NULL, observed_at TEXT, source TEXT, quality_flag TEXT)")
    return c
class PredictionInput(BaseModel):
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    local_solar_hour: float = Field(default=12, ge=0, le=24)
def estimate(lat: float, hour: float):
    import math
    r=math.radians(abs(lat)); polar=max(0,(abs(lat)-70)/20)
    day=max(35,min(125,115-42*math.sin(r)-35*polar))
    night=max(-235,min(-65,-175+85*math.sin(r)+75*polar))
    fraction=(math.cos((hour-14)*math.pi/12)+1)/2
    return night+(day-night)*fraction**0.72, night, day
@app.get("/api/health")
def health():
    c=connect(); n=c.execute("SELECT COUNT(*) FROM observations").fetchone()[0]; c.close()
    return {"status":"ok","service":"LunarTemp API","observations":n,"model":"exploratory-v0.1"}
@app.post("/api/predict")
def predict(q: PredictionInput):
    t,lo,hi=estimate(q.latitude,q.local_solar_hour)
    return {"latitude":q.latitude,"longitude":q.longitude,"local_solar_hour":q.local_solar_hour,"estimated_temp_c":round(t,2),"night_envelope_c":round(lo,2),"day_envelope_c":round(hi,2),"model":"exploratory-v0.1","warning":"Not a validated Diviner retrieval or mission-grade forecast."}
@app.get("/api/observations")
def list_observations(limit: int=100):
    c=connect(); rows=c.execute("SELECT * FROM observations ORDER BY id DESC LIMIT ?",(min(max(limit,1),1000),)).fetchall(); c.close()
    return [dict(r) for r in rows]
@app.post("/api/observations/csv")
async def import_csv(file: UploadFile=File(...)):
    if not file.filename.lower().endswith('.csv'): raise HTTPException(400,"Upload a CSV file")
    raw=(await file.read()).decode('utf-8-sig')
    reader=csv.DictReader(io.StringIO(raw)); required={'lat','lon','temp_c'}
    if not reader.fieldnames or not required.issubset(set(reader.fieldnames)): raise HTTPException(400,"CSV requires lat, lon, temp_c columns; optional observed_at, source, quality_flag")
    rows=[]
    for row in reader:
        try:
            lat,lon,temp=float(row['lat']),float(row['lon']),float(row['temp_c'])
            if not -90<=lat<=90 or not -180<=lon<=180: continue
            rows.append((lat,lon,temp,row.get('observed_at') or row.get('date'),row.get('source') or file.filename,row.get('quality_flag')))
        except (ValueError,TypeError): continue
    c=connect(); c.executemany("INSERT INTO observations(lat,lon,temp_c,observed_at,source,quality_flag) VALUES(?,?,?,?,?,?)",rows); c.commit(); c.close()
    return {"inserted":len(rows),"source_file":file.filename}

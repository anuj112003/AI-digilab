from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime
import uuid
from datetime import datetime, timezone
app = FastAPI(title="AI Digital Lab - Demand Management API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── In-memory store (replace with DB in production) ───────────────────────
demands_db: dict = {}

# ─── Models ────────────────────────────────────────────────────────────────
class DemandCreate(BaseModel):
    title: str
    description: str
    requestor_name: str
    requestor_department: str
    geography: str                          # e.g. "Trivandrum", "Bangalore", "Remote"
    business_unit: str                      # Retail, Manufacturing, TTH, HR, TAG, Other
    stage: str                              # RFP | Project
    priority: str                           # High | Medium | Low
    skill_sets: List[str]
    resource_count: int
    start_date: date
    end_date: Optional[date] = None
    fulfillment_channel: str               # Internal | Partner | CrowdSourcing | Trainee | AIClub
    status: str = "Open"                   # Open | In Progress | On Hold | Closed

class DemandUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    requestor_name: Optional[str] = None
    requestor_department: Optional[str] = None
    geography: Optional[str] = None
    business_unit: Optional[str] = None
    stage: Optional[str] = None
    priority: Optional[str] = None
    skill_sets: Optional[List[str]] = None
    resource_count: Optional[int] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    fulfillment_channel: Optional[str] = None
    status: Optional[str] = None

class Demand(DemandCreate):
    id: str
    created_at: datetime
    updated_at: datetime

# ─── Seed Data ─────────────────────────────────────────────────────────────
def seed():
    sample = [
        {"title": "AI-Powered Demand Forecasting", "description": "Build ML model to predict retail demand", "requestor_name": "Ananya Krishnan", "requestor_department": "Supply Chain", "geography": "Trivandrum", "business_unit": "Retail", "stage": "Project", "priority": "High", "skill_sets": ["ML", "Python", "Time Series"], "resource_count": 4, "start_date": date(2025, 7, 1), "end_date": date(2025, 12, 31), "fulfillment_channel": "Internal", "status": "In Progress"},
        {"title": "Predictive Maintenance System", "description": "ML-based machinery failure prediction", "requestor_name": "Rahul Menon", "requestor_department": "Operations", "geography": "Trivandrum", "business_unit": "Manufacturing", "stage": "Project", "priority": "High", "skill_sets": ["IoT", "ML", "Data Engineering"], "resource_count": 5, "start_date": date(2025, 8, 1), "end_date": date(2026, 2, 28), "fulfillment_channel": "Partner", "status": "Open"},
        {"title": "Customer Sentiment Analysis", "description": "NLP solution for real-time customer feedback", "requestor_name": "Priya Nair", "requestor_department": "CX", "geography": "Remote", "business_unit": "TTH", "stage": "RFP", "priority": "Medium", "skill_sets": ["NLP", "Python", "Dashboard"], "resource_count": 3, "start_date": date(2025, 9, 15), "end_date": None, "fulfillment_channel": "AIClub", "status": "Open"},
        {"title": "HR Attrition Prediction", "description": "Predict employee attrition using historical HR data", "requestor_name": "Deepa Suresh", "requestor_department": "HR", "geography": "Trivandrum", "business_unit": "HR", "stage": "Project", "priority": "Medium", "skill_sets": ["ML", "Analytics", "Python"], "resource_count": 2, "start_date": date(2025, 7, 15), "end_date": date(2025, 11, 30), "fulfillment_channel": "Trainee", "status": "In Progress"},
        {"title": "Route Optimization Engine", "description": "AI engine to optimize logistics and transport routes", "requestor_name": "Arun Pillai", "requestor_department": "Logistics", "geography": "Bangalore", "business_unit": "TTH", "stage": "RFP", "priority": "High", "skill_sets": ["Optimization", "Graph Algorithms", "Python"], "resource_count": 6, "start_date": date(2025, 10, 1), "end_date": None, "fulfillment_channel": "Partner", "status": "Open"},
        {"title": "Resume Screening Automation", "description": "NLP pipeline to automate resume shortlisting", "requestor_name": "Kavitha R", "requestor_department": "Talent Acquisition", "geography": "Trivandrum", "business_unit": "TAG", "stage": "Project", "priority": "Low", "skill_sets": ["NLP", "LLM", "Python"], "resource_count": 2, "start_date": date(2025, 7, 20), "end_date": date(2025, 10, 31), "fulfillment_channel": "CrowdSourcing", "status": "Open"},
        {"title": "Visual Quality Inspection AI", "description": "Computer vision for defect detection on assembly line", "requestor_name": "Suresh Kumar", "requestor_department": "Quality", "geography": "Trivandrum", "business_unit": "Manufacturing", "stage": "Project", "priority": "High", "skill_sets": ["Computer Vision", "PyTorch", "Edge AI"], "resource_count": 4, "start_date": date(2025, 8, 15), "end_date": date(2026, 1, 31), "fulfillment_channel": "Internal", "status": "In Progress"},
        {"title": "Dynamic Pricing Model", "description": "ML model for real-time price optimization in retail", "requestor_name": "Meera Iyer", "requestor_department": "Pricing", "geography": "Remote", "business_unit": "Retail", "stage": "RFP", "priority": "Medium", "skill_sets": ["ML", "Econometrics", "Python"], "resource_count": 3, "start_date": date(2025, 11, 1), "end_date": None, "fulfillment_channel": "Internal", "status": "Open"},
    ]
    for s in sample:
        did = str(uuid.uuid4())
        now = datetime.now(timezone.utc)
        demands_db[did] = {**s, "id": did, "created_at": now, "updated_at": now, "start_date": s["start_date"].isoformat(), "end_date": s["end_date"].isoformat() if s["end_date"] else None}

seed()

# ─── Routes ────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"message": "AI Digital Lab Demand Management API"}

@app.get("/demands", response_model=List[dict])
def list_demands(
    business_unit: Optional[str] = None,
    stage: Optional[str] = None,
    priority: Optional[str] = None,
    geography: Optional[str] = None,
    fulfillment_channel: Optional[str] = None,
    status: Optional[str] = None,
):
    result = list(demands_db.values())
    if business_unit: result = [d for d in result if d["business_unit"] == business_unit]
    if stage: result = [d for d in result if d["stage"] == stage]
    if priority: result = [d for d in result if d["priority"] == priority]
    if geography: result = [d for d in result if d["geography"] == geography]
    if fulfillment_channel: result = [d for d in result if d["fulfillment_channel"] == fulfillment_channel]
    if status: result = [d for d in result if d["status"] == status]
    return sorted(result, key=lambda x: x["created_at"], reverse=True)

@app.post("/demands", response_model=dict, status_code=201)
def create_demand(demand: DemandCreate):
    did = str(uuid.uuid4())
    now = datetime.now(timezone.utc)
    record = {
        **demand.dict(),
        "id": did,
        "created_at": now,
        "updated_at": now,
        "start_date": demand.start_date.isoformat(),
        "end_date": demand.end_date.isoformat() if demand.end_date else None,
    }
    demands_db[did] = record
    return record

@app.get("/demands/{demand_id}", response_model=dict)
def get_demand(demand_id: str):
    if demand_id not in demands_db:
        raise HTTPException(status_code=404, detail="Demand not found")
    return demands_db[demand_id]

@app.put("/demands/{demand_id}", response_model=dict)
def update_demand(demand_id: str, update: DemandUpdate):
    if demand_id not in demands_db:
        raise HTTPException(status_code=404, detail="Demand not found")
    d = demands_db[demand_id]
    for k, v in update.dict(exclude_none=True).items():
        if isinstance(v, date):
            d[k] = v.isoformat()
        else:
            d[k] = v
    d["updated_at"] = datetime.now(timezone.utc)
    return d

@app.delete("/demands/{demand_id}")
def delete_demand(demand_id: str):
    if demand_id not in demands_db:
        raise HTTPException(status_code=404, detail="Demand not found")
    del demands_db[demand_id]
    return {"message": "Deleted successfully"}

@app.get("/analytics/summary")
def analytics_summary():
    all_d = list(demands_db.values())
    total = len(all_d)
    rfp = sum(1 for d in all_d if d["stage"] == "RFP")
    project = sum(1 for d in all_d if d["stage"] == "Project")
    total_resources = sum(d["resource_count"] for d in all_d)
    high_priority = sum(1 for d in all_d if d["priority"] == "High")

    by_unit = {}
    for d in all_d:
        by_unit[d["business_unit"]] = by_unit.get(d["business_unit"], 0) + 1

    by_channel = {}
    for d in all_d:
        by_channel[d["fulfillment_channel"]] = by_channel.get(d["fulfillment_channel"], 0) + 1

    by_geo = {}
    for d in all_d:
        by_geo[d["geography"]] = by_geo.get(d["geography"], 0) + 1

    by_status = {}
    for d in all_d:
        by_status[d["status"]] = by_status.get(d["status"], 0) + 1

    return {
        "total_demands": total,
        "rfp_count": rfp,
        "project_count": project,
        "total_resources_demanded": total_resources,
        "high_priority_count": high_priority,
        "team_size": 50,
        "ai_club_size": 15000,
        "active_engagement_pct": 60,
        "by_business_unit": by_unit,
        "by_channel": by_channel,
        "by_geography": by_geo,
        "by_status": by_status,
    }
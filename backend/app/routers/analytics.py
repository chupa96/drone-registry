"""
Маршрути аналітики
Statistics, loss analysis, risk scores
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from pydantic import BaseModel
from typing import List, Dict, Any
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import Bezpilotnyk, StatusBezpilotnyka, TypBezpilotnyka, ZhurnalPolotiv, OtsinkuRyzyka
from app.routers.auth import get_current_user
from app.business_logic.risk_scoring import calculate_risk_score, get_latest_risk_score

router = APIRouter(prefix="/api/analytics", tags=["Аналітика"])

class DroneStats(BaseModel):
    total: int
    by_status: Dict[str, int]
    by_type: Dict[str, int]
    active_count: int
    lost_count: int

class RiskScoreInfo(BaseModel):
    drone_id: int
    serial_number: str
    risk_score: float
    categories: str
    recommendations: str

@router.get("/drones/stats", response_model=DroneStats)
def get_drone_stats(current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    drones = db.query(Bezpilotnyk).filter(Bezpilotnyk.pidrozdil_id == current_user.pidrozdil_id).all()
    by_status = {}
    by_type = {}
    for drone in drones:
        status_val = drone.status.value if hasattr(drone.status, 'value') else str(drone.status)
        type_val = drone.typ.value if hasattr(drone.typ, 'value') else str(drone.typ)
        by_status[status_val] = by_status.get(status_val, 0) + 1
        by_type[type_val] = by_type.get(type_val, 0) + 1
    
    return DroneStats(
        total=len(drones), by_status=by_status, by_type=by_type,
        active_count=by_status.get('активний', 0),
        lost_count=by_status.get('втрачений', 0) + by_status.get('знищений', 0)
    )

@router.get("/flights/stats")
def get_flight_stats(current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    total_flights = db.query(func.count(ZhurnalPolotiv.id)).join(Bezpilotnyk).filter(
        Bezpilotnyk.pidrozdil_id == current_user.pidrozdil_id
    ).scalar()
    
    total_hours = db.query(func.sum(ZhurnalPolotiv.tryvalost_khvylyn)).join(Bezpilotnyk).filter(
        Bezpilotnyk.pidrozdil_id == current_user.pidrozdil_id
    ).scalar() or 0
    
    return {"total_flights": total_flights, "total_hours": round(total_hours / 60.0, 2)}

@router.get("/risk-scores", response_model=List[RiskScoreInfo])
def get_high_risk_drones(current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    drones = db.query(Bezpilotnyk).filter(Bezpilotnyk.pidrozdil_id == current_user.pidrozdil_id).all()
    high_risk = []
    for drone in drones:
        risk = get_latest_risk_score(db, drone.id)
        if not risk:
            risk = calculate_risk_score(db, drone.id)
        if risk and risk.bal_ryzyka > 50:
            high_risk.append(RiskScoreInfo(
                drone_id=drone.id, serial_number=drone.seriynyy_nomer,
                risk_score=risk.bal_ryzyka, categories=risk.kategoriyi_ryzyka or "",
                recommendations=risk.rekomendatsiyi or ""
            ))
    return sorted(high_risk, key=lambda x: x.risk_score, reverse=True)

@router.post("/risk-scores/recalculate")
def recalculate_risks(current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    from app.business_logic.risk_scoring import recalculate_all_risk_scores
    recalculate_all_risk_scores(db, current_user.pidrozdil_id)
    return {"status": "Оцінки ризику перераховано"}

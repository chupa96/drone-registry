"""
Маршрути подій аудиту
Audit event timeline
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import PodiyaZhurnalu, TypPodiyi
from app.routers.auth import get_current_user

router = APIRouter(prefix="/api/events", tags=["Події"])

class EventResponse(BaseModel):
    id: int
    typ_podiyi: str
    korystuvach_id: Optional[int]
    sutnist_typ: Optional[str]
    sutnist_id: Optional[int]
    dani_podiyi: str
    chasova_mitka: datetime
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[EventResponse])
def list_events(
    entity_type: Optional[str] = None, entity_id: Optional[int] = None,
    current_user = Depends(get_current_user), db: Session = Depends(get_database_session)
):
    query = db.query(PodiyaZhurnalu).filter(PodiyaZhurnalu.pidrozdil_id == current_user.pidrozdil_id)
    if entity_type:
        query = query.filter(PodiyaZhurnalu.sutnist_typ == entity_type)
    if entity_id:
        query = query.filter(PodiyaZhurnalu.sutnist_id == entity_id)
    events = query.order_by(PodiyaZhurnalu.chasova_mitka.desc()).limit(100).all()
    return events

@router.get("/verify-chain")
def verify_event_chain(current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    from app.security.hash_chain import verify_hash_chain
    events = db.query(PodiyaZhurnalu).order_by(PodiyaZhurnalu.id.asc()).all()
    is_valid, error = verify_hash_chain(events)
    return {"valid": is_valid, "error": error}

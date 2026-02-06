"""
Маршрути підрозділів
Unit management
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import BoyovaOdynytsya, RolKorystuvacha
from app.routers.auth import get_current_user

router = APIRouter(prefix="/api/units", tags=["Підрозділи"])

class UnitResponse(BaseModel):
    id: int
    nazva: str
    kodove_imya: Optional[str]
    riven_iyerarkhiyi: int
    aktyvna: bool
    
    class Config:
        from_attributes = True

@router.get("/", response_model=List[UnitResponse])
def list_units(current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    if current_user.rol == RolKorystuvacha.SUPER_ADMIN:
        units = db.query(BoyovaOdynytsya).all()
    else:
        units = db.query(BoyovaOdynytsya).filter(BoyovaOdynytsya.id == current_user.pidrozdil_id).all()
    return units

@router.get("/{unit_id}", response_model=UnitResponse)
def get_unit(unit_id: int, current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    unit = db.query(BoyovaOdynytsya).filter(BoyovaOdynytsya.id == unit_id).first()
    if not unit:
        from fastapi import HTTPException, status
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Підрозділ не знайдено")
    return unit

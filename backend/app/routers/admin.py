"""
Маршрути адміністрування
Feature flags, workflows, RBAC management
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import FunktsionalnyPrapor, RolKorystuvacha
from app.routers.auth import get_current_user
from app.business_logic.feature_flags import set_feature_flag, get_feature_flag

router = APIRouter(prefix="/api/admin", tags=["Адміністрування"])

class FeatureFlagResponse(BaseModel):
    id: int
    klyuch: str
    nazva: str
    uvimknenyi: bool
    
    class Config:
        from_attributes = True

class FeatureFlagUpdate(BaseModel):
    uvimknenyi: bool

def require_admin(current_user = Depends(get_current_user)):
    if current_user.rol != RolKorystuvacha.SUPER_ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Тільки для адміністраторів")
    return current_user

@router.get("/feature-flags", response_model=List[FeatureFlagResponse])
def list_feature_flags(current_user = Depends(require_admin), db: Session = Depends(get_database_session)):
    flags = db.query(FunktsionalnyPrapor).all()
    return flags

@router.patch("/feature-flags/{flag_key}", response_model=FeatureFlagResponse)
def update_feature_flag(
    flag_key: str, update_data: FeatureFlagUpdate,
    current_user = Depends(require_admin), db: Session = Depends(get_database_session)
):
    flag = set_feature_flag(db, flag_key, update_data.uvimknenyi)
    db.commit()
    return flag

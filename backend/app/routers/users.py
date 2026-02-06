"""
Маршрути користувачів
User management
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import Korystuvach, RolKorystuvacha
from app.routers.auth import get_current_user
from app.security.authentication import hash_password

router = APIRouter(prefix="/api/users", tags=["Користувачі"])

class UserResponse(BaseModel):
    id: int
    pozyvnyy: str
    povne_imya: Optional[str]
    rol: str
    pidrozdil_id: int
    aktyvnyi: bool
    
    class Config:
        from_attributes = True

class UserCreate(BaseModel):
    pozyvnyy: str
    povne_imya: Optional[str] = None
    parol: str
    rol: str
    pidrozdil_id: int

@router.get("/", response_model=List[UserResponse])
def list_users(current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    if current_user.rol == RolKorystuvacha.SUPER_ADMIN:
        users = db.query(Korystuvach).all()
    else:
        users = db.query(Korystuvach).filter(Korystuvach.pidrozdil_id == current_user.pidrozdil_id).all()
    return users

@router.post("/", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def create_user(
    user_data: UserCreate, current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    if current_user.rol not in [RolKorystuvacha.SUPER_ADMIN, RolKorystuvacha.KOMANDIR]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Недостатньо прав")
    
    existing = db.query(Korystuvach).filter(Korystuvach.pozyvnyy == user_data.pozyvnyy).first()
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Позивний вже використовується")
    
    from app.business_logic.conflict_resolution import ROLE_PRIORITIES
    user = Korystuvach(
        pozyvnyy=user_data.pozyvnyy, povne_imya=user_data.povne_imya,
        khesh_parolyu=hash_password(user_data.parol), rol=RolKorystuvacha(user_data.rol),
        pidrozdil_id=user_data.pidrozdil_id,
        prioritet_roli=ROLE_PRIORITIES.get(RolKorystuvacha(user_data.rol), 10)
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user

"""
Маршрути автентифікації
Authentication routes - Login, token refresh
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import Korystuvach
from app.security.authentication import (
    verify_password, create_access_token, create_refresh_token, decode_access_token
)


router = APIRouter(prefix="/api/auth", tags=["Автентифікація"])

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserInfo(BaseModel):
    id: int
    pozyvnyy: str
    rol: str
    pidrozdil_id: int


@router.post("/login", response_model=TokenResponse)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_database_session)
):
    """Вхід в систему"""
    # Знайти користувача за позивним
    user = db.query(Korystuvach).filter(
        Korystuvach.pozyvnyy == form_data.username
    ).first()
    
    if not user or not verify_password(form_data.password, user.khesh_parolyu):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Невірний позивний або пароль"
        )
    
    if not user.aktyvnyi:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Користувач деактивований"
        )
    
    # Оновити останній вхід
    user.ostanniy_vkhid = datetime.utcnow()
    db.commit()
    
    # Створити токени
    token_data = {
        "sub": user.pozyvnyy,
        "user_id": user.id,
        "rol": user.rol.value if hasattr(user.rol, 'value') else str(user.rol),
        "pidrozdil_id": user.pidrozdil_id
    }
    
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)
    
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(
    refresh_token: str,
    db: Session = Depends(get_database_session)
):
    """Оновити access token"""
    payload = decode_access_token(refresh_token)
    
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Невірний refresh token"
        )
    
    # Перевірити що користувач все ще активний
    user = db.query(Korystuvach).filter(
        Korystuvach.id == payload.get("user_id")
    ).first()
    
    if not user or not user.aktyvnyi:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Користувач не активний"
        )
    
    # Створити нові токени
    token_data = {
        "sub": user.pozyvnyy,
        "user_id": user.id,
        "rol": user.rol.value if hasattr(user.rol, 'value') else str(user.rol),
        "pidrozdil_id": user.pidrozdil_id
    }
    
    new_access_token = create_access_token(token_data)
    new_refresh_token = create_refresh_token(token_data)
    
    return TokenResponse(
        access_token=new_access_token,
        refresh_token=new_refresh_token
    )


@router.get("/me", response_model=UserInfo)
def get_current_user_info(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_database_session)
):
    """Отримати інформацію про поточного користувача"""
    payload = decode_access_token(token)
    
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Невірний токен"
        )
    
    user = db.query(Korystuvach).filter(
        Korystuvach.id == payload.get("user_id")
    ).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Користувача не знайдено"
        )
    
    return UserInfo(
        id=user.id,
        pozyvnyy=user.pozyvnyy,
        rol=user.rol.value if hasattr(user.rol, 'value') else str(user.rol),
        pidrozdil_id=user.pidrozdil_id
    )


def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_database_session)
) -> Korystuvach:
    """Dependency для отримання поточного користувача"""
    payload = decode_access_token(token)
    
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Невірний токен"
        )
    
    user = db.query(Korystuvach).filter(
        Korystuvach.id == payload.get("user_id")
    ).first()
    
    if not user or not user.aktyvnyi:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Доступ заборонено"
        )
    
    return user

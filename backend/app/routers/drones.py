"""
Маршрути управління безпілотниками
Drones CRUD + status changes + assignments
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import (
    Bezpilotnyk, StatusBezpilotnyka, TypBezpilotnyka
)
from app.routers.auth import get_current_user
from app.business_logic.event_sourcing import (
    log_drone_creation, log_drone_update, log_status_change
)
from app.business_logic.conflict_resolution import can_user_modify_entity
from app.security.encryption import encryption_manager


router = APIRouter(prefix="/api/drones", tags=["Безпілотники"])


class DroneCreate(BaseModel):
    seriynyy_nomer: str
    model: str
    vyrobnyk: Optional[str] = None
    typ: str
    maks_dalekist_km: Optional[float] = None
    maks_shvydkist_km_god: Optional[float] = None
    maks_vysota_m: Optional[float] = None
    vaga_kg: Optional[float] = None
    vantazhopidyomnist_kg: Optional[float] = None
    prymitky: Optional[str] = None


class DroneUpdate(BaseModel):
    model: Optional[str] = None
    status: Optional[str] = None
    vidpovidalnyi_korystuvach_id: Optional[int] = None
    prymitky: Optional[str] = None


class DroneResponse(BaseModel):
    id: int
    seriynyy_nomer: str
    model: str
    vyrobnyk: Optional[str]
    typ: str
    status: str
    pidrozdil_id: int
    vidpovidalnyi_korystuvach_id: Optional[int]
    prymitky: Optional[str] = None
    
    class Config:
        from_attributes = True


@router.post("/", response_model=DroneResponse, status_code=status.HTTP_201_CREATED)
def create_drone(
    drone_data: DroneCreate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    """Створити новий безпілотник"""
    # Перевірити що серійний номер унікальний
    existing = db.query(Bezpilotnyk).filter(
        Bezpilotnyk.seriynyy_nomer == drone_data.seriynyy_nomer
    ).first()
    
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Безпілотник з серійним номером {drone_data.seriynyy_nomer} вже існує"
        )
    
    # Отримати ключ підрозділу
    unit_key = current_user.pidrozdil.klyuch_shyfruvannya
    
    # Зашифрувати примітки
    encrypted_notes = None
    if drone_data.prymitky:
        encrypted_notes = encryption_manager.encrypt_for_unit(
            drone_data.prymitky,
            unit_key
        )
    
    # Створити безпілотник
    drone = Bezpilotnyk(
        seriynyy_nomer=drone_data.seriynyy_nomer,
        model=drone_data.model,
        vyrobnyk=drone_data.vyrobnyk,
        typ=TypBezpilotnyka(drone_data.typ),
        pidrozdil_id=current_user.pidrozdil_id,
        status=StatusBezpilotnyka.AKTIVNYY,
        maks_dalekist_km=drone_data.maks_dalekist_km,
        maks_shvydkist_km_god=drone_data.maks_shvydkist_km_god,
        maks_vysota_m=drone_data.maks_vysota_m,
        vaga_kg=drone_data.vaga_kg,
        vantazhopidyomnist_kg=drone_data.vantazhopidyomnist_kg,
        prymitky_zashyfrovani=encrypted_notes,
        data_prydbannya=datetime.utcnow()
    )
    
    db.add(drone)
    db.flush()
    
    # Записати в журнал
    log_drone_creation(
        db=db,
        drone_id=drone.id,
        user_id=current_user.id,
        unit_id=current_user.pidrozdil_id,
        drone_data=drone_data.model_dump()
    )
    
    db.commit()
    db.refresh(drone)
    
    # Розшифрувати примітки для відповіді
    response_data = DroneResponse.model_validate(drone)
    if drone.prymitky_zashyfrovani:
        response_data.prymitky = encryption_manager.decrypt_for_unit(
            drone.prymitky_zashyfrovani,
            unit_key
        )
    
    return response_data


@router.get("/", response_model=List[DroneResponse])
def list_drones(
    status_filter: Optional[str] = None,
    typ_filter: Optional[str] = None,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    """Отримати список безпілотників"""
    query = db.query(Bezpilotnyk).filter(
        Bezpilotnyk.pidrozdil_id == current_user.pidrozdil_id
    )
    
    if status_filter:
        query = query.filter(Bezpilotnyk.status == StatusBezpilotnyka(status_filter))
    
    if typ_filter:
        query = query.filter(Bezpilotnyk.typ == TypBezpilotnyka(typ_filter))
    
    drones = query.all()
    
    # Розшифрувати примітки
    unit_key = current_user.pidrozdil.klyuch_shyfruvannya
    results = []
    
    for drone in drones:
        response_data = DroneResponse.model_validate(drone)
        if drone.prymitky_zashyfrovani:
            response_data.prymitky = encryption_manager.decrypt_for_unit(
                drone.prymitky_zashyfrovani,
                unit_key
            )
        results.append(response_data)
    
    return results


@router.get("/{drone_id}", response_model=DroneResponse)
def get_drone(
    drone_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    """Отримати безпілотник за ID"""
    drone = db.query(Bezpilotnyk).filter(Bezpilotnyk.id == drone_id).first()
    
    if not drone:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Безпілотник не знайдено"
        )
    
    if drone.pidrozdil_id != current_user.pidrozdil_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Доступ заборонено"
        )
    
    # Розшифрувати примітки
    unit_key = current_user.pidrozdil.klyuch_shyfruvannya
    response_data = DroneResponse.model_validate(drone)
    if drone.prymitky_zashyfrovani:
        response_data.prymitky = encryption_manager.decrypt_for_unit(
            drone.prymitky_zashyfrovani,
            unit_key
        )
    
    return response_data


@router.patch("/{drone_id}", response_model=DroneResponse)
def update_drone(
    drone_id: int,
    update_data: DroneUpdate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    """Оновити безпілотник"""
    drone = db.query(Bezpilotnyk).filter(Bezpilotnyk.id == drone_id).first()
    
    if not drone:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Безпілотник не знайдено"
        )
    
    if not can_user_modify_entity(current_user, drone.pidrozdil_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Доступ заборонено"
        )
    
    changes = {}
    
    if update_data.model:
        drone.model = update_data.model
        changes["model"] = update_data.model
    
    if update_data.status:
        old_status = drone.status.value if hasattr(drone.status, 'value') else str(drone.status)
        drone.status = StatusBezpilotnyka(update_data.status)
        changes["status"] = update_data.status
        
        log_status_change(
            db=db,
            drone_id=drone.id,
            user_id=current_user.id,
            old_status=old_status,
            new_status=update_data.status
        )
    
    if update_data.vidpovidalnyi_korystuvach_id is not None:
        drone.vidpovidalnyi_korystuvach_id = update_data.vidpovidalnyi_korystuvach_id
        changes["vidpovidalnyi_korystuvach_id"] = update_data.vidpovidalnyi_korystuvach_id
    
    if update_data.prymitky is not None:
        unit_key = current_user.pidrozdil.klyuch_shyfruvannya
        drone.prymitky_zashyfrovani = encryption_manager.encrypt_for_unit(
            update_data.prymitky,
            unit_key
        )
        changes["prymitky"] = "оновлено"
    
    if changes:
        log_drone_update(db=db, drone_id=drone.id, user_id=current_user.id, changes=changes)
    
    db.commit()
    db.refresh(drone)
    
    # Розшифрувати примітки
    unit_key = current_user.pidrozdil.klyuch_shyfruvannya
    response_data = DroneResponse.model_validate(drone)
    if drone.prymitky_zashyfrovani:
        response_data.prymitky = encryption_manager.decrypt_for_unit(
            drone.prymitky_zashyfrovani,
            unit_key
        )
    
    return response_data


@router.delete("/{drone_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_drone(
    drone_id: int,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    """Видалити безпілотник (тільки якщо ще не був у використанні)"""
    drone = db.query(Bezpilotnyk).filter(Bezpilotnyk.id == drone_id).first()
    
    if not drone:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Безпілотник не знайдено"
        )
    
    if not can_user_modify_entity(current_user, drone.pidrozdil_id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Доступ заборонено"
        )
    
    # Перевірити що безпілотник не має польотів
    if drone.poloty:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Неможливо видалити безпілотник з історією польотів. Використайте списання."
        )
    
    db.delete(drone)
    db.commit()

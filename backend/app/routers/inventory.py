"""
Маршрути управління інвентарем
Material inventory management
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import InventarnyyObyekt
from app.routers.auth import get_current_user
from app.security.encryption import encryption_manager


router = APIRouter(prefix="/api/inventory", tags=["Інвентар"])


class InventoryCreate(BaseModel):
    nazva: str
    sku: Optional[str] = None
    kategoriya: Optional[str] = None
    kilkist: int = 0
    odynytsya_vymiru: Optional[str] = None
    minimalna_kilkist: int = 0
    lokatsiya_zberigannya: Optional[str] = None
    vartist_za_odynytsyu: Optional[float] = None
    prymitky: Optional[str] = None


class InventoryResponse(BaseModel):
    id: int
    nazva: str
    sku: Optional[str]
    kategoriya: Optional[str]
    pidrozdil_id: int
    kilkist: int
    odynytsya_vymiru: Optional[str]
    minimalna_kilkist: int
    lokatsiya_zberigannya: Optional[str]
    vartist_za_odynytsyu: Optional[float]
    prymitky: Optional[str] = None
    
    class Config:
        from_attributes = True


@router.post("/", response_model=InventoryResponse, status_code=status.HTTP_201_CREATED)
def create_inventory_item(
    item_data: InventoryCreate,
    current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    unit_key = current_user.pidrozdil.klyuch_shyfruvannya
    encrypted_notes = None
    if item_data.prymitky:
        encrypted_notes = encryption_manager.encrypt_for_unit(item_data.prymitky, unit_key)
    
    item = InventarnyyObyekt(
        nazva=item_data.nazva, sku=item_data.sku, kategoriya=item_data.kategoriya,
        pidrozdil_id=current_user.pidrozdil_id, kilkist=item_data.kilkist,
        odynytsya_vymiru=item_data.odynytsya_vymiru, minimalna_kilkist=item_data.minimalna_kilkist,
        lokatsiya_zberigannya=item_data.lokatsiya_zberigannya,
        vartist_za_odynytsyu=item_data.vartist_za_odynytsyu, prymitky_zashyfrovani=encrypted_notes
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    response_data = InventoryResponse.model_validate(item)
    if item.prymitky_zashyfrovani:
        response_data.prymitky = encryption_manager.decrypt_for_unit(item.prymitky_zashyfrovani, unit_key)
    return response_data


@router.get("/", response_model=List[InventoryResponse])
def list_inventory(
    low_stock: bool = False, current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    query = db.query(InventarnyyObyekt).filter(InventarnyyObyekt.pidrozdil_id == current_user.pidrozdil_id)
    if low_stock:
        query = query.filter(InventarnyyObyekt.kilkist <= InventarnyyObyekt.minimalna_kilkist)
    items = query.all()
    unit_key = current_user.pidrozdil.klyuch_shyfruvannya
    results = []
    for item in items:
        response_data = InventoryResponse.model_validate(item)
        if item.prymitky_zashyfrovani:
            response_data.prymitky = encryption_manager.decrypt_for_unit(item.prymitky_zashyfrovani, unit_key)
        results.append(response_data)
    return results

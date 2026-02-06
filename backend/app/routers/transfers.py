"""
Маршрути переведення
Transfer requests/approvals
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import ZapytNaPerevedennya, StatusZapytu
from app.routers.auth import get_current_user
from app.business_logic.transfer_workflow import (
    create_transfer_request, approve_transfer_request, reject_transfer_request, cancel_transfer_request
)

router = APIRouter(prefix="/api/transfers", tags=["Переведення"])

class TransferCreate(BaseModel):
    bezpilotnyk_id: int
    do_pidrozdilu_id: int
    prychyna: Optional[str] = None

class TransferResponse(BaseModel):
    id: int
    bezpilotnyk_id: int
    z_pidrozdilu_id: int
    do_pidrozdilu_id: int
    iniciator_id: int
    status: str
    prychyna: Optional[str]
    data_stvorennya: datetime
    
    class Config:
        from_attributes = True

@router.post("/", response_model=TransferResponse, status_code=status.HTTP_201_CREATED)
def create_transfer(
    transfer_data: TransferCreate, current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    try:
        transfer = create_transfer_request(
            db=db, drone_id=transfer_data.bezpilotnyk_id,
            to_unit_id=transfer_data.do_pidrozdilu_id,
            initiator_id=current_user.id, reason=transfer_data.prychyna
        )
        db.commit()
        return transfer
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/", response_model=List[TransferResponse])
def list_transfers(
    status_filter: Optional[str] = None, current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    query = db.query(ZapytNaPerevedennya).filter(
        (ZapytNaPerevedennya.z_pidrozdilu_id == current_user.pidrozdil_id) |
        (ZapytNaPerevedennya.do_pidrozdilu_id == current_user.pidrozdil_id)
    )
    if status_filter:
        query = query.filter(ZapytNaPerevedennya.status == StatusZapytu(status_filter))
    return query.all()

@router.post("/{transfer_id}/approve", response_model=TransferResponse)
def approve_transfer(
    transfer_id: int, comments: Optional[str] = None,
    current_user = Depends(get_current_user), db: Session = Depends(get_database_session)
):
    try:
        transfer = approve_transfer_request(db=db, request_id=transfer_id, approver_id=current_user.id, comments=comments)
        db.commit()
        return transfer
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.post("/{transfer_id}/reject", response_model=TransferResponse)
def reject_transfer(
    transfer_id: int, comments: Optional[str] = None,
    current_user = Depends(get_current_user), db: Session = Depends(get_database_session)
):
    try:
        transfer = reject_transfer_request(db=db, request_id=transfer_id, approver_id=current_user.id, comments=comments)
        db.commit()
        return transfer
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

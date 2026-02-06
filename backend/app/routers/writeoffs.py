"""
Маршрути списання
Write-off requests/approvals
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import ZapytNaSpysannya, StatusZapytu
from app.routers.auth import get_current_user
from app.business_logic.writeoff_workflow import (
    create_writeoff_request, approve_writeoff_request, reject_writeoff_request
)

router = APIRouter(prefix="/api/writeoffs", tags=["Списання"])

class WriteoffCreate(BaseModel):
    bezpilotnyk_id: int
    prychyna_spysannya: str

class WriteoffResponse(BaseModel):
    id: int
    bezpilotnyk_id: int
    iniciator_id: int
    status: str
    prychyna_spysannya: str
    data_stvorennya: datetime
    
    class Config:
        from_attributes = True

@router.post("/", response_model=WriteoffResponse, status_code=status.HTTP_201_CREATED)
def create_writeoff(
    writeoff_data: WriteoffCreate, current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    try:
        writeoff = create_writeoff_request(
            db=db, drone_id=writeoff_data.bezpilotnyk_id,
            initiator_id=current_user.id, reason=writeoff_data.prychyna_spysannya
        )
        db.commit()
        return writeoff
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.get("/", response_model=List[WriteoffResponse])
def list_writeoffs(current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    from app.domain.tactical_entities import Bezpilotnyk
    query = db.query(ZapytNaSpysannya).join(Bezpilotnyk).filter(Bezpilotnyk.pidrozdil_id == current_user.pidrozdil_id)
    return query.all()

@router.post("/{writeoff_id}/approve", response_model=WriteoffResponse)
def approve_writeoff(
    writeoff_id: int, comments: Optional[str] = None,
    current_user = Depends(get_current_user), db: Session = Depends(get_database_session)
):
    try:
        writeoff = approve_writeoff_request(db=db, request_id=writeoff_id, approver_id=current_user.id, comments=comments)
        db.commit()
        return writeoff
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.post("/{writeoff_id}/reject", response_model=WriteoffResponse)
def reject_writeoff(
    writeoff_id: int, comments: Optional[str] = None,
    current_user = Depends(get_current_user), db: Session = Depends(get_database_session)
):
    try:
        writeoff = reject_writeoff_request(db=db, request_id=writeoff_id, approver_id=current_user.id, comments=comments)
        db.commit()
        return writeoff
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

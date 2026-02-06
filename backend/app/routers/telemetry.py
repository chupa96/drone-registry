"""
Маршрути телеметрії (MinIO integration)
"""
from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
from minio import Minio
from minio.error import S3Error
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import Telemetriya, Bezpilotnyk
from app.routers.auth import get_current_user
from app.business_logic.event_sourcing import log_telemetry_upload
from app.core.settings import system_config

router = APIRouter(prefix="/api/telemetry", tags=["Телеметрія"])

def get_minio_client():
    return Minio(
        system_config.storage_endpoint,
        access_key=system_config.storage_access_key,
        secret_key=system_config.storage_secret_key,
        secure=False
    )

class TelemetryResponse(BaseModel):
    id: int
    bezpilotnyk_id: int
    data_zavantazhennya: datetime
    shlakh_do_faylu: str
    rozmir_bayty: Optional[int]
    typ_faylu: Optional[str]
    
    class Config:
        from_attributes = True

@router.post("/{drone_id}/upload", response_model=TelemetryResponse)
async def upload_telemetry(
    drone_id: int, file: UploadFile = File(...),
    current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    drone = db.query(Bezpilotnyk).filter(Bezpilotnyk.id == drone_id).first()
    if not drone or drone.pidrozdil_id != current_user.pidrozdil_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Безпілотник не знайдено")
    
    minio_client = get_minio_client()
    bucket_name = system_config.telemetry_bucket_name
    
    try:
        if not minio_client.bucket_exists(bucket_name):
            minio_client.make_bucket(bucket_name)
    except S3Error:
        pass
    
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    file_path = f"drone_{drone_id}/{timestamp}_{file.filename}"
    
    file_content = await file.read()
    from io import BytesIO
    minio_client.put_object(
        bucket_name, file_path, BytesIO(file_content),
        length=len(file_content), content_type=file.content_type
    )
    
    telemetry = Telemetriya(
        bezpilotnyk_id=drone_id, shlakh_do_faylu=file_path,
        rozmir_bayty=len(file_content), typ_faylu=file.content_type
    )
    db.add(telemetry)
    db.flush()
    log_telemetry_upload(db=db, telemetry_id=telemetry.id, drone_id=drone_id, user_id=current_user.id, file_path=file_path)
    db.commit()
    db.refresh(telemetry)
    return telemetry

@router.get("/{drone_id}", response_model=List[TelemetryResponse])
def list_telemetry(drone_id: int, current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    drone = db.query(Bezpilotnyk).filter(Bezpilotnyk.id == drone_id).first()
    if not drone or drone.pidrozdil_id != current_user.pidrozdil_id:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Безпілотник не знайдено")
    telemetry_list = db.query(Telemetriya).filter(Telemetriya.bezpilotnyk_id == drone_id).all()
    return telemetry_list

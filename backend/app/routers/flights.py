"""
Маршрути журналу польотів
Flight log management
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import ZhurnalPolotiv, Bezpilotnyk
from app.routers.auth import get_current_user
from app.business_logic.event_sourcing import log_flight
from app.security.encryption import encryption_manager

router = APIRouter(prefix="/api/flights", tags=["Польоти"])

class FlightCreate(BaseModel):
    bezpilotnyk_id: int
    data_pochatok: datetime
    data_zavershennya: Optional[datetime] = None
    meta_polotu: Optional[str] = None
    pochatk_lat: Optional[float] = None
    pochatk_lon: Optional[float] = None
    kinets_lat: Optional[float] = None
    kinets_lon: Optional[float] = None
    prymitky_misiyi: Optional[str] = None

class FlightResponse(BaseModel):
    id: int
    bezpilotnyk_id: int
    pilot_id: int
    data_pochatok: datetime
    data_zavershennya: Optional[datetime]
    tryvalost_khvylyn: Optional[int]
    meta_polotu: Optional[str]
    rezultat: Optional[str]
    prymitky_misiyi: Optional[str] = None
    
    class Config:
        from_attributes = True

@router.post("/", response_model=FlightResponse, status_code=status.HTTP_201_CREATED)
def create_flight(
    flight_data: FlightCreate, current_user = Depends(get_current_user),
    db: Session = Depends(get_database_session)
):
    drone = db.query(Bezpilotnyk).filter(Bezpilotnyk.id == flight_data.bezpilotnyk_id).first()
    if not drone:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Безпілотник не знайдено")
    if drone.pidrozdil_id != current_user.pidrozdil_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Доступ заборонено")
    
    unit_key = current_user.pidrozdil.klyuch_shyfruvannya
    encrypted_notes = None
    if flight_data.prymitky_misiyi:
        encrypted_notes = encryption_manager.encrypt_for_unit(flight_data.prymitky_misiyi, unit_key)
    
    tryvalost = None
    if flight_data.data_zavershennya:
        tryvalost = int((flight_data.data_zavershennya - flight_data.data_pochatok).total_seconds() / 60)
    
    flight = ZhurnalPolotiv(
        bezpilotnyk_id=flight_data.bezpilotnyk_id, pilot_id=current_user.id,
        data_pochatok=flight_data.data_pochatok, data_zavershennya=flight_data.data_zavershennya,
        tryvalost_khvylyn=tryvalost, meta_polotu=flight_data.meta_polotu,
        pochatk_lat=flight_data.pochatk_lat, pochatk_lon=flight_data.pochatk_lon,
        kinets_lat=flight_data.kinets_lat, kinets_lon=flight_data.kinets_lon,
        prymitky_misiyi_zashyfrovani=encrypted_notes
    )
    db.add(flight)
    db.flush()
    log_flight(db=db, flight_id=flight.id, drone_id=drone.id, pilot_id=current_user.id, flight_data=flight_data.model_dump())
    db.commit()
    db.refresh(flight)
    
    drone.data_ostannoho_oblotu = flight_data.data_pochatok
    db.commit()
    
    response_data = FlightResponse.model_validate(flight)
    if flight.prymitky_misiyi_zashyfrovani:
        response_data.prymitky_misiyi = encryption_manager.decrypt_for_unit(flight.prymitky_misiyi_zashyfrovani, unit_key)
    return response_data

@router.get("/", response_model=List[FlightResponse])
def list_flights(drone_id: Optional[int] = None, current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    query = db.query(ZhurnalPolotiv).join(Bezpilotnyk).filter(Bezpilotnyk.pidrozdil_id == current_user.pidrozdil_id)
    if drone_id:
        query = query.filter(ZhurnalPolotiv.bezpilotnyk_id == drone_id)
    flights = query.order_by(ZhurnalPolotiv.data_pochatok.desc()).limit(100).all()
    unit_key = current_user.pidrozdil.klyuch_shyfruvannya
    results = []
    for flight in flights:
        response_data = FlightResponse.model_validate(flight)
        if flight.prymitky_misiyi_zashyfrovani:
            response_data.prymitky_misiyi = encryption_manager.decrypt_for_unit(flight.prymitky_misiyi_zashyfrovani, unit_key)
        results.append(response_data)
    return results

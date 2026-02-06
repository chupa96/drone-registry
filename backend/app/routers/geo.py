"""
Маршрути геоданих
GeoJSON endpoints for mapping
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.persistence.database_connector import get_database_session
from app.domain.tactical_entities import ZhurnalPolotiv, Bezpilotnyk
from app.routers.auth import get_current_user

router = APIRouter(prefix="/api/geo", tags=["Геодані"])

@router.get("/flights")
def get_flights_geojson(current_user = Depends(get_current_user), db: Session = Depends(get_database_session)):
    flights = db.query(ZhurnalPolotiv).join(Bezpilotnyk).filter(
        Bezpilotnyk.pidrozdil_id == current_user.pidrozdil_id,
        ZhurnalPolotiv.pochatk_lat.isnot(None),
        ZhurnalPolotiv.pochatk_lon.isnot(None)
    ).limit(500).all()
    
    features = []
    for flight in flights:
        if flight.kinets_lat and flight.kinets_lon:
            features.append({
                "type": "Feature",
                "geometry": {"type": "LineString", "coordinates": [
                    [flight.pochatk_lon, flight.pochatk_lat],
                    [flight.kinets_lon, flight.kinets_lat]
                ]},
                "properties": {
                    "flight_id": flight.id, "drone_id": flight.bezpilotnyk_id,
                    "date": flight.data_pochatok.isoformat(),
                    "duration": flight.tryvalost_khvylyn
                }
            })
        else:
            features.append({
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [flight.pochatk_lon, flight.pochatk_lat]},
                "properties": {
                    "flight_id": flight.id, "drone_id": flight.bezpilotnyk_id,
                    "date": flight.data_pochatok.isoformat()
                }
            })
    
    return {"type": "FeatureCollection", "features": features}

"""
Створення подій з хеш-ланцюгом
Event creation with hash chain
"""
from sqlalchemy.orm import Session
from datetime import datetime
import json
from typing import Optional
from app.domain.tactical_entities import PodiyaZhurnalu, TypPodiyi
from app.security.hash_chain import calculate_event_hash


def create_event(
    db: Session,
    typ_podiyi: TypPodiyi,
    dani_podiyi: dict,
    korystuvach_id: Optional[int] = None,
    pidrozdil_id: Optional[int] = None,
    sutnist_typ: Optional[str] = None,
    sutnist_id: Optional[int] = None
) -> PodiyaZhurnalu:
    """
    Створити нову подію в журналі з автоматичним хеш-ланцюгом
    
    Args:
        db: Сесія бази даних
        typ_podiyi: Тип події
        dani_podiyi: Дані події (словник)
        korystuvach_id: ID користувача
        pidrozdil_id: ID підрозділу
        sutnist_typ: Тип сутності
        sutnist_id: ID сутності
    
    Returns:
        Створена подія
    """
    # Отримати попередню подію для ланцюга
    last_event = db.query(PodiyaZhurnalu).order_by(
        PodiyaZhurnalu.id.desc()
    ).first()
    
    poperedniy_khesh = last_event.khesh_podiyi if last_event else None
    
    # Створити мітку часу
    chasova_mitka = datetime.utcnow()
    
    # Обчислити хеш події
    khesh_podiyi = calculate_event_hash(
        event_data=dani_podiyi,
        previous_hash=poperedniy_khesh,
        timestamp=chasova_mitka
    )
    
    # Створити подію
    event = PodiyaZhurnalu(
        typ_podiyi=typ_podiyi,
        korystuvach_id=korystuvach_id,
        pidrozdil_id=pidrozdil_id,
        sutnist_typ=sutnist_typ,
        sutnist_id=sutnist_id,
        dani_podiyi=json.dumps(dani_podiyi, ensure_ascii=False),
        khesh_podiyi=khesh_podiyi,
        poperedniy_khesh=poperedniy_khesh,
        chasova_mitka=chasova_mitka
    )
    
    db.add(event)
    db.flush()
    
    return event


def log_drone_creation(db: Session, drone_id: int, user_id: int, unit_id: int, drone_data: dict):
    """Зареєструвати створення безпілотника"""
    create_event(
        db=db,
        typ_podiyi=TypPodiyi.STVORENNYA,
        dani_podiyi={
            "action": "створено_безпілотник",
            "drone_data": drone_data
        },
        korystuvach_id=user_id,
        pidrozdil_id=unit_id,
        sutnist_typ="Bezpilotnyk",
        sutnist_id=drone_id
    )


def log_drone_update(db: Session, drone_id: int, user_id: int, changes: dict):
    """Зареєструвати оновлення безпілотника"""
    create_event(
        db=db,
        typ_podiyi=TypPodiyi.ONOVLENNYA,
        dani_podiyi={
            "action": "оновлено_безпілотник",
            "changes": changes
        },
        korystuvach_id=user_id,
        sutnist_typ="Bezpilotnyk",
        sutnist_id=drone_id
    )


def log_drone_transfer(db: Session, drone_id: int, user_id: int, from_unit: int, to_unit: int):
    """Зареєструвати переведення безпілотника"""
    create_event(
        db=db,
        typ_podiyi=TypPodiyi.PEREVEDENNYA,
        dani_podiyi={
            "action": "переведення_безпілотника",
            "from_unit": from_unit,
            "to_unit": to_unit
        },
        korystuvach_id=user_id,
        sutnist_typ="Bezpilotnyk",
        sutnist_id=drone_id
    )


def log_drone_writeoff(db: Session, drone_id: int, user_id: int, reason: str):
    """Зареєструвати списання безпілотника"""
    create_event(
        db=db,
        typ_podiyi=TypPodiyi.SPYSANNYA,
        dani_podiyi={
            "action": "списання_безпілотника",
            "reason": reason
        },
        korystuvach_id=user_id,
        sutnist_typ="Bezpilotnyk",
        sutnist_id=drone_id
    )


def log_status_change(db: Session, drone_id: int, user_id: int, old_status: str, new_status: str):
    """Зареєструвати зміну статусу"""
    create_event(
        db=db,
        typ_podiyi=TypPodiyi.ZMINA_STATUSU,
        dani_podiyi={
            "action": "зміна_статусу",
            "old_status": old_status,
            "new_status": new_status
        },
        korystuvach_id=user_id,
        sutnist_typ="Bezpilotnyk",
        sutnist_id=drone_id
    )


def log_flight(db: Session, flight_id: int, drone_id: int, pilot_id: int, flight_data: dict):
    """Зареєструвати політ"""
    create_event(
        db=db,
        typ_podiyi=TypPodiyi.POLIT,
        dani_podiyi={
            "action": "політ",
            "drone_id": drone_id,
            "flight_data": flight_data
        },
        korystuvach_id=pilot_id,
        sutnist_typ="ZhurnalPolotiv",
        sutnist_id=flight_id
    )


def log_telemetry_upload(db: Session, telemetry_id: int, drone_id: int, user_id: int, file_path: str):
    """Зареєструвати завантаження телеметрії"""
    create_event(
        db=db,
        typ_podiyi=TypPodiyi.ZAVANTAZHENNYA,
        dani_podiyi={
            "action": "завантаження_телеметрії",
            "drone_id": drone_id,
            "file_path": file_path
        },
        korystuvach_id=user_id,
        sutnist_typ="Telemetriya",
        sutnist_id=telemetry_id
    )

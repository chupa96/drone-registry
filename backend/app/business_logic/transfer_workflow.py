"""
Робочий процес переведення безпілотників
Drone transfer workflow between units
"""
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.domain.tactical_entities import (
    ZapytNaPerevedennya, Bezpilotnyk, Korystuvach,
    StatusZapytu, BoyovaOdynytsya
)
from app.business_logic.event_sourcing import log_drone_transfer
from app.business_logic.feature_flags import check_feature_flag
from app.business_logic.conflict_resolution import can_user_approve


def create_transfer_request(
    db: Session,
    drone_id: int,
    to_unit_id: int,
    initiator_id: int,
    reason: Optional[str] = None
) -> ZapytNaPerevedennya:
    """
    Створити запит на переведення безпілотника
    
    Args:
        db: Сесія БД
        drone_id: ID безпілотника
        to_unit_id: ID цільового підрозділу
        initiator_id: ID ініціатора
        reason: Причина переведення
    
    Returns:
        Створений запит
    """
    # Перевірити feature flag
    if not check_feature_flag(db, "transfers_enabled"):
        raise ValueError("Переведення вимкнено в системі")
    
    # Отримати безпілотник
    drone = db.query(Bezpilotnyk).filter(Bezpilotnyk.id == drone_id).first()
    if not drone:
        raise ValueError(f"Безпілотник {drone_id} не знайдено")
    
    # Перевірити що цільовий підрозділ існує
    target_unit = db.query(BoyovaOdynytsya).filter(BoyovaOdynytsya.id == to_unit_id).first()
    if not target_unit:
        raise ValueError(f"Підрозділ {to_unit_id} не знайдено")
    
    # Перевірити що безпілотник не вже в цільовому підрозділі
    if drone.pidrozdil_id == to_unit_id:
        raise ValueError("Безпілотник вже знаходиться в цільовому підрозділі")
    
    # Створити запит
    transfer_request = ZapytNaPerevedennya(
        bezpilotnyk_id=drone_id,
        z_pidrozdilu_id=drone.pidrozdil_id,
        do_pidrozdilu_id=to_unit_id,
        iniciator_id=initiator_id,
        status=StatusZapytu.OCHIKUYE,
        prychyna=reason
    )
    
    db.add(transfer_request)
    db.flush()
    
    return transfer_request


def approve_transfer_request(
    db: Session,
    request_id: int,
    approver_id: int,
    comments: Optional[str] = None
) -> ZapytNaPerevedennya:
    """
    Схвалити запит на переведення
    
    Args:
        db: Сесія БД
        request_id: ID запиту
        approver_id: ID того хто затверджує
        comments: Коментарі
    
    Returns:
        Оновлений запит
    """
    # Отримати запит
    transfer_request = db.query(ZapytNaPerevedennya).filter(
        ZapytNaPerevedennya.id == request_id
    ).first()
    
    if not transfer_request:
        raise ValueError(f"Запит {request_id} не знайдено")
    
    if transfer_request.status != StatusZapytu.OCHIKUYE:
        raise ValueError(f"Запит вже оброблено зі статусом: {transfer_request.status}")
    
    # Отримати того хто затверджує
    approver = db.query(Korystuvach).filter(Korystuvach.id == approver_id).first()
    if not approver:
        raise ValueError(f"Користувач {approver_id} не знайдено")
    
    # Перевірити права на затвердження
    if not can_user_approve(approver, transfer_request):
        raise ValueError("Недостатньо прав для затвердження цього запиту")
    
    # Оновити запит
    transfer_request.status = StatusZapytu.SKHVALENYI
    transfer_request.rozglyanuvach_id = approver_id
    transfer_request.data_rozhlyadu = datetime.utcnow()
    transfer_request.komentari_rozglyadu = comments
    
    # Виконати переведення
    drone = db.query(Bezpilotnyk).filter(
        Bezpilotnyk.id == transfer_request.bezpilotnyk_id
    ).first()
    
    old_unit_id = drone.pidrozdil_id
    drone.pidrozdil_id = transfer_request.do_pidrozdilu_id
    
    # Записати в журнал
    log_drone_transfer(
        db=db,
        drone_id=drone.id,
        user_id=approver_id,
        from_unit=old_unit_id,
        to_unit=transfer_request.do_pidrozdilu_id
    )
    
    db.flush()
    
    return transfer_request


def reject_transfer_request(
    db: Session,
    request_id: int,
    approver_id: int,
    comments: Optional[str] = None
) -> ZapytNaPerevedennya:
    """
    Відхилити запит на переведення
    
    Args:
        db: Сесія БД
        request_id: ID запиту
        approver_id: ID того хто відхиляє
        comments: Коментарі
    
    Returns:
        Оновлений запит
    """
    # Отримати запит
    transfer_request = db.query(ZapytNaPerevedennya).filter(
        ZapytNaPerevedennya.id == request_id
    ).first()
    
    if not transfer_request:
        raise ValueError(f"Запит {request_id} не знайдено")
    
    if transfer_request.status != StatusZapytu.OCHIKUYE:
        raise ValueError(f"Запит вже оброблено зі статусом: {transfer_request.status}")
    
    # Отримати того хто відхиляє
    approver = db.query(Korystuvach).filter(Korystuvach.id == approver_id).first()
    if not approver:
        raise ValueError(f"Користувач {approver_id} не знайдено")
    
    # Перевірити права
    if not can_user_approve(approver, transfer_request):
        raise ValueError("Недостатньо прав для відхилення цього запиту")
    
    # Оновити запит
    transfer_request.status = StatusZapytu.VIDKHYLENYI
    transfer_request.rozglyanuvach_id = approver_id
    transfer_request.data_rozhlyadu = datetime.utcnow()
    transfer_request.komentari_rozglyadu = comments
    
    db.flush()
    
    return transfer_request


def cancel_transfer_request(
    db: Session,
    request_id: int,
    user_id: int
) -> ZapytNaPerevedennya:
    """
    Скасувати запит на переведення (тільки ініціатор)
    
    Args:
        db: Сесія БД
        request_id: ID запиту
        user_id: ID користувача
    
    Returns:
        Оновлений запит
    """
    transfer_request = db.query(ZapytNaPerevedennya).filter(
        ZapytNaPerevedennya.id == request_id
    ).first()
    
    if not transfer_request:
        raise ValueError(f"Запит {request_id} не знайдено")
    
    if transfer_request.status != StatusZapytu.OCHIKUYE:
        raise ValueError(f"Можна скасувати тільки запити в статусі 'очікує'")
    
    if transfer_request.iniciator_id != user_id:
        raise ValueError("Тільки ініціатор може скасувати запит")
    
    transfer_request.status = StatusZapytu.SKASOVANYI
    transfer_request.data_rozhlyadu = datetime.utcnow()
    
    db.flush()
    
    return transfer_request

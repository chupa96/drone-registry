"""
Робочий процес списання безпілотників
Write-off approval process
"""
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from app.domain.tactical_entities import (
    ZapytNaSpysannya, Bezpilotnyk, Korystuvach,
    StatusZapytu, StatusBezpilotnyka
)
from app.business_logic.event_sourcing import log_drone_writeoff
from app.business_logic.feature_flags import check_feature_flag
from app.business_logic.conflict_resolution import can_user_approve


def create_writeoff_request(
    db: Session,
    drone_id: int,
    initiator_id: int,
    reason: str
) -> ZapytNaSpysannya:
    """
    Створити запит на списання безпілотника
    
    Args:
        db: Сесія БД
        drone_id: ID безпілотника
        initiator_id: ID ініціатора
        reason: Причина списання
    
    Returns:
        Створений запит
    """
    # Перевірити feature flag
    if not check_feature_flag(db, "writeoffs_enabled"):
        raise ValueError("Списання вимкнено в системі")
    
    # Отримати безпілотник
    drone = db.query(Bezpilotnyk).filter(Bezpilotnyk.id == drone_id).first()
    if not drone:
        raise ValueError(f"Безпілотник {drone_id} не знайдено")
    
    # Перевірити що безпілотник не вже списаний
    if drone.status == StatusBezpilotnyka.SPYSANYI:
        raise ValueError("Безпілотник вже списаний")
    
    # Створити запит
    writeoff_request = ZapytNaSpysannya(
        bezpilotnyk_id=drone_id,
        iniciator_id=initiator_id,
        status=StatusZapytu.OCHIKUYE,
        prychyna_spysannya=reason
    )
    
    db.add(writeoff_request)
    db.flush()
    
    return writeoff_request


def approve_writeoff_request(
    db: Session,
    request_id: int,
    approver_id: int,
    comments: Optional[str] = None
) -> ZapytNaSpysannya:
    """
    Схвалити запит на списання
    
    Args:
        db: Сесія БД
        request_id: ID запиту
        approver_id: ID того хто затверджує
        comments: Коментарі
    
    Returns:
        Оновлений запит
    """
    # Отримати запит
    writeoff_request = db.query(ZapytNaSpysannya).filter(
        ZapytNaSpysannya.id == request_id
    ).first()
    
    if not writeoff_request:
        raise ValueError(f"Запит {request_id} не знайдено")
    
    if writeoff_request.status != StatusZapytu.OCHIKUYE:
        raise ValueError(f"Запит вже оброблено зі статусом: {writeoff_request.status}")
    
    # Отримати того хто затверджує
    approver = db.query(Korystuvach).filter(Korystuvach.id == approver_id).first()
    if not approver:
        raise ValueError(f"Користувач {approver_id} не знайдено")
    
    # Перевірити права на затвердження
    if not can_user_approve(approver, writeoff_request):
        raise ValueError("Недостатньо прав для затвердження цього запиту")
    
    # Оновити запит
    writeoff_request.status = StatusZapytu.SKHVALENYI
    writeoff_request.rozglyanuvach_id = approver_id
    writeoff_request.data_rozhlyadu = datetime.utcnow()
    writeoff_request.komentari_rozglyadu = comments
    
    # Виконати списання
    drone = db.query(Bezpilotnyk).filter(
        Bezpilotnyk.id == writeoff_request.bezpilotnyk_id
    ).first()
    
    drone.status = StatusBezpilotnyka.SPYSANYI
    
    # Записати в журнал
    log_drone_writeoff(
        db=db,
        drone_id=drone.id,
        user_id=approver_id,
        reason=writeoff_request.prychyna_spysannya
    )
    
    db.flush()
    
    return writeoff_request


def reject_writeoff_request(
    db: Session,
    request_id: int,
    approver_id: int,
    comments: Optional[str] = None
) -> ZapytNaSpysannya:
    """
    Відхилити запит на списання
    
    Args:
        db: Сесія БД
        request_id: ID запиту
        approver_id: ID того хто відхиляє
        comments: Коментарі
    
    Returns:
        Оновлений запит
    """
    # Отримати запит
    writeoff_request = db.query(ZapytNaSpysannya).filter(
        ZapytNaSpysannya.id == request_id
    ).first()
    
    if not writeoff_request:
        raise ValueError(f"Запит {request_id} не знайдено")
    
    if writeoff_request.status != StatusZapytu.OCHIKUYE:
        raise ValueError(f"Запит вже оброблено зі статусом: {writeoff_request.status}")
    
    # Отримати того хто відхиляє
    approver = db.query(Korystuvach).filter(Korystuvach.id == approver_id).first()
    if not approver:
        raise ValueError(f"Користувач {approver_id} не знайдено")
    
    # Перевірити права
    if not can_user_approve(approver, writeoff_request):
        raise ValueError("Недостатньо прав для відхилення цього запиту")
    
    # Оновити запит
    writeoff_request.status = StatusZapytu.VIDKHYLENYI
    writeoff_request.rozglyanuvach_id = approver_id
    writeoff_request.data_rozhlyadu = datetime.utcnow()
    writeoff_request.komentari_rozglyadu = comments
    
    db.flush()
    
    return writeoff_request


def cancel_writeoff_request(
    db: Session,
    request_id: int,
    user_id: int
) -> ZapytNaSpysannya:
    """
    Скасувати запит на списання (тільки ініціатор)
    
    Args:
        db: Сесія БД
        request_id: ID запиту
        user_id: ID користувача
    
    Returns:
        Оновлений запит
    """
    writeoff_request = db.query(ZapytNaSpysannya).filter(
        ZapytNaSpysannya.id == request_id
    ).first()
    
    if not writeoff_request:
        raise ValueError(f"Запит {request_id} не знайдено")
    
    if writeoff_request.status != StatusZapytu.OCHIKUYE:
        raise ValueError(f"Можна скасувати тільки запити в статусі 'очікує'")
    
    if writeoff_request.iniciator_id != user_id:
        raise ValueError("Тільки ініціатор може скасувати запит")
    
    writeoff_request.status = StatusZapytu.SKASOVANYI
    writeoff_request.data_rozhlyadu = datetime.utcnow()
    
    db.flush()
    
    return writeoff_request

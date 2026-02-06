"""
Оцінка ризиків безпілотників
AI/rules-based risk assessment
"""
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
from app.domain.tactical_entities import (
    Bezpilotnyk, OtsinkuRyzyka, ZhurnalPolotiv,
    StatusBezpilotnyka
)


def calculate_loss_frequency_factor(db: Session, unit_id: int) -> float:
    """
    Обчислити фактор частоти втрат для підрозділу
    
    Args:
        db: Сесія БД
        unit_id: ID підрозділу
    
    Returns:
        Фактор від 0.0 до 1.0
    """
    # Підрахувати кількість втрачених/знищених за останні 30 днів
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    
    total_drones = db.query(Bezpilotnyk).filter(
        Bezpilotnyk.pidrozdil_id == unit_id
    ).count()
    
    if total_drones == 0:
        return 0.0
    
    lost_drones = db.query(Bezpilotnyk).filter(
        Bezpilotnyk.pidrozdil_id == unit_id,
        Bezpilotnyk.status.in_([StatusBezpilotnyka.VTRACHENYI, StatusBezpilotnyka.ZNYSCHENYI]),
        Bezpilotnyk.data_onovlennya >= thirty_days_ago
    ).count()
    
    # Нормалізувати від 0 до 1
    return min(lost_drones / max(total_drones, 1), 1.0)


def calculate_usage_intensity_factor(db: Session, drone_id: int) -> float:
    """
    Обчислити фактор інтенсивності використання
    
    Args:
        db: Сесія БД
        drone_id: ID безпілотника
    
    Returns:
        Фактор від 0.0 до 1.0
    """
    # Підрахувати кількість польотів за останні 30 днів
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    
    flight_count = db.query(ZhurnalPolotiv).filter(
        ZhurnalPolotiv.bezpilotnyk_id == drone_id,
        ZhurnalPolotiv.data_pochatok >= thirty_days_ago
    ).count()
    
    # Нормалізувати (30 польотів за місяць = високий ризик)
    return min(flight_count / 30.0, 1.0)


def calculate_operational_age_factor(drone: Bezpilotnyk) -> float:
    """
    Обчислити фактор тривалості експлуатації
    
    Args:
        drone: Безпілотник
    
    Returns:
        Фактор від 0.0 до 1.0
    """
    if not drone.data_vvedenna_v_ekspluatatsiyu:
        return 0.0
    
    # Обчислити вік у днях
    age_days = (datetime.utcnow() - drone.data_vvedenna_v_ekspluatatsiyu).days
    
    # Нормалізувати (365 днів = високий ризик)
    return min(age_days / 365.0, 1.0)


def calculate_environmental_factor(drone: Bezpilotnyk) -> float:
    """
    Обчислити фактор умов застосування
    
    Це спрощена версія - в реальності тут була б логіка на основі
    типу безпілотника, погодних умов, районів застосування тощо
    
    Args:
        drone: Безпілотник
    
    Returns:
        Фактор від 0.0 до 1.0
    """
    # FPV дрони мають вищий ризик
    risk_by_type = {
        "fpv": 0.8,
        "камікадзе": 0.9,
        "розвідка": 0.4,
        "ударний": 0.6,
        "ретранслятор": 0.3,
        "електронна_війна": 0.5
    }
    
    return risk_by_type.get(drone.typ.value if hasattr(drone.typ, 'value') else str(drone.typ), 0.5)


def calculate_risk_score(
    db: Session,
    drone_id: int,
    save_to_db: bool = True
) -> OtsinkuRyzyka:
    """
    Обчислити оцінку ризику для безпілотника
    
    Args:
        db: Сесія БД
        drone_id: ID безпілотника
        save_to_db: Зберегти в БД
    
    Returns:
        Оцінка ризику
    """
    # Отримати безпілотник
    drone = db.query(Bezpilotnyk).filter(Bezpilotnyk.id == drone_id).first()
    if not drone:
        raise ValueError(f"Безпілотник {drone_id} не знайдено")
    
    # Обчислити фактори
    loss_factor = calculate_loss_frequency_factor(db, drone.pidrozdil_id)
    usage_factor = calculate_usage_intensity_factor(db, drone_id)
    age_factor = calculate_operational_age_factor(drone)
    env_factor = calculate_environmental_factor(drone)
    
    # Ваги для кожного фактора
    weights = {
        "loss": 0.35,
        "usage": 0.25,
        "age": 0.20,
        "env": 0.20
    }
    
    # Обчислити загальний бал ризику (0-100)
    risk_score = (
        loss_factor * weights["loss"] +
        usage_factor * weights["usage"] +
        age_factor * weights["age"] +
        env_factor * weights["env"]
    ) * 100
    
    # Визначити категорії ризику
    categories = []
    if loss_factor > 0.5:
        categories.append("висока_частота_втрат")
    if usage_factor > 0.7:
        categories.append("інтенсивне_використання")
    if age_factor > 0.5:
        categories.append("тривала_експлуатація")
    if env_factor > 0.7:
        categories.append("складні_умови")
    
    # Рекомендації
    recommendations = []
    if risk_score > 70:
        recommendations.append("Рекомендується проведення технічного огляду")
        recommendations.append("Розгляньте можливість переведення в резерв")
    elif risk_score > 50:
        recommendations.append("Моніторте стан більш уважно")
        recommendations.append("Запланюйте профілактичне обслуговування")
    else:
        recommendations.append("Ризик у межах норми")
    
    # Створити оцінку
    assessment = OtsinkuRyzyka(
        sutnist_typ="Bezpilotnyk",
        sutnist_id=drone_id,
        bal_ryzyka=risk_score,
        kategoriyi_ryzyka=", ".join(categories) if categories else "нормальні_умови",
        faktor_chastoty_vtrat=loss_factor,
        faktor_tryvalosti_ekspluatatsiyi=age_factor,
        faktor_intensyvnosti_vykorystannya=usage_factor,
        faktor_umov_zastosannya=env_factor,
        rekomendatsiyi="\n".join(recommendations),
        data_obchyslennya=datetime.utcnow()
    )
    
    if save_to_db:
        db.add(assessment)
        db.flush()
    
    return assessment


def get_latest_risk_score(db: Session, drone_id: int) -> Optional[OtsinkuRyzyka]:
    """
    Отримати останню оцінку ризику для безпілотника
    
    Args:
        db: Сесія БД
        drone_id: ID безпілотника
    
    Returns:
        Оцінка ризику або None
    """
    return db.query(OtsinkuRyzyka).filter(
        OtsinkuRyzyka.sutnist_typ == "Bezpilotnyk",
        OtsinkuRyzyka.sutnist_id == drone_id
    ).order_by(OtsinkuRyzyka.data_obchyslennya.desc()).first()


def recalculate_all_risk_scores(db: Session, unit_id: Optional[int] = None):
    """
    Перерахувати оцінки ризику для всіх безпілотників
    
    Args:
        db: Сесія БД
        unit_id: Опціонально - тільки для певного підрозділу
    """
    query = db.query(Bezpilotnyk).filter(
        Bezpilotnyk.status.in_([
            StatusBezpilotnyka.AKTIVNYY,
            StatusBezpilotnyka.NA_REMONTI,
            StatusBezpilotnyka.REZERV
        ])
    )
    
    if unit_id:
        query = query.filter(Bezpilotnyk.pidrozdil_id == unit_id)
    
    drones = query.all()
    
    for drone in drones:
        calculate_risk_score(db, drone.id, save_to_db=True)
    
    db.commit()

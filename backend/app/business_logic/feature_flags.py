"""
Перевірка функціональних прапорів
Feature flag checking
"""
from sqlalchemy.orm import Session
from typing import Optional
from app.domain.tactical_entities import FunktsionalnyPrapor


# Кеш прапорів для швидкого доступу
_feature_flags_cache = {}


def check_feature_flag(db: Session, flag_key: str, default: bool = True) -> bool:
    """
    Перевірити чи увімкнений функціональний прапор
    
    Args:
        db: Сесія БД
        flag_key: Ключ прапора
        default: Значення за замовчуванням якщо прапор не знайдено
    
    Returns:
        True якщо прапор увімкнений
    """
    # Перевірити кеш
    if flag_key in _feature_flags_cache:
        return _feature_flags_cache[flag_key]
    
    # Отримати з БД
    flag = db.query(FunktsionalnyPrapor).filter(
        FunktsionalnyPrapor.klyuch == flag_key
    ).first()
    
    if flag:
        result = flag.uvimknenyi
    else:
        result = default
    
    # Зберегти в кеш
    _feature_flags_cache[flag_key] = result
    
    return result


def get_feature_flag(db: Session, flag_key: str) -> Optional[FunktsionalnyPrapor]:
    """
    Отримати функціональний прапор
    
    Args:
        db: Сесія БД
        flag_key: Ключ прапора
    
    Returns:
        Прапор або None
    """
    return db.query(FunktsionalnyPrapor).filter(
        FunktsionalnyPrapor.klyuch == flag_key
    ).first()


def set_feature_flag(db: Session, flag_key: str, enabled: bool) -> FunktsionalnyPrapor:
    """
    Встановити функціональний прапор
    
    Args:
        db: Сесія БД
        flag_key: Ключ прапора
        enabled: Увімкнений чи ні
    
    Returns:
        Оновлений прапор
    """
    flag = get_feature_flag(db, flag_key)
    
    if flag:
        flag.uvimknenyi = enabled
    else:
        flag = FunktsionalnyPrapor(
            klyuch=flag_key,
            nazva=flag_key,
            uvimknenyi=enabled
        )
        db.add(flag)
    
    db.flush()
    
    # Оновити кеш
    _feature_flags_cache[flag_key] = enabled
    
    return flag


def clear_feature_flags_cache():
    """Очистити кеш прапорів"""
    global _feature_flags_cache
    _feature_flags_cache = {}


def initialize_default_flags(db: Session):
    """Ініціалізувати прапори за замовчуванням"""
    default_flags = [
        ("transfers_enabled", "Переведення БПЛА між підрозділами", True),
        ("writeoffs_enabled", "Списання БПЛА", True),
        ("telemetry_upload_enabled", "Завантаження телеметрії", True),
        ("analytics_enabled", "Модуль аналітики", True),
        ("risk_scoring_enabled", "Оцінка ризиків", True),
        ("geo_mapping_enabled", "Географічне картування", True),
        ("audit_log_enabled", "Журнал аудиту", True),
    ]
    
    for key, name, enabled in default_flags:
        existing = get_feature_flag(db, key)
        if not existing:
            flag = FunktsionalnyPrapor(
                klyuch=key,
                nazva=name,
                uvimknenyi=enabled
            )
            db.add(flag)
    
    db.commit()
    clear_feature_flags_cache()

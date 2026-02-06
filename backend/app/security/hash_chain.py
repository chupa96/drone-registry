"""
Ланцюг хешів для виявлення підробок
Event hash chain for tamper detection
"""
import hashlib
import json
from datetime import datetime
from typing import Optional


def calculate_event_hash(
    event_data: dict,
    previous_hash: Optional[str] = None,
    timestamp: Optional[datetime] = None
) -> str:
    """
    Обчислити хеш події для ланцюга
    
    Args:
        event_data: Дані події
        previous_hash: Хеш попередньої події в ланцюзі
        timestamp: Часова мітка події
    
    Returns:
        SHA-256 хеш у hex форматі
    """
    if timestamp is None:
        timestamp = datetime.utcnow()
    
    # Створюємо об'єкт для хешування
    hash_object = {
        "event_data": event_data,
        "previous_hash": previous_hash or "GENESIS",
        "timestamp": timestamp.isoformat()
    }
    
    # Серіалізуємо в JSON (sorted keys для консистентності)
    json_string = json.dumps(hash_object, sort_keys=True, ensure_ascii=False)
    
    # Обчислюємо SHA-256
    hash_digest = hashlib.sha256(json_string.encode('utf-8')).hexdigest()
    
    return hash_digest


def verify_hash_chain(events: list) -> tuple[bool, Optional[str]]:
    """
    Перевірити цілісність ланцюга хешів
    
    Args:
        events: Список подій, впорядкованих за часом (від старішої до новішої)
    
    Returns:
        (is_valid, error_message)
    """
    if not events:
        return True, None
    
    for i, event in enumerate(events):
        expected_previous_hash = events[i - 1].khesh_podiyi if i > 0 else None
        
        # Перевіряємо, чи співпадає poperedniy_khesh
        if event.poperedniy_khesh != expected_previous_hash:
            return False, f"Порушено ланцюг на події {event.id}: очікується попередній хеш {expected_previous_hash}, але знайдено {event.poperedniy_khesh}"
        
        # Перераховуємо хеш події
        event_data = json.loads(event.dani_podiyi) if isinstance(event.dani_podiyi, str) else event.dani_podiyi
        
        recalculated_hash = calculate_event_hash(
            event_data=event_data,
            previous_hash=event.poperedniy_khesh,
            timestamp=event.chasova_mitka
        )
        
        # Перевіряємо чи співпадає хеш
        if recalculated_hash != event.khesh_podiyi:
            return False, f"Хеш події {event.id} не співпадає: очікується {recalculated_hash}, але збережено {event.khesh_podiyi}"
    
    return True, None


def create_genesis_event_hash() -> str:
    """Створити початковий хеш для першої події"""
    return calculate_event_hash(
        event_data={"type": "genesis", "description": "Перша подія в системі"},
        previous_hash=None
    )

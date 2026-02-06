"""
Вирішення конфліктів за пріоритетом ролі
Role priority-based conflict resolution
"""
from typing import Union
from app.domain.tactical_entities import (
    Korystuvach, RolKorystuvacha, ZapytNaPerevedennya, ZapytNaSpysannya
)


# Пріоритети ролей (вище значення = більше прав)
ROLE_PRIORITIES = {
    RolKorystuvacha.SUPER_ADMIN: 100,
    RolKorystuvacha.KOMANDIR: 70,
    RolKorystuvacha.OPERATOR: 40,
    RolKorystuvacha.SPOSTERIGACH: 10
}


def get_user_priority(user: Korystuvach) -> int:
    """Отримати пріоритет користувача"""
    return user.prioritet_roli if user.prioritet_roli else ROLE_PRIORITIES.get(user.rol, 0)


def can_user_approve(
    user: Korystuvach,
    request: Union[ZapytNaPerevedennya, ZapytNaSpysannya]
) -> bool:
    """
    Перевірити чи може користувач затвердити запит
    
    Правила:
    - SuperAdmin може затвердити будь-що
    - Commander може затвердити запити в своєму підрозділі або нижче
    - Operator не може затверджувати
    - Використовується пріоритет ролі для вирішення конфліктів
    
    Args:
        user: Користувач
        request: Запит на переведення або списання
    
    Returns:
        True якщо може затвердити
    """
    user_priority = get_user_priority(user)
    
    # SuperAdmin може все
    if user.rol == RolKorystuvacha.SUPER_ADMIN:
        return True
    
    # Мінімальний пріоритет для затвердження
    if user_priority < 70:
        return False
    
    # Для запиту на переведення
    if isinstance(request, ZapytNaPerevedennya):
        # Користувач повинен бути з одного з підрозділів
        if user.pidrozdil_id not in [request.z_pidrozdilu_id, request.do_pidrozdilu_id]:
            return False
    
    # Для запиту на списання
    if isinstance(request, ZapytNaSpysannya):
        # Отримати підрозділ безпілотника
        drone_unit_id = request.bezpilotnyk.pidrozdil_id
        if user.pidrozdil_id != drone_unit_id:
            return False
    
    return True


def resolve_conflict_by_priority(user1: Korystuvach, user2: Korystuvach) -> Korystuvach:
    """
    Вирішити конфлікт між двома користувачами за пріоритетом
    
    Args:
        user1: Перший користувач
        user2: Другий користувач
    
    Returns:
        Користувач з вищим пріоритетом
    """
    priority1 = get_user_priority(user1)
    priority2 = get_user_priority(user2)
    
    if priority1 >= priority2:
        return user1
    else:
        return user2


def can_user_modify_entity(user: Korystuvach, entity_unit_id: int) -> bool:
    """
    Перевірити чи може користувач модифікувати сутність
    
    Args:
        user: Користувач
        entity_unit_id: ID підрозділу сутності
    
    Returns:
        True якщо може модифікувати
    """
    # SuperAdmin може все
    if user.rol == RolKorystuvacha.SUPER_ADMIN:
        return True
    
    # Користувач може модифікувати тільки в своєму підрозділі
    if user.pidrozdil_id != entity_unit_id:
        return False
    
    # Operator і вище можуть модифікувати
    user_priority = get_user_priority(user)
    return user_priority >= 40


def can_user_view_entity(user: Korystuvach, entity_unit_id: int) -> bool:
    """
    Перевірити чи може користувач переглядати сутність
    
    Args:
        user: Користувач
        entity_unit_id: ID підрозділу сутності
    
    Returns:
        True якщо може переглядати
    """
    # SuperAdmin може все бачити
    if user.rol == RolKorystuvacha.SUPER_ADMIN:
        return True
    
    # Користувач може бачити тільки свій підрозділ
    return user.pidrozdil_id == entity_unit_id

"""
Автентифікація користувачів
Argon2 password hashing and JWT token generation
"""
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import Optional
from app.core.settings import system_config


# Контекст для хешування паролів з Argon2
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")


def hash_password(plain_password: str) -> str:
    """Хешувати пароль за допомогою Argon2"""
    return pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Перевірити пароль"""
    return pwd_context.verify(plain_password, hashed_password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Створити JWT токен"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=system_config.token_lifetime_minutes)
    
    to_encode.update({"exp": expire, "iat": datetime.utcnow()})
    
    encoded_jwt = jwt.encode(
        to_encode,
        system_config.jwt_signing_key,
        algorithm=system_config.jwt_hash_method
    )
    
    return encoded_jwt


def decode_access_token(token: str) -> Optional[dict]:
    """Декодувати JWT токен"""
    try:
        payload = jwt.decode(
            token,
            system_config.jwt_signing_key,
            algorithms=[system_config.jwt_hash_method]
        )
        return payload
    except JWTError:
        return None


def create_refresh_token(data: dict) -> str:
    """Створити refresh токен (30 днів)"""
    return create_access_token(data, expires_delta=timedelta(days=30))

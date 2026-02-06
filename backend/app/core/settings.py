"""
Конфігурація системи обліку БПЛА
Custom settings manager with Ukrainian context
"""
import os
from pathlib import Path


class DroneSystemConfig:
    """Налаштування системи обліку безпілотників"""
    
    def __init__(self):
        self.db_connection = os.getenv(
            "DATABASE_URL",
            "postgresql://droneuser:changeme@localhost:5432/droneregistry"
        )
        
        # Криптографія
        self.master_encryption_key = os.getenv(
            "MASTER_KEY",
            "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"
        )
        
        # Автентифікація
        self.jwt_signing_key = os.getenv("JWT_SECRET_KEY", "dev_secret_change_in_production")
        self.jwt_hash_method = os.getenv("JWT_ALGORITHM", "HS256")
        self.token_lifetime_minutes = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))
        
        # Сховище файлів
        self.storage_endpoint = os.getenv("MINIO_ENDPOINT", "localhost:9000")
        self.storage_access_key = os.getenv("MINIO_ROOT_USER", "minioadmin")
        self.storage_secret_key = os.getenv("MINIO_ROOT_PASSWORD", "changeme")
        self.telemetry_bucket_name = os.getenv("MINIO_BUCKET", "drone-telemetry")
        
        # Режим роботи
        self.deployment_mode = os.getenv("ENVIRONMENT", "development")
        self.is_production = self.deployment_mode == "production"


system_config = DroneSystemConfig()

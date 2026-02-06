"""
Шифрування даних на рівні підрозділу
Unit-level encryption for sensitive fields
"""
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.backends import default_backend
import base64
from typing import Optional


class UnitEncryption:
    """Шифрування на рівні підрозділу"""
    
    def __init__(self, unit_key: str):
        """
        Ініціалізація шифрування для підрозділу
        unit_key: унікальний ключ підрозділу (зберігається в БД)
        """
        self.unit_key = unit_key
        self.cipher = self._create_cipher(unit_key)
    
    def _create_cipher(self, unit_key: str) -> Fernet:
        """Створити Fernet cipher з ключа підрозділу"""
        # Використовуємо PBKDF2HMAC для створення ключа з паролю
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,
            salt=b'drone_registry_salt_ukr_2024',  # Фіксована сіль для детермінованості
            iterations=100000,
            backend=default_backend()
        )
        key = base64.urlsafe_b64encode(kdf.derive(unit_key.encode()))
        return Fernet(key)
    
    def encrypt_field(self, plaintext: str) -> str:
        """Зашифрувати поле"""
        if not plaintext:
            return ""
        encrypted = self.cipher.encrypt(plaintext.encode())
        return base64.urlsafe_b64encode(encrypted).decode()
    
    def decrypt_field(self, ciphertext: str) -> Optional[str]:
        """Розшифрувати поле"""
        if not ciphertext:
            return None
        try:
            encrypted_data = base64.urlsafe_b64decode(ciphertext.encode())
            decrypted = self.cipher.decrypt(encrypted_data)
            return decrypted.decode()
        except Exception:
            return None


def generate_unit_key() -> str:
    """Згенерувати новий ключ для підрозділу"""
    return Fernet.generate_key().decode()


class EncryptionManager:
    """Менеджер шифрування для всіх підрозділів"""
    
    def __init__(self):
        self.unit_ciphers = {}
    
    def get_unit_cipher(self, unit_key: str) -> UnitEncryption:
        """Отримати cipher для підрозділу (з кешуванням)"""
        if unit_key not in self.unit_ciphers:
            self.unit_ciphers[unit_key] = UnitEncryption(unit_key)
        return self.unit_ciphers[unit_key]
    
    def encrypt_for_unit(self, plaintext: str, unit_key: str) -> str:
        """Зашифрувати для конкретного підрозділу"""
        cipher = self.get_unit_cipher(unit_key)
        return cipher.encrypt_field(plaintext)
    
    def decrypt_for_unit(self, ciphertext: str, unit_key: str) -> Optional[str]:
        """Розшифрувати для конкретного підрозділу"""
        cipher = self.get_unit_cipher(unit_key)
        return cipher.decrypt_field(ciphertext)


# Глобальний менеджер шифрування
encryption_manager = EncryptionManager()

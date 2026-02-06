"""
Підключення до бази даних
Custom database connection manager for drone registry
"""
from sqlalchemy import create_engine, MetaData
from sqlalchemy.orm import sessionmaker, declarative_base
from contextlib import contextmanager
from app.core.settings import system_config


class DatabaseConnector:
    """Менеджер з'єднань з базою даних"""
    
    def __init__(self):
        self.db_engine = create_engine(
            system_config.db_connection,
            pool_pre_ping=True,
            pool_size=10,
            max_overflow=20,
            echo=not system_config.is_production
        )
        self.session_factory = sessionmaker(
            bind=self.db_engine,
            autocommit=False,
            autoflush=False
        )
        self.metadata_registry = MetaData()
        
    @contextmanager
    def get_session_context(self):
        """Контекстний менеджер для сесій"""
        session = self.session_factory()
        try:
            yield session
            session.commit()
        except Exception:
            session.rollback()
            raise
        finally:
            session.close()
    
    def create_all_tables(self, base_class):
        """Створити всі таблиці"""
        base_class.metadata.create_all(bind=self.db_engine)


# Базовий клас для моделей
EntityBase = declarative_base()

# Глобальний коннектор
db_connector = DatabaseConnector()


def get_database_session():
    """Dependency injection для FastAPI"""
    session = db_connector.session_factory()
    try:
        yield session
    finally:
        session.close()

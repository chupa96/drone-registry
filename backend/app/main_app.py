"""
Головний застосунок FastAPI
Complete FastAPI application with all routers
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.persistence.database_connector import db_connector, EntityBase
from app.business_logic.feature_flags import initialize_default_flags
from app.routers import (
    auth, drones, inventory, flights, telemetry,
    transfers, writeoffs, analytics, geo,
    admin, events, units, users
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle manager для додатку"""
    # Startup
    print("🚁 Ініціалізація системи обліку БПЛА...")
    
    # Створити таблиці
    try:
        EntityBase.metadata.create_all(bind=db_connector.db_engine)
        print("✅ Таблиці бази даних створено")
    except Exception as e:
        print(f"⚠️ Помилка створення таблиць: {e}")
    
    # Ініціалізувати feature flags
    try:
        with db_connector.get_session_context() as db:
            initialize_default_flags(db)
        print("✅ Функціональні прапори ініціалізовано")
    except Exception as e:
        print(f"⚠️ Помилка ініціалізації прапорів: {e}")
    
    print("🎯 Система готова до роботи!")
    
    yield
    
    # Shutdown
    print("👋 Вимкнення системи...")


# Створити додаток
app = FastAPI(
    title="Система обліку безпілотних літальних апаратів",
    description="Український військовий реєстр БПЛА з event sourcing та шифруванням",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # В продакшені вказати конкретні домени
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Підключити роутери
app.include_router(auth.router)
app.include_router(drones.router)
app.include_router(inventory.router)
app.include_router(flights.router)
app.include_router(telemetry.router)
app.include_router(transfers.router)
app.include_router(writeoffs.router)
app.include_router(analytics.router)
app.include_router(geo.router)
app.include_router(admin.router)
app.include_router(events.router)
app.include_router(units.router)
app.include_router(users.router)


@app.get("/")
def root():
    """Кореневий ендпоінт"""
    return {
        "message": "Система обліку БПЛА",
        "version": "1.0.0",
        "status": "operational"
    }


@app.get("/health")
def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

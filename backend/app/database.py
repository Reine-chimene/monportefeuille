import os
import time

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://portefeuille:portefeuille_secret@localhost:5432/portefeuille",
)

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def wait_for_db(retries: int = 30, delay: float = 1.0):
    """Attend que PostgreSQL soit prêt avant de démarrer l'API."""
    for _ in range(retries):
        try:
            with engine.connect():
                return
        except Exception:
            time.sleep(delay)
    raise RuntimeError("Impossible de se connecter à la base de données")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models  # noqa: F401 — enregistre les modèles auprès de SQLAlchemy
from .database import Base, engine, wait_for_db
from .routers import clients, dashboard, dettes, livreurs, produits, transactions, ventes

wait_for_db()
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Mon Portefeuille",
    description="Gestion d'argent et de business en ligne",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router)
app.include_router(transactions.router)
app.include_router(dettes.router)
app.include_router(clients.router)
app.include_router(livreurs.router)
app.include_router(produits.router)
app.include_router(ventes.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}

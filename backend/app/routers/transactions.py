from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/transactions", tags=["transactions"])


@router.get("", response_model=list[schemas.TransactionOut])
def lister(db: Session = Depends(get_db)):
    return db.query(models.Transaction).order_by(models.Transaction.date.desc()).all()


@router.post("", response_model=schemas.TransactionOut)
def creer(data: schemas.TransactionCreate, db: Session = Depends(get_db)):
    if data.type not in ("entree", "sortie"):
        raise HTTPException(400, "Le type doit être 'entree' ou 'sortie'")
    tx = models.Transaction(
        type=data.type,
        montant=data.montant,
        categorie=data.categorie,
        description=data.description,
        date=data.date or datetime.utcnow(),
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return tx


@router.delete("/{tx_id}")
def supprimer(tx_id: int, db: Session = Depends(get_db)):
    tx = db.get(models.Transaction, tx_id)
    if not tx:
        raise HTTPException(404, "Transaction introuvable")
    db.delete(tx)
    db.commit()
    return {"ok": True}

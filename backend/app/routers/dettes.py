from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/dettes", tags=["dettes"])


@router.get("", response_model=list[schemas.DetteOut])
def lister(db: Session = Depends(get_db)):
    return db.query(models.Dette).order_by(models.Dette.date.desc()).all()


@router.post("", response_model=schemas.DetteOut)
def creer(data: schemas.DetteCreate, db: Session = Depends(get_db)):
    if data.type not in ("je_dois", "on_me_doit"):
        raise HTTPException(400, "Le type doit être 'je_dois' ou 'on_me_doit'")
    dette = models.Dette(**data.model_dump())
    db.add(dette)
    db.commit()
    db.refresh(dette)
    return dette


@router.put("/{dette_id}", response_model=schemas.DetteOut)
def modifier(dette_id: int, data: schemas.DetteUpdate, db: Session = Depends(get_db)):
    dette = db.get(models.Dette, dette_id)
    if not dette:
        raise HTTPException(404, "Dette introuvable")
    for champ, valeur in data.model_dump(exclude_none=True).items():
        setattr(dette, champ, valeur)
    if dette.montant_rembourse >= dette.montant:
        dette.statut = "remboursee"
    db.commit()
    db.refresh(dette)
    return dette


@router.delete("/{dette_id}")
def supprimer(dette_id: int, db: Session = Depends(get_db)):
    dette = db.get(models.Dette, dette_id)
    if not dette:
        raise HTTPException(404, "Dette introuvable")
    db.delete(dette)
    db.commit()
    return {"ok": True}

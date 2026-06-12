from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/produits", tags=["produits"])


@router.get("", response_model=list[schemas.ProduitOut])
def lister(db: Session = Depends(get_db)):
    return db.query(models.Produit).order_by(models.Produit.nom).all()


@router.post("", response_model=schemas.ProduitOut)
def creer(data: schemas.ProduitCreate, db: Session = Depends(get_db)):
    produit = models.Produit(**data.model_dump())
    db.add(produit)
    db.commit()
    db.refresh(produit)
    return produit


@router.put("/{produit_id}", response_model=schemas.ProduitOut)
def modifier(produit_id: int, data: schemas.ProduitUpdate, db: Session = Depends(get_db)):
    produit = db.get(models.Produit, produit_id)
    if not produit:
        raise HTTPException(404, "Produit introuvable")
    for champ, valeur in data.model_dump(exclude_none=True).items():
        setattr(produit, champ, valeur)
    db.commit()
    db.refresh(produit)
    return produit


@router.delete("/{produit_id}")
def supprimer(produit_id: int, db: Session = Depends(get_db)):
    produit = db.get(models.Produit, produit_id)
    if not produit:
        raise HTTPException(404, "Produit introuvable")
    db.delete(produit)
    db.commit()
    return {"ok": True}

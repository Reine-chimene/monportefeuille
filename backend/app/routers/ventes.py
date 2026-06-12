from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/ventes", tags=["ventes"])


def _enrichir(vente: models.Vente) -> schemas.VenteOut:
    out = schemas.VenteOut.model_validate(vente)
    out.produit_nom = vente.produit.nom if vente.produit else ""
    out.client_nom = vente.client.nom if vente.client else ""
    out.total = vente.prix_unitaire * vente.quantite
    out.benefice = (vente.prix_unitaire - vente.prix_achat_unitaire) * vente.quantite
    return out


@router.get("", response_model=list[schemas.VenteOut])
def lister(db: Session = Depends(get_db)):
    ventes = db.query(models.Vente).order_by(models.Vente.date.desc()).all()
    return [_enrichir(v) for v in ventes]


@router.post("", response_model=schemas.VenteOut)
def creer(data: schemas.VenteCreate, db: Session = Depends(get_db)):
    produit = db.get(models.Produit, data.produit_id)
    if not produit:
        raise HTTPException(404, "Produit introuvable")
    if data.quantite <= 0:
        raise HTTPException(400, "La quantité doit être supérieure à 0")
    if produit.quantite_stock < data.quantite:
        raise HTTPException(400, f"Stock insuffisant ({produit.quantite_stock} restant)")

    vente = models.Vente(
        produit_id=data.produit_id,
        client_id=data.client_id,
        quantite=data.quantite,
        prix_unitaire=data.prix_unitaire if data.prix_unitaire is not None else produit.prix_vente,
        prix_achat_unitaire=produit.prix_achat,
    )
    produit.quantite_stock -= data.quantite
    db.add(vente)
    db.commit()
    db.refresh(vente)
    return _enrichir(vente)


@router.delete("/{vente_id}")
def supprimer(vente_id: int, db: Session = Depends(get_db)):
    """Annule une vente et remet la quantité en stock."""
    vente = db.get(models.Vente, vente_id)
    if not vente:
        raise HTTPException(404, "Vente introuvable")
    if vente.produit:
        vente.produit.quantite_stock += vente.quantite
    db.delete(vente)
    db.commit()
    return {"ok": True}

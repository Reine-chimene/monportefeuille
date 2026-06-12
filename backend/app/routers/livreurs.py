from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/livreurs", tags=["livreurs"])


def _avec_totaux(livreur: models.Livreur) -> schemas.LivreurOut:
    out = schemas.LivreurOut.model_validate(livreur)
    out.total_en_attente = sum(r.montant for r in livreur.remises if r.statut == "en_attente")
    out.total_remis = sum(r.montant for r in livreur.remises if r.statut == "remis")
    return out


@router.get("", response_model=list[schemas.LivreurOut])
def lister(db: Session = Depends(get_db)):
    livreurs = db.query(models.Livreur).order_by(models.Livreur.nom).all()
    return [_avec_totaux(l) for l in livreurs]


@router.post("", response_model=schemas.LivreurOut)
def creer(data: schemas.LivreurCreate, db: Session = Depends(get_db)):
    livreur = models.Livreur(**data.model_dump())
    db.add(livreur)
    db.commit()
    db.refresh(livreur)
    return _avec_totaux(livreur)


@router.delete("/{livreur_id}")
def supprimer(livreur_id: int, db: Session = Depends(get_db)):
    livreur = db.get(models.Livreur, livreur_id)
    if not livreur:
        raise HTTPException(404, "Livreur introuvable")
    db.delete(livreur)
    db.commit()
    return {"ok": True}


# ---------- Remises (argent du livreur) ----------
@router.get("/{livreur_id}/remises", response_model=list[schemas.RemiseOut])
def remises_du_livreur(livreur_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.RemiseLivreur)
        .filter(models.RemiseLivreur.livreur_id == livreur_id)
        .order_by(models.RemiseLivreur.date.desc())
        .all()
    )


@router.post("/remises", response_model=schemas.RemiseOut)
def ajouter_remise(data: schemas.RemiseCreate, db: Session = Depends(get_db)):
    if not db.get(models.Livreur, data.livreur_id):
        raise HTTPException(404, "Livreur introuvable")
    remise = models.RemiseLivreur(**data.model_dump())
    db.add(remise)
    db.commit()
    db.refresh(remise)
    return remise


@router.put("/remises/{remise_id}/remis", response_model=schemas.RemiseOut)
def marquer_remis(remise_id: int, db: Session = Depends(get_db)):
    remise = db.get(models.RemiseLivreur, remise_id)
    if not remise:
        raise HTTPException(404, "Remise introuvable")
    remise.statut = "remis"
    db.commit()
    db.refresh(remise)
    return remise


@router.delete("/remises/{remise_id}")
def supprimer_remise(remise_id: int, db: Session = Depends(get_db)):
    remise = db.get(models.RemiseLivreur, remise_id)
    if not remise:
        raise HTTPException(404, "Remise introuvable")
    db.delete(remise)
    db.commit()
    return {"ok": True}

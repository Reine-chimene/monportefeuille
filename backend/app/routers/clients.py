from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/clients", tags=["clients"])


def _avec_total(client: models.Client) -> schemas.ClientOut:
    out = schemas.ClientOut.model_validate(client)
    out.total_depots = sum(d.montant for d in client.depots)
    return out


@router.get("", response_model=list[schemas.ClientOut])
def lister(db: Session = Depends(get_db)):
    clients = db.query(models.Client).order_by(models.Client.nom).all()
    return [_avec_total(c) for c in clients]


@router.post("", response_model=schemas.ClientOut)
def creer(data: schemas.ClientCreate, db: Session = Depends(get_db)):
    client = models.Client(**data.model_dump())
    db.add(client)
    db.commit()
    db.refresh(client)
    return _avec_total(client)


@router.put("/{client_id}", response_model=schemas.ClientOut)
def modifier(client_id: int, data: schemas.ClientCreate, db: Session = Depends(get_db)):
    client = db.get(models.Client, client_id)
    if not client:
        raise HTTPException(404, "Client introuvable")
    for champ, valeur in data.model_dump().items():
        setattr(client, champ, valeur)
    db.commit()
    db.refresh(client)
    return _avec_total(client)


@router.delete("/{client_id}")
def supprimer(client_id: int, db: Session = Depends(get_db)):
    client = db.get(models.Client, client_id)
    if not client:
        raise HTTPException(404, "Client introuvable")
    db.delete(client)
    db.commit()
    return {"ok": True}


# ---------- Dépôts ----------
@router.get("/{client_id}/depots", response_model=list[schemas.DepotOut])
def depots_du_client(client_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.Depot)
        .filter(models.Depot.client_id == client_id)
        .order_by(models.Depot.date.desc())
        .all()
    )


@router.post("/depots", response_model=schemas.DepotOut)
def ajouter_depot(data: schemas.DepotCreate, db: Session = Depends(get_db)):
    if not db.get(models.Client, data.client_id):
        raise HTTPException(404, "Client introuvable")
    depot = models.Depot(**data.model_dump())
    db.add(depot)
    db.commit()
    db.refresh(depot)
    return depot


@router.delete("/depots/{depot_id}")
def supprimer_depot(depot_id: int, db: Session = Depends(get_db)):
    depot = db.get(models.Depot, depot_id)
    if not depot:
        raise HTTPException(404, "Dépôt introuvable")
    db.delete(depot)
    db.commit()
    return {"ok": True}

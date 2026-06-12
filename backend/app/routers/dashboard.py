from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from .. import models
from ..database import get_db

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("")
def resume(db: Session = Depends(get_db)):
    def somme(query):
        return float(query.scalar() or 0)

    entrees = somme(
        db.query(func.sum(models.Transaction.montant)).filter(models.Transaction.type == "entree")
    )
    sorties = somme(
        db.query(func.sum(models.Transaction.montant)).filter(models.Transaction.type == "sortie")
    )

    debut_mois = datetime.utcnow().replace(day=1, hour=0, minute=0, second=0, microsecond=0)
    depenses_mois = somme(
        db.query(func.sum(models.Transaction.montant)).filter(
            models.Transaction.type == "sortie", models.Transaction.date >= debut_mois
        )
    )

    dettes = db.query(models.Dette).filter(models.Dette.statut == "en_cours").all()
    je_dois = sum(d.montant - d.montant_rembourse for d in dettes if d.type == "je_dois")
    on_me_doit = sum(d.montant - d.montant_rembourse for d in dettes if d.type == "on_me_doit")

    total_depots = somme(db.query(func.sum(models.Depot.montant)))

    argent_livreurs = somme(
        db.query(func.sum(models.RemiseLivreur.montant)).filter(
            models.RemiseLivreur.statut == "en_attente"
        )
    )

    produits = db.query(models.Produit).all()
    valeur_stock = sum(p.prix_achat * p.quantite_stock for p in produits)
    valeur_stock_vente = sum(p.prix_vente * p.quantite_stock for p in produits)

    ventes = db.query(models.Vente).all()
    chiffre_affaires = sum(v.prix_unitaire * v.quantite for v in ventes)
    benefice_total = sum((v.prix_unitaire - v.prix_achat_unitaire) * v.quantite for v in ventes)

    debut_30j = datetime.utcnow() - timedelta(days=30)
    ventes_30j = [v for v in ventes if v.date and v.date >= debut_30j]
    benefice_30j = sum((v.prix_unitaire - v.prix_achat_unitaire) * v.quantite for v in ventes_30j)

    # Évolution sur les 6 derniers mois (entrées / sorties)
    historique = []
    maintenant = datetime.utcnow()
    for i in range(5, -1, -1):
        annee = maintenant.year
        mois = maintenant.month - i
        while mois <= 0:
            mois += 12
            annee -= 1
        debut = datetime(annee, mois, 1)
        fin = datetime(annee + 1, 1, 1) if mois == 12 else datetime(annee, mois + 1, 1)
        e = somme(
            db.query(func.sum(models.Transaction.montant)).filter(
                models.Transaction.type == "entree",
                models.Transaction.date >= debut,
                models.Transaction.date < fin,
            )
        )
        s = somme(
            db.query(func.sum(models.Transaction.montant)).filter(
                models.Transaction.type == "sortie",
                models.Transaction.date >= debut,
                models.Transaction.date < fin,
            )
        )
        historique.append({"mois": debut.strftime("%m/%Y"), "entrees": e, "sorties": s})

    return {
        "solde": entrees - sorties,
        "total_entrees": entrees,
        "total_sorties": sorties,
        "depenses_mois": depenses_mois,
        "je_dois": je_dois,
        "on_me_doit": on_me_doit,
        "total_depots_clients": total_depots,
        "argent_livreurs": argent_livreurs,
        "valeur_stock": valeur_stock,
        "valeur_stock_vente": valeur_stock_vente,
        "chiffre_affaires": chiffre_affaires,
        "benefice_total": benefice_total,
        "benefice_30j": benefice_30j,
        "nb_clients": db.query(func.count(models.Client.id)).scalar() or 0,
        "nb_produits": len(produits),
        "historique": historique,
    }

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, ConfigDict


# ---------- Transactions ----------
class TransactionBase(BaseModel):
    type: str  # "entree" ou "sortie"
    montant: float
    categorie: str = "Autre"
    description: str = ""
    date: Optional[datetime] = None


class TransactionCreate(TransactionBase):
    pass


class TransactionOut(TransactionBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    date: datetime


# ---------- Dettes ----------
class DetteBase(BaseModel):
    personne: str
    montant: float
    type: str  # "je_dois" ou "on_me_doit"
    description: str = ""


class DetteCreate(DetteBase):
    pass


class DetteUpdate(BaseModel):
    montant_rembourse: Optional[float] = None
    statut: Optional[str] = None
    montant: Optional[float] = None
    personne: Optional[str] = None
    description: Optional[str] = None


class DetteOut(DetteBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    montant_rembourse: float
    statut: str
    date: datetime


# ---------- Clients & dépôts ----------
class DepotBase(BaseModel):
    montant: float
    description: str = ""


class DepotCreate(DepotBase):
    client_id: int


class DepotOut(DepotBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    client_id: int
    date: datetime


class ClientBase(BaseModel):
    nom: str
    telephone: str = ""
    adresse: str = ""
    notes: str = ""


class ClientCreate(ClientBase):
    pass


class ClientOut(ClientBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    date_creation: datetime
    total_depots: float = 0


# ---------- Livreurs ----------
class LivreurBase(BaseModel):
    nom: str
    telephone: str = ""


class LivreurCreate(LivreurBase):
    pass


class LivreurOut(LivreurBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    total_en_attente: float = 0
    total_remis: float = 0


class RemiseBase(BaseModel):
    montant: float
    description: str = ""


class RemiseCreate(RemiseBase):
    livreur_id: int


class RemiseOut(RemiseBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    livreur_id: int
    statut: str
    date: datetime


# ---------- Produits ----------
class ProduitBase(BaseModel):
    nom: str
    description: str = ""
    prix_achat: float
    prix_vente: float
    quantite_stock: int = 0


class ProduitCreate(ProduitBase):
    pass


class ProduitUpdate(BaseModel):
    nom: Optional[str] = None
    description: Optional[str] = None
    prix_achat: Optional[float] = None
    prix_vente: Optional[float] = None
    quantite_stock: Optional[int] = None


class ProduitOut(ProduitBase):
    model_config = ConfigDict(from_attributes=True)
    id: int


# ---------- Ventes ----------
class VenteCreate(BaseModel):
    produit_id: int
    client_id: Optional[int] = None
    quantite: int
    prix_unitaire: Optional[float] = None  # par défaut : prix de vente du produit


class VenteOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    produit_id: int
    client_id: Optional[int]
    quantite: int
    prix_unitaire: float
    prix_achat_unitaire: float
    date: datetime
    produit_nom: str = ""
    client_nom: str = ""
    total: float = 0
    benefice: float = 0

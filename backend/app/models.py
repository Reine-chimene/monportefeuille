from datetime import datetime

from sqlalchemy import Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from .database import Base


class Transaction(Base):
    """Entrées et sorties d'argent (dépenses, revenus...)."""

    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    type = Column(String(10), nullable=False)  # "entree" ou "sortie"
    montant = Column(Float, nullable=False)
    categorie = Column(String(100), default="Autre")
    description = Column(Text, default="")
    date = Column(DateTime, default=datetime.utcnow)


class Dette(Base):
    """Dettes : ce que je dois ou ce qu'on me doit."""

    __tablename__ = "dettes"

    id = Column(Integer, primary_key=True, index=True)
    personne = Column(String(150), nullable=False)
    montant = Column(Float, nullable=False)
    montant_rembourse = Column(Float, default=0)
    type = Column(String(15), nullable=False)  # "je_dois" ou "on_me_doit"
    statut = Column(String(15), default="en_cours")  # "en_cours" ou "remboursee"
    description = Column(Text, default="")
    date = Column(DateTime, default=datetime.utcnow)


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(150), nullable=False)
    telephone = Column(String(50), default="")
    adresse = Column(String(255), default="")
    notes = Column(Text, default="")
    date_creation = Column(DateTime, default=datetime.utcnow)

    depots = relationship("Depot", back_populates="client", cascade="all, delete-orphan")
    ventes = relationship("Vente", back_populates="client")


class Depot(Base):
    """Dépôts d'argent effectués par les clients."""

    __tablename__ = "depots"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=False)
    montant = Column(Float, nullable=False)
    description = Column(Text, default="")
    date = Column(DateTime, default=datetime.utcnow)

    client = relationship("Client", back_populates="depots")


class Livreur(Base):
    __tablename__ = "livreurs"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(150), nullable=False)
    telephone = Column(String(50), default="")

    remises = relationship("RemiseLivreur", back_populates="livreur", cascade="all, delete-orphan")


class RemiseLivreur(Base):
    """Argent encaissé par un livreur lors des livraisons, à remettre."""

    __tablename__ = "remises_livreur"

    id = Column(Integer, primary_key=True, index=True)
    livreur_id = Column(Integer, ForeignKey("livreurs.id"), nullable=False)
    montant = Column(Float, nullable=False)
    statut = Column(String(15), default="en_attente")  # "en_attente" ou "remis"
    description = Column(Text, default="")
    date = Column(DateTime, default=datetime.utcnow)

    livreur = relationship("Livreur", back_populates="remises")


class Produit(Base):
    """Produits en stock (mèches, etc.)."""

    __tablename__ = "produits"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String(150), nullable=False)
    description = Column(Text, default="")
    prix_achat = Column(Float, nullable=False)
    prix_vente = Column(Float, nullable=False)
    quantite_stock = Column(Integer, default=0)

    ventes = relationship("Vente", back_populates="produit")


class Vente(Base):
    __tablename__ = "ventes"

    id = Column(Integer, primary_key=True, index=True)
    produit_id = Column(Integer, ForeignKey("produits.id"), nullable=False)
    client_id = Column(Integer, ForeignKey("clients.id"), nullable=True)
    quantite = Column(Integer, nullable=False)
    prix_unitaire = Column(Float, nullable=False)
    prix_achat_unitaire = Column(Float, nullable=False)  # figé au moment de la vente
    date = Column(DateTime, default=datetime.utcnow)

    produit = relationship("Produit", back_populates="ventes")
    client = relationship("Client", back_populates="ventes")

export type ItemAchat = {
  produitId: string;
  quantite: number;
  prix: number;
};

export type Commande = {
  _id: string;
  utilisateurId: string;
  achat: ItemAchat[];
  statut: string;
  prixTotalAvantTaxes: number;
  prixTotalApresTaxes: number;
  dateAchat: string;
};

export type Utilisateur = {
  _id: string;
  nom: string;
  prenom: string;
  courriel: string;
  role: string;
};

export type Produit = {
  _id: string;
  nom: string;
  description?: string;
  categorie: string;
  prix: number;
  stock: number;
  images: string[];
  caracteristiques: Record<string, unknown>;
  actif: boolean;
};
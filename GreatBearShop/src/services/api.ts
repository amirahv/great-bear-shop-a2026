const API_URL = "http://localhost:4000";

export interface ProduitAPI {
  _id: string;
  nom: string;
  description?: string;
  categorie: "livre" | "vetement" | "sirop-erable" | "jeu-video";
  prix: number;
  stock: number;
  images: string[];

  caracteristiques: {
    // Vêtements
    marque?: string;
    genre?: string;
    taillesDisponibles?: string[];
    couleursDisponibles?: string[];
    matiere?: string;

    // Livres
    auteur?: string;
    isbn?: string | number;
    maisonEdition?: string;
    anneePublication?: number;
    nombrePages?: number;

    // Sirop d'érable
    categorieSirop?: string;
    couleur?: string;
    biologique?: boolean;
    format?: string;
    regionProduction?: string;

    // Jeux vidéo
    developpeur?: string;
    editeur?: string;
    console?: string;
  };
}

export async function obtenirProduits(): Promise<ProduitAPI[]> {
  const response = await fetch(`${API_URL}/api/produits`);

  if (!response.ok) {
    throw new Error("Impossible de récupérer les produits");
  }

  const data = await response.json();

  return Array.isArray(data) ? data : (data.value ?? []);
}

export async function obtenirProduitParId(id: string): Promise<ProduitAPI> {
  const response = await fetch(`${API_URL}/api/produits/${id}`);

  if (!response.ok) {
    throw new Error("Impossible de récupérer les détails du produit");
  }

  return await response.json();
}

/**
 * Ajoute un article au panier de l'utilisateur connecté.
 *
 * @author Amir
 */
export async function ajouterArticlePanier(
  produitId: string,
  quantite: number = 1,
): Promise<void> {
  const reponse = await fetch(`${API_URL}/api/panier/articles`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      produitId,
      quantite,
    }),
  });

  if (reponse.status === 401) {
    throw new Error("Connectez-vous pour ajouter un article au panier.");
  }

  if (!reponse.ok) {
    const donnees = await reponse.json().catch(() => null);

    throw new Error(
      donnees?.message ?? "Impossible d’ajouter l’article au panier.",
    );
  }
}

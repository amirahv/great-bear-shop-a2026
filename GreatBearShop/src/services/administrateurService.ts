import type {
  Commande,
  Utilisateur,
  Produit,
} from "../types/administrateur";

const API = "http://localhost:4000/api";

async function requete<T>(
  route: string,
  options: RequestInit = {}
): Promise<T> {
  const reponse = await fetch(`${API}${route}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const donnees = await reponse.json();

  if (!reponse.ok) {
    throw new Error(
      donnees.message || "Une erreur est survenue."
    );
  }

  return donnees;
}

// Récupérer les commandes
export async function obtenirCommandes() {
  return requete<Commande[]>(
    "/commandes/toutesLesCommandes"
  );
}

// Récupérer les utilisateurs
export async function obtenirUtilisateurs() {
  return requete<Utilisateur[]>(
    "/utilisateurs/lister"
  );
}

// Récupérer les produits
export async function obtenirProduits() {
  return requete<Produit[]>("/produits");
}

// Modifier un produit
export async function modifierProduit(produit: Produit) {
  return requete<Produit>(
    `/produits/${produit._id}`,
    {
      method: "PUT",
      body: JSON.stringify(produit),
    }
  );
}

// Modifier le statut d'une commande
export async function modifierStatutCommande(
  commandeId: string,
  statut: string
) {
  return requete<{ message: string }>(
    "/commandes/actualiserStatut",
    {
      method: "PATCH",
      body: JSON.stringify({
        commandeId,
        statut,
      }),
    }
  );
}

export async function ajouterProduit(
  produit: Omit<Produit, "_id" | "actif">
) {
  return requete<Produit>("/produits", {
    method: "POST",
    body: JSON.stringify(produit),
  });
}
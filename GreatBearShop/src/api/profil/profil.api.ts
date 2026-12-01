import type { UtilisateurPublic } from "./utilisateurPublic.interface";
import type { CommandeUtilisateur } from "./commandeUtilisateur.interface";

// point d'acces au backend
const API_URL = import.meta.env.VITE_API_URL;

// recupere les donnees de l'utilisateur connecte a partir de son token (cookie)
// retourne null si l'utilisateur n'est pas connecte (401)
export async function obtenirMonProfil(): Promise<UtilisateurPublic | null> {
  const reponse = await fetch(`${API_URL}/api/utilisateurs/monProfil`, {
    credentials: "include", // envoie le cookie contenant le token
  });

  if (reponse.status === 401) {
    return null;
  }

  const data = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    throw new Error(data?.message ?? "Impossible de charger le profil.");
  }

  return data as UtilisateurPublic;
}

// permet de recuperer les informations des commandes pour un utilisateur
export async function obtenirCommandes(): Promise<
  CommandeUtilisateur[] | null
> {
  const reponse = await fetch(`${API_URL}/api/commandes/commandeUtilisateur`, {
    credentials: "include",
  });

  const data = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    throw new Error(
      data?.message ?? "Impossible de recuperer les commandes passees",
    );
  }

  return data as CommandeUtilisateur[];
}

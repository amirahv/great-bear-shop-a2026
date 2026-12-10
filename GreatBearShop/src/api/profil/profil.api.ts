import type { UtilisateurPublic } from "./utilisateurPublic.interface";
import type { CommandeUtilisateur } from "./commandeUtilisateur.interface";
import type { ModificationProfil } from "./modificationProfil.interface";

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

// met a jour les informations de l'utilisateur connecte (identifie par son token)
// le backend ne retourne qu'un message : il faut recharger le profil apres l'appel
export async function modifierMonProfil(
  modifications: ModificationProfil,
): Promise<void> {
  const reponse = await fetch(`${API_URL}/api/utilisateurs/actualiser`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include", // envoie le cookie contenant le token
    body: JSON.stringify(modifications),
  });

  const data = await reponse.json().catch(() => null);

  if (reponse.status === 401) {
    throw new Error("Votre session a expiré. Veuillez vous reconnecter.");
  }

  if (!reponse.ok) {
    throw new Error(data?.message ?? "Impossible de mettre à jour le profil.");
  }
}

// deconnecte l'utilisateur : le backend supprime le cookie contenant le token
export async function seDeconnecter(): Promise<void> {
  const reponse = await fetch(`${API_URL}/api/utilisateurs/logout`, {
    method: "POST",
    credentials: "include", // necessaire pour que le cookie soit supprime
  });

  if (!reponse.ok) {
    const data = await reponse.json().catch(() => null);
    throw new Error(data?.message ?? "Impossible de se déconnecter.");
  }
}

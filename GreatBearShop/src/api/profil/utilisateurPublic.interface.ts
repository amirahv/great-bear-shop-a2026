import type { Adresse } from "./adresse.interface";

// version public d'un utilisateur (sans mot de passe), on ajoutera les autres champs au besoin
export interface UtilisateurPublic {
  nom: string;
  prenom: string;
  courriel: string;
  dateCreation?: string; // date ISO envoyee par le backend
  adresse?: Adresse[];
}

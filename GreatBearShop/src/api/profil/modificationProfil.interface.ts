import type { Adresse } from "./adresse.interface";

// champs acceptes par PUT /api/utilisateurs/actualiser
// on n'envoie que les champs qui ont ete modifies
// attention : "adresse" remplace la liste complete des adresses de l'utilisateur
export interface ModificationProfil {
  nom?: string;
  prenom?: string;
  courriel?: string;
  motDePasse?: string;
  adresse?: Adresse[];
}

import type { AdresseType } from "./adresseType.type";

// adresse d'un utilisateur ou adresse de livraison d'une commande
// type et isAdresseParDefaut n'existent que pour les adresses enregistrees dans le profil
export interface Adresse {
  type?: AdresseType;
  noCivic: number;
  rue: string;
  numAppartement?: number;
  ville: string;
  province: string;
  pays: string;
  codePostal: string;
  isAdresseParDefaut?: boolean;
}

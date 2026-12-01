// adresse de livraison d'une commande
export interface Adresse {
  noCivic: number;
  rue: string;
  numAppartement?: number;
  ville: string;
  province: string;
  pays: string;
  codePostal: string;
}

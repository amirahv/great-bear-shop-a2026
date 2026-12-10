import type { Adresse } from "./adresse.interface";
import type { StatutCommande } from "./statutCommande.type";

// informations recuperees pour les commandes de l'utilisateur
export interface CommandeUtilisateur {
  _id: string;
  dateAchat: string;
  destination: Adresse;
  statut: StatutCommande;
  prixTotalApresTaxes: number;
}

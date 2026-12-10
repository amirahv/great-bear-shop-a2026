import type { Adresse } from "../../api/profil/adresse.interface";

// formatte l'affichage des montants et des dates
export const formaterMontant = new Intl.NumberFormat("fr-CA", {
  style: "currency",
  currency: "CAD",
});

// formatte l'affichage de la date de la creation de la commande
export const formaterDate = (date: string) =>
  new Date(date).toLocaleDateString("fr-CA", { dateStyle: "long" });

// formatte l'affichage de l'adresse de livraison
export function formaterAdresse(adresse: Adresse): string {
  const appartement = adresse.numAppartement
    ? `app. ${adresse.numAppartement}, `
    : "";

  return `${adresse.noCivic} ${adresse.rue}, ${appartement}${adresse.ville} (${adresse.province}) ${adresse.codePostal}, ${adresse.pays}`;
}

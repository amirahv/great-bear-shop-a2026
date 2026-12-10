// types d'adresse acceptes par le backend : "Maison" | "Travail" | "Autre"
export const AdresseType = {
  MAISON: "Maison",
  TRAVAIL: "Travail",
  AUTRE: "Autre",
} as const;

export type AdresseType = (typeof AdresseType)[keyof typeof AdresseType];

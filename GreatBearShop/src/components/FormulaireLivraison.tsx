import { useState, type SubmitEvent } from "react";

interface AdresseLivraison {
  noCivic: number;
  rue: string;
  numAppartement?: number;
  ville: string;
  province: string;
  pays: string;
  codePostal: string;
}

const champs = [
  { nom: "noCivic", libelle: "Numéro civique", numerique: true },
  { nom: "rue", libelle: "Rue" },
  {
    nom: "numAppartement",
    libelle: "Appartement (facultatif)",
    numerique: true,
    facultatif: true,
  },
  { nom: "ville", libelle: "Ville" },
  { nom: "province", libelle: "Province" },
  { nom: "pays", libelle: "Pays" },
  { nom: "codePostal", libelle: "Code postal" },
];

function FormulaireLivraison() {
  const [destination, setDestination] = useState<AdresseLivraison | null>(null);

  function validerAdresse(evenement: SubmitEvent<HTMLFormElement>) {
    evenement.preventDefault();

    const donnees = new FormData(evenement.currentTarget);
    const lireChamp = (nom: string) => String(donnees.get(nom) ?? "").trim();
    const appartement = lireChamp("numAppartement");

    const adresse: AdresseLivraison = {
      noCivic: Number(lireChamp("noCivic")),
      rue: lireChamp("rue"),
      ville: lireChamp("ville"),
      province: lireChamp("province"),
      pays: lireChamp("pays"),
      codePostal: lireChamp("codePostal"),
    };

    if (appartement !== "") {
      adresse.numAppartement = Number(appartement);
    }

    setDestination(adresse);
  }

  return (
    <form
      className="card card-body mt-4"
      onSubmit={validerAdresse}
      onChange={() => setDestination(null)}
    >
      <h2 className="h5 mb-3">Adresse de livraison</h2>

      <div className="row g-3">
        {champs.map((champ) => (
          <div className="col-12 col-md-6" key={champ.nom}>
            <label className="form-label" htmlFor={`livraison-${champ.nom}`}>
              {champ.libelle}
            </label>
            <input
              id={`livraison-${champ.nom}`}
              name={champ.nom}
              className="form-control"
              type={champ.numerique ? "number" : "text"}
              min={champ.numerique ? 1 : undefined}
              step={champ.numerique ? 1 : undefined}
              pattern={champ.numerique ? undefined : ".*\\S.*"}
              required={!champ.facultatif}
            />
          </div>
        ))}
      </div>

      <div className="mt-3">
        <button type="submit" className="btn btn-primary">
          Valider l’adresse
        </button>
      </div>

      {destination && (
        <p className="text-success mt-3 mb-0" role="status">
          Adresse de livraison validée.
        </p>
      )}
    </form>
  );
}

export default FormulaireLivraison;

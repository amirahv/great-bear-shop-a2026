import { useRef, useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

interface AdresseLivraison {
  noCivic: number;
  rue: string;
  numAppartement?: number;
  ville: string;
  province: string;
  pays: string;
  codePostal: string;
}

interface TentativePaiement {
  cleTentative: string;
  destination: AdresseLivraison;
}

interface FormulaireLivraisonProps {
  desactive: boolean;
  onTentativeActive: (active: boolean) => void;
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

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

/**
 * Prépare l’adresse de livraison au format attendu par l’API de commandes.
 * Convertit les champs numériques et ajoute le numéro d’appartement
 * seulement si le client l’a renseigné.
 *
 * @author Amir
 */
function lireAdresse(formulaire: HTMLFormElement): AdresseLivraison {
  const donnees = new FormData(formulaire);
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

  return adresse;
}

/**
 * Composant React qui affiche le formulaire de livraison et gère la création de la commande
 * et la redirection vers Stripe Checkout pour le paiement.
 *
 * @author Amir
 */
function FormulaireLivraison({
  desactive,
  onTentativeActive,
}: FormulaireLivraisonProps) {
  const navigate = useNavigate();
  const [tentative, setTentative] = useState<TentativePaiement | null>(null);
  const [paiementEnCours, setPaiementEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  // Bloque immédiatement un deuxième envoi si le client clique deux fois.
  const envoiEnCours = useRef(false);

  /**
   * Crée ou retrouve la commande du client, puis demande une session
   * au backend pour rediriger le navigateur vers Stripe.
   */
  async function payer(evenement: SubmitEvent<HTMLFormElement>) {
    evenement.preventDefault();

    if (desactive || envoiEnCours.current) {
      return;
    }

    envoiEnCours.current = true;
    setPaiementEnCours(true);
    setErreur("");

    try {
      // Réutilise la même clé et la même adresse si le client réessaie.
      // Le serveur peut ainsi retrouver la commande et éviter de réserver le stock deux fois.
      const achat = tentative ?? {
        // crypt.randomUUID() est supporté par tous les navigateurs modernes pour générer un identifiant unique.
        cleTentative: crypto.randomUUID(),
        destination: lireAdresse(evenement.currentTarget),
      };

      setTentative(achat);
      onTentativeActive(true);

      const reponseCommande = await fetch(
        `${API_URL}/api/commandes/creerCommandes`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(achat),
        },
      );

      const donneesCommande = await reponseCommande.json().catch(() => null);

      if (!reponseCommande.ok) {
        // Permet une nouvelle tentative après un rejet ou une libération du stock.
        if (
          reponseCommande.status === 400 ||
          reponseCommande.status === 404 ||
          donneesCommande?.commande?.etatReservation === "LIBEREE"
        ) {
          setTentative(null);
          onTentativeActive(false);
        }

        throw new Error(
          donneesCommande?.message ?? "Impossible de créer la commande.",
        );
      }

      const commandeId = donneesCommande?.commande?._id;

      if (typeof commandeId !== "string") {
        throw new Error("L’identifiant de la commande est manquant.");
      }

      const reponseSession = await fetch(`${API_URL}/api/paiements/session`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commandeId }),
      });

      const donneesSession = await reponseSession.json().catch(() => null);

      if (!reponseSession.ok || typeof donneesSession?.url !== "string") {
        throw new Error(
          donneesSession?.message ?? "Impossible d’ouvrir le paiement Stripe.",
        );
      }

      // Prépare la page que le client retrouvera s’il utilise Précédent depuis Stripe.
      const parametresRetour = new URLSearchParams({
        commandeId,
        retour: "annule",
      });

      await navigate(`/paiement/retour?${parametresRetour.toString()}`, {
        replace: true,
        flushSync: true,
      });

      window.location.assign(donneesSession.url);
    } catch (erreur) {
      setErreur(
        erreur instanceof Error
          ? erreur.message
          : "Impossible de démarrer le paiement.",
      );
      envoiEnCours.current = false;
      setPaiementEnCours(false);
    }
  }

  return (
    <form className="card card-body mt-4" onSubmit={payer}>
      <h2 className="h5 mb-3">Adresse de livraison</h2>

      <fieldset disabled={tentative !== null}>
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
      </fieldset>

      {erreur && (
        <p className="alert alert-danger mt-3 mb-0" role="alert">
          {erreur}
        </p>
      )}

      <div className="mt-3">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={desactive || paiementEnCours}
        >
          {paiementEnCours ? "Ouverture de Stripe…" : "Payer avec Stripe"}
        </button>
      </div>
    </form>
  );
}

export default FormulaireLivraison;

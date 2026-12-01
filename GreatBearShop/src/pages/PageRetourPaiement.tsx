import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

type StatutPaiement = "EN_ATTENTE" | "PAYE" | "ECHEC" | "ANNULE" | "EXPIRE";

interface ReponsePaiement {
  message?: string;
  paiement?: {
    statut: StatutPaiement;
  };
}

// Associe chaque statut enregistré au message présenté au client.
const messages: Record<StatutPaiement, { texte: string; couleur: string }> = {
  PAYE: {
    texte: "Paiement réussi ! Votre commande est confirmée.",
    couleur: "success",
  },
  EN_ATTENTE: {
    texte:
      "Le paiement n'est pas encore confirmé. Vous pouvez actualiser son état.",
    couleur: "warning",
  },
  ECHEC: {
    texte: "Le paiement a échoué.",
    couleur: "danger",
  },
  ANNULE: {
    texte: "Le paiement a été annulé.",
    couleur: "warning",
  },
  EXPIRE: {
    texte: "La session de paiement a expiré. Le stock réservé a été libéré.",
    couleur: "warning",
  },
};

function PageRetourPaiement() {
  const [parametres] = useSearchParams();
  const commandeId = parametres.get("commandeId");
  const retourAnnule = parametres.get("retour") === "annule";
  const [statut, setStatut] = useState<StatutPaiement | null>(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");
  const [tentative, setTentative] = useState(0);
  const [repriseEnCours, setRepriseEnCours] = useState(false);
  const [erreurReprise, setErreurReprise] = useState("");
  const controleurReprise = useRef<AbortController | null>(null);

  useEffect(() => {
    // Empêche une ancienne requête de modifier une page quittée.
    let actif = true;
    const controleur = new AbortController();

    async function verifierPaiement() {
      setRepriseEnCours(false);
      setChargement(true);
      setErreur("");
      setStatut(null);

      if (!commandeId) {
        setErreur("L'identifiant de la commande est manquant.");
        setChargement(false);
        return;
      }

      try {
        const reponse = await fetch(`${API_URL}/api/paiements/synchroniser`, {
          method: "POST",

          // Transmet le cookie de l'utilisateur connecté.
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ commandeId }),
          signal: controleur.signal,
        });

        if (reponse.status === 401) {
          throw new Error(
            "Connectez-vous avec le compte utilisé pour cette commande.",
          );
        }

        const donnees: ReponsePaiement = await reponse.json();

        if (!reponse.ok) {
          throw new Error(
            donnees.message || "Impossible de vérifier le paiement.",
          );
        }

        if (!donnees.paiement) {
          throw new Error("Les informations du paiement sont manquantes.");
        }

        if (actif) {
          // Le statut provient du backend, qui consulte Stripe.
          setStatut(donnees.paiement.statut);
        }
      } catch (error) {
        if (actif) {
          setErreur(
            error instanceof Error
              ? error.message
              : "Impossible de joindre le serveur.",
          );
        }
      } finally {
        if (actif) {
          setChargement(false);
        }
      }
    }

    void verifierPaiement();

    return () => {
      actif = false;
      controleur.abort();
      controleurReprise.current?.abort();
      controleurReprise.current = null;
    };
  }, [commandeId, tentative]);

  useEffect(() => {
    function actualiserAuRetour(evenement: PageTransitionEvent) {
      if (evenement.persisted) {
        setTentative((valeur) => valeur + 1);
      }
    }

    window.addEventListener("pageshow", actualiserAuRetour);

    return () => {
      window.removeEventListener("pageshow", actualiserAuRetour);
    };
  }, []);

  const peutReprendre = retourAnnule && !chargement && statut === "EN_ATTENTE";

  /**
   * Demande au serveur de rouvrir la session Stripe de la commande existante.
   */
  async function reprendrePaiement() {
    if (!commandeId || !peutReprendre || controleurReprise.current) {
      return;
    }

    const controleur = new AbortController();
    controleurReprise.current = controleur;
    setRepriseEnCours(true);
    setErreurReprise("");

    try {
      const reponse = await fetch(`${API_URL}/api/paiements/session`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commandeId }),
        signal: controleur.signal,
      });

      const donnees: { url?: string; message?: string } | null = await reponse
        .json()
        .catch(() => null);

      if (controleur.signal.aborted) {
        return;
      }

      if (!reponse.ok || typeof donnees?.url !== "string") {
        // La session a pu expirer depuis la dernière vérification.
        if (reponse.status === 409) {
          setTentative((valeur) => valeur + 1);
        }

        throw new Error(
          donnees?.message ?? "Impossible de reprendre le paiement.",
        );
      }

      window.location.assign(donnees.url);
    } catch (error) {
      if (controleur.signal.aborted) {
        return;
      }

      setErreurReprise(
        error instanceof Error
          ? error.message
          : "Impossible de joindre le serveur.",
      );
      controleurReprise.current = null;
      setRepriseEnCours(false);
    }
  }

  const message = statut ? messages[statut] : null;

  return (
    <div className="container py-5">
      <h1 className="mb-4">État du paiement</h1>

      {chargement && <p role="status">Vérification du paiement en cours…</p>}

      {erreur && (
        <div className="alert alert-danger" role="alert">
          {erreur}
        </div>
      )}

      {!chargement && message && (
        <div className={`alert alert-${message.couleur}`} role="status">
          {peutReprendre
            ? "Vous êtes revenu de Stripe avant de terminer le paiement. Vous pouvez le reprendre."
            : message.texte}
        </div>
      )}
      {peutReprendre && erreurReprise && (
        <div className="alert alert-danger" role="alert">
          {erreurReprise}
        </div>
      )}
      <div className="d-flex flex-wrap gap-3">
        {peutReprendre && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={repriseEnCours}
            onClick={() => void reprendrePaiement()}
          >
            {repriseEnCours ? "Ouverture de Stripe…" : "Reprendre le paiement"}
          </button>
        )}
        {commandeId && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={chargement || repriseEnCours}
            onClick={() => setTentative((valeur) => valeur + 1)}
          >
            Actualiser l'état
          </button>
        )}

        <Link to="/panier" className="btn btn-outline-secondary">
          Voir mon panier
        </Link>

        {erreur && (
          <Link to="/connexion" className="btn btn-outline-secondary">
            Se connecter
          </Link>
        )}
      </div>
    </div>
  );
}

export default PageRetourPaiement;

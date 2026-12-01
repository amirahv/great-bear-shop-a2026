/**
 * Ce component presente le profil d'un client connecte
 * Si un utilisateur n'est pas connecte, alors il sera redirige vers la page de connexion
 *
 * @author Martin Ore Rodriguez
 */

import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import toast, { Toaster } from "react-hot-toast";
import type { StatutCommande } from "../api/profil/statutCommande.type";
import type { UtilisateurPublic } from "../api/profil/utilisateurPublic.interface";
import type { CommandeUtilisateur } from "../api/profil/commandeUtilisateur.interface";
import { obtenirMonProfil, obtenirCommandes } from "../api/profil/profil.api";
import {
  formaterMontant,
  formaterDate,
  formaterAdresse,
} from "../utils/profil/formatter.util";

// texte et couleur Bootstrap du badge, selon le statut de la commande
const ETIQUETTES_STATUT: Record<
  StatutCommande,
  { texte: string; classe: string }
> = {
  RECU: { texte: "Reçue", classe: "bg-secondary" },
  EN_COURS: { texte: "En cours", classe: "bg-primary" },
  EXPEDIE: { texte: "Expédiée", classe: "bg-info text-dark" },
  LIVRE: { texte: "Livrée", classe: "bg-success" },
  ANNULEE: { texte: "Annulée", classe: "bg-danger" },
};

// entete du profil : carte avec le nom en gros et en gras, le courriel en dessous
function ProfilHeader({ prenom, nom, courriel }: UtilisateurPublic) {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <h1 className="h2 fw-bold mb-1">
          {prenom} {nom}
        </h1>

        <p className="text-muted mb-0">{courriel}</p>
      </div>
    </div>
  );
}

// historique des commandes : une ligne par commande, ou un message s'il n'y en a pas
function ProfileHistorique({
  commandes,
}: {
  commandes: CommandeUtilisateur[];
}) {
  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <h2 className="h4 fw-bold mb-3">Mes commandes</h2>

        {commandes.length === 0 ? (
          <p className="text-muted mb-0">
            Vous n'avez pas encore passé de commande.
          </p>
        ) : (
          <ul className="list-group list-group-flush">
            {commandes.map((commande) => {
              const etiquette = ETIQUETTES_STATUT[commande.statut];

              return (
                <li
                  key={commande._id}
                  className="list-group-item d-flex justify-content-between align-items-center px-0"
                >
                  <div className="flex-grow-1 me-3">
                    <div className="fw-bold">
                      Commande #{commande._id.slice(-6).toUpperCase()}
                    </div>

                    <div className="text-muted small">
                      {formaterDate(commande.dateAchat)}
                    </div>

                    <div className="text-muted small">
                      Livraison : {formaterAdresse(commande.destination)}
                    </div>
                  </div>

                  <div className="text-end">
                    <div className="fw-bold">
                      {formaterMontant.format(commande.prixTotalApresTaxes)}
                    </div>

                    <span className={`badge ${etiquette.classe}`}>
                      {etiquette.texte}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

// Retourne la page de profil
function Profil() {
  const navigate = useNavigate();

  const [utilisateur, setUtilisateur] = useState<UtilisateurPublic | null>(
    null,
  );
  const [commandes, setCommandes] = useState<CommandeUtilisateur[] | null>(
    null,
  );
  const [chargement, setChargement] = useState(true);

  useEffect(() => {
    async function chargerPage() {
      try {
        const profil = await obtenirMonProfil();

        // si l'utilisateur n'est pas connecte, alors il sera redirige vers la page de connexion
        if (!profil) {
          navigate("/connexion");
          return;
        }

        setUtilisateur(profil);

        setCommandes(await obtenirCommandes());
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Une erreure est survenue.",
        );
      } finally {
        setChargement(false);
      }
    }

    chargerPage();
  }, [navigate]);

  // Debut de l'affichage de la page
  return (
    <div className="container mt-5">
      <Toaster position="top-center" reverseOrder={false} />

      {/* Animation de chargement */}
      {chargement && (
        <div className="text-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Chargement...</span>
          </div>
        </div>
      )}

      {/* Entete de l'utilisateur */}
      {utilisateur && (
        <ProfilHeader
          prenom={utilisateur.prenom}
          nom={utilisateur.nom}
          courriel={utilisateur.courriel}
        />
      )}

      {commandes && <ProfileHistorique commandes={commandes} />}
    </div>
  );
}

export default Profil;

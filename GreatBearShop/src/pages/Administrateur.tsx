import { useState, useEffect } from "react";

import CarteCommande from "../components/CarteCommande";
import CarteUtilisateur from "../components/CarteUtilisateur";
import CarteInventaire from "../components/CarteInventaire";
import FormulaireProduit from "../components/FormulaireProduit";

import type {
  Commande,
  Utilisateur,
  Produit,
} from "../types/administrateur";

import {
  obtenirCommandes,
  obtenirUtilisateurs,
  obtenirProduits,
} from "../services/administrateurService";

function Administrateur() {

  // NAVIGATION
  const [page, setPage] = useState("accueil");

  // DONNÉES
  const [commandes, setCommandes] = useState<Commande[]>([]);
  const [utilisateurs, setUtilisateurs] = useState<Utilisateur[]>([]);
  const [produits, setProduits] = useState<Produit[]>([]);

  // FORMULAIRE D'AJOUT
  const [afficherFormulaire, setAfficherFormulaire] =
    useState(false);

  // GESTION DES MESSAGES
  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  // CHARGEMENT ET AUTORISATION
  const [chargement, setChargement] = useState(true);
  const [autorise, setAutorise] = useState(false);

  // RÉCUPÉRATION DES DONNÉES DU BACKEND
  useEffect(() => {

    async function chargerDonnees() {
      try {
        const listeUtilisateurs = await obtenirUtilisateurs();

        setUtilisateurs(listeUtilisateurs);
        setAutorise(true);

        const [resultatCommandes, resultatProduits] =
          await Promise.allSettled([
            obtenirCommandes(),
            obtenirProduits(),
          ]);

        const erreurs: string[] = [];

        if (resultatCommandes.status === "fulfilled") {
          setCommandes(resultatCommandes.value);
        } else {
          erreurs.push(
            "Impossible de récupérer les commandes."
          );
        }

        if (resultatProduits.status === "fulfilled") {
          setProduits(resultatProduits.value);
        } else {
          erreurs.push(
            "Impossible de récupérer les produits."
          );
        }

        setErreur(erreurs.join(" "));

      } catch (error) {
        setErreur(
          error instanceof Error
            ? error.message
            : "Impossible de récupérer les données."
        );
      } finally {
        setChargement(false);
      }
    }

    chargerDonnees();

  }, []);

  // TRIER LES COMMANDES DE LA PLUS RÉCENTE
  // À LA PLUS ANCIENNE
  const commandesTriees = [...commandes].sort(
    (a, b) =>
      new Date(b.dateAchat).getTime() -
      new Date(a.dateAchat).getTime()
  );

  // TROIS DERNIÈRES COMMANDES
  const dernieresCommandes = commandesTriees.slice(0, 3);

  // CHANGER DE SECTION
  function changerPage(nouvellePage: string) {
    setPage(nouvellePage);
    setMessage("");
    setAfficherFormulaire(false);
  }

  // AJOUTER LE NOUVEAU PRODUIT À L'INVENTAIRE
  function produitAjoute(produit: Produit) {
    setProduits((anciensProduits) => [
      ...anciensProduits,
      produit,
    ]);

    setAfficherFormulaire(false);
    setMessage("Produit ajouté avec succès.");
  }

  // ACTUALISER UN PRODUIT DANS L'INVENTAIRE
  function produitModifie(produit: Produit) {
    setProduits((anciensProduits) =>
      anciensProduits.map((p) =>
        p._id === produit._id ? produit : p
      )
    );

    setMessage("Inventaire modifié avec succès.");
  }

  // AFFICHAGE PENDANT LE CHARGEMENT
  if (chargement) {
    return (
      <div className="container py-5 text-center">

        <div className="spinner-border text-dark" />

        <p className="mt-3">
          Chargement des données...
        </p>

      </div>
    );
  }

  // VÉRIFICATION DES PERMISSIONS
  if (!autorise) {
    return (
      <div className="container py-5">

        <div className="alert alert-danger">
          {erreur || "Accès réservé aux administrateurs."}
        </div>

      </div>
    );
  }

  return (
    <div
      style={{
        backgroundColor: "#BBBBBB",
        minHeight: "100vh",
      }}
    >
      <div className="container py-5">

        {/* TITRE DE LA PAGE */}
        <h1 className="text-center text-dark fw-bold mb-4">
          Administrateur
        </h1>

        {/* RETOUR AU TABLEAU DE BORD */}
        {page !== "accueil" && (
          <button
            className="btn btn-outline-dark mb-4"
            onClick={() => changerPage("accueil")}
          >
            Retour au tableau de bord
          </button>
        )}

        {/* BOUTONS DE NAVIGATION */}
        <div className="d-flex justify-content-between flex-wrap gap-3 mb-5">

          <button
            className="btn btn-dark px-4 py-3"
            onClick={() => changerPage("utilisateurs")}
          >
            Liste d'utilisateurs
          </button>

          <button
            className="btn btn-dark px-4 py-3"
            onClick={() => changerPage("commandes")}
          >
            Historique de Commande
          </button>

          <button
            className="btn btn-dark px-4 py-3"
            onClick={() => changerPage("inventaire")}
          >
            Modifier l'inventaire
          </button>

        </div>

        {/* MESSAGE D'ERREUR */}
        {erreur && (
          <div className="alert alert-danger">
            {erreur}
          </div>
        )}

        {/* MESSAGE DE CONFIRMATION */}
        {message && (
          <div className="alert alert-success">
            {message}
          </div>
        )}

        {/* TABLEAU DE BORD */}
        {page === "accueil" && (
          <div className="bg-white rounded p-4">

            <h5 className="fw-bold text-dark mb-4">
              3 dernières commandes
            </h5>

            {dernieresCommandes.length === 0 ? (
              <p>Aucune commande disponible.</p>
            ) : (
              dernieresCommandes.map((commande) => (
                <CarteCommande
                  key={commande._id}
                  commande={commande}
                  produits={produits}
                />
              ))
            )}

          </div>
        )}

        {/* HISTORIQUE DES COMMANDES */}
        {page === "commandes" && (
          <div className="bg-white rounded p-4">

            <h5 className="fw-bold text-dark mb-4">
              Historique des commandes
            </h5>

            <p className="text-muted">
              Nombre de commandes : {commandes.length}
            </p>

            {commandesTriees.length === 0 ? (
              <p>Aucune commande disponible.</p>
            ) : (
              commandesTriees.map((commande) => (
                <CarteCommande
                  key={commande._id}
                  commande={commande}
                  produits={produits}
                />
              ))
            )}

          </div>
        )}

        {/* LISTE DES UTILISATEURS */}
        {page === "utilisateurs" && (
          <div className="bg-white rounded p-4">

            <h5 className="fw-bold text-dark mb-4">
              Liste d'utilisateurs
            </h5>

            <p className="text-muted">
              Nombre d'utilisateurs : {utilisateurs.length}
            </p>

            {utilisateurs.length === 0 ? (
              <p>Aucun utilisateur disponible.</p>
            ) : (
              utilisateurs.map((utilisateur) => (
                <CarteUtilisateur
                  key={utilisateur._id}
                  utilisateur={utilisateur}
                />
              ))
            )}

          </div>
        )}

        {/* INVENTAIRE */}
        {page === "inventaire" && (
          <div className="bg-white rounded p-4">

            {/* TITRE ET BOUTON D'AJOUT */}
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">

              <h5 className="fw-bold text-dark mb-0">
                Modifier l'inventaire
              </h5>

              <button
                className="btn btn-dark"
                onClick={() => {
                  setAfficherFormulaire(!afficherFormulaire);
                  setMessage("");
                }}
              >
                {afficherFormulaire
                  ? "Fermer le formulaire"
                  : "+ Ajouter un item"}
              </button>

            </div>

            {/* FORMULAIRE D'AJOUT D'UN PRODUIT */}
            {afficherFormulaire && (
              <FormulaireProduit
                onAnnuler={() =>
                  setAfficherFormulaire(false)
                }
                onProduitAjoute={produitAjoute}
              />
            )}

            {/* NOMBRE DE PRODUITS */}
            <p className="text-muted">
              Nombre de produits : {produits.length}
            </p>

            {/* LISTE DES PRODUITS */}
            {produits.length === 0 ? (
              <p>Aucun produit disponible.</p>
            ) : (
              produits.map((produit) => (
                <CarteInventaire
                  key={produit._id}
                  produit={produit}
                  onProduitModifie={produitModifie}
                />
              ))
            )}

          </div>
        )}

      </div>
    </div>
  );
}

export default Administrateur;
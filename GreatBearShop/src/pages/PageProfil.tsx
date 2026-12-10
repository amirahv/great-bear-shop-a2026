/**
 * Ce component presente le profil d'un client connecte
 * Si un utilisateur n'est pas connecte, alors il sera redirige vers la page de connexion
 *
 * @author Martin Ore Rodriguez
 */

import {
  useCallback,
  useEffect,
  useState,
  type ChangeEvent,
  type SubmitEvent,
} from "react";
import { useNavigate } from "react-router";
import toast, { Toaster } from "react-hot-toast";
import type { StatutCommande } from "../api/profil/statutCommande.type";
import type { UtilisateurPublic } from "../api/profil/utilisateurPublic.interface";
import type { CommandeUtilisateur } from "../api/profil/commandeUtilisateur.interface";
import type { Adresse } from "../api/profil/adresse.interface";
import type { ModificationProfil } from "../api/profil/modificationProfil.interface";
import { AdresseType } from "../api/profil/adresseType.type";
import {
  obtenirMonProfil,
  obtenirCommandes,
  modifierMonProfil,
  seDeconnecter,
} from "../api/profil/profil.api";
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

// entete du profil : nom en gros et en gras, courriel en dessous
// a droite : l'annee de creation du compte
function ProfilHeader({
  prenom,
  nom,
  courriel,
  dateCreation,
}: UtilisateurPublic) {
  const anneeInscription = dateCreation
    ? new Date(dateCreation).getFullYear()
    : null;

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body d-flex justify-content-between align-items-start">
        <div>
          <h1 className="h2 fw-bold mb-1">
            {prenom} {nom}
          </h1>

          <p className="text-muted mb-0">{courriel}</p>
        </div>

        {anneeInscription && (
          <span className="text-black-50 small text-nowrap ms-3">
            Membre depuis {anneeInscription}
          </span>
        )}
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

// ---------------------------------------------------------------------------
// Section : modification des informations de l'utilisateur
// ---------------------------------------------------------------------------

// valeurs du formulaire (les inputs HTML travaillent avec des string)
interface ChampsProfil {
  prenom: string;
  nom: string;
  courriel: string;
  motDePasse: string;
  confirmationMotDePasse: string;
  type: AdresseType;
  noCivic: string;
  rue: string;
  numAppartement: string;
  ville: string;
  province: string;
  pays: string;
  codePostal: string;
}

// champs d'adresse affiches dans le formulaire
const CHAMPS_ADRESSE: {
  nom: keyof ChampsProfil;
  libelle: string;
  colonne: string;
  numerique?: boolean;
  facultatif?: boolean;
}[] = [
  {
    nom: "noCivic",
    libelle: "No civique",
    colonne: "col-md-3",
    numerique: true,
  },
  { nom: "rue", libelle: "Rue", colonne: "col-md-6" },
  {
    nom: "numAppartement",
    libelle: "App. (facultatif)",
    colonne: "col-md-3",
    numerique: true,
    facultatif: true,
  },
  { nom: "ville", libelle: "Ville", colonne: "col-md-6" },
  { nom: "codePostal", libelle: "Code postal", colonne: "col-md-6" },
  { nom: "province", libelle: "Province", colonne: "col-md-6" },
  { nom: "pays", libelle: "Pays", colonne: "col-md-6" },
];

// position de l'adresse modifiable : l'adresse par defaut, sinon la premiere, sinon -1
function indexAdressePrincipale(adresses?: Adresse[]): number {
  if (!adresses || adresses.length === 0) {
    return -1;
  }

  const index = adresses.findIndex((adresse) => adresse.isAdresseParDefaut);

  return index === -1 ? 0 : index;
}

// remplit le formulaire avec les informations actuelles de l'utilisateur
function valeursInitiales(utilisateur: UtilisateurPublic): ChampsProfil {
  const index = indexAdressePrincipale(utilisateur.adresse);
  const adresse = index >= 0 ? utilisateur.adresse![index] : undefined;

  return {
    prenom: utilisateur.prenom,
    nom: utilisateur.nom,
    courriel: utilisateur.courriel,
    motDePasse: "",
    confirmationMotDePasse: "",
    type: adresse?.type ?? AdresseType.MAISON,
    noCivic: adresse ? String(adresse.noCivic) : "",
    rue: adresse?.rue ?? "",
    numAppartement: adresse?.numAppartement
      ? String(adresse.numAppartement)
      : "",
    ville: adresse?.ville ?? "",
    province: adresse?.province ?? "",
    pays: adresse?.pays ?? "",
    codePostal: adresse?.codePostal ?? "",
  };
}

// construit l'adresse au format attendu par le backend (nombres convertis)
function construireAdresse(
  champs: ChampsProfil,
  isAdresseParDefaut: boolean,
): Adresse {
  const adresse: Adresse = {
    type: champs.type,
    noCivic: Number(champs.noCivic),
    rue: champs.rue.trim(),
    ville: champs.ville.trim(),
    province: champs.province.trim(),
    pays: champs.pays.trim(),
    codePostal: champs.codePostal.trim().toUpperCase(),
    isAdresseParDefaut,
  };

  // le numero d'appartement est ajoute seulement s'il est renseigne
  if (champs.numAppartement.trim() !== "") {
    adresse.numAppartement = Number(champs.numAppartement);
  }

  return adresse;
}

// compare deux adresses champ par champ pour savoir si elle a change
function adressesIdentiques(a: Adresse, b: Adresse): boolean {
  return (
    a.type === b.type &&
    a.noCivic === b.noCivic &&
    a.rue === b.rue &&
    (a.numAppartement ?? null) === (b.numAppartement ?? null) &&
    a.ville === b.ville &&
    a.province === b.province &&
    a.pays === b.pays &&
    a.codePostal === b.codePostal
  );
}

// carte "Mes informations" : affichage des informations ou formulaire de modification
function ProfilModification({
  utilisateur,
  onModifie,
}: {
  utilisateur: UtilisateurPublic;
  onModifie: () => Promise<void>;
}) {
  const [enEdition, setEnEdition] = useState(false);
  const [enregistrement, setEnregistrement] = useState(false);
  const [champs, setChamps] = useState<ChampsProfil>(() =>
    valeursInitiales(utilisateur),
  );

  const indexAdresse = indexAdressePrincipale(utilisateur.adresse);
  const adresseActuelle =
    indexAdresse >= 0 ? utilisateur.adresse![indexAdresse] : undefined;

  // un seul handler pour tous les inputs : l'attribut "name" correspond a la cle du state
  function modifierChamp(e: ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setChamps((precedent) => ({ ...precedent, [name]: value }));
  }

  // ouvre le formulaire avec les valeurs a jour
  function ouvrirEdition() {
    setChamps(valeursInitiales(utilisateur));
    setEnEdition(true);
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (champs.motDePasse !== champs.confirmationMotDePasse) {
      toast.error("Les mots de passe ne correspondent pas.");
      return;
    }

    // on n'envoie au backend que ce qui a reellement change
    const modifications: ModificationProfil = {};

    if (champs.prenom.trim() !== utilisateur.prenom) {
      modifications.prenom = champs.prenom.trim();
    }

    if (champs.nom.trim() !== utilisateur.nom) {
      modifications.nom = champs.nom.trim();
    }

    const courriel = champs.courriel.trim().toLowerCase();
    if (courriel !== utilisateur.courriel) {
      modifications.courriel = courriel;
    }

    if (champs.motDePasse !== "") {
      modifications.motDePasse = champs.motDePasse;
    }

    // le backend remplace la liste complete des adresses :
    // on renvoie donc toutes les adresses, avec seulement l'adresse principale modifiee
    const nouvelleAdresse = construireAdresse(
      champs,
      adresseActuelle?.isAdresseParDefaut ?? true,
    );

    if (
      !adresseActuelle ||
      !adressesIdentiques(adresseActuelle, nouvelleAdresse)
    ) {
      const adresses = [...(utilisateur.adresse ?? [])];

      if (indexAdresse === -1) {
        adresses.push(nouvelleAdresse);
      } else {
        adresses[indexAdresse] = nouvelleAdresse;
      }

      modifications.adresse = adresses;
    }

    if (Object.keys(modifications).length === 0) {
      toast("Aucune modification à enregistrer.");
      return;
    }

    setEnregistrement(true);

    try {
      await modifierMonProfil(modifications);
      await onModifie(); // recharge le profil pour afficher les nouvelles valeurs

      toast.success("Vos informations ont été mises à jour.");
      setEnEdition(false);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Impossible de mettre à jour le profil.",
      );
    } finally {
      setEnregistrement(false);
    }
  }

  return (
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 fw-bold mb-0">Mes informations</h2>

          {!enEdition && (
            <button
              type="button"
              className="btn btn-outline-primary btn-sm"
              onClick={ouvrirEdition}
            >
              Modifier
            </button>
          )}
        </div>

        {/* Mode affichage */}
        {!enEdition && (
          <dl className="row mb-0">
            <dt className="col-sm-3">Prénom</dt>
            <dd className="col-sm-9">{utilisateur.prenom}</dd>

            <dt className="col-sm-3">Nom</dt>
            <dd className="col-sm-9">{utilisateur.nom}</dd>

            <dt className="col-sm-3">Courriel</dt>
            <dd className="col-sm-9">{utilisateur.courriel}</dd>

            <dt className="col-sm-3">Adresse</dt>
            <dd className="col-sm-9 mb-0">
              {adresseActuelle ? (
                <>
                  {formaterAdresse(adresseActuelle)}
                  {adresseActuelle.type && (
                    <span className="badge bg-light text-dark border ms-2">
                      {adresseActuelle.type}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-muted">Aucune adresse enregistrée</span>
              )}
            </dd>
          </dl>
        )}

        {/* Mode modification */}
        {enEdition && (
          <form onSubmit={handleSubmit}>
            <fieldset disabled={enregistrement}>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label htmlFor="profil-prenom" className="form-label fw-bold">
                    Prénom
                  </label>
                  <input
                    type="text"
                    id="profil-prenom"
                    name="prenom"
                    className="form-control"
                    value={champs.prenom}
                    onChange={modifierChamp}
                    required
                  />
                </div>

                <div className="col-md-6">
                  <label htmlFor="profil-nom" className="form-label fw-bold">
                    Nom
                  </label>
                  <input
                    type="text"
                    id="profil-nom"
                    name="nom"
                    className="form-control"
                    value={champs.nom}
                    onChange={modifierChamp}
                    required
                  />
                </div>

                <div className="col-12">
                  <label
                    htmlFor="profil-courriel"
                    className="form-label fw-bold"
                  >
                    Adresse courriel
                  </label>
                  <input
                    type="email"
                    id="profil-courriel"
                    name="courriel"
                    className="form-control"
                    value={champs.courriel}
                    onChange={modifierChamp}
                    required
                  />
                </div>
              </div>

              <h3 className="h6 fw-bold mt-4 mb-1">Mot de passe</h3>
              <p className="form-text mt-0 mb-2">
                Laissez vide pour conserver le mot de passe actuel. Minimum 8
                caractères.
              </p>
              <div className="row g-3 mb-3">
                <div className="col-md-6">
                  <label
                    htmlFor="profil-motDePasse"
                    className="form-label fw-bold"
                  >
                    Nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    id="profil-motDePasse"
                    name="motDePasse"
                    className="form-control"
                    value={champs.motDePasse}
                    onChange={modifierChamp}
                    minLength={8}
                    autoComplete="new-password"
                  />
                </div>

                <div className="col-md-6">
                  <label
                    htmlFor="profil-confirmation"
                    className="form-label fw-bold"
                  >
                    Confirmer le mot de passe
                  </label>
                  <input
                    type="password"
                    id="profil-confirmation"
                    name="confirmationMotDePasse"
                    className="form-control"
                    value={champs.confirmationMotDePasse}
                    onChange={modifierChamp}
                    required={champs.motDePasse !== ""}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <h3 className="h6 fw-bold mt-4 mb-2">Adresse</h3>
              <div className="row g-3 mb-3">
                {CHAMPS_ADRESSE.map((champ) => (
                  <div className={champ.colonne} key={champ.nom}>
                    <label
                      htmlFor={`profil-${champ.nom}`}
                      className="form-label fw-bold"
                    >
                      {champ.libelle}
                    </label>
                    <input
                      type={champ.numerique ? "number" : "text"}
                      min={champ.numerique ? 1 : undefined}
                      id={`profil-${champ.nom}`}
                      name={champ.nom}
                      className="form-control"
                      value={champs[champ.nom]}
                      onChange={modifierChamp}
                      required={!champ.facultatif}
                    />
                  </div>
                ))}

                <div className="col-12">
                  <span className="form-label fw-bold d-block">
                    Type d'adresse
                  </span>
                  {Object.values(AdresseType).map((valeur) => (
                    <div className="form-check form-check-inline" key={valeur}>
                      <input
                        className="form-check-input"
                        type="radio"
                        name="type"
                        id={`profil-type-${valeur}`}
                        value={valeur}
                        checked={champs.type === valeur}
                        onChange={() =>
                          setChamps((precedent) => ({
                            ...precedent,
                            type: valeur,
                          }))
                        }
                      />
                      <label
                        className="form-check-label"
                        htmlFor={`profil-type-${valeur}`}
                      >
                        {valeur}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              <div className="d-flex justify-content-end gap-2 mt-4">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setEnEdition(false)}
                >
                  Annuler
                </button>

                <button type="submit" className="btn btn-primary">
                  {enregistrement && (
                    <span
                      className="spinner-border spinner-border-sm me-2"
                      aria-hidden="true"
                    />
                  )}
                  Enregistrer
                </button>
              </div>
            </fieldset>
          </form>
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
  const [deconnexion, setDeconnexion] = useState(false);

  // deconnecte l'utilisateur puis le renvoie vers la page de connexion
  async function handleDeconnexion() {
    setDeconnexion(true);

    try {
      await seDeconnecter();
      navigate("/connexion");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Impossible de se déconnecter.",
      );
      setDeconnexion(false);
    }
  }

  // recharge les informations de l'utilisateur (ex. apres une modification)
  const rechargerProfil = useCallback(async () => {
    const profil = await obtenirMonProfil();

    // la session a pu expirer entre-temps
    if (!profil) {
      navigate("/connexion");
      return;
    }

    setUtilisateur(profil);
  }, [navigate]);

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
          dateCreation={utilisateur.dateCreation}
        />
      )}

      {/* Section de modification des informations */}
      {utilisateur && (
        <ProfilModification
          utilisateur={utilisateur}
          onModifie={rechargerProfil}
        />
      )}

      {commandes && <ProfileHistorique commandes={commandes} />}

      {/* Bouton de deconnexion, en bas de la page */}
      {utilisateur && (
        <div className="text-center mt-4 mb-5">
          <button
            type="button"
            className="btn bg-danger-subtle text-danger-emphasis border border-danger-subtle px-4"
            onClick={handleDeconnexion}
            disabled={deconnexion}
          >
            {deconnexion && (
              <span
                className="spinner-border spinner-border-sm me-2"
                aria-hidden="true"
              />
            )}
            Se déconnecter
          </button>
        </div>
      )}
    </div>
  );
}

export default Profil;

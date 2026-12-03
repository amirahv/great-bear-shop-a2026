import { useState, type FormEvent } from "react";
import { ajouterProduit } from "../services/administrateurService";
import type { Produit } from "../types/administrateur";

type FormulaireProduitProps = {
  onAnnuler: () => void;
  onProduitAjoute: (produit: Produit) => void;
};

type Categorie =
  | "livre"
  | "vetement"
  | "sirop-erable"
  | "jeu-video";

function FormulaireProduit({
  onAnnuler,
  onProduitAjoute,
}: FormulaireProduitProps) {

  // INFORMATIONS COMMUNES
  const [categorie, setCategorie] =
    useState<Categorie>("livre");

  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [prix, setPrix] = useState("");
  const [stock, setStock] = useState("");
  const [image, setImage] = useState("");

  // INFORMATIONS D'UN LIVRE
  const [auteur, setAuteur] = useState("");
  const [isbn, setIsbn] = useState("");
  const [maisonEdition, setMaisonEdition] = useState("");
  const [anneePublication, setAnneePublication] = useState("");
  const [nombrePages, setNombrePages] = useState("");

  // INFORMATIONS D'UN VÊTEMENT
  const [marque, setMarque] = useState("");
  const [tailles, setTailles] = useState("");
  const [couleurs, setCouleurs] = useState("");
  const [genre, setGenre] = useState("");
  const [matiere, setMatiere] = useState("");

  // INFORMATIONS DU SIROP D'ÉRABLE
  const [format, setFormat] = useState("");
  const [regionProduction, setRegionProduction] = useState("");
  const [couleur, setCouleur] = useState("");
  const [categorieSirop, setCategorieSirop] = useState("");
  const [biologique, setBiologique] = useState(false);

  // INFORMATIONS DU JEU VIDÉO
// Jeu vidéo
const [consoleJeu, setConsoleJeu] = useState("");
const [developpeur, setDeveloppeur] = useState("");
const [editeur, setEditeur] = useState("");

  // GESTION DU FORMULAIRE
  const [erreur, setErreur] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setErreur("");
    setEnregistrement(true);

    try {
      let caracteristiques: Record<string, unknown> = {};

      // CARACTÉRISTIQUES SELON LA CATÉGORIE
      if (categorie === "livre") {
        caracteristiques = {
          auteur,
          isbn,
          maisonEdition,
          anneePublication: Number(anneePublication),
          nombrePages: Number(nombrePages),
        };
      }

      if (categorie === "vetement") {
        caracteristiques = {
          marque,
          taillesDisponibles: tailles
            .split(",")
            .map((taille) => taille.trim())
            .filter(Boolean),

          couleursDisponibles: couleurs
            .split(",")
            .map((couleur) => couleur.trim())
            .filter(Boolean),

          genre,
          matiere,
        };
      }

      if (categorie === "sirop-erable") {
        caracteristiques = {
          format,
          regionProduction,
          couleur,
          categorieSirop,
          biologique,
        };
      }

   if (categorie === "jeu-video") {
  caracteristiques = {
    console: consoleJeu,
    developpeur,
    editeur,
  };
}

      // CONSTRUCTION DU PRODUIT
      const nouveauProduit = {
        nom: nom.trim(),
        description,
        categorie,
        prix: Number(prix),
        stock: Number(stock),
        images: image.trim() ? [image.trim()] : [],
        caracteristiques,
      };

      // ENVOI AU BACKEND
      const produitAjoute = await ajouterProduit(nouveauProduit);

      onProduitAjoute(produitAjoute);

    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : "Impossible d'ajouter le produit."
      );
    } finally {
      setEnregistrement(false);
    }
  }

  return (
    <div className="card mb-4">
      <div className="card-body p-4">

        <h4 className="fw-bold text-dark mb-4">
          Ajouter un produit
        </h4>

        {erreur && (
          <div className="alert alert-danger">
            {erreur}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          <fieldset disabled={enregistrement}>

            {/* CATÉGORIE */}
            <div className="mb-3">
              <label className="form-label fw-bold">
                Catégorie
              </label>

              <select
                className="form-select"
                value={categorie}
                onChange={(e) =>
                  setCategorie(e.target.value as Categorie)
                }
              >
                <option value="livre">Livre</option>
                <option value="vetement">Vêtement</option>
                <option value="sirop-erable">Sirop d'érable</option>
                <option value="jeu-video">Jeu vidéo</option>
              </select>
            </div>

            {/* NOM */}
            <div className="mb-3">
              <label className="form-label fw-bold">
                Nom du produit
              </label>

              <input
                type="text"
                className="form-control"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
              />
            </div>

            {/* DESCRIPTION */}
            <div className="mb-3">
              <label className="form-label fw-bold">
                Description
              </label>

              <textarea
                className="form-control"
                rows={3}
                value={description}
                onChange={(e) =>
                  setDescription(e.target.value)
                }
              />
            </div>

            <div className="row">

              {/* PRIX */}
              <div className="col-md-6 mb-3">
                <label className="form-label fw-bold">
                  Prix ($)
                </label>

                <input
                  type="number"
                  className="form-control"
                  min="0"
                  step="0.01"
                  value={prix}
                  onChange={(e) => setPrix(e.target.value)}
                  required
                />
              </div>

              {/* STOCK */}
              <div className="col-md-6 mb-3">
                <label className="form-label fw-bold">
                  Quantité en stock
                </label>

                <input
                  type="number"
                  className="form-control"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  required
                />
              </div>

            </div>

            {/* IMAGE */}
            <div className="mb-3">
              <label className="form-label fw-bold">
                Image
              </label>

              <input
                type="text"
                className="form-control"
                placeholder="/images/produit.jpg"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>

            {image && (
              <img
                src={image}
                alt="Aperçu du produit"
                className="mb-3"
                style={{
                  width: "120px",
                  height: "120px",
                  objectFit: "contain",
                }}
              />
            )}

            <hr />

            {/* CATÉGORIE LIVRE */}
            {categorie === "livre" && (
              <div>

                <h5 className="fw-bold mb-3">
                  Informations du livre
                </h5>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Auteur
                  </label>

                  <input
                    className="form-control"
                    value={auteur}
                    onChange={(e) => setAuteur(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    ISBN
                  </label>

                  <input
                    className="form-control"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Maison d'édition
                  </label>

                  <input
                    className="form-control"
                    value={maisonEdition}
                    onChange={(e) =>
                      setMaisonEdition(e.target.value)
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Année de publication
                  </label>

                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    value={anneePublication}
                    onChange={(e) =>
                      setAnneePublication(e.target.value)
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Nombre de pages
                  </label>

                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    value={nombrePages}
                    onChange={(e) =>
                      setNombrePages(e.target.value)
                    }
                    required
                  />
                </div>

              </div>
            )}

            {/* CATÉGORIE VÊTEMENT */}
            {categorie === "vetement" && (
              <div>

                <h5 className="fw-bold mb-3">
                  Informations du vêtement
                </h5>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Marque
                  </label>

                  <input
                    className="form-control"
                    value={marque}
                    onChange={(e) => setMarque(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Tailles disponibles
                  </label>

                  <input
                    className="form-control"
                    placeholder="S, M, L, XL"
                    value={tailles}
                    onChange={(e) => setTailles(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Couleurs disponibles
                  </label>

                  <input
                    className="form-control"
                    placeholder="Noir, Blanc, Rouge"
                    value={couleurs}
                    onChange={(e) =>
                      setCouleurs(e.target.value)
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Genre
                  </label>

                  <select
                    className="form-select"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    required
                  >
                    <option value="">Sélectionner</option>
                    <option value="Homme">Homme</option>
                    <option value="Femme">Femme</option>
                    <option value="Enfant">Enfant</option>
                    <option value="Unisexe">Unisexe</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Matière
                  </label>

                  <input
                    className="form-control"
                    value={matiere}
                    onChange={(e) =>
                      setMatiere(e.target.value)
                    }
                    required
                  />
                </div>

              </div>
            )}

            {/* CATÉGORIE SIROP D'ÉRABLE */}
            {categorie === "sirop-erable" && (
              <div>

                <h5 className="fw-bold mb-3">
                  Informations du sirop d'érable
                </h5>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Format
                  </label>

                  <input
                    className="form-control"
                    placeholder="540 ml"
                    value={format}
                    onChange={(e) => setFormat(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Région de production
                  </label>

                  <input
                    className="form-control"
                    value={regionProduction}
                    onChange={(e) =>
                      setRegionProduction(e.target.value)
                    }
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Couleur
                  </label>

                  <select
                    className="form-select"
                    value={couleur}
                    onChange={(e) => setCouleur(e.target.value)}
                    required
                  >
                    <option value="">Sélectionner</option>
                    <option value="Doré">Doré</option>
                    <option value="Ambré">Ambré</option>
                    <option value="Foncé">Foncé</option>
                    <option value="Très foncé">Très foncé</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label fw-bold">
                    Catégorie du sirop
                  </label>

                  <input
                    className="form-control"
                    value={categorieSirop}
                    onChange={(e) =>
                      setCategorieSirop(e.target.value)
                    }
                    required
                  />
                </div>

                <div className="form-check mb-3">
                  <input
                    id="biologique"
                    type="checkbox"
                    className="form-check-input"
                    checked={biologique}
                    onChange={(e) =>
                      setBiologique(e.target.checked)
                    }
                  />

                  <label
                    htmlFor="biologique"
                    className="form-check-label fw-bold"
                  >
                    Biologique
                  </label>
                </div>

              </div>
            )}

            {/* CATÉGORIE JEU VIDÉO */}
{categorie === "jeu-video" && (
  <div>

    <h5 className="fw-bold mb-3">
      Informations du jeu vidéo
    </h5>

    {/* CONSOLE */}
    <div className="mb-3">
      <label className="form-label fw-bold">
        Console
      </label>

      <select
  className="form-select"
  value={consoleJeu}
  onChange={(e) => setConsoleJeu(e.target.value)}
  required
>
  <option value="">Sélectionner une console</option>
  <option value="PC">PC</option>
  <option value="PlayStation 4">PlayStation 4</option>
  <option value="PlayStation 5">PlayStation 5</option>
  <option value="Xbox One">Xbox One</option>
  <option value="Xbox Series X">Xbox Series X</option>
  <option value="Nintendo Switch">Nintendo Switch</option>
</select>
    </div>

    {/* DÉVELOPPEUR */}
    <div className="mb-3">
      <label className="form-label fw-bold">
        Développeur
      </label>

      <input
        type="text"
        className="form-control"
        value={developpeur}
        onChange={(e) => setDeveloppeur(e.target.value)}
        required
      />
    </div>

    {/* ÉDITEUR */}
    <div className="mb-3">
      <label className="form-label fw-bold">
        Éditeur
      </label>

      <input
        type="text"
        className="form-control"
        value={editeur}
        onChange={(e) => setEditeur(e.target.value)}
        required
      />
    </div>

  </div>
)}

          </fieldset>

          {/* BOUTONS */}
          <div className="d-flex justify-content-end gap-3 mt-4">

            <button
              type="button"
              className="btn btn-outline-dark"
              onClick={onAnnuler}
              disabled={enregistrement}
            >
              Annuler
            </button>

            <button
              type="submit"
              className="btn btn-dark"
              disabled={enregistrement}
            >
              {enregistrement
                ? "Enregistrement..."
                : "Ajouter le produit"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default FormulaireProduit;
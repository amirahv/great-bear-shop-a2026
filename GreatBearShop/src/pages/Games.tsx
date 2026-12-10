import { useEffect, useState } from "react";
import CarteJeu from "../components/CarteJeu";
import { obtenirProduits, type ProduitAPI } from "../services/api";

/**
 * Affiche les jeux vidéo récupérés depuis le backend.
 *
 * @author Amir
 */
function Games() {
  const [jeux, setJeux] = useState<ProduitAPI[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;

    obtenirProduits()
      .then((produits) => {
        if (actif) {
          setJeux(
            produits.filter((produit) => produit.categorie === "jeu-video"),
          );
        }
      })
      .catch(() => {
        if (actif) {
          setErreur("Impossible de charger les jeux vidéo.");
        }
      })
      .finally(() => {
        if (actif) {
          setChargement(false);
        }
      });

    return () => {
      actif = false;
    };
  }, []);

  return (
    <div style={{ backgroundColor: "#BBBBBB", minHeight: "100vh" }}>
      <div className="container py-5">
        <h1 className="text-center mb-4 text-dark">Jeux vidéo</h1>

        {chargement && <p>Chargement des jeux vidéo...</p>}

        {erreur && <p className="text-danger">{erreur}</p>}

        {!chargement && !erreur && jeux.length === 0 && (
          <p>Aucun jeu vidéo disponible.</p>
        )}

        <div className="row g-4">
          {jeux.map((jeu) => (
            <div className="col-12 col-sm-6 col-lg-3" key={jeu._id}>
              <CarteJeu jeu={jeu} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Games;

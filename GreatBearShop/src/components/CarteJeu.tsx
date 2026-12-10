import { useNavigate } from "react-router";
import type { ProduitAPI } from "../services/api";

type ProductCardProps = {
  jeu: ProduitAPI;
};

function CarteJeu({ jeu }: ProductCardProps) {
  const navigate = useNavigate();

  return (
    <div className="card h-100 d-flex flex-column">
      {/* IMAGE DU JEU */}
      <div
        style={{
          height: "250px",
          backgroundColor: "#f3f3f3",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {jeu.images?.[0] ? (
          <img
            src={jeu.images[0]}
            alt={jeu.nom}
            style={{
              maxHeight: "100%",
              maxWidth: "100%",
              objectFit: "contain",
            }}
          />
        ) : (
          <p className="text-muted">Image non disponible</p>
        )}
      </div>

      {/* INFORMATIONS DU JEU */}
      <div className="card-body d-flex flex-column">
        <p className="text-muted mb-1">{jeu.caracteristiques.console}</p>

        <h5 className="card-title">{jeu.nom}</h5>

        <p className="card-text text-muted">
          Développeur : {jeu.caracteristiques.developpeur}
        </p>

        <p className="card-text text-muted">
          Éditeur : {jeu.caracteristiques.editeur}
        </p>

        <p className="fw-bold">Prix : {jeu.prix.toFixed(2)} $</p>

        {/* Accède aux détails du produit avec son identifiant MongoDB. */}
        <button
          type="button"
          className="btn btn-dark w-100 mt-auto"
          onClick={() => navigate(`/produit/${jeu._id}`)}
        >
          Voir les détails
        </button>
      </div>
    </div>
  );
}

export default CarteJeu;

import { useState } from "react";
import type { Produit } from "../types/administrateur";
import { modifierProduit } from "../services/administrateurService";

type CarteInventaireProps = {
  produit: Produit;
  onProduitModifie: (produit: Produit) => void;
};

function CarteInventaire({
  produit,
  onProduitModifie,
}: CarteInventaireProps) {

  const [stock, setStock] = useState(String(produit.stock));
  const [erreur, setErreur] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);

  async function enregistrer() {
    setErreur("");
    setEnregistrement(true);

    try {
      const produitModifie = await modifierProduit({
        ...produit,
        stock: Number(stock),
      });

      onProduitModifie(produitModifie);
      setStock(String(produitModifie.stock));

    } catch (error) {
      setErreur(
        error instanceof Error
          ? error.message
          : "Impossible de modifier le produit."
      );
    } finally {
      setEnregistrement(false);
    }
  }

  return (
    <div className="card mb-3">
      <div className="card-body">

        <div className="d-flex align-items-center gap-3 flex-wrap">

          {/* IMAGE */}
          <div
            className="d-flex align-items-center justify-content-center rounded"
            style={{
              width: "100px",
              height: "100px",
              backgroundColor: "#f3f3f3",
            }}
          >
            {produit.images[0] ? (
              <img
                src={produit.images[0]}
                alt={produit.nom}
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                }}
              />
            ) : (
              <span className="text-muted small">
                Aucune image
              </span>
            )}
          </div>

          {/* INFORMATIONS */}
          <div className="flex-grow-1">

            <h5 className="fw-bold text-dark">
              {produit.nom}
            </h5>

            <p className="text-muted mb-1">
              {produit.description}
            </p>

            <p className="text-muted mb-1">
              Catégorie : {produit.categorie}
            </p>

            <p className="fw-bold mb-0">
              Prix : {produit.prix.toFixed(2)} $
            </p>

          </div>

          {/* STOCK */}
          <div>

            <label className="form-label fw-bold">
              Quantité en stock
            </label>

            <input
              type="number"
              className="form-control mb-2"
              min="0"
              step="1"
              value={stock}
              disabled={enregistrement}
              onChange={(e) => setStock(e.target.value)}
            />

            <button
              className="btn btn-dark w-100"
              disabled={
                enregistrement ||
                stock.trim() === "" ||
                Number(stock) < 0 ||
                !Number.isInteger(Number(stock))
              }
              onClick={enregistrer}
            >
              {enregistrement
                ? "Enregistrement..."
                : "Enregistrer"}
            </button>

          </div>

        </div>

        {erreur && (
          <div className="alert alert-danger mt-3 mb-0">
            {erreur}
          </div>
        )}

      </div>
    </div>
  );
}

export default CarteInventaire;
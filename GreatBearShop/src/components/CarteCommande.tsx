import type {
  Commande,
  Produit,
} from "../types/administrateur";

type CarteCommandeProps = {
  commande: Commande;
  produits: Produit[];
};

function CarteCommande({
  commande,
  produits,
}: CarteCommandeProps) {
  return (
    <div className="card mb-3">
      <div className="card-body">

        {/* IDENTIFIANT DE LA COMMANDE */}
        <h5 className="card-title fw-bold text-dark">
          Commande #{commande._id.slice(-6)}
        </h5>

        {/* DATE DE LA COMMANDE */}
        <p className="text-muted">
          Date de commande :{" "}
          {new Date(commande.dateAchat).toLocaleDateString("fr-CA")}
        </p>

        <hr />

        {/* PRODUITS DE LA COMMANDE */}
        {commande.achat.map((article, index) => {
          const produit = produits.find(
            (p) => p._id === article.produitId
          );

          return (
            <div
              key={index}
              className="d-flex align-items-center mb-3"
            >

              {/* IMAGE DU PRODUIT */}
              <div
                className="me-3 flex-shrink-0 rounded"
                style={{
                  width: "100px",
                  height: "100px",
                  backgroundColor: "#f3f3f3",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {produit?.images[0] ? (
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

              {/* INFORMATIONS DU PRODUIT */}
              <div>
                <h5 className="fw-bold text-dark">
                  {produit?.nom || "Produit indisponible"}
                </h5>

                <p className="card-text text-muted mb-1">
                  {produit?.description}
                </p>

                <p className="card-text text-muted mb-1">
                  Quantité commandée : {article.quantite}
                </p>

                <p className="card-text text-muted mb-1">
                  Prix unitaire : {article.prix.toFixed(2)} $
                </p>

                <p className="fw-bold mb-0">
                  Sous-total :{" "}
                  {(article.prix * article.quantite).toFixed(2)} $
                </p>
              </div>

            </div>
          );
        })}

        <hr />

        {/* STATUT DE LA COMMANDE */}
        <p className="mb-1">
          <strong>Statut :</strong> {commande.statut}
        </p>

        {/* PRIX AVANT TAXES */}
        <p className="mb-1">
          Prix avant taxes :{" "}
          {commande.prixTotalAvantTaxes.toFixed(2)} $
        </p>

        {/* PRIX TOTAL */}
        <p className="fw-bold mb-0">
          Total avec taxes :{" "}
          {commande.prixTotalApresTaxes.toFixed(2)} $
        </p>

      </div>
    </div>
  );
}

export default CarteCommande;
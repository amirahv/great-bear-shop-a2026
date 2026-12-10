import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import games from "../data/Jeux";

function JeuDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [ajoute, setAjoute] = useState(false);

    const jeu = games.find((g) => g.id === Number(id));

    if (!jeu) {
        return (
            <div className="container py-5">
                <h2>Jeu introuvable.</h2>
                <button className="btn btn-dark" onClick={() => navigate("/games")}>
                    Retour aux jeux
                </button>
            </div>
        );
    }

    const ajouterAuPanier = () => {
        const CLE_PANIER = "greatBearPanier";
        const panier = JSON.parse(localStorage.getItem(CLE_PANIER) || "[]");
        const produitId = `jeu-${jeu.id}`;

        const articleExistant = panier.find(
            (article: { produitId: string }) =>
                article.produitId === produitId
        );

        if (articleExistant) {
            articleExistant.quantite += 1;
            articleExistant.totalLigne =
                articleExistant.quantite * jeu.prix;
        } else {
            panier.push({
                produitId,
                nom: jeu.titre,
                images: [jeu.image],
                quantite: 1,
                prixUnitaire: jeu.prix,
                totalLigne: jeu.prix,
                disponible: true,
            });
        }

        localStorage.setItem(CLE_PANIER, JSON.stringify(panier));
        setAjoute(true);
    };

    return (
        <div style={{ backgroundColor: "#f8f5ef", minHeight: "70vh" }}>
            <div className="container py-5">
                <div className="row align-items-center g-5">
                    <div className="col-md-5 text-center">
                        <img
                            src={jeu.image}
                            alt={jeu.titre}
                            className="img-fluid"
                            style={{ maxHeight: "450px", objectFit: "contain" }}
                        />
                    </div>

                    <div className="col-md-7">
                        <p className="text-muted">{jeu.console}</p>
                        <h1 className="mb-3">{jeu.titre}</h1>
                        <h3 className="mb-4">{jeu.prix.toFixed(2)} $</h3>

                        <p><strong>Développeur :</strong> {jeu.developpeur}</p>
                        <p><strong>Éditeur :</strong> {jeu.editeur}</p>

                        {ajoute && (
                            <p className="text-success fw-bold">
                                Jeu ajouté au panier !
                            </p>
                        )}

                        <div className="d-flex flex-wrap gap-2 mt-4">
                            <button className="btn btn-dark" onClick={ajouterAuPanier}>
                                Ajouter au panier
                            </button>

                            <button
                                className="btn btn-outline-dark"
                                onClick={() => navigate("/games")}
                            >
                                ← Retour aux jeux
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default JeuDetails;
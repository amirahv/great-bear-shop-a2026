import type { Utilisateur } from "../types/administrateur";

type CarteUtilisateurProps = {
  utilisateur: Utilisateur;
};

function CarteUtilisateur({
  utilisateur,
}: CarteUtilisateurProps) {
  return (
    <div className="card mb-3">
      <div className="card-body">

        <h5 className="card-title fw-bold text-dark">
          {utilisateur.prenom} {utilisateur.nom}
        </h5>

        <p className="card-text text-muted mb-1">
          Identifiant : {utilisateur._id}
        </p>

        <p className="card-text text-muted mb-1">
          Courriel : {utilisateur.courriel}
        </p>

        <p className="card-text mb-0">
          Rôle : {utilisateur.role}
        </p>

      </div>
    </div>
  );
}

export default CarteUtilisateur;
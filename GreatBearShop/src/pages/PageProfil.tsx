/**
 * @returns L'affichage de la page d'un utilisateur
 *
 * @author Martin Ore Rodriguez
 */

// point d'acces au backend
const API_URL = import.meta.env.VITE_API_URL;

function Profil() {
  return (
    <div className="mx-4">
      <div className="card">
        <h5 className="card-header">Mon profil</h5>
        <div className="card-body">
          <h4 className="card-title">Prenom + Nom</h4>
          <p className="card-text">courriel de l'utilisateur</p>
        </div>
      </div>
    </div>
  );
}

export default Profil;

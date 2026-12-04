
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
} from "react-router";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "./index.css";

// MENU ET FOOTER
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

// PAGES
import HomePage from "./HomePage";
import Clothing from "./pages/Clothing";
import Maple from "./pages/Maple";
import PageInscription from "./pages/PageInscription";
import PagePanier from "./pages/PagePanier";
import PageLivres from "./pages/PageLivres";
import PageConnexion from "./pages/PageConnexion";
import Games from "./pages/Games";
import Administrateur from "./pages/Administrateur";
import ProductDetails from "./pages/ProductDetails";
import JeuDetails from "./pages/JeuDetails";
import PageProfil from "./pages/PageProfil";
import PageRetourPaiement from "./pages/PageRetourPaiement";

// STRUCTURE COMMUNE À TOUTES LES PAGES
function Layout() {
  return (
    <div className="shop-layout">
      <Navbar />

      <main className="shop-main">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

// ROUTES
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <HomePage />,
      },
      {
        path: "/clothing",
        element: <Clothing />,
      },
      {
        path: "/maple",
        element: <Maple />,
      },
      {
        path: "/livres",
        element: <PageLivres />,
      },
      {
        path: "/produit/:id",
        element: <ProductDetails />,
      },
      {
        path: "/jeu/:id",
        element: <JeuDetails />,
      },
      {
        path: "/connexion",
        element: <PageConnexion />,
      },
      {
        path: "/inscription",
        element: <PageInscription />,
      },
      {
        path: "/panier",
        element: <PagePanier />,
      },
      {
        path: "/games",
        element: <Games />,
      },
      {
        path: "/administrateur",
        element: <Administrateur />,
      },
      {
        path: "/profil",
        element: <PageProfil />,
      },
      {
        path: "/paiement/retour",
        element: <PageRetourPaiement />,
      },
    ],
  },
]);

// DÉMARRAGE DE L'APPLICATION
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);

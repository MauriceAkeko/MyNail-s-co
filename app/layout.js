import { Fraunces, Jost } from "next/font/google";
import "./globals.css";

const titre = Fraunces({ subsets: ["latin"], variable: "--titre", style: ["normal", "italic"] });
const texte = Jost({ subsets: ["latin"], variable: "--texte" });

export const metadata = {
  title: "MyNail’s&co | Nails, bijoux et box cadeaux à Abidjan",
  description: "Box cadeaux, bracelets et accessoires, chaque pièce est unique. Livraison à Abidjan et Grand-Bassam. Paiement Wave, Orange Money ou à la livraison.",
};

export default function Layout({ children }) {
  return (
    <html lang="fr" className={`${titre.variable} ${texte.variable}`}>
      <body>{children}</body>
    </html>
  );
}

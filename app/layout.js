import { Marcellus, Jost } from "next/font/google";
import "./globals.css";

const titre = Marcellus({ subsets: ["latin"], weight: "400", variable: "--titre" });
const texte = Jost({ subsets: ["latin"], variable: "--texte" });

export const metadata = {
  title: "MyNail’s&co | Nails et accessoires à Riviera 2",
  description: "Press on nails, gloss, cils, parfums et bijoux. Livraison, paiement Wave et Orange Money.",
};

export default function Layout({ children }) {
  return (
    <html lang="fr" className={`${titre.variable} ${texte.variable}`}>
      <body>{children}</body>
    </html>
  );
}

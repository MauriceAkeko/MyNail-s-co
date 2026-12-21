import Shop from "@/components/Shop";
import boutique from "@/data/boutique.json";

export default function Page() {
  return (
    <>
      <header>
        <img src="/logo.webp" alt="MyNail’s&co, nails et accessoires" />
        <p>{boutique.lieu}, Abidjan. {boutique.livraison}.</p>
      </header>
      <Shop />
      <footer>
        <p>{boutique.nom}, {boutique.lieu}</p>
        <p>{boutique.horaires}</p>
        <p>Commandes : {boutique.telephones.join(" / ")}</p>
      </footer>
    </>
  );
}

import { FaArrowRight, FaBagShopping, FaWhatsapp, FaTruckFast, FaLocationDot, FaClock, FaPhone, FaTiktok, FaMoneyBillWave, FaLock } from "react-icons/fa6";
import boutique from "@/data/boutique.json";
import Reveal from "./Reveal";

const etapes = [
  [FaBagShopping, "Tu choisis", "Ajoute tes coups de cœur au panier. Chaque pièce est unique."],
  [FaWhatsapp, "Tu envoies", "Ta commande arrive sur notre WhatsApp, avec les photos."],
  [FaTruckFast, "Tu reçois", "On confirme, puis on livre. Tu paies avant ou à la livraison."],
];

export default function Infos() {
  return (
    <>
      <Reveal as="section" id="commande" className="bloc">
        <h2 className="geant">Comment ça marche</h2>
        <ol className="etapes">
          {etapes.map(([Icone, titre, texte], i) => (
            <li key={titre}><span className="num">0{i + 1}</span><Icone aria-hidden="true" /><h3>{titre}</h3><p>{texte}</p></li>
          ))}
        </ol>
      </Reveal>

      <Reveal as="section" id="livraison" className="bloc">
        <h2 className="geant">Livraison &amp; paiement</h2>
        <div className="couleurs">
          <div className="c-rose"><FaTruckFast aria-hidden="true" /><h3>Abidjan</h3><p>Notre livreur passe généralement l’après-midi.</p></div>
          <div className="c-lime"><FaTruckFast aria-hidden="true" /><h3>Grand-Bassam</h3><p>Livraison le lendemain par Yango.</p></div>
          <div className="c-prune"><FaMoneyBillWave aria-hidden="true" /><h3>Paiement</h3><p>Wave, Orange Money, ou à la livraison. Les frais de livraison sont confirmés sur WhatsApp.</p></div>
        </div>
      </Reveal>

      <Reveal as="section" id="contact" className="bloc contact-bloc">
        <a className="geant lien" href={`https://wa.me/${boutique.whatsapp}`}>On se parle ? <FaArrowRight aria-hidden="true" /></a>
        <ul className="contact">
          <li><FaLocationDot aria-hidden="true" /> {boutique.lieu}, Abidjan</li>
          <li><FaClock aria-hidden="true" /> {boutique.horaires}</li>
          {boutique.telephones.map((t) => <li key={t}><FaPhone aria-hidden="true" /> <a href={`tel:+225${t.replaceAll(" ", "")}`}>{t}</a></li>)}
          <li><FaTiktok aria-hidden="true" /> <a href={boutique.tiktok} target="_blank" rel="noreferrer">@mynails_co</a></li>
        </ul>
      </Reveal>

      <footer>
        <p className="mot" aria-hidden="true">MyNail’s&amp;co</p>
        <small>© {new Date().getFullYear()} {boutique.nom}. Nails et accessoires.</small>
        <a className="vendeuse" href="/admin"><FaLock aria-hidden="true" /> Espace vendeuse</a>
      </footer>
    </>
  );
}
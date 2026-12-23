"use client";
import { useRef, useState } from "react";
import { FaArrowRight, FaBagShopping, FaWhatsapp, FaLocationCrosshairs, FaXmark, FaCopy, FaCheck } from "react-icons/fa6";
import { useArticles, photoUrl } from "@/lib/articles";
import boutique from "@/data/boutique.json";
import Rail from "./Rail";
import Reveal from "./Reveal";

const fcfa = (n) => n.toLocaleString("fr-FR") + " F";
const communes = ["Cocody", "Abobo", "Adjamé", "Anyama", "Attécoubé", "Bingerville", "Koumassi", "Marcory", "Plateau", "Port-Bouët", "Songon", "Treichville", "Yopougon", "Grand-Bassam"];

export default function Boutique() {
  const [articles] = useArticles();
  const [cat, setCat] = useState("Tout");
  const [panier, setPanier] = useState({});
  const [f, setF] = useState({ nom: "", tel: "", commune: "", adresse: "", note: "", quand: "livraison", paiement: "Wave" });
  const [position, setPosition] = useState("");
  const [etat, setEtat] = useState("");
  const [copie, setCopie] = useState(false);
  const volet = useRef(null);

  const liste = articles || [];
  const categories = ["Tout", ...new Set(liste.map((a) => a.categorie))];
  const visibles = liste.filter((a) => cat === "Tout" || a.categorie === cat).sort((x, y) => Boolean(x.vendu) - Boolean(y.vendu));
  const lignes = Object.values(panier);
  const total = lignes.reduce((s, a) => s + a.prix, 0);
  const moyen = boutique.paiements.find((p) => p.nom === f.paiement);
  const avant = f.quand === "avant";
  const bassam = f.commune === "Grand-Bassam";

  const ajouter = (a) => setPanier((p) => ({ ...p, [a.id]: a }));
  const retirer = (id) => setPanier(({ [id]: _, ...reste }) => reste);
  const champ = (cle) => ({ value: f[cle], onChange: (e) => { setF({ ...f, [cle]: e.target.value }); setCopie(false); } });

  const incline = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--rx", `${(-((e.clientY - r.top) / r.height - 0.5) * 9).toFixed(1)}deg`);
    e.currentTarget.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 9).toFixed(1)}deg`);
  };
  const redresse = (e) => { e.currentTarget.style.setProperty("--rx", "0deg"); e.currentTarget.style.setProperty("--ry", "0deg"); };
  const vedettes = liste.filter((a) => !a.vendu).slice(0, 3);

  function localiser() {
    const echec = "Position indisponible. Autorisez la localisation ou décrivez le lieu ci-dessous.";
    if (!navigator.geolocation) return setEtat(echec);
    setEtat("Recherche de votre position…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setPosition(`https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`); setEtat(""); },
      () => setEtat(echec),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  function commander(e) {
    e.preventDefault();
    const message = [
      `Bonjour ${boutique.nom}, voici ma commande :`, "",
      ...lignes.flatMap((a) => [`• ${a.nom} [${a.ref}] : ${fcfa(a.prix)}`, `  Photo : ${window.location.origin}${photoUrl(a)}`]),
      `Total articles : ${fcfa(total)} (hors livraison)`, "",
      `Nom : ${f.nom}`, `Téléphone : ${f.tel}`,
      `Livraison : ${[f.commune, f.adresse].filter(Boolean).join(", ")}`,
      ...(position ? [`Position : ${position}`] : []),
      ...(f.note ? [`Note : ${f.note}`] : []), "",
      avant ? `Paiement avant livraison par ${f.paiement}. J’envoie la capture ici.` : "Paiement à la livraison.",
    ].join("\n");
    window.location.href = `https://wa.me/${boutique.whatsapp}?text=${encodeURIComponent(message)}`;
  }

  const choix = (cle, valeur, titre, detail) => (
    <label className="choix">
      <input type="radio" name={cle} value={valeur} checked={f[cle] === valeur} onChange={() => { setF({ ...f, [cle]: valeur }); setCopie(false); }} />
      <span><strong>{titre}</strong>{detail && <small>{detail}</small>}</span>
    </label>
  );

  return (
    <>
      <header className="haut">
        <a href="#" className="marque"><img src="/logo.webp" alt="" />MyNail’s&amp;co</a>
        <nav aria-label="Navigation">
          <a href="#boutique">Boutique</a><a href="#commande">Commander</a><a href="#livraison">Livraison</a><a href="#contact">Contact</a>
        </nav>
        <button className="panier-bt" onClick={() => volet.current.showModal()} aria-label={`Panier, ${lignes.length} article${lignes.length > 1 ? "s" : ""}`}>
          <FaBagShopping /><span>{lignes.length}</span>
        </button>
      </header>

      <section className="hero">
        <div className="hero-texte">
          <p className="etiq">Nails &amp; accessoires · Riviera 2, Abidjan</p>
          <h1>MyNail’s<em>&amp;co</em></h1>
          <p className="accroche">Box cadeaux, bracelets et petits trésors. <strong>Chaque pièce est unique</strong> : quand elle part, elle ne revient pas.</p>
          <a className="bouton grand" href="#boutique">Découvrir la boutique <FaArrowRight /></a>
        </div>
        <div className="hero-photos" aria-hidden="true">
          {vedettes.map((v, i) => <img key={v.id} className={`flotte f${i + 1}`} src={photoUrl(v)} alt="" />)}
          <svg className="sceau" viewBox="0 0 120 120">
            <defs><path id="rond" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
            <text fontSize="10" fontWeight="700" letterSpacing="1"><textPath href="#rond" textLength="272" lengthAdjust="spacing">PIÈCE UNIQUE ✦ LIVRAISON ABIDJAN ✦ </textPath></text>
            <text x="60" y="70" textAnchor="middle" fontSize="26">✿</text>
          </svg>
        </div>
      </section>

      <div className="bandeau" aria-hidden="true">
        <div>{[0, 1].map((i) => <span key={i}>Box cadeaux ✦ Bracelets ✦ Pièces uniques ✦ Livraison à Abidjan ✦ Wave &amp; Orange Money ✦ </span>)}</div>
      </div>

      {articles && <Rail articles={liste} ajouter={ajouter} dansPanier={(id) => id in panier} />}

      <main id="boutique">
        <Reveal>
          <h2 className="geant">La boutique</h2>
          <p className="sous">{liste.filter((a) => !a.vendu).length} pièces disponibles</p>
        </Reveal>
        <div className="filtres">
          {categories.map((c) => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        {!articles && <p className="vide">Chargement…</p>}
        {articles && !visibles.length && <p className="vide">Bientôt de nouveaux articles.</p>}
        <section className="grille">
          {visibles.map((a) => (
            <article key={a.id} className={`carte${a.vendu ? " indispo" : ""}`} onPointerMove={incline} onPointerLeave={redresse}>
              <div className="photo">
                <img src={photoUrl(a)} alt={a.nom} loading="lazy" />
                {a.vendu ? <span className="tampon">Vendu</span> : <span className="prix-tag">{fcfa(a.prix)}</span>}
              </div>
              <small className="ref">Réf. {a.ref} · {a.categorie}</small>
              <h3>{a.nom}</h3>
              <p className="desc">{a.description}</p>
              {!a.vendu && (
                <button className="bouton" disabled={a.id in panier} onClick={() => ajouter(a)}>
                  {a.id in panier ? <><FaCheck /> Dans le panier</> : <><FaBagShopping /> Ajouter</>}
                </button>
              )}
            </article>
          ))}
        </section>
      </main>

      <dialog id="panier" ref={volet} aria-label="Panier" onClick={(e) => e.target === volet.current && volet.current.close()}>
        <div className="contenu">
          <div className="ligne">
            <h2>Votre panier</h2>
            <button className="fermer" onClick={() => volet.current.close()}><FaXmark /> Fermer</button>
          </div>
          {!lignes.length ? <p>Ajoutez un article pour commander.</p> : (
            <>
              {lignes.map((a) => (
                <div className="ligne" key={a.id}>
                  <span className="nom"><img className="mini" src={photoUrl(a)} alt="" />{a.nom}</span>
                  <button className="fermer" onClick={() => retirer(a.id)}>Retirer</button>
                </div>
              ))}
              <p><strong>Total : {fcfa(total)}</strong> (livraison à confirmer)</p>
              <form onSubmit={commander}>
                <h3>Livraison</h3>
                <input required placeholder="Votre nom" autoComplete="name" {...champ("nom")} />
                <input required type="tel" placeholder="Votre numéro" autoComplete="tel" {...champ("tel")} />
                <select required aria-label="Commune" {...champ("commune")}>
                  <option value="">Choisissez votre commune</option>
                  {communes.map((c) => <option key={c}>{c}</option>)}
                </select>
                {f.commune && <p className="info">{bassam ? "Livraison le lendemain par Yango." : "Notre livreur passe généralement l’après-midi."} Les frais vous seront confirmés sur WhatsApp.</p>}
                {position ? (
                  <div className="info">
                    <p>Position ajoutée. <a href={position} target="_blank" rel="noreferrer">Vérifier sur la carte</a></p>
                    <button type="button" className="fermer" onClick={() => setPosition("")}>Retirer la position</button>
                  </div>
                ) : (
                  <button type="button" className="fermer" onClick={localiser}><FaLocationCrosshairs /> Ajouter ma position (si je suis au lieu de livraison)</button>
                )}
                {etat && <p role="status">{etat}</p>}
                <input required={!position} placeholder={position ? "Repère (facultatif)" : "Quartier et repère"} {...champ("adresse")} />
                <textarea placeholder="Une précision ? (facultatif)" {...champ("note")} />
                <h3>Paiement</h3>
                {choix("quand", "livraison", "À la livraison", "Vous payez quand vous recevez.")}
                {choix("quand", "avant", "Avant la livraison", "Par Wave ou Orange Money.")}
                {avant && (
                  <div className="info">
                    <div className="moyens">{boutique.paiements.map((p) => <div key={p.nom}>{choix("paiement", p.nom, p.nom)}</div>)}</div>
                    <p>Envoyez <strong>{fcfa(total)}</strong> au <strong>{moyen.numero}</strong></p>
                    <button type="button" className="fermer" onClick={() => navigator.clipboard?.writeText(moyen.numero.replaceAll(" ", "")).then(() => setCopie(true), () => {})}>
                      <FaCopy /> {copie ? "Numéro copié" : "Copier le numéro"}
                    </button>
                    <p>Joignez ensuite la capture du paiement sur WhatsApp.</p>
                  </div>
                )}
                <button className="bouton"><FaWhatsapp /> Commander sur WhatsApp</button>
              </form>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}

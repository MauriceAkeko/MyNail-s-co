"use client";
import { useRef, useState } from "react";
import articles from "@/data/articles.json";
import boutique from "@/data/boutique.json";
import vendus from "@/data/vendus.json";

const estVendu = (a) => Boolean(a.vendu) || vendus.includes(a.ref);

const fcfa = (n) => n.toLocaleString("fr-FR") + " F";
const communes = ["Cocody", "Abobo", "Adjamé", "Anyama", "Attécoubé", "Bingerville", "Koumassi", "Marcory", "Plateau", "Port-Bouët", "Songon", "Treichville", "Yopougon", "Grand-Bassam"];
const categories = ["Tout", ...new Set(articles.map((a) => a.categorie))];

function Article({ a, ajouter, dansPanier }) {
  const [o, setO] = useState(0);
  const [t, setT] = useState("S");
  const [img, setImg] = useState(0);
  const opt = a.options[o];
  const ligne = `${a.nom}${a.options.length > 1 ? `, ${opt.nom}` : ""}${a.tailles ? `, taille ${t}` : ""}`;
  return (
    <article className={estVendu(a) ? "indispo" : undefined}>
      <button className="photo" onClick={() => setImg((img + 1) % a.images.length)} aria-label={`Photo suivante : ${a.nom}`}>
        <img src={a.images[img]} alt={a.nom} loading="lazy" />
      </button>
      <small className="ref">Réf. {a.ref}</small>
      <h2>{a.nom}</h2>
      <p>{a.description}</p>
      {a.options.length > 1 && (
        <select aria-label="Choix" value={o} onChange={(e) => setO(+e.target.value)}>
          {a.options.map((x, i) => <option key={x.nom} value={i}>{x.nom}</option>)}
        </select>
      )}
      {a.tailles && (
        <select aria-label="Taille" value={t} onChange={(e) => setT(e.target.value)}>
          {a.tailles.map((x) => <option key={x} value={x}>Taille {x}</option>)}
        </select>
      )}
      <div className="ligne">
        {estVendu(a) ? (
          <>
            <strong>{fcfa(opt.prix)}</strong>
            <span className="vendu">Vendu</span>
          </>
        ) : opt.prix == null ? (
          <>
            <strong>Prix à confirmer</strong>
            <a className="bouton" href={`https://wa.me/${boutique.whatsapp}?text=${encodeURIComponent(`Bonjour, quel est le prix de : ${a.nom} [${a.ref}] ?`)}`}>Demander le prix</a>
          </>
        ) : (
          <>
            <strong>{fcfa(opt.prix)}</strong>
            <button className="bouton" disabled={dansPanier(ligne)} onClick={() => ajouter(ligne, opt.prix, a.images[0], a.ref)}>
              {dansPanier(ligne) ? "Dans le panier" : "Ajouter"}
            </button>
          </>
        )}
      </div>
    </article>
  );
}

export default function Shop() {
  const [cat, setCat] = useState("Tout");
  const [panier, setPanier] = useState({});
  const volet = useRef(null);
  const [f, setF] = useState({ nom: "", tel: "", commune: "", adresse: "", note: "", quand: "livraison", paiement: "Wave" });

  const lignes = Object.entries(panier);
  const total = lignes.reduce((s, [, l]) => s + l.prix * l.qte, 0);
  const nombre = lignes.reduce((s, [, l]) => s + l.qte, 0);
  const moyen = boutique.paiements.find((p) => p.nom === f.paiement);

  const [copie, setCopie] = useState(false);
  const [position, setPosition] = useState("");
  const [etat, setEtat] = useState("");

  function localiser() {
    const echec = "Position indisponible. Autorisez la localisation ou décrivez le lieu ci-dessous.";
    if (!navigator.geolocation) return setEtat(echec);
    setEtat("Recherche de votre position…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setPosition(`https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`);
        setEtat("");
      },
      () => setEtat(echec),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }

  const bassam = f.commune === "Grand-Bassam";
  const livraison = bassam ? "Livraison le lendemain par Yango." : "Notre livreur passe généralement l’après-midi.";
  const avant = f.quand === "avant";

  const copier = () =>
    navigator.clipboard?.writeText(moyen.numero.replaceAll(" ", "")).then(() => setCopie(true), () => {});

  const choix = (cle, valeur, titre, detail) => (
    <label className="choix">
      <input type="radio" name={cle} value={valeur} checked={f[cle] === valeur} onChange={() => { setF({ ...f, [cle]: valeur }); setCopie(false); }} />
      <span><strong>{titre}</strong>{detail && <small>{detail}</small>}</span>
    </label>
  );

  const changer = (nom, prix, d, image, ref) =>
    setPanier((p) => {
      const qte = Math.min(1, (p[nom]?.qte || 0) + d);
      const suite = { ...p, [nom]: { prix, qte, image, ref } };
      if (qte <= 0) delete suite[nom];
      return suite;
    });

  const champ = (cle) => ({ value: f[cle], onChange: (e) => setF({ ...f, [cle]: e.target.value }) });

  function commander(e) {
    e.preventDefault();
    const message = [
      `Bonjour ${boutique.nom}, voici ma commande :`,
      "",
      ...lignes.flatMap(([n, l]) => [
        `• ${l.qte} x ${n} [${l.ref}] : ${fcfa(l.prix * l.qte)}`,
        `  Photo : ${window.location.origin}${l.image}`,
      ]),
      `Total articles : ${fcfa(total)} (hors livraison)`,
      "",
      `Nom : ${f.nom}`,
      `Téléphone : ${f.tel}`,
      `Livraison : ${[f.commune, f.adresse].filter(Boolean).join(", ")}`,
      ...(position ? [`Position : ${position}`] : []),
      ...(f.note ? [`Note : ${f.note}`] : []),
      "",
      avant ? `Paiement avant livraison par ${f.paiement}. J’envoie la capture ici.` : "Paiement à la livraison.",
    ].filter((x) => x !== false).filter((x, i, t) => x !== "" || t[i - 1] !== "").join("\n");
    window.location.href = `https://wa.me/${boutique.whatsapp}?text=${encodeURIComponent(message)}`;
  }

  return (
    <main>
      <nav>
        {categories.map((c) => (
          <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>
        ))}
      </nav>
      <section className="grille">
        {articles.filter((a) => cat === "Tout" || a.categorie === cat).sort((x, y) => estVendu(x) - estVendu(y)).map((a) => (
          <Article key={a.id} a={a} ajouter={(n, p, i, r) => changer(n, p, 1, i, r)} dansPanier={(n) => n in panier} />
        ))}
      </section>

      <dialog id="panier" ref={volet} aria-label="Panier" onClick={(e) => e.target === volet.current && volet.current.close()}>
        <div className="contenu">
        <div className="ligne">
          <h2>Votre panier</h2>
          <button className="fermer" onClick={() => volet.current.close()}>Fermer</button>
        </div>
        {!lignes.length ? <p>Ajoutez un article pour commander.</p> : (
          <>
            {lignes.map(([n, l]) => (
              <div className="ligne" key={n}>
                <span className="nom"><img className="mini" src={l.image} alt="" />{n}</span>
                <button className="fermer" onClick={() => changer(n, l.prix, -1, l.image, l.ref)}>Retirer</button>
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
              {f.commune && <p className="info">{livraison} Les frais vous seront confirmés sur WhatsApp.</p>}
              {position ? (
                <div className="info">
                  <p>Position ajoutée. <a href={position} target="_blank" rel="noreferrer">Vérifier sur la carte</a></p>
                  <button type="button" className="fermer" onClick={() => setPosition("")}>Retirer la position</button>
                </div>
              ) : (
                <button type="button" className="fermer" onClick={localiser}>Ajouter ma position (si je suis au lieu de livraison)</button>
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
                  <button type="button" className="fermer" onClick={copier}>{copie ? "Numéro copié" : "Copier le numéro"}</button>
                  <p>Joignez ensuite la capture du paiement sur WhatsApp.</p>
                </div>
              )}
              <button className="bouton">Commander sur WhatsApp</button>
            </form>
          </>
        )}
        </div>
      </dialog>
      <button className="flottant" onClick={() => volet.current.showModal()}>
        Panier ({nombre}){nombre > 0 && ` : ${fcfa(total)}`}
      </button>
    </main>
  );
}

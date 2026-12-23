"use client";
import { useState } from "react";
import { FaBagShopping, FaCheck } from "react-icons/fa6";
import { photoUrl } from "@/lib/articles";

const fcfa = (n) => n.toLocaleString("fr-FR") + " F";

// Les coups de cœur sont suspendus à une barre dorée, comme sur un portant.
export default function Rail({ articles, ajouter, dansPanier }) {
  const [sel, setSel] = useState(0);
  const pendus = articles.filter((a) => !a.vendu).slice(0, 7);
  const a = pendus[sel] || pendus[0];
  if (!a) return null;
  return (
    <section className="rail" aria-label="Coups de cœur">
      <h2 className="geant">Les coups de cœur</h2>
      <p className="sous">Touchez une pièce pour la décrocher.</p>
      <div className="barre" aria-hidden="true" />
      <div className="pendus">
        {pendus.map((p, i) => (
          <button key={p.id} className="pendu" aria-pressed={i === sel} aria-label={p.nom}
            style={{ "--d": `${i * -0.7}s` }} onClick={() => setSel(i)}>
            <img src={photoUrl(p)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <div className="detail" aria-live="polite">
        <small>Réf. {a.ref} · {a.categorie}</small>
        <h3>{a.nom}</h3>
        <p>{a.description}</p>
        <div className="ligne">
          <strong className="prix">{fcfa(a.prix)}</strong>
          <button className="bouton" disabled={dansPanier(a.id)} onClick={() => ajouter(a)}>
            {dansPanier(a.id) ? <><FaCheck /> Dans le panier</> : <><FaBagShopping /> Ajouter</>}
          </button>
        </div>
      </div>
    </section>
  );
}

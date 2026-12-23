"use client";
import { useState } from "react";
import { FaBagShopping, FaCheck } from "react-icons/fa6";
import { photoUrl } from "@/lib/articles";

const fcfa = (n) => n.toLocaleString("fr-FR") + " F";

function Fleur({ x, y, s, r }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-9" rx="6" ry="10" fill="#f7b6c8" opacity=".9" transform={`rotate(${a})`} />
      ))}
      <circle r="3" fill="#e8c27a" />
    </g>
  );
}

export default function Vitrine({ articles, ajouter, dansPanier }) {
  const [sel, setSel] = useState(0);
  const vedettes = articles.filter((a) => !a.vendu).slice(0, 5);
  const a = vedettes[sel] || vedettes[0];
  return (
    <section className="scene" aria-label="Vitrine">
      <div className="rideau g" /><div className="rideau d" />
      <svg className="fleurs" viewBox="0 0 400 60" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
        {[[20, 14, 1.2, 10], [70, 30, .8, 40], [130, 12, 1, 80], [200, 28, .9, 20], [270, 10, 1.1, 60], [330, 30, .8, 15], [380, 14, 1.2, 70]].map(([x, y, s, r]) => <Fleur key={x} x={x} y={y} s={s} r={r} />)}
      </svg>
      <p className="surtitre">Nails &amp; accessoires, Riviera 2</p>
      <h1>Choisis ton coup de cœur</h1>
      {a && (
        <>
          <div className="niches">
            {vedettes.map((v, i) => (
              <button key={v.id} className="niche" aria-pressed={i === sel} aria-label={v.nom} onClick={() => setSel(i)}>
                <img src={photoUrl(v)} alt="" />
              </button>
            ))}
          </div>
          <div className="sol" />
          <div className="detail" aria-live="polite">
            <small>Réf. {a.ref}</small>
            <h2>{a.nom}</h2>
            <p>{a.description}</p>
            <div className="ligne">
              <strong>{fcfa(a.prix)}</strong>
              <button className="bouton" disabled={dansPanier(a.id)} onClick={() => ajouter(a)}>
                {dansPanier(a.id) ? <><FaCheck /> Dans le panier</> : <><FaBagShopping /> Ajouter</>}
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

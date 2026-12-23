"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, setPersistence, browserSessionPersistence } from "firebase/auth";
import { doc, setDoc, updateDoc, deleteDoc } from "firebase/firestore";
import { FaLock, FaPen, FaTrash, FaPlus, FaArrowRightFromBracket, FaEye, FaEyeSlash } from "react-icons/fa6";
import seed from "@/data/articles.json";
import { auth, db, configured } from "@/lib/firebase";
import { useArticles, photoUrl } from "@/lib/articles";
import { compresser } from "@/lib/image";

const vide = { nom: "", categorie: "", prix: "", description: "", vendu: false };
const fcfa = (n) => n.toLocaleString("fr-FR") + " F";
const erreur = (e) => (e?.code === "permission-denied" ? "Ce compte n’a pas le droit de modifier le site." : e?.message === "Photo trop lourde" ? "Photo trop lourde, choisissez-en une autre." : "Une erreur est survenue. Réessayez.");

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const [id, setId] = useState({ mail: "", mdp: "" });
  const [err, setErr] = useState("");
  const [articles, charger] = useArticles();
  const [f, setF] = useState(vide);
  const [edition, setEdition] = useState(null);
  const [fichier, setFichier] = useState(null);
  const [apercu, setApercu] = useState("");
  const [msg, setMsg] = useState("");
  const [occupe, setOccupe] = useState(false);

  useEffect(() => (configured ? onAuthStateChanged(auth(), setUser) : setUser(null)), []);
  useEffect(() => () => apercu && URL.revokeObjectURL(apercu), [apercu]);

  async function connecter(e) {
    e.preventDefault(); setErr("");
    try {
      await setPersistence(auth(), browserSessionPersistence); // déconnexion à la fermeture du navigateur
      await signInWithEmailAndPassword(auth(), id.mail.trim(), id.mdp);
    } catch { setErr("Identifiants incorrects."); }
  }

  const liste = articles || [];
  const categories = [...new Set(liste.map((a) => a.categorie))];
  const prochaineRef = () => "B" + String(Math.max(0, ...liste.map((a) => +(/^B(\d+)$/.exec(a.ref)?.[1] || 0))) + 1).padStart(2, "0");
  const choisir = (a) => { setEdition(a); setF({ nom: a.nom, categorie: a.categorie, prix: String(a.prix), description: a.description, vendu: Boolean(a.vendu) }); setFichier(null); setApercu(""); setMsg(""); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const annuler = () => { setEdition(null); setF(vide); setFichier(null); setApercu(""); };

  async function agir(action, ok) {
    setOccupe(true); setMsg("");
    try { await action(); await charger(); setMsg(ok); } catch (e) { setMsg(erreur(e)); }
    setOccupe(false);
  }

  const enregistrer = (e) => {
    e.preventDefault();
    if (!edition && !fichier) return setMsg("Ajoutez une photo.");
    agir(async () => {
      const ref = edition ? edition.id : prochaineRef();
      const maj = Date.now();
      if (fichier) await setDoc(doc(db(), "photos", ref), { ...(await compresser(fichier)), maj });
      const ordre = edition ? edition.ordre ?? 0 : Math.min(0, ...liste.map((a) => a.ordre ?? 0)) - 1;
      const c = f.categorie.trim();
      await setDoc(doc(db(), "articles", ref), {
        ref, nom: f.nom.trim(), categorie: c.charAt(0).toUpperCase() + c.slice(1), prix: Number(f.prix),
        description: f.description.trim(), vendu: f.vendu, maj: fichier ? maj : edition?.maj || maj, ordre,
      });
      annuler();
    }, "Article enregistré.");
  };

  const basculer = (a) => agir(() => updateDoc(doc(db(), "articles", a.id), { vendu: !a.vendu }), a.vendu ? "Article remis en vente." : "Article marqué vendu.");
  const supprimer = (a) => window.confirm(`Supprimer « ${a.nom} » définitivement ?`) && agir(async () => {
    await deleteDoc(doc(db(), "articles", a.id)); await deleteDoc(doc(db(), "photos", a.id));
  }, "Article supprimé.");

  const importer = () => agir(async () => {
    for (const [i, s] of seed.entries()) {
      setMsg(`Import ${i + 1}/${seed.length}…`);
      const maj = Date.now();
      await setDoc(doc(db(), "photos", s.id), { ...(await compresser(await (await fetch(s.photo)).blob())), maj });
      await setDoc(doc(db(), "articles", s.id), { ref: s.ref, nom: s.nom, categorie: s.categorie, prix: s.prix, description: s.description, vendu: false, maj, ordre: i });
    }
  }, "Articles importés.");

  if (!configured) return <main className="admin"><p>Firebase n’est pas configuré. Renseignez les variables NEXT_PUBLIC_FIREBASE_* puis redéployez.</p></main>;
  if (user === undefined) return <main className="admin"><p>Chargement…</p></main>;

  if (!user) return (
    <main className="admin">
      <form className="connexion" onSubmit={connecter}>
        <h1><FaLock /> Espace vendeuse</h1>
        <input required type="email" placeholder="E-mail" autoComplete="username" value={id.mail} onChange={(e) => setId({ ...id, mail: e.target.value })} />
        <input required type="password" placeholder="Mot de passe" autoComplete="current-password" value={id.mdp} onChange={(e) => setId({ ...id, mdp: e.target.value })} />
        {err && <p role="alert" className="erreur">{err}</p>}
        <button className="bouton">Se connecter</button>
      </form>
    </main>
  );

  return (
    <main className="admin">
      <div className="ligne">
        <h1>Gestion des articles</h1>
        <button className="fermer" onClick={() => signOut(auth())}><FaArrowRightFromBracket /> Déconnexion</button>
      </div>
      {msg && <p role="status" className="info">{msg}</p>}

      <form className="formulaire" onSubmit={enregistrer}>
        <h2>{edition ? `Modifier ${edition.ref}` : "Nouvel article"}</h2>
        <input required maxLength={120} placeholder="Nom de l’article" value={f.nom} onChange={(e) => setF({ ...f, nom: e.target.value })} />
        <input required maxLength={40} list="cats" placeholder="Catégorie (choisissez ou écrivez-en une)" value={f.categorie} onChange={(e) => setF({ ...f, categorie: e.target.value })} />
        <datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        <input required type="number" min="0" step="500" inputMode="numeric" placeholder="Prix en F CFA" value={f.prix} onChange={(e) => setF({ ...f, prix: e.target.value })} />
        <textarea maxLength={600} placeholder="Description" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        <label className="fichier">Photo {edition && "(laisser vide pour garder l’actuelle)"}
          <input type="file" accept="image/*" onChange={(e) => { const x = e.target.files[0]; setFichier(x || null); setApercu(x ? URL.createObjectURL(x) : ""); }} />
        </label>
        {(apercu || edition) && <img className="apercu" src={apercu || photoUrl(edition)} alt="Aperçu" />}
        <label className="choix"><input type="checkbox" checked={f.vendu} onChange={(e) => setF({ ...f, vendu: e.target.checked })} /> <span><strong>Article vendu</strong></span></label>
        <div className="ligne">
          <button className="bouton" disabled={occupe}><FaPlus /> {occupe ? "Patientez…" : edition ? "Enregistrer" : "Ajouter"}</button>
          {edition && <button type="button" className="fermer" onClick={annuler}>Annuler</button>}
        </div>
      </form>

      {articles && !articles.length && (
        <div className="info"><p>Aucun article en ligne. Importez les articles de départ une seule fois.</p>
          <button className="bouton" disabled={occupe} onClick={importer}>Importer les {seed.length} articles</button></div>
      )}

      <ul className="liste-admin">
        {liste.map((a) => (
          <li key={a.id} className={a.vendu ? "indispo" : undefined}>
            <img src={photoUrl(a)} alt="" />
            <div><strong>{a.ref} · {a.nom}</strong><small>{a.categorie} · {fcfa(a.prix)}{a.vendu ? " · VENDU" : ""}</small></div>
            <div className="actions">
              <button aria-label="Modifier" onClick={() => choisir(a)}><FaPen /></button>
              <button aria-label={a.vendu ? "Remettre en vente" : "Marquer vendu"} disabled={occupe} onClick={() => basculer(a)}>{a.vendu ? <FaEye /> : <FaEyeSlash />}</button>
              <button aria-label="Supprimer" disabled={occupe} onClick={() => supprimer(a)}><FaTrash /></button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

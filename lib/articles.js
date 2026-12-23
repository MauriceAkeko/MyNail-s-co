"use client";
import { useCallback, useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import seed from "@/data/articles.json";
import { configured, db } from "./firebase";

export const photoUrl = (a) => a.photo || `/photo/${a.id}?v=${a.maj || 0}`;
const trier = (l) => [...l].sort((x, y) => (x.ordre ?? 0) - (y.ordre ?? 0));

// null = chargement. Sans Firebase (ou en cas d'erreur), on affiche les articles de départ.
export function useArticles() {
  const [articles, setArticles] = useState(null);
  const charger = useCallback(async () => {
    if (!configured) return setArticles(trier(seed));
    try {
      const s = await getDocs(collection(db(), "articles"));
      setArticles(trier(s.docs.map((d) => ({ id: d.id, ...d.data() }))));
    } catch {
      setArticles(trier(seed));
    }
  }, []);
  useEffect(() => { charger(); }, [charger]);
  return [articles, charger];
}

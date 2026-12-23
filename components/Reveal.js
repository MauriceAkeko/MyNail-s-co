"use client";
import { useEffect, useRef } from "react";

// Fait apparaître le bloc en douceur quand il entre à l'écran.
export default function Reveal({ as: Tag = "div", className = "", children, ...reste }) {
  const ref = useRef(null);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { e.target.classList.add("vu"); o.disconnect(); }
    }, { threshold: 0.12 });
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);
  return <Tag ref={ref} className={`reveal ${className}`} {...reste}>{children}</Tag>;
}

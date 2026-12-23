// Sert la photo d'un article stockée dans Firestore (lien utilisable dans WhatsApp).
export const dynamic = "force-dynamic";

export async function GET(_req, { params }) {
  const { id } = await params;
  const projet = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projet || !/^[A-Za-z0-9_-]{1,60}$/.test(id)) return new Response("Introuvable", { status: 404 });
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${projet}/databases/(default)/documents/photos/${id}`);
  if (!r.ok) return new Response("Introuvable", { status: 404 });
  const f = (await r.json()).fields || {};
  const type = ["image/webp", "image/jpeg"].includes(f.type?.stringValue) ? f.type.stringValue : "image/webp";
  if (!f.data?.stringValue) return new Response("Introuvable", { status: 404 });
  return new Response(Buffer.from(f.data.stringValue, "base64"), {
    headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
  });
}

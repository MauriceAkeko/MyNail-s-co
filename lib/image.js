// Réduit la photo (900 px max) et la renvoie en base64, sous 700 Ko.
export async function compresser(source, max = 900) {
  const bmp = await createImageBitmap(source);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  for (let q = 0.85; q > 0.3; q -= 0.1) {
    let url = c.toDataURL("image/webp", q);
    if (!url.startsWith("data:image/webp")) url = c.toDataURL("image/jpeg", q);
    const data = url.split(",")[1];
    if (data.length < 700000) return { data, type: url.slice(5, url.indexOf(";")) };
  }
  throw new Error("Photo trop lourde");
}

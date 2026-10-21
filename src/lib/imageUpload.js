import { supabase } from "./supabaseClient.js";

const BUCKET = "listing-images";
const MAX_INPUT_BYTES = 15 * 1024 * 1024; // reject huge originals before we even try
const MAX_DIMENSION = 1200; // longest side after resizing
const JPEG_QUALITY = 0.82;

// Shrinks a phone photo (often 3-8 MB) to roughly 100-300 KB so the shop loads
// fast on mobile data. Also bakes in EXIF rotation so photos aren't sideways.
export async function compressImage(file) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please choose an image file (JPG or PNG).");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error("That image is too large. Please choose one under 15 MB.");
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("Couldn't read that image. Try a JPG or PNG instead.");
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff"; // so transparent PNGs don't turn black as JPEG
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY)
  );
  if (!blob) throw new Error("Couldn't process that image. Please try another.");
  return blob;
}

// Compresses and uploads, returning the public URL to store on the listing.
export async function uploadListingImage(file) {
  const blob = await compressImage(file);
  const path = `${crypto.randomUUID()}.jpg`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: "image/jpeg",
    cacheControl: "31536000",
  });
  if (error) throw new Error("Image upload failed: " + error.message);

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// Best-effort cleanup; never throws (a leftover file is harmless).
export async function removeListingImage(url) {
  if (!url) return;
  const marker = `/${BUCKET}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return;
  const path = decodeURIComponent(url.slice(idx + marker.length).split("?")[0]);
  await supabase.storage.from(BUCKET).remove([path]);
}

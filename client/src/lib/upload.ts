const LONGEST = 1200;

/** Phone photos are several megabytes. A card never shows more than about 1200 pixels. */
async function shrink(file: File): Promise<Blob> {
  try {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, LONGEST / Math.max(picture.width, picture.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    canvas.getContext('2d')!.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const small = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    return small && small.size < file.size ? small : file;
  } catch {
    return file;
  }
}

/** Stores a farmer's photo on Cloudinary and returns its address. */
export async function uploadPhoto(file: File) {
  const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  if (!cloud || !preset) throw new Error('Photo upload is not set up on this site');
  const body = new FormData();
  body.append('file', await shrink(file));
  body.append('upload_preset', preset);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body }).catch(() => null);
  const data = await response?.json().catch(() => null);
  if (!response?.ok || !data?.secure_url) throw new Error('The photo could not be uploaded. Try again, or save without it.');
  return data.secure_url as string;
}

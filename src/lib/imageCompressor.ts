/**
 * Client-side image compressor for Firestore-only storage (Spark Plan safe).
 * Converts uploaded images into compressed Base64 data URLs sized well below
 * Firestore's 1 MiB document limit so media can be saved in separate /media docs.
 */

export interface CompressedImageResult {
  name: string;
  mimeType: string;
  width: number;
  height: number;
  sizeBytes: number;
  dataUrl: string;
}

const MAX_BYTES = 650_000; // Safe headroom under Firestore's 1,048,576 byte doc limit
const MAX_DIMENSION = 1440;

export async function compressImageToBase64(
  file: File,
  options?: { maxWidth?: number; maxBytes?: number }
): Promise<CompressedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPEG, PNG, or WebP).');
  }

  const maxDim = options?.maxWidth ?? MAX_DIMENSION;
  const maxBytes = options?.maxBytes ?? MAX_BYTES;

  const img = await loadImage(file);
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  let width = Math.max(1, Math.round(img.naturalWidth * scale));
  let height = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas compression is unavailable in this browser.');
  }

  let quality = 0.82;
  let mimeType = 'image/webp';
  let dataUrl = '';

  const encode = () => {
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    let encoded = canvas.toDataURL(mimeType, quality);
    // Fallback to JPEG if WebP encoding isn't supported
    if (mimeType === 'image/webp' && !encoded.startsWith('data:image/webp')) {
      mimeType = 'image/jpeg';
      encoded = canvas.toDataURL(mimeType, quality);
    }
    return encoded;
  };

  dataUrl = encode();

  while (byteLength(dataUrl) > maxBytes && quality > 0.42) {
    quality -= 0.1;
    dataUrl = encode();
  }

  while (byteLength(dataUrl) > maxBytes && width > 480) {
    width = Math.round(width * 0.82);
    height = Math.round(height * 0.82);
    quality = Math.max(0.55, quality);
    dataUrl = encode();
  }

  const sizeBytes = byteLength(dataUrl);
  if (sizeBytes > 900_000) {
    throw new Error('Image is still too large after compression. Please upload a smaller image.');
  }

  return {
    name: file.name,
    mimeType,
    width,
    height,
    sizeBytes,
    dataUrl,
  };
}

function byteLength(str: string): number {
  return new TextEncoder().encode(str).length;
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => resolve(img);
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

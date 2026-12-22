import type { CompressedImageResult } from './imageCompressor';

export const MAX_SERVICE_GIF_BYTES = 5_000_000;
export const MAX_SERVICE_GIF_DIMENSION = 1024;

// Unlike the cover-image compressor, preserve original GIF frames and timing.
export async function readServiceGif(file: File): Promise<CompressedImageResult> {
  if (file.size > MAX_SERVICE_GIF_BYTES) throw new Error('Choose a GIF up to 5 MB.');
  if (file.type !== 'image/gif' && !(!file.type && /\.gif$/i.test(file.name))) {
    throw new Error('Choose a GIF (.gif) file.');
  }
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the GIF.'));
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^;]*;/, 'data:image/gif;'));
    reader.readAsDataURL(file);
  });
  const bytes = atob(dataUrl.split(',')[1] ?? '');
  if (!/^GIF8[79]a/.test(bytes) || bytes.length < 14 || bytes.charCodeAt(bytes.length - 1) !== 59) {
    throw new Error('Invalid GIF file.');
  }
  const width = bytes.charCodeAt(6) + bytes.charCodeAt(7) * 256;
  const height = bytes.charCodeAt(8) + bytes.charCodeAt(9) * 256;
  if (!width || !height || Math.max(width, height) > MAX_SERVICE_GIF_DIMENSION) {
    throw new Error('GIF dimensions must be between 1 and 1024 pixels.');
  }
  await new Promise<void>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => reject(new Error('This GIF cannot be displayed. Choose another file.'));
    image.src = dataUrl;
  });
  return { name: file.name, mimeType: 'image/gif', width, height, sizeBytes: dataUrl.length, dataUrl };
}

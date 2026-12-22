import type { MediaDocument } from '../types/models';

const CHUNK_LENGTH = 800_000; // 4-byte aligned; below existing 950 KB media-rule limit.
const MAX_CHUNKS = 9;

export type MediaRecord = MediaDocument & { chunkCount?: number; chunkOf?: string; chunkIndex?: number };

export function gifChunkId(id: string, index: number) {
  return `${id}-gif-part-${index}`;
}

export function splitServiceGif(media: MediaDocument): MediaRecord[] {
  if (media.dataUrl.length <= CHUNK_LENGTH) return [media];
  const count = Math.ceil(media.dataUrl.length / CHUNK_LENGTH);
  if (count > MAX_CHUNKS) throw new Error('GIF is larger than 5 MB.');
  const parts: MediaRecord[] = [];
  for (let i = 0; i < count; i++) {
    const dataUrl = media.dataUrl.slice(i * CHUNK_LENGTH, (i + 1) * CHUNK_LENGTH);
    parts.push({ ...media, id: gifChunkId(media.id, i), dataUrl, sizeBytes: dataUrl.length, chunkOf: media.id, chunkIndex: i });
  }
  return [{ ...media, dataUrl: '', chunkCount: count }, ...parts];
}

export function validGifChunkCount(count: unknown): count is number {
  return typeof count === 'number' && Number.isInteger(count) && count > 1 && count <= MAX_CHUNKS;
}

export function joinServiceGif(manifest: MediaRecord, parts: (MediaRecord | undefined)[]): MediaDocument | undefined {
  if (!validGifChunkCount(manifest.chunkCount) || manifest.mimeType !== 'image/gif' || parts.length !== manifest.chunkCount) return undefined;
  if (parts.some((p, i) => !p || p.id !== gifChunkId(manifest.id, i) || p.chunkOf !== manifest.id || p.chunkIndex !== i || p.mimeType !== 'image/gif' || p.dataUrl.length > CHUNK_LENGTH)) return undefined;
  const dataUrl = parts.map(p => p!.dataUrl).join('');
  if (!dataUrl.startsWith('data:image/gif;base64,') || dataUrl.length !== manifest.sizeBytes) return undefined;
  return { ...manifest, dataUrl };
}

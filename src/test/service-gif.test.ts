import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchServices, fetchMediaMap, saveService, watchPublishedServices } from '../lib/repository';
import { readServiceGif, MAX_SERVICE_GIF_BYTES } from '../lib/serviceGif';
import { splitServiceGif, joinServiceGif } from '../lib/serviceGifChunks';
import type { MediaDocument } from '../types/models';

const dataUrl = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const gif = { name: 'icon.gif', mimeType: 'image/gif', width: 1, height: 1, dataUrl, sizeBytes: dataUrl.length };

beforeEach(() => localStorage.clear());

describe('Dynamic service GIFs', () => {
  it('round trips a 5 MB GIF data URL through Firestore-safe chunks', () => {
    const original = 'data:image/gif;base64,' + 'A'.repeat(Math.ceil(MAX_SERVICE_GIF_BYTES / 3) * 4);
    const media: MediaDocument = { ...gif, id: 'med-big', entityType: 'service', entityId: 'svc-gifts', createdAt: '', dataUrl: original, sizeBytes: original.length };
    const [manifest, ...parts] = splitServiceGif(media);
    expect(parts).toHaveLength(9);
    expect(parts.every(part => part.dataUrl.length < 950_000)).toBe(true);
    expect(joinServiceGif(manifest, parts)?.dataUrl).toBe(original);
    expect(joinServiceGif(manifest, parts.slice(1))).toBeUndefined();
    expect(joinServiceGif(manifest, [...parts].reverse())).toBeUndefined();
    expect(splitServiceGif({ ...media, dataUrl: gif.dataUrl })).toHaveLength(1);
  });
  it('stores the original GIF and clears its reference without changing the cover', async () => {
    const [service] = await fetchServices();
    const saved = await saveService(service, gif);
    expect(saved.iconMediaId).toBeTruthy();
    expect(saved.coverMediaId).toEqual(service.coverMediaId);
    expect((await fetchMediaMap([saved.iconMediaId!]))[saved.iconMediaId!].dataUrl).toBe(dataUrl);
    expect((await fetchServices()).find(s => s.id === saved.id)?.iconMediaId).toBe(saved.iconMediaId);
    await saveService({ ...saved, iconMediaId: '' });
    expect((await fetchServices()).find(s => s.id === saved.id)?.iconMediaId).toBe('');
  });

  it('notifies the public feed and never exposes hidden service records', async () => {
    const service = (await fetchServices(true)).find(s => s.visibility === 'hidden')!;
    const update = vi.fn();
    const stop = watchPublishedServices(update, vi.fn());
    try {
      await saveService(service, gif);
      await vi.waitFor(() => expect(update).toHaveBeenCalled());
      expect(update.mock.lastCall![0].some((s: typeof service) => s.id === service.id)).toBe(false);
    } finally {
      stop();
    }
  });

  it('reports a full storage error and leaves the prior service intact', async () => {
    const [service] = await fetchServices();
    const save = vi.spyOn(localStorage, 'setItem').mockImplementation(() => { throw new DOMException('Full', 'QuotaExceededError'); });
    try {
      await expect(saveService(service, gif)).rejects.toThrow('Service could not be saved');
      expect((await fetchServices()).find(s => s.id === service.id)?.iconMediaId).toBeUndefined();
    } finally {
      save.mockRestore();
    }
  });

  it('rejects non-GIF, oversized and malformed files', async () => {
    await expect(readServiceGif(new File(['fake'], 'fake.png', { type: 'image/png' }))).rejects.toThrow('Choose a GIF');
    await expect(readServiceGif(new File([new Uint8Array(MAX_SERVICE_GIF_BYTES + 1)], 'large.gif', { type: 'image/gif' }))).rejects.toThrow('5 MB');
    await expect(readServiceGif(new File(['not a GIF'], 'fake.gif', { type: 'image/gif' }))).rejects.toThrow('Invalid GIF');
  });
});

import type { MediaDocument, ServiceItem } from '../types/models';

const DB_NAME = 'trance-service-preview-v1';
const SERVICES = 'services';
const MEDIA = 'gifMedia';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(SERVICES);
      request.result.createObjectStore(MEDIA, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Close older Trance preview tabs and retry.'));
  });
}

export function hasServicePreviewStorage() {
  return typeof indexedDB !== 'undefined';
}

export async function readPreviewServices(): Promise<ServiceItem[] | undefined> {
  const db = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const req = db.transaction(SERVICES, 'readonly').objectStore(SERVICES).get('list');
      req.onsuccess = () => resolve(req.result as ServiceItem[] | undefined);
      req.onerror = () => reject(req.error);
    });
  } finally { db.close(); }
}

export async function readPreviewServiceMedia(ids?: ReadonlySet<string>): Promise<MediaDocument[]> {
  if (ids?.size === 0) return [];
  const db = await openDatabase();
  try {
    const store = db.transaction(MEDIA, 'readonly').objectStore(MEDIA);
    const read = <T>(request: IDBRequest<T>) => new Promise<T>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (!ids) return await read(store.getAll()) as MediaDocument[];
    return (await Promise.all([...ids].map(id => read(store.get(id))))).filter(Boolean) as MediaDocument[];
  } finally { db.close(); }
}

export async function mutatePreviewServices(
  legacy: ServiceItem[],
  mutate: (services: ServiceItem[]) => ServiceItem[],
  media?: MediaDocument,
): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([SERVICES, MEDIA], 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error('Service save failed.'));
      const services = tx.objectStore(SERVICES);
      const mediaStore = tx.objectStore(MEDIA);
      const req = services.get('list');
      req.onsuccess = () => {
        try {
          const before = (req.result as ServiceItem[] | undefined) ?? legacy;
          const after = mutate(before);
          services.put(after, 'list');
          if (media) mediaStore.put(media);
          // Only remove obsolete icons from this dedicated GIF store; never alter legacy media.
          const retained = new Set(after.map(s => s.iconMediaId).filter(Boolean));
          for (const { iconMediaId } of before) {
            if (iconMediaId && !retained.has(iconMediaId)) mediaStore.delete(iconMediaId);
          }
        } catch (err) { reject(err); tx.abort(); }
      };
    });
  } finally { db.close(); }
}

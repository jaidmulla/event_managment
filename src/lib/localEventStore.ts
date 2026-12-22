import type { EventItem, MediaDocument } from '../types/models';

const DB_NAME = 'trance-event-preview-v1';
const EVENTS = 'events';
const COVERS = 'covers';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB_NAME, 1);
    open.onupgradeneeded = () => {
      open.result.createObjectStore(EVENTS);
      open.result.createObjectStore(COVERS, { keyPath: 'id' });
    };
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
    open.onblocked = () => reject(new Error('Close older Trance preview tabs and retry saving.'));
  });
}

async function read<T>(store: string, key?: string): Promise<T> {
  const db = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const source = db.transaction(store, 'readonly').objectStore(store);
      const request = key === undefined ? source.getAll() : source.get(key);
      request.onsuccess = () => resolve(request.result as T);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

export function readPreviewEvents(): Promise<EventItem[] | undefined> {
  return read(EVENTS, 'list');
}

export function readPreviewCovers(): Promise<MediaDocument[]> {
  return read(COVERS);
}

export async function mutatePreviewEvents(
  legacy: EventItem[],
  mutate: (events: EventItem[]) => EventItem[],
  cover?: MediaDocument,
): Promise<void> {
  const db = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([EVENTS, COVERS], 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error('The event could not be saved.'));
      const events = tx.objectStore(EVENTS);
      const request = events.get('list');
      request.onsuccess = () => {
        try {
          const before = (request.result as EventItem[] | undefined) ?? legacy;
          const after = mutate(before);
          events.put(after, 'list');
          if (cover) {
            const covers = tx.objectStore(COVERS);
            covers.put(cover);
            // Only remove a previous cover from this dedicated store, and only
            // if no event still references it. Legacy images are left untouched.
            const obsolete = before.find((event) => event.id === cover.entityId)?.coverMediaId;
            if (obsolete && !after.some((event) => event.coverMediaId === obsolete)) {
              covers.delete(obsolete);
            }
          }
        } catch (err) {
          reject(err);
          tx.abort();
        }
      };
    });
  } finally {
    db.close();
  }
}

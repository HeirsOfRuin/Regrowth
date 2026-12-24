// The save, in IndexedDB (a game is about 700 KB of numbers, too much for
// localStorage). Opening it can throw or never answer in a private window, a
// sandboxed frame or from file://, so every call is guarded: a failed write says
// so (the page tells the player) and never stops a turn.
import { SAVE_KEY } from '../engine/index.js';

const DB = 'regrowth', STORE = 'save';
function open() {
  return new Promise((ok, no) => {
    const t = setTimeout(() => no(new Error('storage did not answer')), 3000);
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => { clearTimeout(t); ok(r.result); };
    r.onerror = () => { clearTimeout(t); no(r.error); };
  });
}
const run = (mode, f) => open().then((db) => new Promise((ok, no) => {
  const tx = db.transaction(STORE, mode), r = f(tx.objectStore(STORE));
  tx.oncomplete = () => { db.close(); ok(r.result); };
  tx.onerror = tx.onabort = () => { db.close(); no(tx.error); };
}));
export async function readSave() { try { return (await run('readonly', (s) => s.get(SAVE_KEY))) ?? null; } catch { return null; } }
export async function writeSave(v) { try { await run('readwrite', (s) => s.put(v, SAVE_KEY)); return true; } catch { return false; } }

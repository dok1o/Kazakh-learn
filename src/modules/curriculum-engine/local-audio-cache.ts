// Opt-in device storage for user-authorised recordings. No network transport.
const DB = "til-private-audio-v1";
const STORE = "recordings";
export async function audioTextKey(text: string): Promise<string> {
  const hash = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text.normalize("NFC")),
  );
  return Array.from(new Uint8Array(hash), (x) =>
    x.toString(16).padStart(2, "0"),
  ).join("");
}
function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onerror = () => reject(Error("Local audio storage unavailable"));
    r.onsuccess = () => resolve(r.result);
  });
}
export async function localAudio(
  key: string,
  action: "read" | "save" | "delete",
  blob?: Blob,
): Promise<Blob | undefined> {
  if (
    action === "save" &&
    (!blob || blob.size > 20_000_000 || !blob.type.startsWith("audio/"))
  )
    throw Error("Invalid audio blob");
  const db = await open();
  try {
    return await new Promise((resolve, reject) => {
      const t = db.transaction(
        STORE,
        action === "read" ? "readonly" : "readwrite",
      );
      const store = t.objectStore(STORE);
      // Max 5 recordings. Replacing an existing text does not consume a slot.
      let result: unknown;
      if (action === "save") {
        const keys = store.getAllKeys();
        keys.onsuccess = () => {
          if (!keys.result.includes(key) && keys.result.length >= 5)
            store.delete(keys.result[0]);
          store.put(blob, key);
        };
      } else {
        const request = action === "read" ? store.get(key) : store.delete(key);
        request.onsuccess = () => {
          result = request.result;
        };
      }
      t.oncomplete = () => resolve(result instanceof Blob ? result : undefined);
      t.onerror = () => reject(Error("Local audio transaction failed"));
      t.onabort = () => reject(Error("Local audio transaction aborted"));
    });
  } finally {
    db.close();
  }
}

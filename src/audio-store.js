// One IndexedDB record per browser profile and origin. Persist the bytes, never
// the temporary blob URL, which is valid only in the document that created it.
export function audioStore() {
  let queue = Promise.resolve()

  function access(mode, operation) {
    // Finish each transaction before starting another, including after failures.
    // A quick reset must always win over an in-progress save.
    const result = queue.then(
      () =>
        new Promise((resolve, reject) => {
          const open = indexedDB.open('astra-hogwarts-audio', 1)
          open.onupgradeneeded = () => open.result.createObjectStore('tracks')
          open.onerror = () => reject(open.error)
          open.onsuccess = () => {
            const db = open.result
            try {
              const transaction = db.transaction('tracks', mode)
              const request = operation(transaction.objectStore('tracks'))
              transaction.oncomplete = () => resolve(request.result)
              transaction.onabort = () => reject(transaction.error)
            } catch (error) {
              reject(error)
            } finally {
              // Existing transactions can finish after close() is requested.
              db.close()
            }
          }
        }),
    )
    queue = result.catch(() => {})
    return result
  }

  return {
    load: () => access('readonly', (store) => store.get('personal')),
    save: (file) =>
      access('readwrite', (store) =>
        store.put({ name: file.name, audio: file.slice(0, file.size, file.type) }, 'personal'),
      ),
    clear: () => access('readwrite', (store) => store.delete('personal')),
  }
}

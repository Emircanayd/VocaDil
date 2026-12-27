/* VocaDil local-first data layer. Keep the existing DB name for upgrade continuity with Kelime Defterim. */
(() => {
  'use strict';
  const DB_NAME = 'kelime-defterim-pwa';
  const DB_VERSION = 1;
  let dbPromise;

  function id() {
    return (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') ? globalThis.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('collections')) {
          const store = db.createObjectStore('collections', { keyPath: 'id' });
          store.createIndex('updatedAt', 'updatedAt');
        }
        if (!db.objectStoreNames.contains('entries')) {
          const store = db.createObjectStore('entries', { keyPath: 'id' });
          store.createIndex('collectionId', 'collectionId');
          store.createIndex('word', 'word');
          store.createIndex('status', 'status');
        }
        if (!db.objectStoreNames.contains('logs')) {
          const store = db.createObjectStore('logs', { keyPath: 'id' });
          store.createIndex('date', 'date');
          store.createIndex('collectionId', 'collectionId');
        }
        if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); dbPromise = null; };
        resolve(db);
      };
      request.onerror = () => reject(request.error || new Error('Yerel veritabanı açılamadı.'));
      request.onblocked = () => reject(new Error('Veritabanı başka bir sekmede açık. Diğer sekmeleri kapatıp tekrar deneyin.'));
    });
    return dbPromise;
  }

  async function requestResult(request) {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('Veritabanı işlemi başarısız.'));
    });
  }

  async function getAll(storeName) {
    const db = await openDB();
    const tx = db.transaction(storeName, 'readonly');
    return requestResult(tx.objectStore(storeName).getAll());
  }

  async function get(storeName, key) {
    const db = await openDB();
    const tx = db.transaction(storeName, 'readonly');
    return requestResult(tx.objectStore(storeName).get(key));
  }

  async function put(storeName, value) {
    const db = await openDB();
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).put(value);
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Kayıt yapılamadı.'));
      tx.onabort = () => reject(tx.error || new Error('Kayıt işlemi iptal edildi.'));
    });
    return value;
  }

  async function remove(storeName, key) {
    const db = await openDB();
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).delete(key);
    return new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Silme işlemi başarısız.'));
    });
  }

  async function clear(storeName) {
    const db = await openDB();
    const tx = db.transaction(storeName, 'readwrite');
    tx.objectStore(storeName).clear();
    return new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Veri temizlenemedi.'));
    });
  }

  async function ensureInitialData() {
    const collections = await getAll('collections');
    if (!collections.length) {
      const now = Date.now();
      await put('collections', {
        id: 'default-collection',
        name: 'VocaDil',
        icon: 'book-open',
        color: '#287da0',
        wordLanguage: 'en',
        meaningLanguage: 'tr',
        archived: false,
        createdAt: now,
        updatedAt: now
      });
    } else {
      const current = collections.find((item) => item.id === 'default-collection');
      if (current && current.name === 'Kelime Defterim') {
        current.name = 'VocaDil';
        if (current.icon === '✎') current.icon = 'book-open';
        if (current.color === '#0b5c8d') current.color = '#287da0';
        current.updatedAt = Date.now();
        await put('collections', current);
      }
    }
  }

  async function getSettings() {
    const rows = await getAll('settings');
    return rows.reduce((acc, row) => { acc[row.key] = row.value; return acc; }, {
      theme: 'dark',
      sort: 'newest',
      hideWords: false,
      hideMeanings: false,
      autoSpeak: false,
      accent: 'en-US',
      activeCollectionId: 'default-collection'
    });
  }

  async function saveSettings(settings) {
    const db = await openDB();
    const tx = db.transaction('settings', 'readwrite');
    const store = tx.objectStore('settings');
    Object.entries(settings).forEach(([key, value]) => store.put({ key, value }));
    return new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Ayarlar kaydedilemedi.'));
    });
  }

  async function addLog(collectionId, correct, wrong, elapsedSeconds, xp) {
    // Like the reference app, daily records aggregate by local date and collection.
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const logs = await getAll('logs');
    const existing = logs.find((item) => item.date === date && item.collectionId === collectionId);
    const record = existing || { id: `${date}:${collectionId}`, date, collectionId, time: 0, correct: 0, wrong: 0, xp: 0 };
    record.time += Math.max(0, Math.round(elapsedSeconds || 0));
    record.correct += Math.max(0, correct || 0);
    record.wrong += Math.max(0, wrong || 0);
    record.xp += Math.max(0, xp || 0);
    await put('logs', record);
    return record;
  }

  async function exportAll() {
    const [collections, entries, logs, settings] = await Promise.all([
      getAll('collections'), getAll('entries'), getAll('logs'), getAll('settings')
    ]);
    return {
      app: 'VocaDil PWA',
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      collections,
      entries,
      logs,
      settings
    };
  }

  async function restoreAll(payload) {
    if (!payload || !Array.isArray(payload.collections) || !Array.isArray(payload.entries)) {
      throw new Error('Bu dosya geçerli bir kelime defteri yedeği değil.');
    }
    const db = await openDB();
    const tx = db.transaction(['collections', 'entries', 'logs', 'settings'], 'readwrite');
    for (const name of ['collections', 'entries', 'logs', 'settings']) tx.objectStore(name).clear();
    payload.collections.forEach((row) => tx.objectStore('collections').put(row));
    payload.entries.forEach((row) => tx.objectStore('entries').put(row));
    (payload.logs || []).forEach((row) => tx.objectStore('logs').put(row));
    (payload.settings || []).forEach((row) => tx.objectStore('settings').put(row));
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Yedek geri yüklenemedi.'));
      tx.onabort = () => reject(tx.error || new Error('Geri yükleme iptal edildi.'));
    });
  }

  async function removeCollectionData(collectionId) {
    const entries = await getAll('entries');
    const logs = await getAll('logs');
    const db = await openDB();
    const tx = db.transaction(['entries', 'logs', 'collections'], 'readwrite');
    entries.filter((entry) => entry.collectionId === collectionId).forEach((entry) => tx.objectStore('entries').delete(entry.id));
    logs.filter((log) => log.collectionId === collectionId).forEach((log) => tx.objectStore('logs').delete(log.id));
    tx.objectStore('collections').delete(collectionId);
    return new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Liste silinemedi.'));
    });
  }

  async function hasSeedImport(marker) {
    const row = await get('settings', marker);
    return Boolean(row && row.value === true);
  }

  // Merge the bundled Android backup once without clearing or overwriting user data.
  async function mergeSeedBackup(payload, marker) {
    if (!payload || !Array.isArray(payload.collections) || !Array.isArray(payload.entries)) {
      throw new Error('Başlangıç kelime yedeği okunamadı.');
    }
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['collections', 'entries', 'logs', 'settings'], 'readwrite');
      const collectionStore = tx.objectStore('collections');
      const entryStore = tx.objectStore('entries');
      const logStore = tx.objectStore('logs');
      const settingsStore = tx.objectStore('settings');
      const reqs = {
        collections: collectionStore.getAll(),
        entries: entryStore.getAll(),
        logs: logStore.getAll(),
        settings: settingsStore.getAll()
      };
      const rows = {};
      let processed = false;
      let result = { imported: false, collectionsAdded: 0, entriesAdded: 0, logsAdded: 0, duplicatesSkipped: 0 };

      const process = () => {
        if (processed || Object.keys(rows).length !== 4) return;
        processed = true;
        const settingRows = rows.settings;
        if (settingRows.some(row => row.key === marker && row.value === true)) return;

        let collections = rows.collections;
        const entries = rows.entries;
        const logs = rows.logs;
        const now = Date.now();
        const normalizedName = value => String(value || '').trim().toLocaleLowerCase('tr-TR');
        const wordKey = (collectionId, word, meaning) => `${String(collectionId)}\u0000${String(word || '').trim().toLocaleLowerCase('en-US')}\u0000${String(meaning || '').trim().toLocaleLowerCase('tr-TR')}`;

        // Remove only the untouched empty placeholder created by the app before seeding.
        const hasPlaceholderData = entries.some(row => row.collectionId === 'default-collection') || logs.some(row => row.collectionId === 'default-collection');
        if (!hasPlaceholderData && collections.length === 1 && collections[0].id === 'default-collection' && entries.length === 0) {
          collectionStore.delete('default-collection');
          collections = [];
        }

        const collectionByName = new Map();
        collections.forEach(c => {
          const key = normalizedName(c.name);
          if (key && !collectionByName.has(key)) collectionByName.set(key, c);
        });
        const collectionIdMap = new Map();
        const importedCollections = [];
        payload.collections.forEach((source, index) => {
          const key = normalizedName(source.name);
          const existing = collectionByName.get(key);
          if (existing) {
            collectionIdMap.set(String(source.id), existing.id);
            return;
          }
          let id = String(source.id || `list-${index + 1}`);
          id = id.startsWith('seed-') ? id : `seed-${id}`;
          if (collections.some(c => c.id === id)) id = `seed-${id}-${index}`;
          const copy = {
            ...source,
            id,
            createdAt: Number(source.createdAt || now),
            updatedAt: Number(source.updatedAt || now)
          };
          collectionStore.put(copy);
          importedCollections.push(copy);
          collections.push(copy);
          if (key) collectionByName.set(key, copy);
          collectionIdMap.set(String(source.id), id);
          result.collectionsAdded++;
        });

        const existingWords = new Set(entries.map(e => wordKey(e.collectionId, e.word, e.meaning)));
        const existingIds = new Set(entries.map(e => String(e.id)));
        payload.entries.forEach((source, index) => {
          const collectionId = collectionIdMap.get(String(source.collectionId));
          if (!collectionId || !source.word || !source.meaning) return;
          const key = wordKey(collectionId, source.word, source.meaning);
          if (existingWords.has(key)) { result.duplicatesSkipped++; return; }
          let id = String(source.id || `entry-${index}`);
          id = id.startsWith('seed-entry-') ? id : `seed-entry-${id}`;
          if (existingIds.has(id)) id = `seed-entry-${now}-${index}`;
          const copy = { ...source, id, collectionId };
          entryStore.put(copy);
          existingWords.add(key);
          existingIds.add(id);
          result.entriesAdded++;
        });

        const logsByDate = new Map();
        logs.forEach(log => logsByDate.set(`${log.collectionId}\u0000${log.date}`, log));
        payload.logs.forEach((source, index) => {
          const collectionId = collectionIdMap.get(String(source.collectionId));
          if (!collectionId) return;
          const key = `${collectionId}\u0000${source.date}`;
          const existing = logsByDate.get(key);
          if (existing) {
            // Preserve current-device activity and add the historical backup totals.
            existing.time = Number(existing.time || 0) + Number(source.time || 0);
            existing.correct = Number(existing.correct || 0) + Number(source.correct || 0);
            existing.wrong = Number(existing.wrong || 0) + Number(source.wrong || 0);
            existing.xp = Number(existing.xp || 0) + Number(source.xp || 0);
            logStore.put(existing);
          } else {
            const copy = { ...source, id: `seed-log-${String(source.id || index)}`, collectionId };
            logStore.put(copy);
            logsByDate.set(key, copy);
            result.logsAdded++;
          }
        });

        const activeSetting = settingRows.find(row => row.key === 'activeCollectionId');
        const activeExists = activeSetting && collections.some(c => c.id === activeSetting.value && !c.archived);
        if (!activeExists) {
          const preferred = [...payload.collections].reverse().find(c => !c.archived);
          const preferredId = preferred ? collectionIdMap.get(String(preferred.id)) : collections.find(c => !c.archived)?.id;
          if (preferredId) settingsStore.put({ key: 'activeCollectionId', value: preferredId });
        }
        settingsStore.put({ key: marker, value: true });
        result.imported = true;
      };

      Object.entries(reqs).forEach(([name, request]) => {
        request.onsuccess = () => { rows[name] = request.result || []; process(); };
        request.onerror = () => { try { tx.abort(); } catch (_) {} };
      });
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error || new Error('Başlangıç kelimeleri veritabanına aktarılamadı.'));
      tx.onabort = () => reject(tx.error || new Error('Başlangıç kelimelerinin aktarımı iptal edildi.'));
    });
  }

  window.KelimeDB = {
    id, openDB, getAll, get, put, remove, clear,
    ensureInitialData, getSettings, saveSettings, addLog,
    exportAll, restoreAll, removeCollectionData, hasSeedImport, mergeSeedBackup
  };
})();

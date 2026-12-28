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
    // Aggregate the local-day record inside one transaction so concurrent tabs cannot overwrite totals.
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('logs', 'readwrite');
      const store = tx.objectStore('logs');
      const request = store.getAll();
      let record = null;
      let failure = null;
      request.onsuccess = () => {
        try {
          record = (request.result || []).find(item => item.date === date && item.collectionId === collectionId) ||
            { id: `${date}:${collectionId}`, date, collectionId, time: 0, correct: 0, wrong: 0, xp: 0 };
          record.time += Math.max(0, Math.round(elapsedSeconds || 0));
          record.correct += Math.max(0, correct || 0);
          record.wrong += Math.max(0, wrong || 0);
          record.xp += Math.max(0, xp || 0);
          store.put(record);
        } catch (error) { failure = error; try { tx.abort(); } catch (_) {} }
      };
      request.onerror = () => { failure = request.error || new Error('Çalışma kaydı okunamadı.'); try { tx.abort(); } catch (_) {} };
      tx.oncomplete = () => failure ? reject(failure) : resolve(record);
      tx.onerror = () => reject(failure || tx.error || new Error('Çalışma kaydı kaydedilemedi.'));
      tx.onabort = () => reject(failure || tx.error || new Error('Çalışma kaydı işlemi iptal edildi.'));
    });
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

  function mergeEntryRowsByListWord(inputRows) {
    const groups = new Map();
    const meaningKey = value => String(value || '').trim().normalize('NFC').replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
    const latestValue = row => Math.max(Number(row.lastTime || 0), Number(row.updatedAt || 0));
    (Array.isArray(inputRows) ? inputRows : []).forEach((source, index) => {
      const row = { ...source };
      const wordKey = normalizeWordKey(row.word);
      if (!row.collectionId || !wordKey) {
        groups.set(`__unkeyed__${index}`, { row, collectionId: row.collectionId, meanings: [String(row.meaning || '').trim()], correctCount: Number(row.correctCount || 0), wrongCount: Number(row.wrongCount || 0), starred: Boolean(row.starred), hidden: Boolean(row.hidden), createdAt: Number(row.createdAt || 0), updatedAt: Number(row.updatedAt || 0) });
        return;
      }
      const key = `${String(row.collectionId)}\u0000${wordKey}`;
      const parts = String(row.meaning || '').split(/\s+\/\s+/).map(value => value.trim()).filter(Boolean);
      const existing = groups.get(key);
      if (!existing) {
        groups.set(key, { row, collectionId: row.collectionId, meanings: [...new Map(parts.map(value => [meaningKey(value), value])).values()], correctCount: Number(row.correctCount || 0), wrongCount: Number(row.wrongCount || 0), starred: Boolean(row.starred), hidden: Boolean(row.hidden), createdAt: Number(row.createdAt || 0), updatedAt: Number(row.updatedAt || 0) });
        return;
      }
      parts.forEach(value => { if (value && !existing.meanings.some(item => meaningKey(item) === meaningKey(value))) existing.meanings.push(value); });
      existing.correctCount += Number(row.correctCount || 0);
      existing.wrongCount += Number(row.wrongCount || 0);
      existing.starred = existing.starred || Boolean(row.starred);
      existing.hidden = existing.hidden || Boolean(row.hidden);
      const createdAt = Number(row.createdAt || 0);
      if (createdAt && (!existing.createdAt || createdAt < existing.createdAt)) existing.createdAt = createdAt;
      existing.updatedAt = Math.max(existing.updatedAt, Number(row.updatedAt || 0));
      if (latestValue(row) > latestValue(existing.row) || (latestValue(row) === latestValue(existing.row) && Number(row.score || 0) > Number(existing.row.score || 0))) {
        const latest = row;
        const previous = existing.row;
        existing.row = { ...previous, ...latest };
        ['example', 'note', 'synonym', 'antonym', 'type', 'wordIcon', 'color'].forEach(field => {
          if (!existing.row[field] && previous[field]) existing.row[field] = previous[field];
        });
      } else {
        ['example', 'note', 'synonym', 'antonym', 'type', 'wordIcon', 'color'].forEach(field => {
          if (!existing.row[field] && row[field]) existing.row[field] = row[field];
        });
      }
    });
    return [...groups.values()].map(group => ({
      ...group.row,
      collectionId: group.collectionId,
      meaning: group.meanings.filter(Boolean).join(' / '),
      correctCount: group.correctCount,
      wrongCount: group.wrongCount,
      starred: group.starred,
      hidden: group.hidden,
      createdAt: group.createdAt || group.row.createdAt,
      updatedAt: Math.max(group.updatedAt, Number(group.row.updatedAt || 0))
    }));
  }

  async function normalizeExistingEntries(marker) {
    if (!marker) throw new Error('Veri normalleştirme işareti belirtilmedi.');
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['entries', 'settings'], 'readwrite');
      const entryStore = tx.objectStore('entries');
      const settingsStore = tx.objectStore('settings');
      const entriesRequest = entryStore.getAll();
      const markerRequest = settingsStore.get(marker);
      let rows = null;
      let markerRow;
      let processed = false;
      let failure = null;
      let result = { skipped: false, original: 0, normalized: 0, merged: 0 };
      const process = () => {
        if (processed || !rows || markerRow === undefined) return;
        processed = true;
        if (markerRow && markerRow.value === true) { result.skipped = true; result.original = rows.length; result.normalized = rows.length; return; }
        try {
          const normalized = mergeEntryRowsByListWord(rows);
          result.original = rows.length; result.normalized = normalized.length; result.merged = rows.length - normalized.length;
          if (result.merged > 0) {
            entryStore.clear();
            normalized.forEach(row => entryStore.put(row));
          }
          settingsStore.put({ key: marker, value: true });
        } catch (error) {
          failure = error;
          try { tx.abort(); } catch (_) {}
        }
      };
      entriesRequest.onsuccess = () => { rows = entriesRequest.result || []; process(); };
      entriesRequest.onerror = () => { failure = entriesRequest.error || new Error('Mevcut kelimeler okunamadı.'); try { tx.abort(); } catch (_) {} };
      markerRequest.onsuccess = () => { markerRow = markerRequest.result || null; process(); };
      markerRequest.onerror = () => { failure = markerRequest.error || new Error('Veri güncelleme durumu okunamadı.'); try { tx.abort(); } catch (_) {} };
      tx.oncomplete = () => failure ? reject(failure) : resolve(result);
      tx.onerror = () => reject(failure || tx.error || new Error('Mevcut kelimeler düzenlenemedi.'));
      tx.onabort = () => reject(failure || tx.error || new Error('Mevcut kelimeleri düzenleme işlemi iptal edildi.'));
    });
  }

  async function restoreAll(payload) {
    if (!payload || !Array.isArray(payload.collections) || !Array.isArray(payload.entries)) {
      throw new Error('Bu dosya geçerli bir kelime defteri yedeği değil.');
    }
    const normalizedEntries = mergeEntryRowsByListWord(payload.entries);
    const db = await openDB();
    const tx = db.transaction(['collections', 'entries', 'logs', 'settings'], 'readwrite');
    const completion = new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error('Yedek geri yüklenemedi.'));
      tx.onabort = () => reject(tx.error || new Error('Geri yükleme iptal edildi.'));
    });
    try {
      for (const name of ['collections', 'entries', 'logs', 'settings']) tx.objectStore(name).clear();
      payload.collections.forEach((row) => tx.objectStore('collections').put(row));
      normalizedEntries.forEach((row) => tx.objectStore('entries').put(row));
      (payload.logs || []).forEach((row) => tx.objectStore('logs').put(row));
      (payload.settings || []).forEach((row) => tx.objectStore('settings').put(row));
    } catch (error) {
      try { tx.abort(); } catch (_) {}
      await completion.catch(() => {});
      throw error;
    }
    await completion;
  }

  async function removeCollectionData(collectionId) {
    if (!collectionId) throw new Error('Silinecek liste seçilmedi.');
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['entries', 'logs', 'collections'], 'readwrite');
      const entryStore = tx.objectStore('entries');
      const logStore = tx.objectStore('logs');
      const entriesRequest = entryStore.getAll();
      const logsRequest = logStore.getAll();
      let failed = null;
      entriesRequest.onsuccess = () => {
        try { (entriesRequest.result || []).filter(entry => entry.collectionId === collectionId).forEach(entry => entryStore.delete(entry.id)); }
        catch (error) { failed = error; try { tx.abort(); } catch (_) {} }
      };
      logsRequest.onsuccess = () => {
        try { (logsRequest.result || []).filter(log => log.collectionId === collectionId).forEach(log => logStore.delete(log.id)); }
        catch (error) { failed = error; try { tx.abort(); } catch (_) {} }
      };
      entriesRequest.onerror = () => { failed = entriesRequest.error || new Error('Liste kelimeleri okunamadı.'); try { tx.abort(); } catch (_) {} };
      logsRequest.onerror = () => { failed = logsRequest.error || new Error('Liste çalışma kayıtları okunamadı.'); try { tx.abort(); } catch (_) {} };
      tx.objectStore('collections').delete(collectionId);
      tx.oncomplete = () => failed ? reject(failed) : resolve();
      tx.onerror = () => reject(failed || tx.error || new Error('Liste silinemedi.'));
      tx.onabort = () => reject(failed || tx.error || new Error('Liste silme işlemi iptal edildi.'));
    });
  }

  async function resetCollectionStats(collectionId) {
    if (!collectionId) throw new Error('Sıfırlanacak liste seçilmedi.');
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['entries', 'logs'], 'readwrite');
      const entryStore = tx.objectStore('entries');
      const logStore = tx.objectStore('logs');
      const entriesRequest = entryStore.getAll();
      const logsRequest = logStore.getAll();
      let updated = 0;
      let removedLogs = 0;
      let failure = null;
      entriesRequest.onsuccess = () => {
        try {
          (entriesRequest.result || []).filter(entry => entry.collectionId === collectionId).forEach(entry => {
            entry.score = 0; entry.status = 'new'; entry.correctCount = 0; entry.wrongCount = 0;
            entry.lastAnswer = null; entry.lastTime = null; entry.updatedAt = Date.now();
            entryStore.put(entry); updated++;
          });
        } catch (error) { failure = error; try { tx.abort(); } catch (_) {} }
      };
      logsRequest.onsuccess = () => {
        try { (logsRequest.result || []).filter(log => log.collectionId === collectionId).forEach(log => { logStore.delete(log.id); removedLogs++; }); }
        catch (error) { failure = error; try { tx.abort(); } catch (_) {} }
      };
      entriesRequest.onerror = () => { failure = entriesRequest.error || new Error('Liste kelimeleri okunamadı.'); try { tx.abort(); } catch (_) {} };
      logsRequest.onerror = () => { failure = logsRequest.error || new Error('Liste çalışma kayıtları okunamadı.'); try { tx.abort(); } catch (_) {} };
      tx.oncomplete = () => failure ? reject(failure) : resolve({ updated, removedLogs });
      tx.onerror = () => reject(failure || tx.error || new Error('İstatistikler sıfırlanamadı.'));
      tx.onabort = () => reject(failure || tx.error || new Error('İstatistik sıfırlama işlemi iptal edildi.'));
    });
  }

  async function hasSeedImport(marker) {
    const row = await get('settings', marker);
    return Boolean(row && row.value === true);
  }


  function normalizeWordKey(value) {
    return String(value ?? '').trim().normalize('NFC').replace(/\s+/g,' ').toLocaleLowerCase('en-US');
  }

  async function saveEntryIfUnique(entry) {
    if (!entry || !entry.id || !entry.collectionId || !normalizeWordKey(entry.word)) throw new Error('Kelime kaydı geçerli değil.');
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['entries'], 'readwrite');
      const store = tx.objectStore('entries');
      const request = store.getAll();
      const result = { saved: false, duplicate: false };
      let failure = null;
      request.onsuccess = () => {
        try {
          const duplicate = (request.result || []).find(row => row.collectionId === entry.collectionId && row.id !== entry.id && normalizeWordKey(row.word) === normalizeWordKey(entry.word));
          if (duplicate) result.duplicate = true;
          else { store.put(entry); result.saved = true; }
        } catch (error) { failure = error; try { tx.abort(); } catch (_) {} }
      };
      request.onerror = () => { failure = request.error || new Error('Kelime kayıtları okunamadı.'); try { tx.abort(); } catch (_) {} };
      tx.oncomplete = () => failure ? reject(failure) : resolve(result);
      tx.onerror = () => reject(failure || tx.error || new Error('Kelime kaydedilemedi.'));
      tx.onabort = () => reject(failure || tx.error || new Error('Kelime kaydı iptal edildi.'));
    });
  }

  async function addEntriesIfUnique(collectionId, candidates) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['entries'], 'readwrite');
      const store = tx.objectStore('entries');
      const request = store.getAll();
      const result = { added: 0, merged: 0, skipped: 0 };
      let failure = null;
      request.onsuccess = () => {
        try {
          const rows = request.result || [];
          const byWord = new Map(rows.filter(row => row.collectionId === collectionId).map(row => [normalizeWordKey(row.word), row]));
          const ids = new Set(rows.map(row => String(row.id)));
          (Array.isArray(candidates) ? candidates : []).forEach(candidate => {
            const word = String(candidate?.word || '').trim();
            const meaning = String(candidate?.meaning || '').trim();
            if (!word || !meaning) { result.skipped++; return; }
            const key = normalizeWordKey(word);
            const existing = byWord.get(key);
            if (existing) {
              const meaningKey = value => String(value || '').trim().normalize('NFC').replace(/\s+/g,' ').toLocaleLowerCase('tr-TR');
              const meanings = String(existing.meaning || '').split(/\s+\/\s+/).map(value => value.trim()).filter(Boolean);
              if (meanings.some(value => meaningKey(value) === meaningKey(meaning))) { result.skipped++; return; }
              existing.meaning = [...meanings, meaning].join(' / ');
              existing.updatedAt = Date.now();
              store.put(existing);
              result.merged++;
              return;
            }
            let entryId = String(candidate.id || id());
            while (ids.has(entryId)) entryId = id();
            const entry = { ...candidate, id: entryId, collectionId, word, meaning };
            store.put(entry);
            ids.add(entryId); byWord.set(key, entry); result.added++;
          });
        } catch (error) {
          failure = error;
          try { tx.abort(); } catch (_) {}
        }
      };
      request.onerror = () => { failure = request.error || new Error('Kelimeler okunamadı.'); try { tx.abort(); } catch (_) {} };
      tx.oncomplete = () => failure ? reject(failure) : resolve(result);
      tx.onerror = () => reject(failure || tx.error || new Error('Toplu kelime aktarımı başarısız oldu.'));
      tx.onabort = () => reject(failure || tx.error || new Error('Toplu kelime aktarımı iptal edildi.'));
    });
  }

  async function moveEntriesAtomic(sourceId, destinationId, entryIds) {
    if (!sourceId || !destinationId || sourceId === destinationId) throw new Error('Kaynak ve hedef listeler farklı olmalı.');
    const selected = new Set((entryIds || []).map(String));
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['entries'], 'readwrite');
      const store = tx.objectStore('entries');
      const request = store.getAll();
      const result = { moved: 0, duplicates: 0, missing: 0 };
      let failure = null;
      request.onsuccess = () => {
        try {
          const rows = request.result || [];
          const existingTargetWords = new Set(rows.filter(row => row.collectionId === destinationId).map(row => normalizeWordKey(row.word)));
          const selectedRows = rows.filter(row => selected.has(String(row.id)) && row.collectionId === sourceId);
          result.missing = selected.size - selectedRows.length;
          selectedRows.forEach(row => {
            const key = normalizeWordKey(row.word);
            if (!key || existingTargetWords.has(key)) { result.duplicates++; return; }
            store.put({ ...row, collectionId: destinationId, updatedAt: Date.now() });
            existingTargetWords.add(key);
            result.moved++;
          });
        } catch (error) {
          failure = error;
          try { tx.abort(); } catch (_) {}
        }
      };
      request.onerror = () => { failure = request.error || new Error('Taşınacak kelimeler okunamadı.'); try { tx.abort(); } catch (_) {} };
      tx.oncomplete = () => failure ? reject(failure) : resolve(result);
      tx.onerror = () => reject(failure || tx.error || new Error('Kelime taşıma işlemi başarısız oldu.'));
      tx.onabort = () => reject(failure || tx.error || new Error('Kelime taşıma işlemi iptal edildi.'));
    });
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
        const normalizeWord = word => String(word || '').trim().normalize('NFC').replace(/\s+/g,' ').toLocaleLowerCase('en-US');
        const wordKey = (collectionId, word) => `${String(collectionId)}\u0000${normalizeWord(word)}`;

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

        const existingEntriesByWord = new Map(entries.map(entry => [wordKey(entry.collectionId, entry.word), entry]));
        const existingIds = new Set(entries.map(e => String(e.id)));

        // Keep words in different lists separate. Within one list, keep one headword row,
        // merge distinct Turkish meanings, and retain the most recently studied state.
        const seedEntriesByWord = new Map();
        payload.entries.forEach((source, index) => {
          const collectionId = collectionIdMap.get(String(source.collectionId));
          if (!collectionId || !source.word || !source.meaning) return;
          const key = wordKey(collectionId, source.word);
          const previous = seedEntriesByWord.get(key);
          if (!previous) {
            seedEntriesByWord.set(key, { source, index, collectionId, meanings: [String(source.meaning).trim()], correctCount: Number(source.correctCount||0), wrongCount: Number(source.wrongCount||0), starred: Boolean(source.starred), hidden: Boolean(source.hidden), createdAt: Number(source.createdAt||0), updatedAt: Number(source.updatedAt||0) });
            return;
          }
          result.duplicatesSkipped++;
          const meaningKey = value => String(value || '').trim().normalize('NFC').replace(/\s+/g,' ').toLocaleLowerCase('tr-TR');
          if (!previous.meanings.some(value => meaningKey(value) === meaningKey(source.meaning))) previous.meanings.push(String(source.meaning).trim());
          previous.correctCount += Number(source.correctCount||0);
          previous.wrongCount += Number(source.wrongCount||0);
          previous.starred = previous.starred || Boolean(source.starred);
          previous.hidden = previous.hidden || Boolean(source.hidden);
          previous.createdAt = previous.createdAt && source.createdAt ? Math.min(previous.createdAt, Number(source.createdAt)) : previous.createdAt || Number(source.createdAt||0);
          previous.updatedAt = Math.max(previous.updatedAt, Number(source.updatedAt||0));
          const previousTime = Math.max(Number(previous.source.lastTime||0),Number(previous.source.updatedAt||0));
          const sourceTime = Math.max(Number(source.lastTime||0),Number(source.updatedAt||0));
          const previousScore = Number(previous.source.score || 0);
          const sourceScore = Number(source.score || 0);
          if (sourceTime > previousTime || (sourceTime === previousTime && sourceScore > previousScore)) {
            const oldSource = previous.source;
            previous.source = { ...oldSource, ...source };
            ['example','note','synonym','antonym','type','wordIcon','color'].forEach(field=>{if(!previous.source[field])previous.source[field]=oldSource[field]||source[field]||previous.source[field];});
            previous.index = index;
          } else {
            ['example','note','synonym','antonym','type','wordIcon','color'].forEach(field=>{if(!previous.source[field]&&source[field])previous.source[field]=source[field];});
          }
        });

        seedEntriesByWord.forEach(({ source, index, collectionId, meanings, correctCount, wrongCount, starred, hidden, createdAt, updatedAt }, key) => {
          const existing = existingEntriesByWord.get(key);
          if (existing) {
            const meaningKey = value => String(value || '').trim().normalize('NFC').replace(/\s+/g,' ').toLocaleLowerCase('tr-TR');
            const localMeanings = String(existing.meaning || '').split(/\s+\/\s+/).map(value => value.trim()).filter(Boolean);
            let changed = false;
            meanings.forEach(value => {
              if (value && !localMeanings.some(item => meaningKey(item) === meaningKey(value))) { localMeanings.push(value); changed = true; }
            });
            if (changed) { existing.meaning = localMeanings.join(' / '); existing.updatedAt = Date.now(); entryStore.put(existing); }
            result.duplicatesSkipped++;
            return;
          }
          let id = String(source.id || `entry-${index}`);
          id = id.startsWith('seed-entry-') ? id : `seed-entry-${id}`;
          if (existingIds.has(id)) id = `seed-entry-${now}-${index}`;
          const copy = { ...source, meaning: meanings.join(' / '), correctCount, wrongCount, starred, hidden, createdAt: createdAt || source.createdAt, updatedAt: Math.max(updatedAt, Number(source.updatedAt||0)), id, collectionId };
          entryStore.put(copy);
          existingEntriesByWord.set(key, copy);
          existingIds.add(id);
          result.entriesAdded++;
        });

        const logsByDate = new Map();
        logs.forEach(log => logsByDate.set(`${log.collectionId}\u0000${log.date}`, log));
        (Array.isArray(payload.logs) ? payload.logs : []).forEach((source, index) => {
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
    exportAll, restoreAll, removeCollectionData, resetCollectionStats, normalizeExistingEntries, hasSeedImport, mergeSeedBackup, addEntriesIfUnique, saveEntryIfUnique, moveEntriesAtomic
  };
})();

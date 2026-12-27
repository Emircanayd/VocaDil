(() => {
  'use strict';
  const DB = window.KelimeDB;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const COLORS = ['#d2d4d8','#6f93a6','#ed777c','#e5bd58','#77af8b','#579ed1','#9d79bd','#d873a4','#e88966','#4f8f9f','#4f9b91','#91a85d','#c28b55','#c56f61','#a66f91','#7d83bd','#71869b','#526d82'];
  const LIST_COLORS = ['#287da0','#b85e79','#548c75','#b18743','#7b6aa8','#647f98','#bc7958','#428f94','#73865d','#386b86','#3f8b9b','#3f907a','#9b754f','#9c6475','#8067a4','#5f78a8','#688b9b','#6e8170'];
  const LIST_ICON_OPTIONS = [
    ['book-open','Kitap'],['notebook-tabs','Defter'],['graduation-cap','Eğitim'],['globe-2','Dünya'],['target','Hedef'],['brain','Hafıza'],
    ['bookmark','İşaret'],['languages','Dil'],['library','Kütüphane'],['lightbulb','Fikir'],['briefcase-business','İş'],['heart','Favori'],
    ['book-text','Okuma'],['folder-open','Klasör'],['file-text','Belge'],['clipboard-list','Liste'],['microscope','Bilim'],['atom','Keşif'],
    ['message-circle','İfade'],['headphones','Dinleme'],['pen-line','Yazı'],['puzzle','Bulmaca'],['award','Başarı'],['compass','Yön']
  ];
  const LIST_ICONS = LIST_ICON_OPTIONS.map(([id])=>id);
  const WORD_ICON_OPTIONS = [
    ['bookmark','İşaret'],['book-open','Kitap'],['book-text','Okuma'],['notebook-tabs','Not'],['lightbulb','Fikir'],['target','Hedef'],
    ['brain','Hafıza'],['globe-2','Dünya'],['languages','Dil'],['message-circle','İfade'],['headphones','Dinleme'],['pen-line','Yazı'],
    ['star','Önemli'],['heart','Favori'],['compass','Yön'],['sparkles','Yeni'],['graduation-cap','Öğrenme'],['library','Arşiv']
  ];
  const WORD_ICONS = WORD_ICON_OPTIONS.map(([id])=>id);
  const LEGACY_ICON_ALIASES = {'eng':'globe-2','025':'graduation-cap','020':'book-open','030':'book-open','📘':'book-open','📚':'library','📓':'notebook-tabs','📒':'notebook-tabs','📖':'book-open','📝':'pen-line','🎓':'graduation-cap','🌍':'globe-2','🎯':'target','🧠':'brain','🔖':'bookmark','💡':'lightbulb','❤️':'heart','🎧':'headphones','📁':'folder-open'};
  const TYPES = ['İsim','Fiil','Sıfat','Zarf','Zamir','Edat','Bağlaç','Ünlem','Kalıp ifade','Diğer'];
  const FILTERS = [
    ['all','Tümü'], ['new','Yeni'], ['hard','Zor'], ['learning','Öğreniyorum'], ['learned','Öğrendim'], ['starred','Favoriler'], ['hidden','Gizlenen']
  ];
  const PRACTICES = [
    { id:'cards', title:'Kelime Kartları', icon:'layers-3', color:'blue' },
    { id:'quiz', title:'Çoktan Seçmeli', icon:'list-checks', color:'violet' }
  ];
  const state = {
    tab: 'words', collections: [], entries: [], logs: [], settings: {},
    activeCollectionId: 'default-collection', filter: 'all', search: '', searchOpen: false,
    practice: null, calendarDate: new Date(), modal: null, navTransition: null
  };

  const escapeHTML = (value='') => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ICONS = {
    'book-open':'<path d="M12 7v14"/><path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-4a3 3 0 0 0-3 2 3 3 0 0 0-3-2H5a2 2 0 0 1-2-2Z"/>',
    'notebook-tabs':'<path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><rect x="6" y="3" width="15" height="18" rx="2"/><path d="M14 3v5l2-1 2 1V3"/>',
    'graduation-cap':'<path d="m2 10 10-5 10 5-10 5-10-5Z"/><path d="M6 12v5c3.5 2.5 8.5 2.5 12 0v-5"/><path d="M22 10v6"/>',
    'globe-2':'<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z"/>',
    'target':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    'brain':'<path d="M12 18V5a3 3 0 0 0-5.8-1A4 4 0 0 0 4 11a4 4 0 0 0 2 7 3.5 3.5 0 0 0 6-2Z"/><path d="M12 18V5a3 3 0 0 1 5.8-1A4 4 0 0 1 20 11a4 4 0 0 1-2 7 3.5 3.5 0 0 1-6-2Z"/><path d="M8 8h.01M6 13h.01M16 8h.01M18 13h.01"/>',
    'bookmark':'<path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4V4Z"/>',
    'languages':'<path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h2"/><path d="M13 21l5-12 5 12"/><path d="M15 17h6"/>',
    'library':'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/><path d="M8 6h8M8 10h8"/>',
    'lightbulb':'<path d="M9 18h6M10 22h4"/><path d="M8 14a6 6 0 1 1 8 0c-.8.7-1 1.3-1 2H9c0-.7-.2-1.3-1-2Z"/>',
    'briefcase-business':'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2"/>',
    'heart':'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>',
    'book-text':'<path d="M12 7v14"/><path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-4a3 3 0 0 0-3 2 3 3 0 0 0-3-2H5a2 2 0 0 1-2-2Z"/><path d="M7 8h2M7 12h2M15 8h2M15 12h2"/>',
    'folder-open':'<path d="m3 7 2-3h5l2 3h7a2 2 0 0 1 2 2v1"/><path d="M3 9h18l-2 10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2L3 9Z"/>',
    'folder':'<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z"/>',
    'file-text':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    'clipboard-list':'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4.5h6a1.5 1.5 0 0 0-3-1.5 1.5 1.5 0 0 0-3 1.5ZM9 10h6M9 14h6M9 18h4"/>',
    'microscope':'<path d="m6 18 6-6 4 4-6 6H6Z"/><path d="m14 6 3-3 4 4-3 3M11 9l4 4M4 21h17M7 18v-3a5 5 0 0 1 5-5h1"/>',
    'atom':'<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4.5"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(120 12 12)"/>',
    'message-circle':'<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
    'headphones':'<path d="M3 14v-3a9 9 0 0 1 18 0v3"/><rect x="2" y="13" width="5" height="8" rx="2"/><rect x="17" y="13" width="5" height="8" rx="2"/>',
    'pen-line':'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z"/>',
    'puzzle':'<path d="M19 13h-2a2 2 0 1 0-4 0v2h-2v-2a2 2 0 1 0-4 0H5v-3h2a2 2 0 1 0 0-4H5V4a2 2 0 0 1 2-2h3v2a2 2 0 1 0 4 0V2h3a2 2 0 0 1 2 2v3h-2a2 2 0 1 0 0 4h2v2Z"/><path d="M5 13v7a2 2 0 0 0 2 2h7v-2a2 2 0 1 0-4 0v2"/>',
    'award':'<circle cx="12" cy="8" r="6"/><path d="m8.2 13.5-1.2 8 5-3 5 3-1.2-8"/><path d="m9.5 8 1.7 1.7L14.8 6"/>',
    'star':'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    'compass':'<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.7 5.7-5.7 2.7 2.7-5.7 5.7-2.7Z"/>',
    'map':'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15M15 6v15"/>',
    'book-marked':'<path d="M12 7v14"/><path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-4a3 3 0 0 0-3 2 3 3 0 0 0-3-2H5a2 2 0 0 1-2-2Z"/>',
    'settings-2':'<path d="M20 7h-9M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
    'search':'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    'plus':'<path d="M12 5v14M5 12h14"/>',
    'x':'<path d="m18 6-12 12M6 6l12 12"/>',
    'book-copy':'<path d="M8 8V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><rect x="2" y="6" width="14" height="16" rx="2"/><path d="M6 10h6M6 14h6M6 18h3"/>',
    'layers-3':'<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    'rotate-ccw':'<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    'list-checks':'<path d="m3 6 2 2 4-4M3 13l2 2 4-4M3 20l2 2 4-4M13 6h8M13 13h8M13 20h8"/>',
    'chart-no-axes-combined':'<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/><path d="M15 9h4v4"/>',
    'user-round':'<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
    'chevron-down':'<path d="m6 9 6 6 6-6"/>',
    'chevron-right':'<path d="m9 18 6-6-6-6"/>',
    'file-pen-line':'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L9 17l-4 1 1-4Z"/><path d="M3 7V5a2 2 0 0 1 2-2h7"/>',
    'folder-output':'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v2"/><path d="M3 10h18l-2 10H5L3 10Z"/><path d="m12 12 0 5m-3-3 3 3 3-3"/>',
    'share-2':'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4"/>',
    'file-pdf':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    'file-spreadsheet':'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8M12 13v4"/>',
    'archive':'<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
    'chart-column-increasing':'<path d="M3 3v18h18"/><path d="M8 16V9M13 16V5M18 16v-4"/>',
    'trash-2':'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/><path d="M10 11v5M14 11v5"/>',
    'sun':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    'moon':'<path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>',
    'volume-2':'<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    'info':'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    'download':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    'calendar':'<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    'check':'<path d="m5 12 4 4L19 6"/>',
    'arrow-left':'<path d="m12 19-7-7 7-7M5 12h14"/>',
    'arrow-right':'<path d="M5 12h14M12 5l7 7-7 7"/>',
    'sparkles':'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
    'ellipsis':'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    'clock':'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    'filter':'<path d="M4 5h16M7 12h10m-7 7h4"/>',
    'check-circle':'<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    'alert-circle':'<circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>'
  };
  function icon(name,size=24) { return `<svg class="ui-icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||ICONS['book-open']}</svg>`; }
  function collectionIcon(value,size=23) { const resolved=LIST_ICONS.includes(value)?value:(LEGACY_ICON_ALIASES[String(value||'')]||'book-open'); return icon(resolved,size); }
  function wordIcon(value,size=21) { const resolved=WORD_ICONS.includes(value)?value:(LEGACY_ICON_ALIASES[String(value||'')]||'bookmark'); return icon(resolved,size); }
  function dateLabel(value) { return formatShortDate(value); }
  const activeCollection = () => state.collections.find(c => c.id === state.activeCollectionId) || state.collections[0];
  const listEntries = (collectionId = state.activeCollectionId) => state.entries.filter(e => e.collectionId === collectionId);
  const rand = (items) => [...items].sort(() => Math.random() - .5);
  const formatDate = (date) => new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',year:'numeric'}).format(date);
  const formatShortDate = (value) => formatDate(new Date(value || Date.now()));
  const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };

  function toast(message) {
    const root = $('#toast-root');
    const item = document.createElement('div'); item.className = 'toast'; item.textContent = message;
    root.append(item); setTimeout(() => item.remove(), 2800);
  }

  function openModal(title, body, {wide=false, sheet=false, onClose=null} = {}) {
    state.modal = { onClose };
    $('#modal-root').innerHTML = `<div class="modal-backdrop ${sheet?'sheet-mode':''}" data-action="backdrop"><section class="modal ${wide?'fullscreen':''} ${sheet?'sheet':''}" role="dialog" aria-modal="true" aria-label="${escapeHTML(title)}"><header class="modal-header"><div class="modal-title">${escapeHTML(title)}</div><button class="close-button" data-action="close-modal" aria-label="Kapat">${icon('x',18)}</button></header><div class="modal-body">${body}</div></section></div>`;
  }
  function closeModal() {
    const cb = state.modal?.onClose; state.modal = null; $('#modal-root').innerHTML = ''; if (cb) cb();
  }

  function setTheme(theme) {
    state.settings.theme = theme;
    document.body.classList.toggle('light', theme === 'light');
    DB.saveSettings({theme}).catch(() => {});
  }

  function updateHeader() {
    const col = activeCollection();
    $('#active-list-name').textContent = col?.name || 'VocaDil';
    $('#active-list-icon').innerHTML = collectionIcon(col?.icon || 'book-open',22);
    $('#active-list-button').style.setProperty('--list-accent', col?.color || '#287da0');
    $('#header-settings').style.display = state.tab === 'words' ? '' : 'none';
    $('#header-search').style.display = state.tab === 'words' ? '' : 'none';
    $$('.nav-item').forEach(button => { button.classList.toggle('active', button.dataset.tab === state.tab); const target=$('.nav-symbol',button); if(target) target.innerHTML=icon(target.dataset.icon||'book-open',24); });
  }

  function visibleEntries() {
    let rows = listEntries();
    if (state.filter === 'hidden') rows = rows.filter(e => e.hidden);
    else rows = rows.filter(e => !e.hidden);
    if (state.filter === 'starred') rows = rows.filter(e => e.starred);
    else if (!['all','hidden'].includes(state.filter)) rows = rows.filter(e => (e.status || 'new') === state.filter);
    const q = state.search.trim().toLocaleLowerCase('tr-TR');
    if (q) rows = rows.filter(e => `${e.word} ${e.meaning} ${e.note||''} ${e.synonym||''} ${e.antonym||''}`.toLocaleLowerCase('tr-TR').includes(q));
    const sort = state.settings.sort || 'newest';
    rows.sort((a,b) => {
      if (sort === 'oldest') return (a.createdAt||0)-(b.createdAt||0);
      if (sort === 'az') return a.word.localeCompare(b.word,'en',{sensitivity:'base'});
      if (sort === 'za') return b.word.localeCompare(a.word,'en',{sensitivity:'base'});
      if (sort === 'score') return (b.score||0)-(a.score||0);
      return (b.createdAt||0)-(a.createdAt||0);
    });
    return rows;
  }

  function renderWords() {
    const col = activeCollection();
    if (!col) return '<div class="empty-state"><h3>Kelime defterin hazırlanıyor</h3></div>';
    const list = visibleEntries();
    const total = state.filter === 'hidden' ? listEntries().filter(e=>e.hidden).length : listEntries().filter(e=>!e.hidden).length;
    let html = '';
    if (state.searchOpen) {
      html += `<div class="word-toolbar"><input id="word-search" class="search-field" type="search" placeholder="Kelime veya anlam ara..." value="${escapeHTML(state.search)}" autocomplete="off"><button class="icon-button" data-action="clear-search" aria-label="Aramayı temizle">×</button></div>`;
    }
    html += `<div class="filter-row">${FILTERS.map(([id,label])=>`<button class="filter-chip ${state.filter===id?'active':''}" data-action="filter" data-filter="${id}">${label}</button>`).join('')}</div>`;
    if (!total) {
      html += `<div class="empty-state"><div class="empty-icon">${icon('book-open',42)}</div><h3>Kelime defterin hazır</h3><p>Bu listeye ilk İngilizce kelimeni ekleyerek başlayabilirsin. Eklediğin kelimeler bu cihazda saklanır.</p></div>`;
    } else if (!list.length) {
      html += `<div class="empty-state"><div class="empty-icon">⌕</div><h3>Kelime bulunamadı</h3><p>Bu filtrede gösterilecek kelime yok. Başka bir filtre deneyebilirsin.</p></div>`;
    } else {
      html += `<div class="muted-small" style="margin:2px 4px 10px">${list.length} kelime${list.length===1?'':' '} gösteriliyor</div><div class="word-list">${list.map(e => `
        <button class="word-row" data-action="word-detail" data-id="${e.id}">
          <span class="word-mark" style="--word-color:${escapeHTML(e.color||COLORS[0])};color:${escapeHTML(e.color||COLORS[0])}">${wordIcon(e.wordIcon||'bookmark',21)}</span>
          <span class="word-content"><span class="word-en">${state.settings.hideWords?'••••••':escapeHTML(e.word)}</span><span class="word-tr">${state.settings.hideMeanings?'••••••':escapeHTML(e.meaning)}</span></span>
          ${e.type?`<span class="word-type">${escapeHTML(e.type.toLocaleLowerCase('tr-TR'))}</span>`:''}
        </button>`).join('')}</div>`;
    }
    html += `<button class="fab no-print" data-action="add-word" aria-label="Kelime ekle">${icon('plus',28)}</button>`;
    return html;
  }

  function renderPractice() {
    const col = activeCollection();
    const count = listEntries().filter(e=>!e.hidden).length;
    return `<div class="page-intro"><p class="eyebrow">VOCADIL · STUDY</p><h1 class="page-heading">Alıştırmalar</h1><p class="page-subtitle">${escapeHTML(col?.name||'Kelime listen')} · ${count} kelime</p></div>
      <div class="practice-grid">${PRACTICES.map(p=>`<button class="practice-card ${p.color}" data-action="start-practice" data-mode="${p.id}"><span class="practice-title">${p.title}</span><span class="practice-icon">${icon(p.icon,54)}</span></button>`).join('')}</div>`;
  }

  function getStreak(logs) {
    const days = new Set(logs.filter(l=>(l.correct||0)+(l.wrong||0)>0).map(l=>l.date));
    let cursor = new Date(); cursor.setHours(0,0,0,0);
    if (!days.has(todayKey())) cursor.setDate(cursor.getDate()-1);
    let streak = 0;
    while (days.has(`${cursor.getFullYear()}-${String(cursor.getMonth()+1).padStart(2,'0')}-${String(cursor.getDate()).padStart(2,'0')}`)) { streak++; cursor.setDate(cursor.getDate()-1); }
    return streak;
  }

  function renderCalendar() {
    const d = state.calendarDate;
    const year = d.getFullYear(), month = d.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay()+6)%7;
    const daysInMonth = new Date(year,month+1,0).getDate();
    const prevDays = new Date(year,month,0).getDate();
    const studied = new Set(state.logs.filter(l=>l.collectionId===state.activeCollectionId && (l.correct+l.wrong)>0).map(l=>l.date));
    let days = '';
    ['P','S','Ç','P','C','C','P'].forEach(x=>days += `<div class="calendar-day-label">${x}</div>`);
    for (let i=0;i<42;i++) {
      let num, date, outside=false;
      if (i<startOffset) { num=prevDays-startOffset+i+1; date=new Date(year,month-1,num); outside=true; }
      else if (i>=startOffset+daysInMonth) { num=i-(startOffset+daysInMonth)+1; date=new Date(year,month+1,num); outside=true; }
      else { num=i-startOffset+1; date=new Date(year,month,num); }
      const key=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
      const today=key===todayKey();
      days += `<div class="calendar-day ${outside?'outside':''} ${today?'today':''} ${studied.has(key)?'studied':''}">${num}</div>`;
    }
    return `<div class="calendar-card"><div class="calendar-head"><button class="circle-button" data-action="calendar-prev">‹</button><strong>${new Intl.DateTimeFormat('tr-TR',{month:'long',year:'numeric'}).format(d)}</strong><button class="circle-button" data-action="calendar-next">›</button></div><div class="calendar-grid">${days}</div></div>`;
  }

  function renderStats() {
    const entries = listEntries().filter(e=>!e.hidden);
    const learned = entries.filter(e=>e.status==='learned').length;
    const hard = entries.filter(e=>e.status==='hard').length;
    const ratio = entries.length ? Math.round(learned/entries.length*100) : 0;
    const logs = state.logs.filter(l=>l.collectionId===state.activeCollectionId);
    const streak = getStreak(logs);
    const totalCorrect = logs.reduce((s,l)=>s+l.correct,0);
    const totalWrong = logs.reduce((s,l)=>s+l.wrong,0);
    const xp = logs.reduce((s,l)=>s+l.xp,0);
    return `<h1 class="page-heading">İstatistikler</h1>
      <div class="muted-small" style="margin:-12px 3px 20px">${escapeHTML(activeCollection()?.name||'VocaDil')}</div>
      <div class="stats-grid">
        <div class="stat-card green"><div class="stat-label">Öğrenme Oranı</div><div class="stat-value">${ratio}<small style="font-size:16px">%</small></div><div class="learning-meter"><span style="width:${ratio}%"></span></div></div>
        <div style="display:grid;gap:12px"><div class="stat-card blue"><div class="stat-label">⚡ Günlük Seri</div><div class="stat-value">${streak}</div></div><div class="stat-card"><div class="stat-label">▤ Öğrenilen Kelime</div><div class="stat-value">${learned}</div></div></div>
      </div>
      ${renderCalendar()}
      <h2 class="section-title">Genel Bakış</h2>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-label">Toplam Kelime</div><div class="stat-value">${entries.length}</div></div>
        <div class="stat-card"><div class="stat-label">Zor Kelime</div><div class="stat-value">${hard}</div></div>
        <div class="stat-card"><div class="stat-label">Doğru Cevap</div><div class="stat-value">${totalCorrect}</div></div>
        <div class="stat-card"><div class="stat-label">Yanlış Cevap</div><div class="stat-value">${totalWrong}</div></div>
      </div>
      <div class="panel" style="margin-top:12px;display:flex;justify-content:space-between;align-items:center"><span class="muted-small">Toplam kazanılan puan</span><strong style="font-size:23px">${xp} XP</strong></div>`;
  }

  function renderProfile() {
    return `<h1 class="page-heading">Profil</h1>
      <h2 class="section-title">Ayarlar</h2>
      <div class="profile-group">
        <button class="profile-action" data-action="appearance"><span class="profile-icon">${icon('sun',25)}</span><span><strong>Görünüm ve Tema</strong><small>Koyu veya açık görünümü seç</small></span><span class="arrow">${icon('chevron-right',18)}</span></button>
        <button class="profile-action" data-action="list-settings"><span class="profile-icon">${icon('settings-2',25)}</span><span><strong>Liste Seçenekleri</strong><small>Sıralama ve görünüm ayarları</small></span><span class="arrow">${icon('chevron-right',18)}</span></button>
        <button class="profile-action" data-action="sound-settings"><span class="profile-icon">${icon('volume-2',25)}</span><span><strong>Sesletim Seçenekleri</strong><small>İngilizce telaffuz tercihleri</small></span><span class="arrow">${icon('chevron-right',18)}</span></button>
        <button class="profile-action" data-action="backup"><span class="profile-icon">${icon('download',25)}</span><span><strong>Yedekle ve Geri Yükle</strong><small>Kelime listelerini dışa aktar veya geri yükle</small></span><span class="arrow">${icon('chevron-right',18)}</span></button>
      </div>
      <h2 class="section-title">VocaDil</h2>
      <div class="profile-group">
        <button class="profile-action" data-action="about"><span class="profile-icon">${icon('info',25)}</span><span><strong>Uygulama Hakkında</strong><small>VocaDil hakkında</small></span><span class="arrow">${icon('chevron-right',18)}</span></button>
      </div>`;
  }

  function render() {
    document.body.classList.remove('in-practice');
    updateHeader();
    const main = $('#main-content');
    if (state.tab === 'words') main.innerHTML = renderWords();
    else if (state.tab === 'practice') main.innerHTML = renderPractice();
    else if (state.tab === 'stats') main.innerHTML = renderStats();
    else main.innerHTML = renderProfile();
    if (state.navTransition) {
      // Opacity-only crossfade keeps the page physically still and avoids blur/transform compositing jitter.
      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!reduceMotion && typeof main.animate === 'function') {
        main.getAnimations?.().forEach(animation => animation.cancel());
        main.animate([{ opacity: .90 }, { opacity: 1 }], {
          duration: 250,
          easing: 'cubic-bezier(.22,1,.36,1)',
          fill: 'both'
        });
      }
      state.navTransition = null;
    }
    document.body.classList.toggle('light', state.settings.theme === 'light');
  }

  function colorPalette(selected) {
    return `<div class="color-palette">${COLORS.map((c,i)=>`<button type="button" class="color-option ${c===selected?'selected':''}" style="background:${c}" data-action="select-color" data-color="${c}" aria-label="Kelime rengi ${i+1}" title="Kelime rengi ${i+1}">${c===selected?'✓':''}</button>`).join('')}</div>`;
  }

  function wordIconPalette(selected) {
    return WORD_ICON_OPTIONS.map(([id,label])=>`<button type="button" class="word-icon-choice ${id===selected?'selected':''}" data-action="select-word-icon" data-icon="${id}" aria-label="${label}" title="${label}">${wordIcon(id,21)}<small>${label}</small></button>`).join('');
  }

  function openWordForm(entry=null) {
    const e = entry || { word:'',meaning:'',example:'',color:COLORS[0],wordIcon:'bookmark',type:'',note:'',synonym:'',antonym:'' };
    const collections = state.collections.filter(c=>!c.archived);
    openModal(entry?'Kelimeyi Düzenle':'Kelime Ekle', `<form id="word-form" class="form-stack" data-id="${entry?.id||''}">
      <label><span class="field-label">Kelime Listesi</span><select class="select-field" name="collectionId">${collections.map(c=>`<option value="${c.id}" ${(entry?.collectionId||state.activeCollectionId)===c.id?'selected':''}>${escapeHTML(c.name)}</option>`).join('')}</select></label>
      <input class="field" name="word" placeholder="Kelime" value="${escapeHTML(e.word)}" required maxlength="100" autocomplete="off">
      <input class="field" name="meaning" placeholder="Karşılık" value="${escapeHTML(e.meaning)}" required maxlength="250">
      <input class="field" name="example" placeholder="Örnek" value="${escapeHTML(e.example||'')}" maxlength="500">
      <div><span class="field-label">Kelime Rengi</span><div id="word-color-picker">${colorPalette(e.color||COLORS[0])}</div><input type="hidden" name="color" value="${escapeHTML(e.color||COLORS[0])}"></div>
      <div><span class="field-label">Kelime Simgesi</span><div id="word-icon-picker" class="word-icon-picker">${wordIconPalette(e.wordIcon||'bookmark')}</div><input type="hidden" name="wordIcon" value="${escapeHTML(e.wordIcon||'bookmark')}"></div>
      <label><span class="field-label">Kelime Türü</span><select class="select-field" name="type"><option value="">Kelime Türü</option>${TYPES.map(t=>`<option ${e.type===t?'selected':''}>${t}</option>`).join('')}</select></label>
      <input class="field" name="note" placeholder="Tanım / Notlar" value="${escapeHTML(e.note||'')}" maxlength="500">
      <input class="field" name="synonym" placeholder="Eş Anlamlı" value="${escapeHTML(e.synonym||'')}" maxlength="250">
      <input class="field" name="antonym" placeholder="Zıt Anlamlı" value="${escapeHTML(e.antonym||'')}" maxlength="250">
      <div class="button-row"><button class="primary-button" type="submit">${entry?'Kaydet':'Kelime Ekle'}</button>${entry?`<button class="danger-button" type="button" data-action="delete-entry" data-id="${entry.id}">Sil</button>`:''}</div>
    </form>`);
  }

  function openWordDetail(entry) {
    const rows = [ ['Karşılık',entry.meaning], ['Örnek',entry.example], ['Tanım / Notlar',entry.note], ['Eş Anlamlı',entry.synonym], ['Zıt Anlamlı',entry.antonym], ['Kelime Türü',entry.type] ].filter(([,v])=>v);
    openModal('Kelime Detayı', `<div class="form-stack">
      <div class="word-detail-heading"><span class="word-detail-mark" style="--word-color:${escapeHTML(entry.color||COLORS[0])};color:${escapeHTML(entry.color||COLORS[0])}">${wordIcon(entry.wordIcon||'bookmark',27)}</span><div style="flex:1;min-width:0"><div style="font-size:27px;font-weight:850;overflow-wrap:anywhere">${escapeHTML(entry.word)}</div><div class="muted-small">${escapeHTML(entry.type||'Kelime')}</div></div><button class="secondary-button" style="min-height:40px;padding:8px 12px" data-action="speak" data-text="${escapeHTML(entry.word)}">🔊</button></div>
      ${rows.map(([label,value])=>`<div class="panel"><div class="field-label">${label}</div><div>${escapeHTML(value)}</div></div>`).join('')}
      <div class="inline-row"><span class="muted-small">Öğrenme durumu</span><strong style="margin-left:auto">${statusLabel(entry.status)}</strong></div>
      <div class="button-row"><button class="secondary-button" data-action="edit-entry" data-id="${entry.id}">Düzenle</button><button class="secondary-button" data-action="toggle-star" data-id="${entry.id}">${entry.starred?'★ Favoriden çıkar':'☆ Favoriye ekle'}</button></div>
      <div class="button-row"><button class="secondary-button" data-action="set-status" data-id="${entry.id}" data-status="hard">Zor</button><button class="secondary-button" data-action="set-status" data-id="${entry.id}" data-status="learning">Öğreniyorum</button><button class="secondary-button" data-action="set-status" data-id="${entry.id}" data-status="learned">Öğrendim</button></div>
      <button class="secondary-button" data-action="toggle-hidden" data-id="${entry.id}">${entry.hidden?'Gizlemeyi kaldır':'Bu kelimeyi gizle'}</button>
    </div>`);
  }

  function statusLabel(status) { return ({new:'Yeni',hard:'Zor',learning:'Öğreniyorum',learned:'Öğrendim'}[status||'new']); }

  function openCollections() {
    const rows = state.collections.filter(c=>!c.archived).map(c=>`<div class="collection-option-wrap"><button class="collection-option" data-action="choose-collection" data-id="${c.id}"><span class="option-icon" style="--list-accent:${escapeHTML(c.color||'#287da0')}">${collectionIcon(c.icon,22)}</span><span class="collection-option-main"><strong>${escapeHTML(c.name)}</strong><small>${listEntries(c.id).length} kelime${c.id===state.activeCollectionId?' · Seçili':''}</small></span></button><button class="collection-more" data-action="collection-menu" data-id="${c.id}" aria-label="Liste işlemleri">${icon('ellipsis',20)}</button></div>`).join('');
    openModal('Kelime Listeleri', `<div class="form-stack"><p class="muted-small">Çalışmak istediğin listeyi seç. Diğer işlemler için liste satırındaki menüyü aç.</p><div class="collection-list">${rows||'<div class="empty-inline">Henüz liste yok.</div>'}</div><button class="primary-button" data-action="add-collection">${icon('plus',18)} Liste Oluştur</button><button class="secondary-button" data-action="manage-collections">${icon('archive',18)} Liste Yönetimi ve Arşiv</button></div>`,{sheet:true});
  }

  function openCollectionForm(collection=null) {
    const c = collection || {name:'',icon:'book-open',color:LIST_COLORS[0]};
    const selectedIcon = LIST_ICONS.includes(c.icon) ? c.icon : 'book-open';
    const colorOptions = [...new Set([c.color || LIST_COLORS[0], ...LIST_COLORS])];
    openModal(collection?'Listeyi Düzenle':'Liste Oluştur', `<form id="collection-form" class="form-stack" data-id="${collection?.id||''}">
      <label><span class="field-label">Liste adı</span><input class="field" name="name" placeholder="Örn. Reading Passages" value="${escapeHTML(c.name)}" maxlength="60" required></label>
      <div><span class="field-label">Liste simgesi</span><div class="list-icon-picker">${LIST_ICON_OPTIONS.map(([i,label])=>`<button type="button" class="list-icon-choice ${i===selectedIcon?'selected':''}" data-action="select-list-icon" data-icon="${i}" aria-label="${label}" title="${label}">${icon(i,22)}<small>${label}</small></button>`).join('')}</div><input type="hidden" name="icon" value="${selectedIcon}"></div>
      <div><span class="field-label">Liste rengi</span><div class="list-color-picker">${colorOptions.map(color=>`<button type="button" class="list-color-choice ${color===(c.color||LIST_COLORS[0])?'selected':''}" style="--choice-color:${color}" data-action="select-list-color" data-color="${color}" aria-label="Renk seç">${color===(c.color||LIST_COLORS[0])?icon('check',18):''}</button>`).join('')}</div><input type="hidden" name="color" value="${escapeHTML(c.color||LIST_COLORS[0])}"></div>
      <button class="primary-button" type="submit">${collection?'Değişiklikleri Kaydet':'Liste Oluştur'}</button>
    </form>`,{sheet:true});
  }

  function openCollectionActions(collectionId) {
    const c=state.collections.find(x=>x.id===collectionId); if(!c)return;
    const count=listEntries(c.id).length;
    const actions=[
      ['edit-collection','file-pen-line','Düzenle',''],
      ['move-collection-words','folder-output','Kelimeleri Taşı',''],
      ['share-collection','share-2','Paylaş',''],
      ['export-collection-pdf','file-pdf','PDF Çıktı',''],
      ['export-collection-csv','file-spreadsheet','CSV Çıktı',''],
      ['archive-collection','archive',c.archived?'Arşivden Çıkar':'Arşivle',''],
      ['reset-collection-stats','chart-no-axes-combined','İstatistikleri Sıfırla','danger-soft'],
      ['delete-collection','trash-2','Listeyi Sil','danger-soft']
    ];
    openModal('Liste İşlemleri', `<div class="collection-summary"><span class="summary-list-icon" style="--list-accent:${escapeHTML(c.color||'#287da0')}">${collectionIcon(c.icon,25)}</span><strong>${escapeHTML(c.name)}</strong><div class="summary-meta"><span>Kelime Sayısı <b>${count}</b></span><span>Oluşturulma Tarihi <b>${dateLabel(c.createdAt)}</b></span></div></div><div class="collection-actions">${actions.map(([action,ico,label,cls])=>`<button class="collection-action ${cls}" data-action="${action}" data-id="${c.id}"><span>${icon(ico,24)}</span><strong>${label}</strong></button>`).join('')}</div>`,{sheet:true});
  }

  function openManageCollections() {
    const rows=state.collections.map(c=>`<div class="manage-collection-row"><span class="option-icon" style="--list-accent:${escapeHTML(c.color||'#287da0')}">${collectionIcon(c.icon,22)}</span><span class="collection-option-main"><strong>${escapeHTML(c.name)}</strong><small>${listEntries(c.id).length} kelime · ${c.archived?'Arşivlendi':'Aktif'}</small></span><button class="collection-more" data-action="collection-menu" data-id="${c.id}" aria-label="Liste işlemleri">${icon('ellipsis',19)}</button></div>`).join('');
    openModal('Liste Yönetimi', `<div class="form-stack"><div class="collection-list">${rows}</div><button class="primary-button" data-action="add-collection">${icon('plus',18)} Yeni Liste Oluştur</button></div>`,{sheet:true});
  }

  function openMoveWords(collectionId) {
    const c=state.collections.find(x=>x.id===collectionId); if(!c)return;
    const words=listEntries(c.id);
    const destinations=state.collections.filter(x=>x.id!==c.id&&!x.archived);
    if(!words.length){toast('Bu listede taşınacak kelime yok.');return;}
    if(!destinations.length){toast('Önce başka bir kelime listesi oluştur.');return;}
    openModal('Kelimeleri Taşı', `<form id="move-words-form" class="form-stack" data-source="${c.id}"><label><span class="field-label">Hedef liste</span><select class="select-field" name="destination">${destinations.map(d=>`<option value="${d.id}">${escapeHTML(d.name)}</option>`).join('')}</select></label><div class="move-list-toolbar"><strong>${words.length} kelime</strong><button class="text-button" type="button" data-action="toggle-all-move">Tümünü Seç</button></div><div class="move-word-list">${words.map(e=>`<label class="move-word-option"><input type="checkbox" name="entryIds" value="${e.id}" checked><span><b>${escapeHTML(e.word)}</b><small>${escapeHTML(e.meaning)}</small></span></label>`).join('')}</div><button class="primary-button" type="submit">Seçilen Kelimeleri Taşı</button></form>`,{sheet:true});
  }

  async function shareCollection(collectionId) {
    const c=state.collections.find(x=>x.id===collectionId); if(!c)return;
    const words=listEntries(c.id);
    const text=`${c.name} · VocaDil\n\n${words.map(e=>`${e.word} — ${e.meaning}${e.example?`\n${e.example}`:''}`).join('\n\n')}`;
    try {
      if(navigator.share) await navigator.share({title:`VocaDil · ${c.name}`,text});
      else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);toast('Liste panoya kopyalandı.');}
      else await downloadBlob(new Blob([text],{type:'text/plain;charset=utf-8'}),`vocadil-${safeFileName(c.name)}.txt`);
    } catch(e) { if(e.name!=='AbortError') toast('Paylaşım başlatılamadı.'); }
  }

  function safeFileName(value) { return String(value||'liste').normalize('NFKD').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-|-$/g,'').toLowerCase()||'liste'; }

  async function exportCollectionPDF(collectionId) {
    const c=state.collections.find(x=>x.id===collectionId); if(!c)return;
    if(state.modal) closeModal();
    const words=listEntries(c.id).filter(e=>!e.hidden).sort((a,b)=>a.word.localeCompare(b.word,'en',{sensitivity:'base'}));
    const root=$('#print-root');
    root.innerHTML=`<div class="print-document"><header class="print-head"><div class="print-brand">VocaDil</div><h1>${escapeHTML(c.name)}</h1><p>${words.length} kelime · ${formatDate(new Date())}</p></header><table class="print-table"><thead><tr><th>English</th><th>Türkçe</th><th>Tür</th></tr></thead><tbody>${words.map(e=>`<tr><td><strong>${escapeHTML(e.word)}</strong>${e.example?`<small>${escapeHTML(e.example)}</small>`:''}</td><td>${escapeHTML(e.meaning)}${e.note?`<small>${escapeHTML(e.note)}</small>`:''}</td><td>${escapeHTML(e.type||'—')}</td></tr>`).join('')}</tbody></table><footer class="print-foot">Developed by Emircan for Yaren ♥</footer></div>`;
    document.body.classList.add('printing');
    const cleanup=()=>{document.body.classList.remove('printing');root.innerHTML='';window.removeEventListener('afterprint',cleanup);};
    window.addEventListener('afterprint',cleanup,{once:true});
    setTimeout(()=>window.print(),120);
  }

  async function exportCSV(collectionId=state.activeCollectionId) {
    const c=state.collections.find(x=>x.id===collectionId); if(!c)return;
    const rows=listEntries(collectionId);
    const header=['Kelime','Karşılık','Örnek','Tanım / Notlar','Eş Anlamlı','Zıt Anlamlı','Kelime Türü','Renk','Durum'];
    const lines=[header,...rows.map(e=>[e.word,e.meaning,e.example,e.note,e.synonym,e.antonym,e.type,e.color,statusLabel(e.status)])].map(row=>row.map(csvEscape).join(';'));
    await downloadBlob(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),`vocadil-${safeFileName(c.name)}-${todayKey()}.csv`);
    toast('CSV dosyası hazırlandı.');
  }

  function openListSettings() {
    const s=state.settings;
    openModal('Liste Görünümü Ayarları', `<form id="list-settings-form" class="form-stack">
      <label><span class="field-label">Kelime sırası</span><select class="select-field" name="sort"><option value="newest" ${s.sort==='newest'?'selected':''}>Son eklenen başta</option><option value="oldest" ${s.sort==='oldest'?'selected':''}>İlk eklenen başta</option><option value="az" ${s.sort==='az'?'selected':''}>A → Z</option><option value="za" ${s.sort==='za'?'selected':''}>Z → A</option><option value="score" ${s.sort==='score'?'selected':''}>Öğrenme puanına göre</option></select></label>
      <label class="checkbox-row"><input type="checkbox" name="hideWords" ${s.hideWords?'checked':''}><span>Kelimeleri gizle</span></label>
      <label class="checkbox-row"><input type="checkbox" name="hideMeanings" ${s.hideMeanings?'checked':''}><span>Karşılıkları gizle</span></label>
      <button class="primary-button" type="submit">Kaydet</button>
    </form>`);
  }

  function openAppearance() {
    openModal('Görünüm ve Tema', `<div class="form-stack"><p class="muted-small">Uygulamanın görünümünü seç.</p><button class="${state.settings.theme==='dark'?'primary-button':'secondary-button'}" data-action="theme" data-theme="dark">${icon('moon',19)} Koyu tema</button><button class="${state.settings.theme==='light'?'primary-button':'secondary-button'}" data-action="theme" data-theme="light">${icon('sun',19)} Açık tema</button></div>`,{sheet:true});
  }
  function openSoundSettings() {
    openModal('Sesletim Seçenekleri', `<form id="sound-form" class="form-stack">
      <label class="checkbox-row"><input type="checkbox" name="autoSpeak" ${state.settings.autoSpeak?'checked':''}><span>Alıştırmalarda kelimeyi otomatik seslendir</span></label>
      <label><span class="field-label">İngilizce ses tercihi</span><select class="select-field" name="accent"><option value="en-US" ${state.settings.accent==='en-US'?'selected':''}>İngilizce (ABD)</option><option value="en-GB" ${state.settings.accent==='en-GB'?'selected':''}>İngilizce (Birleşik Krallık)</option></select></label>
      <button class="secondary-button" type="button" data-action="test-speech">Örnek kelimeyi dinle</button>
      <p class="muted-small">Seslendirme iPhone'un kullanılabilir seslerine bağlıdır. Bazı sesler internet bağlantısı veya önceden indirilmiş sistem ses paketi gerektirebilir.</p>
      <button class="primary-button" type="submit">Kaydet</button>
    </form>`);
  }
  function openBackup() {
    openModal('Yedekle & Geri Yükle', `<div class="form-stack">
      <div class="panel"><strong>Yerel yedek</strong><p class="muted-small">Kelime listelerin, kelimelerin, öğrenme durumların ve istatistiklerin JSON dosyasına kaydedilir. Dosyayı iCloud Drive veya Dosyalar uygulamasında saklayabilirsin.</p><button class="primary-button" style="width:100%" data-action="export-backup">${icon('download',18)} Yedek Oluştur</button></div>
      <div class="panel"><strong>Yedeği geri yükle</strong><p class="muted-small">VocaDil JSON yedeğini veya önceki Android kelime defteri yedeğini seçebilirsin. Geri yükleme bu cihazdaki mevcut verilerin yerine geçer.</p><input id="backup-file" type="file" accept=".json,.defterim,application/json" class="field"><button class="secondary-button" style="width:100%;margin-top:10px" data-action="restore-backup">Geri Yükle</button></div>
      <div class="panel"><strong>CSV işlemleri</strong><p class="muted-small">Kelime listesini elektronik tabloya aktarabilir veya CSV dosyasından toplu kelime ekleyebilirsin.</p><div class="button-row"><button class="secondary-button" data-action="export-csv">CSV Dışa Aktar</button><button class="secondary-button" data-action="import-csv">Dosya Seç</button></div><input id="csv-file" type="file" accept=".csv,text/csv" hidden><label style="display:block;margin-top:13px"><span class="field-label">CSV metnini buraya yapıştır</span><textarea id="csv-paste" class="textarea-field" placeholder="Kelime;Karşılık;Örnek;Not;Eş Anlamlı;Zıt Anlamlı"></textarea></label><button class="secondary-button" style="width:100%;margin-top:8px" data-action="import-csv-paste">Metinden Kelime Ekle</button></div>
    </div>`);
  }

  function speak(text) {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) { toast('Bu tarayıcı sesletimi desteklemiyor.'); return; }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(String(text||''));
      utterance.lang = state.settings.accent || 'en-US'; utterance.rate = 0.88;
      window.speechSynthesis.speak(utterance);
    } catch (e) { toast('Sesletim başlatılamadı.'); }
  }

  async function updateEntryStatus(entry, status, correct=false) {
    if (!entry) return;
    const now=Date.now();
    if (correct) { entry.score=Math.min(10,(entry.score||0)+1); entry.correctCount=(entry.correctCount||0)+1; }
    else { entry.score=Math.max(0,(entry.score||0)-1); entry.wrongCount=(entry.wrongCount||0)+1; }
    entry.status=status || (entry.score>=5?'learned':entry.score>=2?'learning':'new');
    if (entry.score>=5 && status!=='hard') entry.status='learned';
    entry.lastAnswer=correct?'correct':'wrong'; entry.lastTime=now; entry.updatedAt=now;
    await DB.put('entries',entry);
  }

  async function refreshData() {
    const [collections,entries,logs,settings] = await Promise.all([DB.getAll('collections'),DB.getAll('entries'),DB.getAll('logs'),DB.getSettings()]);
    state.collections=collections; state.entries=entries; state.logs=logs; state.settings={...state.settings,...settings};
    if (!state.collections.some(c=>c.id===state.activeCollectionId)) state.activeCollectionId=state.collections[0]?.id || 'default-collection';
    if (state.practice) renderPracticeSession(); else render();
  }

  function practiceWords() { return listEntries().filter(e=>!e.hidden); }
  function showNeedWords(required, message) {
    openModal('Alıştırma için yeterli kelime yok', `<div class="form-stack"><p class="muted-small">${message||`Bu alıştırma için en az ${required} kelime gerekli.`}</p><button class="primary-button" data-action="close-modal">Kelime defterine dön</button></div>`);
  }

  async function startPractice(mode) {
    const words=rand(practiceWords());
    if (!words.length) { showNeedWords(1,'Önce aktif kelime listene birkaç kelime eklemelisin.'); return; }
    if (mode==='quiz' && new Set(words.map(e=>e.meaning.trim().toLocaleLowerCase('tr-TR'))).size<4) { showNeedWords(4,'Çoktan Seçmeli alıştırma için en az dört farklı Türkçe karşılık bulunmalı.'); return; }
    if (!['cards','quiz'].includes(mode)) return;
    const start=Date.now();
    const p={ mode, words, initialTotal:words.length, index:0, revealed:false, selected:null, answered:false, correct:0, wrong:0, repeatCounts:{}, startedAt:start, finished:false };
    state.practice=p;
    renderPracticeSession();
    if(mode==='cards' && state.settings.autoSpeak) speak(p.words[0].word);
  }

  function practiceTop(p, count) {
    return `<div class="practice-head"><div class="practice-progress"><span>${p.index+1} / ${count}</span><div class="progress-track"><i style="width:${Math.min(100,((p.index+1)/Math.max(1,count))*100)}%"></i></div></div><button class="mini-tool" data-action="speak-current" aria-label="Kelimeyi seslendir">${icon('volume-2',21)}</button><button class="mini-tool" data-action="practice-info" aria-label="Alıştırma bilgisi">${icon('info',21)}</button><button class="mini-tool finish-tool" data-action="finish-early">Bitir</button></div>`;
  }

  function renderPracticeSession() {
    const p=state.practice; if (!p) { render(); return; }
    document.body.classList.add('in-practice');
    updateHeader();
    const main=$('#main-content');
    const entry=p.words[p.index];
    if (!entry) { finishPractice(); return; }
    const modeLabel=p.mode==='cards'?'Kelime Kartları':'Çoktan Seçmeli';
    if (p.mode==='cards') {
      main.innerHTML=`${practiceTop(p,p.words.length)}<div class="practice-workspace cards-workspace"><div class="practice-mode-label">${icon('layers-3',17)} ${modeLabel}</div><button class="flashcard ${p.revealed?'is-revealed':''}" data-action="reveal-card"><div class="flashcard-mark">${icon('book-open',27)}</div><div class="flashcard-word">${escapeHTML(entry.word)}</div>${p.revealed?`<div class="flashcard-rule"></div><div class="flashcard-meaning">${escapeHTML(entry.meaning)}</div>${entry.example?`<div class="flashcard-hint">${escapeHTML(entry.example)}</div>`:''}`:`<div class="flashcard-hint">Yanıtı görmek için karta dokun</div>`}</button><div class="practice-bottom">${p.revealed?`<div class="button-row"><button class="danger-button card-response" data-action="card-rate" data-rating="hard">${icon('rotate-ccw',20)} Tekrar Et</button><button class="primary-button card-response" data-action="card-rate" data-rating="easy">${icon('check',20)} Biliyorum</button></div>`:`<button class="primary-button reveal-button" data-action="reveal-card">Yanıtı Göster ${icon('arrow-right',18)}</button>`}</div></div>`;
    } else if (p.mode==='quiz') {
      const opts=p.currentOptions || makeChoices(entry,p.words);
      p.currentOptions=opts;
      main.innerHTML=`${practiceTop(p,p.words.length)}<div class="practice-workspace quiz-workspace"><div class="practice-mode-label">${icon('list-checks',17)} ${modeLabel}</div><div class="quiz-prompt"><div class="quiz-word">${escapeHTML(entry.word)}</div><button class="pronounce-button" data-action="speak-current" aria-label="Kelimeyi dinle">${icon('volume-2',21)}</button></div><div class="mc-options">${opts.map((o,i)=>`<button class="mc-option ${p.answered?(o===entry.meaning?'correct':o===p.selected?'wrong':'muted-choice'):''}" data-action="quiz-answer" data-answer="${escapeHTML(o)}" ${p.answered?'disabled':''}><span class="option-letter">${['A','B','C','D'][i]}</span><span>${escapeHTML(o)}</span>${p.answered&&o===entry.meaning?`<span class="option-result">${icon('check',18)}</span>`:''}</button>`).join('')}</div>${p.answered?`<div class="practice-bottom"><button class="primary-button" data-action="quiz-next">${p.index===p.words.length-1?'Sonuçları Gör':'Sonraki Soru'} ${icon('arrow-right',18)}</button></div>`:''}</div>`;
    }
  }

  function makeChoices(entry, words) {
    const target=entry.meaning.trim();
    const candidates=rand([...new Set(words.filter(e=>e.id!==entry.id).map(e=>e.meaning.trim()).filter(m=>m && m.toLocaleLowerCase('tr-TR')!==target.toLocaleLowerCase('tr-TR')))]).slice(0,3);
    const choices=rand([target,...candidates]);
    // If the selected list does not provide four unique meanings, fill with semantically distinct existing words from all lists.
    if (choices.length<4) {
      const extra=rand(state.entries.filter(e=>e.id!==entry.id).map(e=>e.meaning.trim()).filter(m=>m && !choices.some(c=>c.toLocaleLowerCase('tr-TR')===m.toLocaleLowerCase('tr-TR'))));
      choices.push(...extra.slice(0,4-choices.length));
    }
    return rand(choices.slice(0,4));
  }

  function openFinishPracticeConfirm() {
    if (!state.practice || state.practice.finished) return;
    openModal('Alıştırmayı bitir?', `<div class="finish-confirm">
      <div class="finish-confirm-icon">${icon('check-circle',30)}</div>
      <h3>Çalışmayı şimdi tamamlayalım mı?</h3>
      <p>Şu ana kadar verdiğin cevaplar kaydedilecek ve alıştırma özetin gösterilecek.</p>
      <div class="button-row finish-confirm-actions">
        <button class="secondary-button" data-action="close-modal">Devam Et</button>
        <button class="primary-button" data-action="confirm-finish-practice">Bitir ve Kaydet</button>
      </div>
    </div>`, {sheet:true});
  }

  async function finishPractice() {
    const p=state.practice; if(!p || p.finished) return;
    p.finished=true;
    const elapsed=Math.max(1,Math.round((Date.now()-p.startedAt)/1000));
    const xp=p.correct*10;
    try { await DB.addLog(state.activeCollectionId,p.correct,p.wrong,elapsed,xp); } catch(e) { toast('İstatistik kaydı oluşturulamadı.'); }
    state.practice=null;
    const total=p.initialTotal||p.words.length;
    const correct=p.correct;
    const wrong=p.wrong;
    const accuracy=total?Math.round(correct/total*100):0;
    openModal('Alıştırma Özeti', `<div class="result-card"><div class="result-illustration">${icon(correct===total?'check-circle':'sparkles',38)}</div><div class="result-score">${accuracy}%</div><div class="muted-small">${correct===total?'Mükemmel! Tüm kelimeleri tamamladın.':'Çalışma tamamlandı. Biraz daha tekrar ilerlemeni güçlendirecek.'}</div><div class="result-metrics"><div><strong>${correct}</strong><small>Doğru</small></div><div><strong>${wrong}</strong><small>Tekrar gerekli</small></div><div><strong>${Math.floor(elapsed/60)}:${String(elapsed%60).padStart(2,'0')}</strong><small>Süre</small></div></div><strong class="xp-earned">+${xp} XP</strong></div><div class="form-stack" style="margin-top:15px"><button class="primary-button" data-action="practice-again" data-mode="${p.mode}">Yeniden Çalış</button><button class="secondary-button" data-action="close-modal">Alıştırmalara Dön</button></div>`,{sheet:true});
    await refreshData();
  }

  async function nextPracticeCard() {
    const p=state.practice; if(!p) return;
    p.index++; p.revealed=false; p.answered=false; p.selected=null; p.currentOptions=null;
    if (p.index>=p.words.length) await finishPractice(); else {renderPracticeSession();if(p.mode==='cards'&&state.settings.autoSpeak)speak(p.words[p.index].word);}
  }

  function openAbout() {
    openModal('Uygulama Hakkında', `<div class="about-panel"><img src="./icons/icon-192.png" alt="VocaDil" class="about-icon"><h2>VocaDil</h2><p class="about-credit">Developed by Emircan for Yaren <span>❤️</span></p><div class="about-version">v0.3.1</div></div>`,{sheet:true});
  }

  async function downloadBlob(blob, filename) {
    // iOS can share a generated file directly to Files; fall back to browser download elsewhere.
    try {
      const file = new File([blob], filename, { type: blob.type || 'application/octet-stream' });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: filename });
        return;
      }
    } catch (error) { if (error?.name === 'AbortError') return; }
    const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=filename; a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  async function exportBackup() {
    try {
      const payload=await DB.exportAll();
      await downloadBlob(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),`vocadil-yedek-${todayKey()}.json`);
      toast('Yedek dosyası hazırlandı.');
    } catch(e) { toast('Yedek oluşturulamadı: '+e.message); }
  }
  function csvEscape(value) { const s=String(value??''); return /[",\n\r]/.test(s)?`"${s.replace(/"/g,'""')}"`:s; }
  function parseCSV(text) {
    const delimiter=(text.split('\n')[0].match(/;/g)||[]).length >= (text.split('\n')[0].match(/,/g)||[]).length ? ';' : ',';
    const rows=[]; let row=[], cell='', quoted=false;
    for(let i=0;i<text.length;i++) {
      const ch=text[i];
      if(ch==='"' && quoted && text[i+1]==='"'){cell+='"';i++;}
      else if(ch==='"') quoted=!quoted;
      else if(ch===delimiter && !quoted){row.push(cell);cell='';}
      else if((ch==='\n'||ch==='\r')&&!quoted){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}
      else cell+=ch;
    }
    row.push(cell); if(row.some(v=>v.trim())) rows.push(row);
    return rows;
  }
  function originalAndroidColor(value, fallback=COLORS[0], palette=COLORS) {
    if (value === undefined || value === null || value === '') return fallback;
    if (typeof value === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value)) return value.length===9 ? `#${value.slice(3)}` : value;
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    // Android backup stores the selected palette index (0-8), not an ARGB integer.
    if (Number.isInteger(n) && n >= 0 && n < 9) return palette[n];
    return `#${(n >>> 0).toString(16).slice(-6).padStart(6,'0')}`;
  }

  function normalizeBackupPayload(payload) {
    if (!payload || !Array.isArray(payload.collections) || !Array.isArray(payload.entries)) {
      throw new Error('Bu dosyada kelime listeleri ve kelime kayıtları bulunamadı.');
    }
    // Our own PWA format already uses string IDs and settings rows.
    if (payload.formatVersion && ['Kelime Defterim PWA','VocaDil PWA'].includes(payload.app)) return payload;

    // Original Android backup model discovered in the APK: BackupEntity(backupTime, collections, entries, logs).
    const idMap = new Map(payload.collections.map(c => [String(c.id), `android-${String(c.id)}`]));
    const typeNames = ['Kalıp ifade','İsim','Fiil','Sıfat','Zarf','Edat','Bağlaç','Ünlem','Kalıp ifade','Diğer'];
    const now = Date.now();
    const legacyIcons = { eng:'globe-2', '025':'graduation-cap', '020':'notebook-tabs', '030':'book-open' };
    const collections = payload.collections.map((c, index) => ({
      id: idMap.get(String(c.id)) || `android-${index}`,
      name: String(c.name || `Aktarılan Liste ${index+1}`),
      icon: legacyIcons[String(c.icon)] || (LIST_ICONS.includes(String(c.icon)) ? String(c.icon) : (String(c.icon || '').length <= 3 ? 'book-open' : String(c.icon))),
      color: originalAndroidColor(c.color, LIST_COLORS[index % LIST_COLORS.length], LIST_COLORS),
      wordLanguage: c.wordLanguage || 'en',
      meaningLanguage: c.meaningLanguage || 'tr',
      archived: Boolean(c.archived),
      hideIcon: Boolean(c.hideIcon),
      sortOrder: index,
      createdAt: now,
      updatedAt: now
    }));
    const entries = payload.entries.map((e, index) => {
      const numericScore = Number(e.score || 0);
      const status = numericScore < 0 ? 'hard' : numericScore >= 5 ? 'learned' : numericScore > 0 ? 'learning' : 'new';
      const originalType = e.type;
      const type = typeof originalType === 'string' ? originalType : (typeNames[Number(originalType)] || 'Diğer');
      return {
        id: `android-entry-${String(e.id ?? index)}`,
        collectionId: idMap.get(String(e.collectionId)) || collections[0]?.id || 'default-collection',
        word: String(e.word || ''),
        meaning: String(e.meaning || ''),
        note: String(e.note || ''),
        color: originalAndroidColor(e.color, COLORS[0], COLORS),
        wordIcon: 'bookmark',
        type,
        originalTypeCode: typeof originalType === 'number' ? originalType : undefined,
        example: String(e.example || ''),
        synonym: String(e.synonym || ''),
        antonym: String(e.antonym || ''),
        hidden: Boolean(e.hidden),
        starred: Boolean(e.stared ?? e.starred),
        score: numericScore,
        originalLastAnswer: e.lastAnswer,
        lastAnswer: e.lastAnswer,
        lastTime: Number(e.lastTime || 0),
        status,
        createdAt: Number(e.lastTime || now),
        updatedAt: Number(e.lastTime || now),
        correctCount: 0,
        wrongCount: 0
      };
    }).filter(e => e.word && e.meaning);
    const logs = (payload.logs || []).map((l, index) => {
      const rawValue = l.date;
      const rawDate = Number(rawValue);
      let date;
      if (typeof rawValue === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawValue)) date = new Date(`${rawValue}T12:00:00`);
      else if (Number.isFinite(rawDate) && rawDate > 1000000000000) date = new Date(rawDate);
      else if (Number.isFinite(rawDate) && rawDate > 1000000000) date = new Date(rawDate * 1000);
      else date = new Date(now);
      const dateKey = Number.isNaN(date.getTime()) ? todayKey() : `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
      return {
        id: `${dateKey}:${idMap.get(String(l.collectionId)) || 'android-list'}:${index}`,
        date: dateKey,
        collectionId: idMap.get(String(l.collectionId)) || collections[0]?.id || 'default-collection',
        time: Number(l.time || 0), correct: Number(l.correct || 0), wrong: Number(l.wrong || 0), xp: Number(l.xp || 0)
      };
    });
    return {
      app: 'VocaDil PWA', formatVersion: 1, migratedFrom: 'Android kelime defteri',
      exportedAt: new Date().toISOString(), collections, entries, logs,
      settings: [{key:'theme',value:'dark'},{key:'sort',value:'newest'},{key:'activeCollectionId',value:[...collections].reverse().find(c=>!c.archived)?.id || collections.find(c=>!c.archived)?.id || collections[0]?.id || 'default-collection'}]
    };
  }

  async function importCSVText(text) {
    const rows=parseCSV(text); if(rows.length<1){toast('CSV içeriğinde aktarılacak kelime bulunamadı.');return;}
    let start=0; const first=rows[0].map(v=>v.trim().toLocaleLowerCase('tr-TR'));
    if(first.includes('kelime')||first.includes('word')) start=1;
    let added=0, skipped=0;
    for(const r of rows.slice(start)) {
      const [word,meaning,example='',note='',synonym='',antonym='',type=''] = r;
      if(!word?.trim() || !meaning?.trim()){skipped++;continue;}
      const duplicate=state.entries.some(e=>e.collectionId===state.activeCollectionId && e.word.trim().toLocaleLowerCase('en')===word.trim().toLocaleLowerCase('en'));
      if(duplicate){skipped++;continue;}
      await DB.put('entries',{id:DB.id(),collectionId:state.activeCollectionId,word:word.trim(),meaning:meaning.trim(),example:example.trim(),note:note.trim(),synonym:synonym.trim(),antonym:antonym.trim(),type:type.trim(),color:COLORS[0],wordIcon:'bookmark',status:'new',score:0,starred:false,hidden:false,createdAt:Date.now(),updatedAt:Date.now(),correctCount:0,wrongCount:0}); added++;
    }
    await refreshData(); toast(`${added} kelime eklendi${skipped?`, ${skipped} satır atlandı`:''}.`);
  }
  async function handleCSVFile(file) { await importCSVText(await file.text()); }

  async function handleAction(action, el) {
    const id=el.dataset.id;
    switch(action) {
      case 'filter': state.filter=el.dataset.filter; render(); break;
      case 'clear-search': state.search=''; render(); break;
      case 'add-word': openWordForm(); break;
      case 'word-detail': { const e=state.entries.find(x=>x.id===id); if(e) openWordDetail(e); break; }
      case 'edit-entry': { const e=state.entries.find(x=>x.id===id); if(e) openWordForm(e); break; }
      case 'delete-entry': if(confirm('Bu kelimeyi silmek istediğine emin misin?')) { await DB.remove('entries',id); closeModal(); await refreshData(); toast('Kelime silindi.'); } break;
      case 'toggle-star': { const e=state.entries.find(x=>x.id===id); if(e){e.starred=!e.starred;await DB.put('entries',e);closeModal();await refreshData();openWordDetail(state.entries.find(x=>x.id===id)||e);} break; }
      case 'toggle-hidden': { const e=state.entries.find(x=>x.id===id);if(e){e.hidden=!e.hidden;await DB.put('entries',e);closeModal();await refreshData();toast(e.hidden?'Kelime gizlendi.':'Kelime yeniden görünür.');}break; }
      case 'set-status': { const e=state.entries.find(x=>x.id===id); if(e){e.status=el.dataset.status; e.updatedAt=Date.now();await DB.put('entries',e);closeModal();await refreshData();toast('Öğrenme durumu güncellendi.');} break; }
      case 'select-color': { const form=$('#word-form'); if(form){form.elements.color.value=el.dataset.color;$('#word-color-picker').innerHTML=colorPalette(el.dataset.color);} break; }
      case 'select-word-icon': { const form=$('#word-form');if(form){form.elements.wordIcon.value=el.dataset.icon;$$('.word-icon-choice',form).forEach(b=>b.classList.toggle('selected',b===el));}break;}
      case 'choose-collection': state.activeCollectionId=id; state.settings.activeCollectionId=id; await DB.saveSettings({activeCollectionId:id}); state.filter='all'; state.search=''; closeModal(); await refreshData(); break;
      case 'add-collection': openCollectionForm(); break;
      case 'manage-collections': openManageCollections(); break;
      case 'edit-collection': { const c=state.collections.find(x=>x.id===id);if(c)openCollectionForm(c);break; }
      case 'collection-menu': openCollectionActions(id); break;
      case 'move-collection-words': openMoveWords(id); break;
      case 'share-collection': closeModal(); await shareCollection(id); break;
      case 'export-collection-pdf': await exportCollectionPDF(id); break;
      case 'export-collection-csv': closeModal(); await exportCSV(id); break;
      case 'archive-collection': {const c=state.collections.find(x=>x.id===id);if(!c)break;if(!c.archived&&state.collections.filter(x=>x.id!==id&&!x.archived).length===0){toast('Arşivlemeden önce başka bir liste oluştur.');break;}c.archived=!c.archived;c.updatedAt=Date.now();await DB.put('collections',c);if(c.archived&&state.activeCollectionId===c.id){const next=state.collections.find(x=>x.id!==c.id&&!x.archived);if(next){state.activeCollectionId=next.id;await DB.saveSettings({activeCollectionId:next.id});}}await refreshData();toast(c.archived?'Liste arşivlendi.':'Liste arşivden çıkarıldı.');openManageCollections();break;}
      case 'reset-collection-stats': {const c=state.collections.find(x=>x.id===id);if(!c)break;if(!confirm(`“${c.name}” listesinin öğrenme durumları ve istatistikleri sıfırlansın mı? Kelimeler silinmeyecek.`))break;for(const e of listEntries(id)){e.score=0;e.status='new';e.correctCount=0;e.wrongCount=0;e.lastAnswer=null;e.lastTime=null;await DB.put('entries',e);}for(const log of state.logs.filter(l=>l.collectionId===id))await DB.remove('logs',log.id);await refreshData();toast('Liste istatistikleri sıfırlandı.');openCollectionActions(id);break;}
      case 'select-list-icon': {const form=$('#collection-form');if(form){form.elements.icon.value=el.dataset.icon;$$('.list-icon-choice',form).forEach(b=>b.classList.toggle('selected',b===el));}break;}
      case 'select-list-color': {const form=$('#collection-form');if(form){form.elements.color.value=el.dataset.color;$$('.list-color-choice',form).forEach(b=>b.classList.toggle('selected',b===el));}break;}
      case 'toggle-all-move': {const boxes=$$('#move-words-form input[name="entryIds"]');const all=boxes.every(b=>b.checked);boxes.forEach(b=>b.checked=!all);el.textContent=all?'Tümünü Seç':'Seçimi Kaldır';break;}
      case 'delete-collection': {const c=state.collections.find(x=>x.id===id);if(!c)break;if(state.collections.length<=1||(state.activeCollectionId===id&&!state.collections.some(x=>x.id!==id&&!x.archived))){toast('Bu listeyi silmeden önce başka bir aktif liste oluştur veya arşivden çıkar.');break;}if(confirm(`“${c.name}” listesi ve içindeki ${listEntries(id).length} kelime silinsin mi? Bu işlem geri alınamaz.`)){const next=state.collections.find(x=>x.id!==id&&!x.archived)||state.collections.find(x=>x.id!==id);await DB.removeCollectionData(id);if(state.activeCollectionId===id){state.activeCollectionId=next.id;await DB.saveSettings({activeCollectionId:next.id});}await refreshData();openCollections();toast('Liste silindi.');}break;}
      case 'list-settings': openListSettings(); break;
      case 'appearance': openAppearance(); break;
      case 'sound-settings': openSoundSettings(); break;
      case 'backup': openBackup(); break;
      case 'export-pdf': await exportCollectionPDF(state.activeCollectionId); break;
      case 'theme': await DB.saveSettings({theme:el.dataset.theme});state.settings.theme=el.dataset.theme;setTheme(el.dataset.theme);openAppearance();break;
      case 'test-speech': speak('accomplish'); break;
      case 'export-backup': await exportBackup(); break;
      case 'restore-backup': {const file=$('#backup-file')?.files?.[0];if(!file){toast('Önce yedek dosyasını seç.');break;} if(!confirm('Geri yükleme bu cihazdaki mevcut listeleri ve kelimeleri tamamen değiştirecek. Devam edilsin mi?'))break; try{const raw=JSON.parse(await file.text());const payload=normalizeBackupPayload(raw);await DB.restoreAll(payload);state.activeCollectionId=payload.settings?.find(x=>x.key==='activeCollectionId')?.value||payload.collections[0]?.id;closeModal();await refreshData();toast(raw.backupTime?'Android kelime defteri yedeği aktarıldı.':'Yedek geri yüklendi.');}catch(e){toast('Yedek açılamadı: '+e.message);} break;}
      case 'export-csv': await exportCSV(); break;
      case 'import-csv': $('#csv-file')?.click(); break;
      case 'import-csv-paste': { const text=$('#csv-paste')?.value||'';if(!text.trim()){toast('Önce CSV metnini yapıştır.');break;}await importCSVText(text);closeModal();break; }
      case 'speak': speak(el.dataset.text); break;
      case 'about': openAbout(); break;

      case 'start-practice': await startPractice(el.dataset.mode); break;
      case 'finish-early': openFinishPracticeConfirm(); break;
      case 'confirm-finish-practice': closeModal(); await finishPractice(); break;
      case 'practice-info': openModal('Alıştırma Bilgisi','<p class="muted-small">Alıştırma sırasında verdiğin cevaplar kelimelerin öğrenme durumunu günceller. Oturum tamamlandığında sonuç özeti gösterilir.</p>'); break;
      case 'reveal-card': if(state.practice){state.practice.revealed=true;renderPracticeSession();if(state.settings.autoSpeak)speak(state.practice.words[state.practice.index].word);} break;
      case 'card-rate': {const p=state.practice,e=p?.words[p.index];if(e){if(el.dataset.rating==='hard'){const repeats=(p.repeatCounts[e.id]||0)+1;p.repeatCounts[e.id]=repeats;if(repeats>=3){p.wrong++;await updateEntryStatus(e,'hard',false);p.words=p.words.filter((item,index)=>index<=p.index||item.id!==e.id);}else{const insertAt=Math.min(p.index+3,p.words.length);p.words.splice(insertAt,0,e);}}else{p.correct++;await updateEntryStatus(e,null,true);p.words=p.words.filter((item,index)=>index<=p.index||item.id!==e.id);}await nextPracticeCard();}break;}
      case 'speak-current': {const p=state.practice;const e=p?.words[p.index];if(e)speak(e.word);break;}
      case 'quiz-answer': {const p=state.practice;if(!p||p.answered)break;const e=p.words[p.index];const value=el.dataset.answer;p.selected=value;p.answered=true;if(value===e.meaning){p.correct++;await updateEntryStatus(e,null,true);}else{p.wrong++;await updateEntryStatus(e,'hard',false);}renderPracticeSession();break;}
      case 'quiz-next': await nextPracticeCard(); break;
      case 'practice-again': {const mode=el.dataset.mode;closeModal();await startPractice(mode);break;}
      case 'calendar-prev': state.calendarDate=new Date(state.calendarDate.getFullYear(),state.calendarDate.getMonth()-1,1);render();break;
      case 'calendar-next': state.calendarDate=new Date(state.calendarDate.getFullYear(),state.calendarDate.getMonth()+1,1);render();break;
      case 'close-modal': closeModal(); if(state.practice)renderPracticeSession();else render(); break;
      case 'backdrop': closeModal(); if(state.practice)renderPracticeSession();else render(); break;
    }
  }

  document.addEventListener('click', async (event) => {
    const actionEl=event.target.closest('[data-action]');
    if (actionEl) {
      if (actionEl.dataset.action === 'backdrop' && actionEl !== event.target) return;
      event.preventDefault(); await handleAction(actionEl.dataset.action,actionEl); return;
    }
    if (event.target.closest('#active-list-button')) {openCollections();return;}
    if (event.target.closest('#header-settings')) {openListSettings();return;}
    if (event.target.closest('#header-search')) {state.searchOpen=!state.searchOpen;if(!state.searchOpen)state.search='';render();$('#word-search')?.focus();return;}
    const nav=event.target.closest('[data-tab]');
    if(nav){const order={words:0,practice:1,stats:2,profile:3};const previous=state.tab;state.tab=nav.dataset.tab;state.navTransition=(order[state.tab]??0)<(order[previous]??0)?'back':'forward';state.practice=null;render();return;}
  });

  document.addEventListener('input', (event) => {
    if(event.target.id==='word-search'){state.search=event.target.value;const pos=event.target.selectionStart;render();const field=$('#word-search');field?.focus();field?.setSelectionRange(pos,pos);}
  });

  document.addEventListener('submit', async (event) => {
    event.preventDefault(); const form=event.target;
    try {
      if(form.id==='word-form') {
        const fd=new FormData(form); const word=String(fd.get('word')||'').trim(); const meaning=String(fd.get('meaning')||'').trim(); const collectionId=String(fd.get('collectionId'));
        if(!word||!meaning){toast('Kelime ve karşılık alanları zorunludur.');return;}
        const editingId=form.dataset.id;
        const duplicate=state.entries.find(e=>e.collectionId===collectionId && e.word.toLocaleLowerCase('en')===word.toLocaleLowerCase('en') && e.id!==editingId);
        if(duplicate){toast('Bu kelime seçilen listede zaten bulunuyor.');return;}
        const old=editingId?state.entries.find(e=>e.id===editingId):null;
        const entry={...(old||{}),id:editingId||DB.id(),collectionId,word,meaning,example:String(fd.get('example')||'').trim(),color:String(fd.get('color')||COLORS[0]),wordIcon:String(fd.get('wordIcon')||old?.wordIcon||'bookmark'),type:String(fd.get('type')||''),note:String(fd.get('note')||'').trim(),synonym:String(fd.get('synonym')||'').trim(),antonym:String(fd.get('antonym')||'').trim(),hidden:old?.hidden||false,starred:old?.starred||false,score:old?.score||0,status:old?.status||'new',createdAt:old?.createdAt||Date.now(),updatedAt:Date.now(),correctCount:old?.correctCount||0,wrongCount:old?.wrongCount||0};
        await DB.put('entries',entry);state.activeCollectionId=collectionId;closeModal();await refreshData();toast(editingId?'Kelime güncellendi.':'Kelime kaydedildi.');
      }
      if(form.id==='collection-form') {
        const fd=new FormData(form);const name=String(fd.get('name')||'').trim();if(!name){toast('Liste adı gerekli.');return;}
        const editingId=form.dataset.id;const existing=state.collections.find(c=>c.name.toLocaleLowerCase('tr-TR')===name.toLocaleLowerCase('tr-TR')&&c.id!==editingId);if(existing){toast('Bu isimde bir liste zaten var.');return;}
        const old=editingId?state.collections.find(c=>c.id===editingId):null;
        const c={...(old||{}),id:editingId||DB.id(),name,icon:String(fd.get('icon')||'book-open'),color:String(fd.get('color')||LIST_COLORS[0]),wordLanguage:'en',meaningLanguage:'tr',archived:old?.archived||false,createdAt:old?.createdAt||Date.now(),updatedAt:Date.now()};
        await DB.put('collections',c);if(!c.archived){state.activeCollectionId=c.id;state.settings.activeCollectionId=c.id;await DB.saveSettings({activeCollectionId:c.id});}closeModal();await refreshData();toast(editingId?'Liste güncellendi.':'Liste oluşturuldu.');
      }
      if(form.id==='move-words-form') {
        const fd=new FormData(form);const source=form.dataset.source;const destination=String(fd.get('destination')||'');const ids=fd.getAll('entryIds').map(String);
        if(!ids.length){toast('Taşımak için en az bir kelime seç.');return;}
        const moving=state.entries.filter(e=>ids.includes(e.id)&&e.collectionId===source);
        for(const entry of moving){entry.collectionId=destination;entry.updatedAt=Date.now();await DB.put('entries',entry);}
        state.activeCollectionId=destination;await DB.saveSettings({activeCollectionId:destination});closeModal();await refreshData();toast(`${moving.length} kelime taşındı.`);
      }
      if(form.id==='list-settings-form') {
        const fd=new FormData(form);state.settings.sort=String(fd.get('sort'));state.settings.hideWords=fd.has('hideWords');state.settings.hideMeanings=fd.has('hideMeanings');await DB.saveSettings({sort:state.settings.sort,hideWords:state.settings.hideWords,hideMeanings:state.settings.hideMeanings});closeModal();render();toast('Liste görünümü kaydedildi.');
      }
      if(form.id==='sound-form') {
        const fd=new FormData(form);state.settings.autoSpeak=fd.has('autoSpeak');state.settings.accent=String(fd.get('accent'));await DB.saveSettings({autoSpeak:state.settings.autoSpeak,accent:state.settings.accent});closeModal();render();toast('Sesletim ayarları kaydedildi.');
      }
    } catch(err) { console.error(err);toast('İşlem tamamlanamadı: '+err.message); }
  });

  document.addEventListener('change', async (event) => {
    if(event.target.id==='csv-file' && event.target.files?.[0]) {
      try { await handleCSVFile(event.target.files[0]); closeModal(); }
      catch(e){toast('CSV okunamadı: '+e.message);}
    }
  });

  const bootStartedAt = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  async function hideBootSplash() {
    const elapsed=(typeof performance !== 'undefined' ? performance.now() : Date.now())-bootStartedAt;
    await new Promise(resolve=>setTimeout(resolve,Math.max(0,1550-elapsed)));
    $('#app').hidden=false;
    const splash=$('#boot-splash');
    if(splash){splash.classList.add('is-leaving');setTimeout(()=>splash.remove(),420);}
  }

  async function init() {
    try {
      await DB.openDB();
      await DB.ensureInitialData();
      const bundledSeedMarker = 'vocadil-android-backup-seed-v1';
      let seedImportSummary = null;
      if (!(await DB.hasSeedImport(bundledSeedMarker))) {
        try {
          const seedResponse = await fetch('./data/vocadil-initial-backup.json', { cache:'no-store' });
          if (!seedResponse.ok) throw new Error(`Başlangıç yedeği alınamadı (${seedResponse.status}).`);
          const sourceBackup = await seedResponse.json();
          const seedResult = await DB.mergeSeedBackup(normalizeBackupPayload(sourceBackup), bundledSeedMarker);
          if (seedResult.imported) seedImportSummary = seedResult;
        } catch (seedError) {
          console.warn('VocaDil başlangıç kelime listeleri bu açılışta aktarılamadı:', seedError);
        }
      }
      const [collections,entries,logs,settings]=await Promise.all([DB.getAll('collections'),DB.getAll('entries'),DB.getAll('logs'),DB.getSettings()]);
      state.collections=collections;state.entries=entries;state.logs=logs;state.settings=settings;state.activeCollectionId=settings.activeCollectionId||collections[0]?.id;
      try { if(navigator.storage?.persist) await navigator.storage.persist(); } catch(e) {}
      $('#app').hidden=false;
      render();
      await hideBootSplash();
      if ('serviceWorker' in navigator && (location.protocol==='https:' || location.hostname==='localhost')) {
        navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('Service Worker kaydı başarısız:',err));
      }
      if (seedImportSummary && seedImportSummary.entriesAdded) {
        toast(`${seedImportSummary.collectionsAdded} liste ve ${seedImportSummary.entriesAdded.toLocaleString('tr-TR')} kelime yedeğinden aktarıldı.`);
      }
      try {
        if(!localStorage.getItem('vocadil-welcome-v1')) {
          localStorage.setItem('vocadil-welcome-v1','1');
          toast('VocaDil’e hoş geldin. İlk kelimeni ekleyerek başlayabilirsin.');
        }
      } catch (storageError) { /* LocalStorage is optional; IndexedDB holds all user data. */ }
    } catch(error) {
      console.error(error);
      $('#app').hidden=false;
      await hideBootSplash();
      $('#main-content').innerHTML=`<div class="empty-state"><div class="empty-icon">!</div><h3>Uygulama başlatılamadı</h3><p>${escapeHTML(error.message)}<br>Safari'de bu site için JavaScript ve yerel depolama izinlerinin açık olduğunu kontrol et.</p></div>`;
    }
  }

  init();
})();

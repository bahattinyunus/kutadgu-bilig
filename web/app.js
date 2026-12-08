/* ==========================================================================
   Kutadgu Bilig — İnteraktif Web Portalı (ES2022, Sıfır Bağımlılık)
   ========================================================================== */

(() => {
  'use strict';

  const PAGE_SIZE = 24;
  const THEME_STORAGE_KEY = 'kutadgu-bilig-theme';

  const RANKS = [
    { min: 0, max: 2, title: 'Yolcu', note: 'Kutadgu Bilig kapısından içeri ilk adımını attın. Kavram sözlüğü ve beyitlerle yolunu aydınlatabilirsin.' },
    { min: 3, max: 4, title: 'Bitigçi', note: 'Saray kâtipleri arasında yerini aldın; temel terimleri tanıyorsun, derin şerhlerle kalemini güçlendir.' },
    { min: 5, max: 6, title: 'Yalavaç', note: 'Elçi bilinciyle devlet dilini ve alegorik yapıyı kavramaya başladın.' },
    { min: 7, max: 8, title: 'Uluğ Hacib', note: 'Has meclisin inceliklerine, Adalet Dairesi çarkına ve Hikmet beyitlerine hâkimsin.' },
    { min: 9, max: 10, title: 'Bilge Vezir', note: 'Kün Togdı\'nın töresini, Ögdülmiş\'in aklını ve Odgurmış\'ın akıbet bilincini kemal ile kavradın.' }
  ];

  const FALLBACK_QUIZ_BANK = [
    {
      prompt: 'Yusuf Has Hacib, Kutadgu Bilig eserini 1069–1070 yılında hangi Doğu Karahanlı hükümdarına sunmuştur?',
      subtext: '',
      options: ['Tabgaç Buğra Han', 'Satuk Buğra Han', 'Alp Arslan', 'Gazneli Mahmud'],
      correctIndex: 0,
      explanation: 'Eser Balasagun\'da başlanıp Kaşgar\'da tamamlanmış ve Doğu Karahanlı hükümdarı Tabgaç Buğra Han\'a sunulmuştur.'
    },
    {
      prompt: 'Kutadgu Bilig\'in Adalet Dairesi (Beyit 2057–2058) siyaset ve ekonomi politiğinde devletin bekası ilk olarak neye bağlanır?',
      subtext: 'Kanun, halk, hazine ve ordu arasındaki döngüsel nedensellik:',
      options: ['Doğru Kanun (Törü)', 'Sadece Fetih Politikası', 'Ticaret Tekeli', 'Soy Üstünlüğü'],
      correctIndex: 0,
      explanation: 'Doğru kanun (törü) halkı zenginleştirir; halkın refahı hazineyi, hazine orduyu, güçlü ordu da yeniden devletin bekasını korur.'
    },
    {
      prompt: 'Kutadgu Bilig kelime anlamı olarak günümüz Türkçesinde hangi anlama gelir?',
      subtext: '',
      options: ['Mutluluk Veren Bilgi / Kutlu Kılan Bilgelik', 'Savaş Sanatı Kitabı', 'Yıldızların İlmi', 'Büyük Seyahatname'],
      correctIndex: 0,
      explanation: '"Kut" (saadet, devlet, ilahi talih) kökünden türeyen "Kutadgu", kutlu kılan / mutluluk veren bilgi demektir.'
    }
  ];

  const state = {
    data: {
      beyitler: [],
      kavramlar: [],
      bablar: { acts: [], items: [] },
      karakterler: { pillars: [], adalet_dairesi: [], secondary_characters: [] }
    },
    activeTab: 'beyitler',

    // Modül 1: Beyit Kütüphanesi
    beyitFilters: {
      query: '',
      category: 'all',
      speaker: 'all',
      viewMode: 'all',
      babFilter: null
    },
    beyitVisibleCount: PAGE_SIZE,
    currentWisdom: null,

    // Modül 2: Kavram Sözlüğü
    kavramFilters: {
      query: '',
      domain: 'all'
    },

    // Modül 3: 85 Bab Atlası
    babFilters: {
      query: '',
      actId: 'all'
    },

    // Modül 4: Simülatör
    sim: {
      focusType: 'pillar', // 'pillar' | 'ring'
      focusId: null,
      brokenPillarId: null,
      brokenRingStep: null
    },

    // Modül 5: Bilgelik Sınavı
    quiz: {
      questions: [],
      currentIndex: 0,
      score: 0,
      answered: false,
      selectedOption: null,
      finished: false
    }
  };

  // =========================================================================
  // Yardımcı Araçlar
  // =========================================================================
  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function norm(value) {
    if (value === null || value === undefined) return '';
    return String(value).toLocaleLowerCase('tr');
  }

  function toArray(value) {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === 'string' && value.trim()) {
      return value.split(',').map((s) => s.trim()).filter(Boolean);
    }
    return [];
  }

  function formatPair(pair) {
    if (!pair) return '';
    if (typeof pair === 'string') return pair.trim();
    if (typeof pair === 'object') {
      const term = pair.term || pair.name || pair.label || '';
      const rel = pair.relation || pair.type || '';
      return rel ? `${term} (${rel})` : term;
    }
    return String(pair);
  }

  function extractPairTerm(pair) {
    if (!pair) return '';
    if (typeof pair === 'string') return pair.split(/[/(]/)[0].trim();
    if (typeof pair === 'object') return (pair.term || pair.name || '').trim();
    return '';
  }

  function formatKeyQuote(quote) {
    if (!quote) return '';
    if (typeof quote === 'string') return quote;
    if (typeof quote === 'object') {
      const parts = [];
      if (quote.karahanlica) parts.push(quote.karahanlica);
      if (quote.turkce) parts.push(quote.turkce);
      if (quote.text) parts.push(quote.text);
      if (quote.beyit_no) parts.push(`(Beyit ${quote.beyit_no})`);
      return parts.join('\n');
    }
    return String(quote);
  }

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  async function copyTextToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        showToast('Panoya kopyalandı ✓');
        return;
      }
    } catch (_) {
      // Fallback below
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Panoya kopyalandı ✓');
    } catch (_) {
      showToast('Kopyalama desteklenemedi');
    }
    document.body.removeChild(ta);
  }

  // =========================================================================
  // Tema Yönetimi (Gece: Lapis & Altın <-> Gündüz: Parşömen)
  // =========================================================================
  function applyTheme(theme) {
    const resolved = theme === 'day' ? 'day' : 'night';
    document.documentElement.setAttribute('data-theme', resolved);
    const iconEl = document.getElementById('theme-icon');
    const labelEl = document.getElementById('theme-label');
    if (iconEl && labelEl) {
      if (resolved === 'day') {
        iconEl.textContent = '☾';
        labelEl.textContent = 'Gece: Lapis & Altın';
      } else {
        iconEl.textContent = '☀';
        labelEl.textContent = 'Gündüz: Parşömen';
      }
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch (_) {
      // ignore storage failure
    }
  }

  function initTheme() {
    let saved = 'night';
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'day' || stored === 'night') saved = stored;
    } catch (_) {
      // ignore
    }
    applyTheme(saved);
    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        applyTheme(current === 'day' ? 'night' : 'day');
      });
    }
  }

  // =========================================================================
  // Veri Yükleme Sözleşmesi
  // =========================================================================
  function normalizeDataset(raw) {
    const beyitItems = Array.isArray(raw?.beyitler?.items)
      ? raw.beyitler.items
      : Array.isArray(raw?.beyitler)
        ? raw.beyitler
        : [];

    const kavramItems = Array.isArray(raw?.kavramlar?.items)
      ? raw.kavramlar.items
      : Array.isArray(raw?.kavramlar)
        ? raw.kavramlar
        : [];

    const babActs = Array.isArray(raw?.bablar?.acts) ? raw.bablar.acts : [];
    const babItems = Array.isArray(raw?.bablar?.items)
      ? raw.bablar.items
      : Array.isArray(raw?.bablar)
        ? raw.bablar
        : [];

    const pillars = Array.isArray(raw?.karakterler?.pillars) ? raw.karakterler.pillars : [];
    const adaletDairesi = Array.isArray(raw?.karakterler?.adalet_dairesi)
      ? [...raw.karakterler.adalet_dairesi].sort((a, b) => Number(a.step || 0) - Number(b.step || 0))
      : [];
    const secondaryCharacters = Array.isArray(raw?.karakterler?.secondary_characters)
      ? raw.karakterler.secondary_characters
      : [];

    return {
      beyitler: beyitItems,
      kavramlar: kavramItems,
      bablar: { acts: babActs, items: babItems },
      karakterler: {
        pillars,
        adalet_dairesi: adaletDairesi,
        secondary_characters: secondaryCharacters
      }
    };
  }

  async function fetchJsonStrict(path) {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`${path} yüklenemedi (HTTP ${response.status})`);
    }
    return response.json();
  }

  async function loadData() {
    const alertEl = document.getElementById('data-alert');
    if (alertEl) alertEl.classList.add('hidden');

    if (window.KUTADGU_DATA && window.KUTADGU_DATA.beyitler) {
      state.data = normalizeDataset(window.KUTADGU_DATA);
      onDataReady();
      return;
    }

    try {
      const [beyitler, kavramlar, bablar, karakterler] = await Promise.all([
        fetchJsonStrict('../data/beyitler.json'),
        fetchJsonStrict('../data/kavramlar.json'),
        fetchJsonStrict('../data/bablar.json'),
        fetchJsonStrict('../data/karakterler.json')
      ]);
      state.data = normalizeDataset({ beyitler, kavramlar, bablar, karakterler });
      onDataReady();
    } catch (err) {
      console.error('Veri yükleme hatası:', err);
      if (alertEl) {
        const msgEl = document.getElementById('data-alert-message');
        if (msgEl) {
          msgEl.innerHTML = `Veri dosyalarına erişilemedi (<code>${escapeHtml(err.message)}</code>). Yerel sunucu başlatın veya sunucusuz paket dosyasını oluşturun.`;
        }
        alertEl.classList.remove('hidden');
      }
      renderHeaderStats();
      buildQuiz();
    }
  }

  function onDataReady() {
    renderHeaderStats();
    initBeyitModule();
    initKavramModule();
    initBabModule();
    initSimModule();
    buildQuiz();
  }

  function renderHeaderStats() {
    const statsEl = document.getElementById('corpus-stats');
    if (!statsEl) return;
    const { beyitler, kavramlar, bablar } = state.data;
    statsEl.innerHTML = `
      <span class="stat-pill">${beyitler.length} Beyit</span>
      <span class="stat-pill">${kavramlar.length} Kavram</span>
      <span class="stat-pill">${bablar.items.length} Bab</span>
    `;
  }

  // =========================================================================
  // Sekme (Tab) Geçişleri
  // =========================================================================
  function switchTab(tabKey) {
    state.activeTab = tabKey;
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const isTarget = btn.dataset.tab === tabKey;
      btn.classList.toggle('is-active', isTarget);
      btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      const isTarget = panel.id === `panel-${tabKey}`;
      panel.classList.toggle('is-active', isTarget);
      if (isTarget) {
        panel.removeAttribute('hidden');
      } else {
        panel.setAttribute('hidden', '');
      }
    });
  }

  function initTabs() {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.tab);
      });
    });
  }

  // =========================================================================
  // MODÜL I: BEYİT KÜTÜPHANESİ
  // =========================================================================
  function formatBeyitCopyText(b) {
    const lines = [`Kutadgu Bilig — Beyit ${b.beyit_no ?? b.id}`];
    if (b.bab || b.bab_adi) {
      lines.push(`Bab ${b.bab ?? ''}${b.bab_adi ? ': ' + b.bab_adi : ''}`.trim());
    }
    if (b.speaker) lines.push(`Konuşmacı: ${b.speaker}`);
    if (b.karahanlica) lines.push(`\n[Karahanlıca]\n${b.karahanlica}`);
    if (b.turkce) lines.push(`\n[Türkçe]\n${b.turkce}`);
    if (b.english) lines.push(`\n[English]\n${b.english}`);
    if (b.commentary) lines.push(`\nNot: ${b.commentary}`);
    return lines.join('\n');
  }

  function pickRandomWisdom() {
    const items = state.data.beyitler;
    if (!items.length) {
      state.currentWisdom = null;
      renderWisdomSpotlight();
      return;
    }
    let next = items[Math.floor(Math.random() * items.length)];
    if (items.length > 1 && state.currentWisdom && next.id === state.currentWisdom.id) {
      next = items[(items.indexOf(next) + 1) % items.length];
    }
    state.currentWisdom = next;
    renderWisdomSpotlight();
  }

  function renderWisdomSpotlight() {
    const bodyEl = document.getElementById('wisdom-body');
    const copyBtn = document.getElementById('copy-wisdom-btn');
    if (!bodyEl) return;

    const b = state.currentWisdom;
    if (!b) {
      bodyEl.innerHTML = '<p class="muted">Henüz beyit verisi yüklenmedi.</p>';
      if (copyBtn) copyBtn.disabled = true;
      return;
    }
    if (copyBtn) copyBtn.disabled = false;

    const badges = [
      `<span class="beyit-no-badge">Beyit ${escapeHtml(b.beyit_no ?? b.id)}</span>`,
      b.bab ? `<span class="badge">Bab ${escapeHtml(b.bab)}${b.bab_adi ? ' • ' + escapeHtml(b.bab_adi) : ''}</span>` : '',
      b.speaker ? `<span class="badge badge-lapis">${escapeHtml(b.speaker)}</span>` : '',
      b.category_label || b.category ? `<span class="badge">${escapeHtml(b.category_label || b.category)}</span>` : '',
      b.is_dortluk ? '<span class="badge">Dörtlük</span>' : ''
    ].filter(Boolean).join('');

    bodyEl.innerHTML = `
      <div class="spotlight-meta">${badges}</div>
      <div class="spotlight-columns">
        ${b.karahanlica ? `
          <div class="lang-block">
            <span class="lang-label">Karahanlı Türkçesi</span>
            <p class="verse-text verse-karahanli">${escapeHtml(b.karahanlica)}</p>
          </div>` : ''}
        ${b.turkce ? `
          <div class="lang-block">
            <span class="lang-label">Günümüz Türkçesi</span>
            <p class="verse-text verse-turkce">${escapeHtml(b.turkce)}</p>
          </div>` : ''}
        ${b.english ? `
          <div class="lang-block">
            <span class="lang-label">English</span>
            <p class="verse-text verse-english">${escapeHtml(b.english)}</p>
          </div>` : ''}
      </div>
      ${b.commentary ? `<div class="commentary-box"><strong>Şerh:</strong> ${escapeHtml(b.commentary)}</div>` : ''}
    `;
  }

  function populateBeyitFilters() {
    const catSelect = document.getElementById('beyit-category');
    const spkSelect = document.getElementById('beyit-speaker');
    if (!catSelect || !spkSelect) return;

    const categories = new Map();
    const speakers = new Set();

    state.data.beyitler.forEach((b) => {
      if (b.category) {
        categories.set(b.category, b.category_label || b.category);
      }
      if (b.speaker) {
        speakers.add(b.speaker);
      }
    });

    catSelect.innerHTML = '<option value="all">Tüm Kategoriler</option>';
    [...categories.entries()]
      .sort((a, b) => a[1].localeCompare(b[1], 'tr'))
      .forEach(([key, label]) => {
        const opt = document.createElement('option');
        opt.value = key;
        opt.textContent = label;
        catSelect.appendChild(opt);
      });

    spkSelect.innerHTML = '<option value="all">Tüm Konuşmacılar</option>';
    [...speakers]
      .sort((a, b) => a.localeCompare(b, 'tr'))
      .forEach((spk) => {
        const opt = document.createElement('option');
        opt.value = spk;
        opt.textContent = spk;
        spkSelect.appendChild(opt);
      });
  }

  function getFilteredBeyitler() {
    const { query, category, speaker, babFilter } = state.beyitFilters;
    const q = norm(query.trim());

    return state.data.beyitler.filter((b) => {
      if (category !== 'all' && b.category !== category) return false;
      if (speaker !== 'all' && b.speaker !== speaker) return false;
      if (babFilter !== null && Number(b.bab) !== Number(babFilter)) return false;

      if (!q) return true;
      const tagsText = toArray(b.tags).join(' ');
      const haystack = norm([
        b.beyit_no,
        b.bab,
        b.bab_adi,
        b.speaker,
        b.category_label,
        b.karahanlica,
        b.turkce,
        b.english,
        b.commentary,
        tagsText
      ].join(' '));

      return haystack.includes(q);
    });
  }

  function renderBeyitGrid() {
    const grid = document.getElementById('beyit-grid');
    const countInfo = document.getElementById('beyit-count-info');
    const pagBar = document.getElementById('beyit-pagination');
    if (!grid || !countInfo || !pagBar) return;

    const filtered = getFilteredBeyitler();
    const visible = filtered.slice(0, state.beyitVisibleCount);

    const babTag = state.beyitFilters.babFilter !== null
      ? ` (Bab ${state.beyitFilters.babFilter})`
      : '';
    countInfo.textContent = `${visible.length} / ${filtered.length} beyit gösteriliyor${babTag}`;

    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-state">Arama ölçütlerinize uyan beyit bulunamadı. Filtreleri sıfırlamayı deneyin.</div>';
      pagBar.classList.add('hidden');
      return;
    }

    const mode = state.beyitFilters.viewMode;
    const showKar = mode === 'all' || mode === 'kar-tr';
    const showTr = mode === 'all' || mode === 'kar-tr' || mode === 'tr-en';
    const showEn = mode === 'all' || mode === 'tr-en';

    grid.innerHTML = visible.map((b) => {
      const tags = toArray(b.tags);
      return `
        <article class="card beyit-card">
          <div class="beyit-card-head">
            <span class="beyit-no-badge">Beyit ${escapeHtml(b.beyit_no ?? b.id)}</span>
            <div class="beyit-meta-badges">
              ${b.bab ? `<span class="badge">Bab ${escapeHtml(b.bab)}</span>` : ''}
              ${b.is_dortluk ? '<span class="badge">Dörtlük</span>' : ''}
              ${b.speaker ? `<span class="badge badge-lapis">${escapeHtml(b.speaker)}</span>` : ''}
            </div>
          </div>

          ${b.bab_adi || b.category_label ? `
            <div class="muted-small">
              ${escapeHtml(b.bab_adi || '')}${b.bab_adi && (b.category_label || b.category) ? ' • ' : ''}${escapeHtml(b.category_label || b.category || '')}
            </div>
          ` : ''}

          <div class="beyit-texts">
            ${showKar && b.karahanlica ? `
              <div class="lang-block">
                <span class="lang-label">Karahanlıca</span>
                <p class="verse-text verse-karahanli">${escapeHtml(b.karahanlica)}</p>
              </div>` : ''}
            ${showTr && b.turkce ? `
              <div class="lang-block">
                <span class="lang-label">Türkçe</span>
                <p class="verse-text verse-turkce">${escapeHtml(b.turkce)}</p>
              </div>` : ''}
            ${showEn && b.english ? `
              <div class="lang-block">
                <span class="lang-label">English</span>
                <p class="verse-text verse-english">${escapeHtml(b.english)}</p>
              </div>` : ''}
          </div>

          ${b.commentary ? `<div class="commentary-box">${escapeHtml(b.commentary)}</div>` : ''}

          <div class="beyit-card-foot">
            <div class="tag-list">
              ${tags.map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join('')}
            </div>
            <button type="button" class="btn btn-outline btn-sm copy-beyit-btn" data-beyit-id="${escapeHtml(b.id ?? b.beyit_no)}">
              Kopyala
            </button>
          </div>
        </article>
      `;
    }).join('');

    if (visible.length < filtered.length) {
      pagBar.classList.remove('hidden');
      const loadMoreBtn = document.getElementById('beyit-load-more');
      if (loadMoreBtn) {
        const remaining = filtered.length - visible.length;
        loadMoreBtn.textContent = `Daha Fazla Göster (+${Math.min(PAGE_SIZE, remaining)})`;
      }
    } else {
      pagBar.classList.add('hidden');
    }
  }

  function initBeyitModule() {
    populateBeyitFilters();
    pickRandomWisdom();
    renderBeyitGrid();

    const searchEl = document.getElementById('beyit-search');
    const catEl = document.getElementById('beyit-category');
    const spkEl = document.getElementById('beyit-speaker');
    const resetEl = document.getElementById('beyit-reset-btn');
    const newWisdomBtn = document.getElementById('new-wisdom-btn');
    const copyWisdomBtn = document.getElementById('copy-wisdom-btn');
    const loadMoreBtn = document.getElementById('beyit-load-more');
    const showAllBtn = document.getElementById('beyit-show-all');
    const grid = document.getElementById('beyit-grid');

    if (searchEl && !searchEl.dataset.bound) {
      searchEl.dataset.bound = '1';
      searchEl.addEventListener('input', (e) => {
        state.beyitFilters.query = e.target.value;
        state.beyitVisibleCount = PAGE_SIZE;
        renderBeyitGrid();
      });
    }

    if (catEl && !catEl.dataset.bound) {
      catEl.dataset.bound = '1';
      catEl.addEventListener('change', (e) => {
        state.beyitFilters.category = e.target.value;
        state.beyitVisibleCount = PAGE_SIZE;
        renderBeyitGrid();
      });
    }

    if (spkEl && !spkEl.dataset.bound) {
      spkEl.dataset.bound = '1';
      spkEl.addEventListener('change', (e) => {
        state.beyitFilters.speaker = e.target.value;
        state.beyitVisibleCount = PAGE_SIZE;
        renderBeyitGrid();
      });
    }

    document.querySelectorAll('[data-view-mode]').forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        state.beyitFilters.viewMode = btn.dataset.viewMode;
        document.querySelectorAll('[data-view-mode]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderBeyitGrid();
      });
    });

    if (resetEl && !resetEl.dataset.bound) {
      resetEl.dataset.bound = '1';
      resetEl.addEventListener('click', () => {
        state.beyitFilters = {
          query: '',
          category: 'all',
          speaker: 'all',
          viewMode: 'all',
          babFilter: null
        };
        state.beyitVisibleCount = PAGE_SIZE;
        if (searchEl) searchEl.value = '';
        if (catEl) catEl.value = 'all';
        if (spkEl) spkEl.value = 'all';
        document.querySelectorAll('[data-view-mode]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.viewMode === 'all');
        });
        renderBeyitGrid();
      });
    }

    if (newWisdomBtn && !newWisdomBtn.dataset.bound) {
      newWisdomBtn.dataset.bound = '1';
      newWisdomBtn.addEventListener('click', pickRandomWisdom);
    }

    if (copyWisdomBtn && !copyWisdomBtn.dataset.bound) {
      copyWisdomBtn.dataset.bound = '1';
      copyWisdomBtn.addEventListener('click', () => {
        if (state.currentWisdom) {
          copyTextToClipboard(formatBeyitCopyText(state.currentWisdom));
        }
      });
    }

    if (loadMoreBtn && !loadMoreBtn.dataset.bound) {
      loadMoreBtn.dataset.bound = '1';
      loadMoreBtn.addEventListener('click', () => {
        state.beyitVisibleCount += PAGE_SIZE;
        renderBeyitGrid();
      });
    }

    if (showAllBtn && !showAllBtn.dataset.bound) {
      showAllBtn.dataset.bound = '1';
      showAllBtn.addEventListener('click', () => {
        state.beyitVisibleCount = state.data.beyitler.length || 9999;
        renderBeyitGrid();
      });
    }

    if (grid && !grid.dataset.bound) {
      grid.dataset.bound = '1';
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.copy-beyit-btn');
        if (!btn) return;
        const targetId = btn.dataset.beyitId;
        const item = state.data.beyitler.find((b) => String(b.id ?? b.beyit_no) === String(targetId));
        if (item) {
          copyTextToClipboard(formatBeyitCopyText(item));
        }
      });
    }
  }

  // =========================================================================
  // MODÜL II: KAVRAM SÖZLÜĞÜ
  // =========================================================================
  function renderKavramDomains() {
    const container = document.getElementById('kavram-domains');
    if (!container) return;

    const counts = new Map();
    const labels = new Map();

    state.data.kavramlar.forEach((k) => {
      const dom = k.domain || 'genel';
      counts.set(dom, (counts.get(dom) || 0) + 1);
      if (!labels.has(dom)) labels.set(dom, k.domain_label || dom);
    });

    const buttons = [
      `<button type="button" class="pill-btn ${state.kavramFilters.domain === 'all' ? 'is-active' : ''}" data-domain="all">Tümü (${state.data.kavramlar.length})</button>`
    ];

    [...counts.entries()]
      .sort((a, b) => (labels.get(a[0]) || '').localeCompare(labels.get(b[0]) || '', 'tr'))
      .forEach(([dom, count]) => {
        const active = state.kavramFilters.domain === dom ? 'is-active' : '';
        buttons.push(
          `<button type="button" class="pill-btn ${active}" data-domain="${escapeHtml(dom)}">${escapeHtml(labels.get(dom))} (${count})</button>`
        );
      });

    container.innerHTML = buttons.join('');
  }

  function renderKavramGrid() {
    const grid = document.getElementById('kavram-grid');
    const countInfo = document.getElementById('kavram-count-info');
    if (!grid || !countInfo) return;

    const q = norm(state.kavramFilters.query.trim());
    const dom = state.kavramFilters.domain;

    const filtered = state.data.kavramlar.filter((k) => {
      if (dom !== 'all' && (k.domain || 'genel') !== dom) return false;
      if (!q) return true;
      const variants = toArray(k.variants).join(' ');
      const haystack = norm([
        k.term,
        variants,
        k.turkce,
        k.english,
        k.domain_label,
        k.related_character,
        formatPair(k.pair),
        k.etymology,
        k.context
      ].join(' '));
      return haystack.includes(q);
    });

    countInfo.textContent = `${filtered.length} / ${state.data.kavramlar.length} kavram`;

    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-state">Bu arama veya alan filtresine uyan kavram bulunamadı.</div>';
      return;
    }

    grid.innerHTML = filtered.map((k) => {
      const variants = toArray(k.variants);
      const pairStr = formatPair(k.pair);
      const pairTerm = extractPairTerm(k.pair);
      const relChars = toArray(k.related_character);

      return `
        <article class="card kavram-card">
          <div class="kavram-head">
            <div>
              <h3 class="kavram-term">${escapeHtml(k.term)}</h3>
              ${variants.length ? `<p class="kavram-variants">Varyantlar: ${escapeHtml(variants.join(', '))}</p>` : ''}
            </div>
            <span class="badge">${escapeHtml(k.domain_label || k.domain || 'Genel')}</span>
          </div>

          <div class="kavram-meanings">
            <div>
              <span>Türkçe</span>
              <strong>${escapeHtml(k.turkce || '—')}</strong>
            </div>
            <div>
              <span>English</span>
              <strong>${escapeHtml(k.english || '—')}</strong>
            </div>
          </div>

          <div class="kavram-relations">
            ${relChars.map((ch) => `<span class="badge badge-lapis">Karakter: ${escapeHtml(ch)}</span>`).join('')}
            ${pairStr ? `<button type="button" class="pill-btn kavram-pair-jump" data-pair-term="${escapeHtml(pairTerm)}" title="İlişkili kavramı ara">⇄ ${escapeHtml(pairStr)}</button>` : ''}
          </div>

          ${k.etymology ? `<p class="kavram-detail"><strong>Köken:</strong> ${escapeHtml(k.etymology)}</p>` : ''}
          ${k.context ? `<p class="kavram-detail"><strong>Bağlam:</strong> ${escapeHtml(k.context)}</p>` : ''}
        </article>
      `;
    }).join('');
  }

  function initKavramModule() {
    renderKavramDomains();
    renderKavramGrid();

    const searchEl = document.getElementById('kavram-search');
    const resetEl = document.getElementById('kavram-reset-btn');
    const domainsEl = document.getElementById('kavram-domains');
    const grid = document.getElementById('kavram-grid');

    if (searchEl && !searchEl.dataset.bound) {
      searchEl.dataset.bound = '1';
      searchEl.addEventListener('input', (e) => {
        state.kavramFilters.query = e.target.value;
        renderKavramGrid();
      });
    }

    if (domainsEl && !domainsEl.dataset.bound) {
      domainsEl.dataset.bound = '1';
      domainsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-domain]');
        if (!btn) return;
        state.kavramFilters.domain = btn.dataset.domain;
        renderKavramDomains();
        renderKavramGrid();
      });
    }

    if (resetEl && !resetEl.dataset.bound) {
      resetEl.dataset.bound = '1';
      resetEl.addEventListener('click', () => {
        state.kavramFilters = { query: '', domain: 'all' };
        if (searchEl) searchEl.value = '';
        renderKavramDomains();
        renderKavramGrid();
      });
    }

    if (grid && !grid.dataset.bound) {
      grid.dataset.bound = '1';
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.kavram-pair-jump');
        if (!btn) return;
        const term = btn.dataset.pairTerm || '';
        if (!term) return;
        state.kavramFilters.domain = 'all';
        state.kavramFilters.query = term;
        if (searchEl) searchEl.value = term;
        renderKavramDomains();
        renderKavramGrid();
      });
    }
  }

  // =========================================================================
  // MODÜL III: 85 BAB ATLASI
  // =========================================================================
  function renderBabActs() {
    const actsEl = document.getElementById('bab-acts');
    const summaryBanner = document.getElementById('act-summary-banner');
    if (!actsEl || !summaryBanner) return;

    const { acts, items } = state.data.bablar;
    const activeId = state.babFilters.actId;

    const pills = [
      `<button type="button" class="pill-btn ${activeId === 'all' ? 'is-active' : ''}" data-act-id="all">Tüm Perdeler (${items.length} Bab)</button>`
    ];

    acts.forEach((act) => {
      const isActive = String(activeId) === String(act.id);
      const rangeText = act.bab_range ? ` (${act.bab_range})` : '';
      pills.push(
        `<button type="button" class="pill-btn ${isActive ? 'is-active' : ''}" data-act-id="${escapeHtml(act.id)}">${escapeHtml(act.title)}${escapeHtml(rangeText)}</button>`
      );
    });

    actsEl.innerHTML = pills.join('');

    const selectedAct = acts.find((a) => String(a.id) === String(activeId));
    if (selectedAct && selectedAct.summary) {
      summaryBanner.innerHTML = `<strong>${escapeHtml(selectedAct.title)} (${escapeHtml(selectedAct.bab_range || '')}):</strong> ${escapeHtml(selectedAct.summary)}`;
      summaryBanner.classList.remove('hidden');
    } else {
      summaryBanner.classList.add('hidden');
    }
  }

  function renderBabGrid() {
    const grid = document.getElementById('bab-grid');
    const countInfo = document.getElementById('bab-count-info');
    if (!grid || !countInfo) return;

    const { acts, items } = state.data.bablar;
    const actMap = new Map(acts.map((a) => [String(a.id), a.title]));

    const beyitCountByBab = new Map();
    state.data.beyitler.forEach((b) => {
      if (b.bab !== undefined && b.bab !== null) {
        const key = Number(b.bab);
        beyitCountByBab.set(key, (beyitCountByBab.get(key) || 0) + 1);
      }
    });

    const q = norm(state.babFilters.query.trim());
    const activeAct = state.babFilters.actId;

    const filtered = items.filter((bab) => {
      if (activeAct !== 'all' && String(bab.act_id) !== String(activeAct)) return false;
      if (!q) return true;
      const haystack = norm([
        bab.bab_no,
        bab.title,
        bab.beyit_range,
        bab.summary,
        toArray(bab.speakers).join(' '),
        toArray(bab.themes).join(' '),
        actMap.get(String(bab.act_id)) || ''
      ].join(' '));
      return haystack.includes(q);
    });

    countInfo.textContent = `${filtered.length} / ${items.length} bab`;

    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-state">Arama ölçütlerinize uyan bab bulunamadı.</div>';
      return;
    }

    grid.innerHTML = filtered.map((bab) => {
      const speakers = toArray(bab.speakers);
      const themes = toArray(bab.themes);
      const matchingBeyits = beyitCountByBab.get(Number(bab.bab_no)) || 0;
      const actTitle = actMap.get(String(bab.act_id)) || '';

      return `
        <article class="card bab-card">
          <div class="bab-head">
            <span class="bab-number">Bab ${escapeHtml(bab.bab_no)}</span>
            ${bab.beyit_range ? `<span class="bab-range">${escapeHtml(bab.beyit_range)}</span>` : ''}
          </div>
          ${actTitle ? `<div class="muted-small">${escapeHtml(actTitle)}</div>` : ''}
          <h3 class="bab-title">${escapeHtml(bab.title)}</h3>
          ${bab.summary ? `<p class="bab-summary">${escapeHtml(bab.summary)}</p>` : ''}
          <div class="bab-foot">
            ${speakers.length ? `
              <div class="tag-list">
                ${speakers.map((s) => `<span class="badge badge-lapis">${escapeHtml(s)}</span>`).join('')}
              </div>` : ''}
            ${themes.length ? `
              <div class="tag-list">
                ${themes.map((t) => `<span class="tag-chip">${escapeHtml(t)}</span>`).join('')}
              </div>` : ''}
            ${matchingBeyits > 0 ? `
              <div>
                <button type="button" class="btn btn-outline btn-sm bab-jump-beyit" data-bab-no="${escapeHtml(bab.bab_no)}">
                  Seçme Beyitleri Gör (${matchingBeyits})
                </button>
              </div>` : ''}
          </div>
        </article>
      `;
    }).join('');
  }

  function initBabModule() {
    renderBabActs();
    renderBabGrid();

    const actsEl = document.getElementById('bab-acts');
    const searchEl = document.getElementById('bab-search');
    const resetEl = document.getElementById('bab-reset-btn');
    const grid = document.getElementById('bab-grid');

    if (actsEl && !actsEl.dataset.bound) {
      actsEl.dataset.bound = '1';
      actsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-act-id]');
        if (!btn) return;
        state.babFilters.actId = btn.dataset.actId;
        renderBabActs();
        renderBabGrid();
      });
    }

    if (searchEl && !searchEl.dataset.bound) {
      searchEl.dataset.bound = '1';
      searchEl.addEventListener('input', (e) => {
        state.babFilters.query = e.target.value;
        renderBabGrid();
      });
    }

    if (resetEl && !resetEl.dataset.bound) {
      resetEl.dataset.bound = '1';
      resetEl.addEventListener('click', () => {
        state.babFilters = { query: '', actId: 'all' };
        if (searchEl) searchEl.value = '';
        renderBabActs();
        renderBabGrid();
      });
    }

    if (grid && !grid.dataset.bound) {
      grid.dataset.bound = '1';
      grid.addEventListener('click', (e) => {
        const btn = e.target.closest('.bab-jump-beyit');
        if (!btn) return;
        const babNo = Number(btn.dataset.babNo);
        state.beyitFilters = {
          query: '',
          category: 'all',
          speaker: 'all',
          viewMode: state.beyitFilters.viewMode,
          babFilter: babNo
        };
        state.beyitVisibleCount = PAGE_SIZE;
        const beyitSearch = document.getElementById('beyit-search');
        const beyitCat = document.getElementById('beyit-category');
        const beyitSpk = document.getElementById('beyit-speaker');
        if (beyitSearch) beyitSearch.value = '';
        if (beyitCat) beyitCat.value = 'all';
        if (beyitSpk) beyitSpk.value = 'all';
        renderBeyitGrid();
        switchTab('beyitler');
      });
    }
  }

  // =========================================================================
  // MODÜL IV: DÖRT SÜTUN & ADALET DAİRESİ SİMÜLATÖRÜ
  // =========================================================================
  function getCascadeChain(startStep) {
    const ring = state.data.karakterler.adalet_dairesi;
    if (!ring.length || startStep === null) return [];
    const idx = ring.findIndex((r) => Number(r.step) === Number(startStep));
    if (idx === -1) return [];
    const ordered = [];
    for (let i = 0; i < ring.length; i += 1) {
      ordered.push(ring[(idx + i) % ring.length]);
    }
    return ordered;
  }

  const PILLAR_SIGILS = {
    'kun-togdi': '☀',
    'ay-toldi': '☽',
    'ogdulmis': '✦',
    'odgurmis': '⛰'
  };

  function getPillarSigil(pillar) {
    if (pillar.symbol && String(pillar.symbol).length <= 4) {
      return pillar.symbol;
    }
    return PILLAR_SIGILS[pillar.id] || '❖';
  }

  function renderPillars() {
    const grid = document.getElementById('pillars-grid');
    if (!grid) return;
    const pillars = state.data.karakterler.pillars;
    if (!pillars.length) {
      grid.innerHTML = '<p class="muted">Karakter sütunu verisi bulunamadı.</p>';
      return;
    }

    grid.innerHTML = pillars.map((p) => {
      const isSelected = state.sim.focusType === 'pillar' && String(state.sim.focusId) === String(p.id);
      const isBroken = String(state.sim.brokenPillarId) === String(p.id);
      const accentStyle = p.color && !isBroken ? `style="border-top: 3px solid ${escapeHtml(p.color)};"` : '';
      const sigil = getPillarSigil(p);

      return `
        <button type="button" class="pillar-btn ${isSelected ? 'is-selected' : ''} ${isBroken ? 'is-broken' : ''}" data-pillar-id="${escapeHtml(p.id)}" ${accentStyle}>
          <div class="pillar-btn-top">
            <span class="pillar-symbol" aria-hidden="true">${escapeHtml(sigil)}</span>
            ${isBroken ? '<span class="badge badge-warn">Sarsıldı</span>' : `<span class="badge">${escapeHtml(p.meaning || '')}</span>`}
          </div>
          <span class="pillar-name">${escapeHtml(p.name)}</span>
          <span class="pillar-principle">${escapeHtml(p.principle || '')}</span>
          <span class="pillar-role">${escapeHtml(p.role || '')}</span>
        </button>
      `;
    }).join('');
  }

  function renderWheel() {
    const container = document.getElementById('wheel-container');
    if (!container) return;
    const ring = state.data.karakterler.adalet_dairesi;
    if (!ring.length) {
      container.innerHTML = '<p class="muted">Adalet Dairesi verisi bulunamadı.</p>';
      return;
    }

    const brokenStep = state.sim.brokenRingStep;
    const isBroken = brokenStep !== null;

    const nodesHtml = ring.map((stepObj) => {
      const isSelected = state.sim.focusType === 'ring' && Number(state.sim.focusId) === Number(stepObj.step);
      const isOrigin = isBroken && Number(brokenStep) === Number(stepObj.step);
      const isCascade = isBroken && !isOrigin;

      return `
        <button type="button" class="ring-node ${isSelected ? 'is-selected' : ''} ${isOrigin ? 'is-origin-broken' : ''} ${isCascade ? 'is-cascade-broken' : ''}" data-ring-step="${escapeHtml(stepObj.step)}">
          <span class="ring-step-num">${isOrigin ? '⚠ Kırılan Halka ' : 'Halka '}${escapeHtml(stepObj.step)}</span>
          <span class="ring-title">${escapeHtml(stepObj.title)}</span>
          ${stepObj.karahanlica ? `<span class="ring-kar">${escapeHtml(stepObj.karahanlica)}</span>` : ''}
        </button>
      `;
    }).join('');

    const statusBadge = isBroken || state.sim.brokenPillarId
      ? '<span class="badge badge-warn">Sistem Dengesi Bozuldu</span>'
      : '<span class="badge badge-success">Adalet Dairesi İşliyor</span>';

    const statusText = isBroken
      ? `Halka ${brokenStep} koptuğu için 5 halkalı nedensellik zinciri çöktü.`
      : state.sim.brokenPillarId
        ? 'Seçili devlet sütunu sarsıldığı için yönetişim dengesi tehlikede.'
        : 'Kanun, halk, hazine, ordu ve beka halkaları birbirini besliyor (Beyit 2057–2058).';

    container.innerHTML = `
      <div class="wheel-ring">${nodesHtml}</div>
      <div class="wheel-status-bar">
        <span>${escapeHtml(statusText)}</span>
        ${statusBadge}
      </div>
    `;
  }

  function renderSimInspector() {
    const inspector = document.getElementById('sim-inspector');
    if (!inspector) return;

    const { pillars, adalet_dairesi: ring } = state.data.karakterler;

    if (state.sim.focusType === 'ring') {
      const stepObj = ring.find((r) => Number(r.step) === Number(state.sim.focusId)) || ring[0];
      if (!stepObj) {
        inspector.innerHTML = '<p class="muted">İncelenecek halka bulunamadı.</p>';
        return;
      }
      const isThisBroken = Number(state.sim.brokenRingStep) === Number(stepObj.step);
      const chain = isThisBroken ? getCascadeChain(stepObj.step) : [];

      inspector.innerHTML = `
        <div class="inspector-header">
          <div>
            <span class="badge">Adalet Dairesi • Halka ${escapeHtml(stepObj.step)}</span>
            <h3 class="inspector-title">${escapeHtml(stepObj.title)}</h3>
            ${stepObj.karahanlica ? `<p class="kavram-variants">${escapeHtml(stepObj.karahanlica)}</p>` : ''}
          </div>
          <button type="button" class="btn ${isThisBroken ? 'btn-gold' : 'btn-danger'} btn-sm" id="inspector-toggle-break">
            ${isThisBroken ? 'Halkayı Onar' : 'Bu Halkayı Kır'}
          </button>
        </div>

        <p>${escapeHtml(stepObj.description || '')}</p>

        ${isThisBroken ? `
          <div class="inspector-alert">
            <h4>⚠ Çark Kırıldı: Zincirleme Çöküş</h4>
            <p>${escapeHtml(stepObj.if_broken || 'Bu halkanın kopması bütün devlet çarkını durdurur.')}</p>
            <ol class="cascade-list">
              ${chain.map((c, idx) => `
                <li>
                  <strong>${idx === 0 ? 'Başlangıç Kopuşu' : `${idx}. Zincirleme Etki`} — Halka ${escapeHtml(c.step)} (${escapeHtml(c.title)}):</strong>
                  ${escapeHtml(c.if_broken || c.description || '')}
                </li>
              `).join('')}
            </ol>
          </div>
        ` : `
          <div class="commentary-box">
            <strong>Kırılma Riski (Öngörü):</strong> ${escapeHtml(stepObj.if_broken || 'Bu halka aksadığında bir sonraki halka beslenemez.')}
          </div>
        `}

        <div class="quote-box">
          "Memleket tutmak için çok asker ve ordu lazımdır; askeri beslemek için çok mal ve servete ihtiyaç vardır. Bu malı elde etmek için halkın zengin olması gerekir; halkın zengin olması için de doğru kanunlar konulmalıdır."
          — Kutadgu Bilig, Beyit 2057–2058
        </div>
      `;
      return;
    }

    // Pillar focus
    const pillar = pillars.find((p) => String(p.id) === String(state.sim.focusId)) || pillars[0];
    if (!pillar) {
      inspector.innerHTML = '<p class="muted">İncelenecek sütun bulunamadı.</p>';
      return;
    }

    const isBroken = String(state.sim.brokenPillarId) === String(pillar.id);
    const quoteStr = formatKeyQuote(pillar.key_quote);

    inspector.innerHTML = `
      <div class="inspector-header">
        <div>
          <span class="badge">${escapeHtml(getPillarSigil(pillar))} ${escapeHtml(pillar.meaning || '')}</span>
          <h3 class="inspector-title">${escapeHtml(pillar.name)}</h3>
          <p class="muted-small">${escapeHtml(pillar.role || '')} • <strong>${escapeHtml(pillar.principle || '')}</strong></p>
        </div>
        <button type="button" class="btn ${isBroken ? 'btn-gold' : 'btn-danger'} btn-sm" id="inspector-toggle-break">
          ${isBroken ? 'Sütunu Onar' : 'Sütunu Sars'}
        </button>
      </div>

      ${pillar.symbol ? `<p class="kavram-detail"><strong>Semboller:</strong> ${escapeHtml(pillar.symbol)}</p>` : ''}

      <p>${escapeHtml(pillar.description || '')}</p>

      ${isBroken ? `
        <div class="inspector-alert">
          <h4>⚠ Sütun Çöküş Modu Aktif</h4>
          <p>${escapeHtml(pillar.failure_mode || 'Bu sütun zayıfladığında devlet mimarisi dengesini kaybeder.')}</p>
        </div>
      ` : `
        <div class="commentary-box">
          <strong>Çöküş Senaryosu:</strong> ${escapeHtml(pillar.failure_mode || '')}
        </div>
      `}

      ${quoteStr ? `<div class="quote-box">${escapeHtml(quoteStr)}</div>` : ''}
    `;
  }

  function renderSecondaryCharacters() {
    const wrap = document.getElementById('secondary-characters-wrap');
    const grid = document.getElementById('secondary-characters-grid');
    if (!wrap || !grid) return;

    const list = state.data.karakterler.secondary_characters;
    if (!list.length) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    grid.innerHTML = list.map((ch) => `
      <div class="secondary-item">
        <h4>${escapeHtml(ch.name || '')}</h4>
        ${ch.role || ch.meaning ? `<p class="muted-small">${escapeHtml([ch.role, ch.meaning].filter(Boolean).join(' • '))}</p>` : ''}
        ${ch.description ? `<p>${escapeHtml(ch.description)}</p>` : ''}
      </div>
    `).join('');
  }

  function renderSimulatorAll() {
    renderPillars();
    renderWheel();
    renderSimInspector();
  }

  function initSimModule() {
    const { pillars, adalet_dairesi: ring } = state.data.karakterler;
    if (!state.sim.focusId) {
      if (pillars.length) {
        state.sim.focusType = 'pillar';
        state.sim.focusId = pillars[0].id;
      } else if (ring.length) {
        state.sim.focusType = 'ring';
        state.sim.focusId = ring[0].step;
      }
    }

    renderSimulatorAll();
    renderSecondaryCharacters();

    const pillarsGrid = document.getElementById('pillars-grid');
    const wheelCont = document.getElementById('wheel-container');
    const inspector = document.getElementById('sim-inspector');
    const breakBtn = document.getElementById('sim-break-btn');
    const restoreBtn = document.getElementById('sim-restore-btn');

    if (pillarsGrid && !pillarsGrid.dataset.bound) {
      pillarsGrid.dataset.bound = '1';
      pillarsGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pillar-id]');
        if (!btn) return;
        state.sim.focusType = 'pillar';
        state.sim.focusId = btn.dataset.pillarId;
        renderSimulatorAll();
      });
    }

    if (wheelCont && !wheelCont.dataset.bound) {
      wheelCont.dataset.bound = '1';
      wheelCont.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-ring-step]');
        if (!btn) return;
        state.sim.focusType = 'ring';
        state.sim.focusId = Number(btn.dataset.ringStep);
        renderSimulatorAll();
      });
    }

    if (inspector && !inspector.dataset.bound) {
      inspector.dataset.bound = '1';
      inspector.addEventListener('click', (e) => {
        if (e.target.id !== 'inspector-toggle-break') return;
        if (state.sim.focusType === 'ring') {
          const step = Number(state.sim.focusId);
          state.sim.brokenRingStep = Number(state.sim.brokenRingStep) === step ? null : step;
        } else {
          const pid = String(state.sim.focusId);
          state.sim.brokenPillarId = String(state.sim.brokenPillarId) === pid ? null : pid;
        }
        renderSimulatorAll();
      });
    }

    if (breakBtn && !breakBtn.dataset.bound) {
      breakBtn.dataset.bound = '1';
      breakBtn.addEventListener('click', () => {
        const r = state.data.karakterler.adalet_dairesi;
        if (state.sim.focusType === 'pillar' && state.sim.focusId) {
          state.sim.brokenPillarId = String(state.sim.focusId);
          if (r.length && state.sim.brokenRingStep === null) {
            state.sim.brokenRingStep = r[0].step;
          }
        } else if (r.length) {
          const targetStep = state.sim.focusType === 'ring' && state.sim.focusId
            ? Number(state.sim.focusId)
            : Number(r[0].step);
          state.sim.focusType = 'ring';
          state.sim.focusId = targetStep;
          state.sim.brokenRingStep = targetStep;
        }
        renderSimulatorAll();
      });
    }

    if (restoreBtn && !restoreBtn.dataset.bound) {
      restoreBtn.dataset.bound = '1';
      restoreBtn.addEventListener('click', () => {
        state.sim.brokenPillarId = null;
        state.sim.brokenRingStep = null;
        renderSimulatorAll();
        showToast('Devlet ve Adalet Dairesi dengesi onarıldı ✓');
      });
    }
  }

  // =========================================================================
  // MODÜL V: BİLGELİK SINAVI (QUIZ)
  // =========================================================================
  function makeOptionQuestion(prompt, subtext, correctLabel, distractorPool, explanation) {
    const uniqueDistractors = [];
    const seen = new Set([norm(correctLabel)]);

    for (const cand of shuffle(distractorPool)) {
      if (!cand) continue;
      const key = norm(cand);
      if (!seen.has(key)) {
        seen.add(key);
        uniqueDistractors.push(cand);
        if (uniqueDistractors.length === 3) break;
      }
    }
    if (uniqueDistractors.length < 3) return null;

    const options = shuffle([correctLabel, ...uniqueDistractors]);
    return {
      prompt,
      subtext: subtext || '',
      options,
      correctIndex: options.indexOf(correctLabel),
      explanation
    };
  }

  function buildQuiz() {
    const questions = [];
    const { kavramlar, karakterler, beyitler } = state.data;

    // 1. Kavramlardan dinamik sorular (terim -> anlam ve tanım -> terim)
    const validKavramlar = kavramlar.filter((k) => k.term && k.turkce);
    const allMeanings = validKavramlar.map((k) => k.turkce);
    const allTerms = validKavramlar.map((k) => k.term);

    for (const k of shuffle(validKavramlar).slice(0, 4)) {
      const q1 = makeOptionQuestion(
        `Karahanlı Türkçesindeki "${k.term}" kavramının günümüz Türkçesindeki karşılığı hangisidir?`,
        k.etymology ? `Köken ipucu: ${k.etymology}` : '',
        k.turkce,
        allMeanings,
        `${k.term} (${k.english || ''}): ${k.turkce}. ${k.context || ''}`.trim()
      );
      if (q1) questions.push(q1);
    }

    for (const k of shuffle(validKavramlar).slice(4, 7)) {
      if (!k.context) continue;
      const q2 = makeOptionQuestion(
        `Aşağıdaki açıklamaya karşılık gelen Kutadgu Bilig kavramı hangisidir?`,
        `${k.turkce} — ${k.context}`,
        k.term,
        allTerms,
        `Doğru kavram "${k.term}". ${k.etymology || ''}`.trim()
      );
      if (q2) questions.push(q2);
    }

    // 2. Dört alegorik karakterden sorular
    const pillars = karakterler.pillars || [];
    const pillarNames = pillars.map((p) => p.name);
    const pillarPrinciples = pillars.map((p) => `${p.principle} (${p.meaning})`.trim());

    for (const p of shuffle(pillars).slice(0, 2)) {
      const qPillar = makeOptionQuestion(
        `Kutadgu Bilig'de "${p.principle}" ilkesini ve "${p.meaning}" sembolünü temsil eden karakter kimdir?`,
        p.role ? `Görevi: ${p.role}` : '',
        p.name,
        pillarNames,
        `${p.name}: ${p.description || p.principle}`.trim()
      );
      if (qPillar) questions.push(qPillar);
      else if (pillarPrinciples.length >= 4) {
        const qAlt = makeOptionQuestion(
          `"${p.name}" adlı alegorik karakter eserde hangi temel ilkeyi temsil eder?`,
          '',
          `${p.principle} (${p.meaning})`.trim(),
          pillarPrinciples,
          p.description || p.principle
        );
        if (qAlt) questions.push(qAlt);
      }
    }

    // 3. Adalet Dairesi sorusu
    const ring = karakterler.adalet_dairesi || [];
    if (ring.length >= 4) {
      const target = ring[Math.floor(Math.random() * ring.length)];
      const qRing = makeOptionQuestion(
        `Adalet Dairesi'nin ${target.step}. halkası aşağıdakilerden hangisidir?`,
        target.description || '',
        target.title,
        ring.map((r) => r.title),
        `Halka ${target.step} (${target.title}): ${target.if_broken || target.description || ''}`
      );
      if (qRing) questions.push(qRing);
    }

    // 4. Beyit konuşmacı / kategori soruları
    const beyitWithSpeaker = beyitler.filter((b) => b.turkce && b.speaker);
    const speakersPool = [...new Set(beyitWithSpeaker.map((b) => b.speaker))];
    if (speakersPool.length >= 4) {
      for (const b of shuffle(beyitWithSpeaker).slice(0, 2)) {
        const qBeyit = makeOptionQuestion(
          `Aşağıdaki Kutadgu Bilig beyiti (Beyit ${b.beyit_no ?? b.id}) hangi konuşmacının ağzından aktarılmıştır?`,
          b.turkce,
          b.speaker,
          speakersPool,
          `Konuşmacı: ${b.speaker}${b.bab_adi ? ' • ' + b.bab_adi : ''}. ${b.commentary || ''}`.trim()
        );
        if (qBeyit) questions.push(qBeyit);
      }
    }

    // 10 soruya tamamla (yedek bankayla)
    const picked = shuffle(questions).slice(0, 10);
    for (const fb of FALLBACK_QUIZ_BANK) {
      if (picked.length >= 10) break;
      picked.push({ ...fb });
    }

    state.quiz = {
      questions: picked.slice(0, 10),
      currentIndex: 0,
      score: 0,
      answered: false,
      selectedOption: null,
      finished: false
    };
    renderQuiz();
  }

  function getRankForScore(score) {
    return RANKS.find((r) => score >= r.min && score <= r.max) || RANKS[0];
  }

  function renderQuiz() {
    const stage = document.getElementById('quiz-stage');
    if (!stage) return;

    const { questions, currentIndex, score, answered, selectedOption, finished } = state.quiz;
    if (!questions.length) {
      stage.innerHTML = '<p class="muted">Sınav soruları henüz oluşturulamadı.</p>';
      return;
    }

    if (finished) {
      const rank = getRankForScore(score);
      const pct = Math.round((score / questions.length) * 100);
      stage.innerHTML = `
        <div class="quiz-summary">
          <span class="badge">İmtihan Tamamlandı</span>
          <div class="rank-seal">Rütbeniz: ${escapeHtml(rank.title)}</div>
          <p><strong>${score} / ${questions.length} Doğru</strong> (%${pct} Başarı)</p>
          <p class="muted">${escapeHtml(rank.note)}</p>
          <div class="rank-ladder" aria-label="Rütbe merdiveni">
            ${RANKS.map((r) => `
              <span class="rank-step ${r.title === rank.title ? 'is-current' : ''}">
                ${escapeHtml(r.title)} (${r.min}–${r.max})
              </span>
            `).join('')}
          </div>
          <div style="margin-top: 0.75rem;">
            <button type="button" class="btn btn-gold" id="quiz-play-again">Yeni Sorularla Tekrar Dene</button>
          </div>
        </div>
      `;
      return;
    }

    const q = questions[currentIndex];
    const progressPct = ((currentIndex + (answered ? 1 : 0)) / questions.length) * 100;
    const letters = ['A', 'B', 'C', 'D'];

    stage.innerHTML = `
      <div class="quiz-progress-row">
        <span>Soru ${currentIndex + 1} / ${questions.length}</span>
        <span>Puan: ${score}</span>
      </div>
      <div class="progress-track" aria-hidden="true">
        <div class="progress-fill" style="width: ${progressPct}%"></div>
      </div>

      <h3 class="quiz-question-text">${escapeHtml(q.prompt)}</h3>
      ${q.subtext ? `<p class="quiz-prompt-sub">${escapeHtml(q.subtext)}</p>` : ''}

      <div class="quiz-options">
        ${q.options.map((opt, idx) => {
          let cls = 'quiz-option';
          if (answered) {
            if (idx === q.correctIndex) cls += ' is-correct';
            else if (idx === selectedOption) cls += ' is-wrong';
          }
          return `
            <button type="button" class="${cls}" data-opt-idx="${idx}" ${answered ? 'disabled' : ''}>
              <span class="quiz-option-letter">${letters[idx] || idx + 1}.</span>
              <span>${escapeHtml(opt)}</span>
            </button>
          `;
        }).join('')}
      </div>

      ${answered ? `
        <div class="quiz-feedback ${selectedOption === q.correctIndex ? 'is-correct' : 'is-wrong'}">
          <strong>${selectedOption === q.correctIndex ? '✓ Doğru Cevap!' : '✕ Yanlış Cevap.'}</strong>
          <p style="margin: 0.35rem 0 0;">${escapeHtml(q.explanation)}</p>
        </div>
        <div style="display: flex; justify-content: flex-end;">
          <button type="button" class="btn btn-gold" id="quiz-next-btn">
            ${currentIndex + 1 >= questions.length ? 'Sonucu ve Rütbeyi Gör' : 'Sonraki Soru →'}
          </button>
        </div>
      ` : ''}
    `;
  }

  function initQuizEvents() {
    const stage = document.getElementById('quiz-stage');
    const restartBtn = document.getElementById('quiz-restart-btn');

    if (restartBtn && !restartBtn.dataset.bound) {
      restartBtn.dataset.bound = '1';
      restartBtn.addEventListener('click', buildQuiz);
    }

    if (stage && !stage.dataset.bound) {
      stage.dataset.bound = '1';
      stage.addEventListener('click', (e) => {
        const optBtn = e.target.closest('[data-opt-idx]');
        if (optBtn && !state.quiz.answered) {
          const idx = Number(optBtn.dataset.optIdx);
          state.quiz.answered = true;
          state.quiz.selectedOption = idx;
          const q = state.quiz.questions[state.quiz.currentIndex];
          if (idx === q.correctIndex) {
            state.quiz.score += 1;
          }
          renderQuiz();
          return;
        }

        if (e.target.id === 'quiz-next-btn') {
          if (state.quiz.currentIndex + 1 >= state.quiz.questions.length) {
            state.quiz.finished = true;
          } else {
            state.quiz.currentIndex += 1;
            state.quiz.answered = false;
            state.quiz.selectedOption = null;
          }
          renderQuiz();
          return;
        }

        if (e.target.id === 'quiz-play-again') {
          buildQuiz();
        }
      });
    }
  }

  // =========================================================================
  // Başlatma
  // =========================================================================
  function init() {
    initTheme();
    initTabs();
    initQuizEvents();

    const retryBtn = document.getElementById('retry-load-btn');
    if (retryBtn) {
      retryBtn.addEventListener('click', loadData);
    }

    loadData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

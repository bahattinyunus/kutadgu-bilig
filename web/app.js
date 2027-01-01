/* ==========================================================================
   Kutadgu Bilig — İnteraktif Web Portalı (ES2022, Sıfır Bağımlılık)
   ========================================================================== */

(() => {
  'use strict';

  const PAGE_SIZE = 24;
  const THEME_STORAGE_KEY = 'kutadgu-bilig-theme';
  const FAV_STORAGE_KEY = 'kutadgu-bilig-favorites-v1';
  const QUIZ_STATS_STORAGE_KEY = 'kutadgu-bilig-quiz-stats-v1';
  const DIVAN_BEST_STORAGE_KEY = 'kutadgu-bilig-divan-best-v1';
  const VALID_TABS = ['beyitler', 'kavramlar', 'bablar', 'simulasyon', 'munazaralar', 'analitik', 'quiz', 'teskilat', 'kozmoloji', 'literatur', 'galeri', 'divan', 'karsilastirma'];

  const GALLERY_ARTWORKS = [
    {
      id: 'gal-01',
      themeGroup: 'siyaset',
      src: '../assets/images/hero-kulliyat-kapak.png',
      title: 'Kitabın Sunuşu — Kaşgar Saray Meclisi',
      theme: 'Kurucu Vizyon · 1069–1070',
      ref: 'Beyit 350–352 · Bab 11',
      searchQuery: 'Kutadgu Bilig',
      karahanlica: 'Kitâb atı urdum Kutadgu Bilig\nKutadsu okıglıka tutsu elig',
      turkce: 'Kitabın adını Kutadgu Bilig koydum; okuyana kutlu olsun ve ona el uzatıp yol göstersin.',
      english: 'I named this book Kutadgu Bilig; may it bring felicity to its reader and take them by the hand.',
      note: 'Balasagunlu Yusuf Has Hacib\'in on sekiz ayda tamamladığı eserini Doğu Karahanlı hükümdarı Tabgaç Buğra Han\'a sunuşunu ve Uluğ Has Hacib makamını alışını tasvir eder.'
    },
    {
      id: 'gal-02',
      themeGroup: 'felsefe',
      src: '../assets/images/dort-alegorik-sutun.png',
      title: 'Dört Alegorik Sütun — Devlet ve Vicdan Mimarisi',
      theme: 'Törü · Kut · Ukuş · Akıbet',
      ref: 'Beyit 353–358 · Bab 11',
      searchQuery: 'Kün Togdı',
      karahanlica: 'Bu tört neng üze sözledim men sözüg\nOkısa açılur yitürgil közüg',
      turkce: 'Ben sözümü bu dört esas üzerine kurdum; okudukça anlamı açılır, gözünü dört açıp dikkat et.',
      english: 'Upon these four pillars I built my discourse; as you read, their meaning unfolds—keep sharp watch.',
      note: 'Dört kemerli Karahanlı saray revakında soldan sağa: Kün Togdı (Adalet), top üzerindeki Ay Toldı (Kut), meşaleli Ögdülmiş (Akıl) ve Tanrı Dağları önündeki Odgurmış (Akıbet).'
    },
    {
      id: 'gal-03',
      themeGroup: 'siyaset',
      src: '../assets/images/kun-togdi-uc-ayakli-taht.png',
      title: 'Kün Togdı ve Üç Ayaklı Gümüş Taht',
      theme: 'Hukuki Tarafsızlık & Eşitlik',
      ref: 'Bab 17 · Adaletin Vasfı',
      searchQuery: 'üç ayaklı',
      karahanlica: 'Üç adaklıg neng barça tüz turur\nTört adak bolur erse biri egrür',
      turkce: 'Üç ayaklı olan her şey doğru ve düz durur; dört ayaklı olursa biri mutlaka eğrilir. Sağ yanımdaki şeker mazluma, sol yanımdaki acı ot zalime verilir.',
      english: 'Everything with three legs stands true and level; with four legs, one tilts. Sugar on my right welcomes the wronged; bitter herb on my left confronts the oppressor.',
      note: 'Kün Togdı\'nın keskin bıçağı gecikmeyen adaleti, üç ayaklı gümüş taht mutlak dengeyi ve tepeden inen güneş ışığı bey ile kul arasındaki eşitliği simgeler.'
    },
    {
      id: 'gal-04',
      themeGroup: 'siyaset',
      src: '../assets/images/adalet-dairesi-altin-cark.png',
      title: 'Adalet Dairesi — Daire-i Adliye',
      theme: 'Siyasetname & Ekonomi Politik',
      ref: 'Beyit 2057–2060 · Bab 25',
      searchQuery: '2057',
      karahanlica: 'İlig tutguka köp er at sü kerek / Bu sü tutguka köp tavar ne kerek\nBu neng alguka bay kerek bu budun / Budun baylıkınga törü tüz kodun',
      turkce: 'Memleket tutmak için ordu, ordu için mal, mal için zengin halk, halkın zenginliği için de doğru kanun lazımdır. Biri aksarsa dördü birden çöker.',
      english: 'To hold a realm requires an army; an army requires wealth; wealth requires prosperous people; prosperity requires just law. Neglect one and all four collapse.',
      note: 'Altın usturlap çarkı etrafında saat yönünde akan beş halka: adil yasa ve terazi, bereketli İpek Yolu pazarı, dolu hazine, disiplinli süvari ordusu ve müreffeh devlet kalesi.'
    },
    {
      id: 'gal-05',
      themeGroup: 'sembolizm',
      src: '../assets/images/ay-toldi-dolunay-kure.png',
      title: 'Ay Toldı: Top Üzerindeki Dolunay ve Kut',
      theme: 'Talih · Döngü · Değişim',
      ref: 'Bab 15–16 · Kut\'un Mahiyeti',
      searchQuery: 'dolunay',
      karahanlica: 'Tolun ayım teg kör bu kutum mening\nTolup eksilür ol işlerim sening',
      turkce: 'Talih (kut) gökteki dolunay gibidir; önce yavaşça dolar, tamlığa ulaşınca yeniden eksilmeye başlar.',
      english: 'Fortune is like the full moon in the sky; it waxes to fullness and then inevitably begins to wane.',
      note: 'Ay Toldı\'nın altın küre üzerindeki dengeli duruşu ve gökteki ay evreleri, siyasi ikbalin değişken doğasını ve ancak akıl ile kanunla tutulabileceğini simgeler.'
    },
    {
      id: 'gal-06',
      themeGroup: 'felsefe',
      src: '../assets/images/ogdulmis-odgurmis-munazara.png',
      title: 'Ögdülmiş ile Odgurmış: Büyük Münazara',
      theme: 'Akıl ile Vicdanın Diyalektiği',
      ref: 'Bab 45–66 · Tanrı Dağları',
      searchQuery: 'Odgurmış',
      karahanlica: 'Sening yering ol kör budun ortası\nTörü tüz yürütgil gitsin kartası',
      turkce: 'Senin gerçek yerin halkın ortasıdır; adaletle yürü ki memleketin yaraları iyileşsin.',
      english: 'Your true station lies among the people; walk in straight law so the wounds of the realm may heal.',
      note: 'Karlı Tanrı Dağları eteğinde saray kaftanlı vezir ile sade hırkalı zahidin gün batımındaki sohbeti, aktif kamu hizmeti ile bağımsız vicdanın tarihî sentezini anlatır.'
    },
    {
      id: 'gal-07',
      themeGroup: 'felsefe',
      src: '../assets/images/odgurmis-elli-basamakli-ruya.png',
      title: 'Odgurmış\'ın 50 Basamaklı Merdiven Rüyası',
      theme: 'İlk Edebî Rüya Tabiri',
      ref: 'Bab 75–79 · Şatu & Arıg Suv',
      searchQuery: 'merdiven',
      karahanlica: 'Tüşümde körür men uzun bir şatu\nEllig basamaklıg yaruk yol tutu',
      turkce: 'Rüyamda göğe doğru uzanan elli basamaklı aydınlık bir merdiven gördüm; zirvede berrak su içip gönlümü aydınlattım.',
      english: 'In my dream I beheld a radiant ladder of fifty steps rising skyward; at its summit I drank clear water and found peace.',
      note: 'Türk edebiyatının ilk edebî rüya anlatısı olan 50 basamaklı merdiven, Odgurmış\'ın elli yıllık ömrünü ve sükûnetli âkıbete yükselişini simgeler.'
    },
    {
      id: 'gal-08',
      themeGroup: 'sembolizm',
      src: '../assets/images/yeti-kok-kozmoloji-usturlab.png',
      title: 'Yeti Kök ve On İki Ükek: Kozmoloji Usturlabı',
      theme: 'Kozmik Düzen & Dört Unsur',
      ref: 'Bab 5 · Yedi Gezegen ve On İki Burç',
      searchQuery: 'Yedi Gezegen',
      karahanlica: 'Yeti kök yorır kör bu çark içinde\nKün ay öçmesin hiç yıl akımda',
      turkce: 'Yedi gezegen bu gök çarkında durmadan döner; güneş ve ay yılların akışı içinde şaşmadan yol alır.',
      english: 'Seven planets turn ceaselessly in the celestial wheel; sun and moon keep their unerring course through the years.',
      note: 'Merkezde dört unsur (Tört Töz), iç halkada yedi gezegen ve dış halkada on iki burç madalyonuyla 11. yüzyıl Karahanlı kozmoloji anlayışının tezhipli tasviridir.'
    }
  ];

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
      karakterler: { pillars: [], adalet_dairesi: [], secondary_characters: [] },
      munazaralar: [],
      makamlar: { wings: [], items: [], red_lines: [], social_contract: null },
      kozmoloji: { planets: [], zodiac: [], elements: [], social_classes: [] },
      literatur: { meta: {}, items: [] },
      dunya_arsivi: { meta: {}, manuscripts: [], editions: [], timeline: [], entities: [], multilingual_titles: [], authority_ids: {} },
      senaryolar: { meta: {}, archetypes: [], items: [] },
      karsilastirma: { meta: {}, axes: [], thinkers: [], concept_nodes: [], concept_links: [] }
    },
    activeTab: 'beyitler',
    favorites: {
      beyitler: new Set(),
      kavramlar: new Set()
    },

    // Modül 1: Beyit Kütüphanesi
    beyitFilters: {
      query: '',
      category: 'all',
      speaker: 'all',
      viewMode: 'all',
      babFilter: null,
      onlyFavs: false
    },
    beyitVisibleCount: PAGE_SIZE,
    currentWisdom: null,
    currentWisdomLabel: 'Günün Hikmeti',

    // Modül 2: Kavram Sözlüğü
    kavramFilters: {
      query: '',
      domain: 'all',
      onlyFavs: false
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
      brokenPillarIds: new Set(),
      brokenRingStep: null
    },

    // Modül 5: Büyük Münazaralar
    munazara: {
      activeId: null,
      langMode: 'all'
    },

    // Modül 7: Bilgelik Sınavı
    quiz: {
      questions: [],
      currentIndex: 0,
      score: 0,
      answered: false,
      selectedOption: null,
      finished: false
    },
    quizStats: {
      bestScore: 0,
      bestRank: 'Yolcu',
      completed: 0
    },

    // Modül 8: Devlet Teşkilatı
    teskilat: {
      wing: 'all',
      query: '',
      compareA: '',
      compareB: ''
    },

    // Modül 9: Kozmoloji & Toplum
    kozmoloji: {
      section: 'all',
      query: ''
    },

    // Modül 10: Küresel Literatür & Nüshalar
    literatur: {
      view: 'literature',
      query: '',
      source: 'all',
      sort: 'citations',
      visibleCount: 24
    },

    // Modül 11: Görsel Galeri
    gallery: {
      activeIndex: 0,
      isOpen: false,
      themeGroup: 'all'
    },

    // Modül 12: Dîvân Karar Simülatörü
    divan: {
      currentIndex: 0,
      meters: { adalet: 50, kut: 50, akil: 50, vicdan: 50 },
      answers: {},
      selectedChoiceId: null,
      history: [],
      finished: false,
      best: null
    },

    // Modül 13: Medeniyetler & Kavram Ağı
    karsilastirma: {
      activeThinkerId: 'machiavelli',
      graphRelFilter: 'all',
      selectedNodeId: 'toru'
    },

    // Global Komut Paleti
    cmdPalette: {
      isOpen: false,
      results: [],
      activeIndex: 0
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

    const munazaraItems = Array.isArray(raw?.munazaralar?.items)
      ? raw.munazaralar.items
      : Array.isArray(raw?.munazaralar)
        ? raw.munazaralar
        : [];

    const makamWings = Array.isArray(raw?.makamlar?.wings) ? raw.makamlar.wings : [];
    const makamItems = Array.isArray(raw?.makamlar?.items)
      ? raw.makamlar.items
      : Array.isArray(raw?.makamlar)
        ? raw.makamlar
        : [];
    const makamRedLines = Array.isArray(raw?.makamlar?.red_lines) ? raw.makamlar.red_lines : [];
    const socialContract = raw?.makamlar?.social_contract && typeof raw.makamlar.social_contract === 'object'
      ? raw.makamlar.social_contract
      : null;

    const kozmoRaw = raw?.kozmoloji_ve_toplum || raw?.kozmoloji || {};
    const kozmoloji = {
      planets: Array.isArray(kozmoRaw?.planets) ? kozmoRaw.planets : [],
      zodiac: Array.isArray(kozmoRaw?.zodiac) ? kozmoRaw.zodiac : [],
      elements: Array.isArray(kozmoRaw?.elements) ? kozmoRaw.elements : [],
      social_classes: Array.isArray(kozmoRaw?.social_classes) ? kozmoRaw.social_classes : []
    };

    const litRaw = raw?.literatur || {};
    const literatur = {
      meta: litRaw?.meta && typeof litRaw.meta === 'object' ? litRaw.meta : {},
      items: Array.isArray(litRaw?.items) ? litRaw.items : (Array.isArray(litRaw) ? litRaw : [])
    };

    const daRaw = raw?.dunya_arsivi || {};
    const dunya_arsivi = {
      meta: daRaw?.meta && typeof daRaw.meta === 'object' ? daRaw.meta : {},
      manuscripts: Array.isArray(daRaw?.manuscripts) ? daRaw.manuscripts : [],
      editions: Array.isArray(daRaw?.editions) ? daRaw.editions : [],
      timeline: Array.isArray(daRaw?.timeline) ? daRaw.timeline : [],
      entities: Array.isArray(daRaw?.entities) ? daRaw.entities : [],
      multilingual_titles: Array.isArray(daRaw?.multilingual_titles) ? daRaw.multilingual_titles : [],
      authority_ids: daRaw?.authority_ids && typeof daRaw.authority_ids === 'object' ? daRaw.authority_ids : {}
    };

    const senRaw = raw?.senaryolar || {};
    const senaryolar = {
      meta: senRaw?.meta && typeof senRaw.meta === 'object' ? senRaw.meta : {},
      archetypes: Array.isArray(senRaw?.archetypes) ? senRaw.archetypes : [],
      items: Array.isArray(senRaw?.items) ? senRaw.items : (Array.isArray(senRaw) ? senRaw : [])
    };

    const cmpRaw = raw?.karsilastirma || {};
    const karsilastirma = {
      meta: cmpRaw?.meta && typeof cmpRaw.meta === 'object' ? cmpRaw.meta : {},
      axes: Array.isArray(cmpRaw?.axes) ? cmpRaw.axes : [],
      thinkers: Array.isArray(cmpRaw?.thinkers) ? cmpRaw.thinkers : [],
      concept_nodes: Array.isArray(cmpRaw?.concept_nodes) ? cmpRaw.concept_nodes : [],
      concept_links: Array.isArray(cmpRaw?.concept_links) ? cmpRaw.concept_links : []
    };

    return {
      beyitler: beyitItems,
      kavramlar: kavramItems,
      bablar: { acts: babActs, items: babItems },
      karakterler: {
        pillars,
        adalet_dairesi: adaletDairesi,
        secondary_characters: secondaryCharacters
      },
      munazaralar: munazaraItems,
      makamlar: {
        wings: makamWings,
        items: makamItems,
        red_lines: makamRedLines,
        social_contract: socialContract
      },
      kozmoloji,
      literatur,
      dunya_arsivi,
      senaryolar,
      karsilastirma
    };
  }

  function loadFavorites() {
    try {
      const raw = localStorage.getItem(FAV_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.beyitler)) {
        state.favorites.beyitler = new Set(parsed.beyitler.map(String));
      }
      if (Array.isArray(parsed?.kavramlar)) {
        state.favorites.kavramlar = new Set(parsed.kavramlar.map(String));
      }
    } catch (_) {
      // ignore storage errors
    }
  }

  function saveFavorites() {
    try {
      localStorage.setItem(
        FAV_STORAGE_KEY,
        JSON.stringify({
          beyitler: [...state.favorites.beyitler],
          kavramlar: [...state.favorites.kavramlar]
        })
      );
    } catch (_) {
      // ignore storage errors
    }
  }

  function updateFavoriteBadges() {
    const bCount = document.getElementById('beyit-fav-count');
    const kCount = document.getElementById('kavram-fav-count');
    if (bCount) bCount.textContent = String(state.favorites.beyitler.size);
    if (kCount) kCount.textContent = String(state.favorites.kavramlar.size);
  }

  function loadQuizStats() {
    try {
      const raw = localStorage.getItem(QUIZ_STATS_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        state.quizStats = {
          bestScore: Number(parsed.bestScore) || 0,
          bestRank: typeof parsed.bestRank === 'string' && parsed.bestRank ? parsed.bestRank : 'Yolcu',
          completed: Number(parsed.completed) || 0
        };
      }
    } catch (_) {
      // ignore storage errors
    }
  }

  function saveQuizStats() {
    try {
      localStorage.setItem(QUIZ_STATS_STORAGE_KEY, JSON.stringify(state.quizStats));
    } catch (_) {
      // ignore storage errors
    }
  }

  function syncBeyitFilterControls() {
    const searchEl = document.getElementById('beyit-search');
    const catEl = document.getElementById('beyit-category');
    const spkEl = document.getElementById('beyit-speaker');
    const favToggle = document.getElementById('beyit-fav-toggle');
    if (searchEl) searchEl.value = state.beyitFilters.query || '';
    if (catEl) catEl.value = state.beyitFilters.category || 'all';
    if (spkEl) spkEl.value = state.beyitFilters.speaker || 'all';
    if (favToggle) {
      favToggle.classList.toggle('is-active', Boolean(state.beyitFilters.onlyFavs));
      favToggle.setAttribute('aria-pressed', state.beyitFilters.onlyFavs ? 'true' : 'false');
    }
    document.querySelectorAll('[data-view-mode]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.viewMode === state.beyitFilters.viewMode);
    });
  }

  function syncKavramFilterControls() {
    const searchEl = document.getElementById('kavram-search');
    const favToggle = document.getElementById('kavram-fav-toggle');
    if (searchEl) searchEl.value = state.kavramFilters.query || '';
    if (favToggle) {
      favToggle.classList.toggle('is-active', Boolean(state.kavramFilters.onlyFavs));
      favToggle.setAttribute('aria-pressed', state.kavramFilters.onlyFavs ? 'true' : 'false');
    }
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
      const [beyitler, kavramlar, bablar, karakterler, munazaralar, makamlar, kozmoloji_ve_toplum, literatur, dunya_arsivi, senaryolar, karsilastirma] = await Promise.all([
        fetchJsonStrict('../data/beyitler.json'),
        fetchJsonStrict('../data/kavramlar.json'),
        fetchJsonStrict('../data/bablar.json'),
        fetchJsonStrict('../data/karakterler.json'),
        fetchJsonStrict('../data/munazaralar.json').catch(() => ({ items: [] })),
        fetchJsonStrict('../data/makamlar.json').catch(() => ({ wings: [], items: [], red_lines: [], social_contract: null })),
        fetchJsonStrict('../data/kozmoloji_ve_toplum.json').catch(() => ({ planets: [], zodiac: [], elements: [], social_classes: [] })),
        fetchJsonStrict('../data/literatur.json').catch(() => ({ meta: {}, items: [] })),
        fetchJsonStrict('../data/dunya_arsivi.json').catch(() => ({ meta: {}, manuscripts: [], editions: [], timeline: [], entities: [], multilingual_titles: [], authority_ids: {} })),
        fetchJsonStrict('../data/senaryolar.json').catch(() => ({ meta: {}, archetypes: [], items: [] })),
        fetchJsonStrict('../data/karsilastirma.json').catch(() => ({ meta: {}, axes: [], thinkers: [], concept_nodes: [], concept_links: [] }))
      ]);
      state.data = normalizeDataset({ beyitler, kavramlar, bablar, karakterler, munazaralar, makamlar, kozmoloji_ve_toplum, literatur, dunya_arsivi, senaryolar, karsilastirma });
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
    updateFavoriteBadges();
    renderHeaderStats();
    initBeyitModule();
    initKavramModule();
    initBabModule();
    initSimModule();
    initMunazaraModule();
    initAnalyticsModule();
    initTeskilatModule();
    initKozmolojiModule();
    initLiteraturModule();
    initGalleryModule();
    initDivanModule();
    initKarsilastirmaModule();
    buildQuiz();
  }

  function renderHeaderStats() {
    const statsEl = document.getElementById('corpus-stats');
    if (!statsEl) return;
    const { beyitler, kavramlar, bablar, munazaralar, makamlar, literatur, senaryolar, karsilastirma } = state.data;
    statsEl.innerHTML = `
      <span class="stat-pill">${beyitler.length} Beyit</span>
      <span class="stat-pill">${kavramlar.length} Kavram</span>
      <span class="stat-pill">${bablar.items.length} Bab</span>
      ${munazaralar.length ? `<span class="stat-pill">${munazaralar.length} Münazara</span>` : ''}
      ${makamlar.items.length ? `<span class="stat-pill">${makamlar.items.length} Makam</span>` : ''}
      ${literatur.items.length ? `<span class="stat-pill">${literatur.items.length} Yayın</span>` : ''}
      ${senaryolar.items.length ? `<span class="stat-pill">${senaryolar.items.length} Senaryo</span>` : ''}
      ${karsilastirma.thinkers.length ? `<span class="stat-pill">${karsilastirma.thinkers.length} Düşünür</span>` : ''}
      <span class="stat-pill">${GALLERY_ARTWORKS.length} Tablo</span>
    `;
  }

  // =========================================================================
  // Sekme (Tab) Geçişleri & URL Hash Derin Bağlantı
  // =========================================================================
  function switchTab(tabKey, pushHash = true) {
    if (!VALID_TABS.includes(tabKey)) return;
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
    if (pushHash && window.location.hash !== `#${tabKey}`) {
      try {
        history.replaceState(null, '', `#${tabKey}`);
      } catch (_) {
        // ignore history restrictions
      }
    }
  }

  function initTabs() {
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.tab);
      });
    });

    const initialHash = window.location.hash.replace(/^#/, '').trim();
    if (VALID_TABS.includes(initialHash)) {
      switchTab(initialHash, false);
    }

    window.addEventListener('hashchange', () => {
      const target = window.location.hash.replace(/^#/, '').trim();
      if (VALID_TABS.includes(target) && target !== state.activeTab) {
        switchTab(target, false);
      }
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

  function getDailyWisdomIndex(length) {
    const today = new Date().toISOString().slice(0, 10);
    const seed = `kutadgu-bilig:${today}`;
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash) % length;
  }

  function pickDailyWisdom() {
    const items = state.data.beyitler;
    if (!items.length) {
      state.currentWisdom = null;
      renderWisdomSpotlight();
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    state.currentWisdom = items[getDailyWisdomIndex(items.length)];
    state.currentWisdomLabel = `Günün Beyti (${today})`;
    renderWisdomSpotlight();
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
    state.currentWisdomLabel = 'Meclisten Rastgele Hikmet';
    renderWisdomSpotlight();
  }

  function renderWisdomSpotlight() {
    const bodyEl = document.getElementById('wisdom-body');
    const copyBtn = document.getElementById('copy-wisdom-btn');
    const kickerEl = document.getElementById('wisdom-kicker');
    if (kickerEl) kickerEl.textContent = state.currentWisdomLabel || 'Günün & Meclisin Hikmeti';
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
    const { query, category, speaker, babFilter, onlyFavs } = state.beyitFilters;
    const q = norm(query.trim());

    return state.data.beyitler.filter((b) => {
      if (onlyFavs && !state.favorites.beyitler.has(String(b.id ?? b.beyit_no))) return false;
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
      const bKey = String(b.id ?? b.beyit_no);
      const isFav = state.favorites.beyitler.has(bKey);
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
              ${tags.map((t) => `<button type="button" class="tag-chip" data-tag-jump="${escapeHtml(t)}" title="#${escapeHtml(t)} etiketine göre filtrele">#${escapeHtml(t)}</button>`).join('')}
            </div>
            <div class="card-actions-inline">
              ${b.karahanlica ? `<button type="button" class="btn btn-ghost btn-sm aruz-jump-btn" data-aruz-text="${escapeHtml(b.karahanlica)}" title="Mütekarib Aruz Laboratuvarında çözümle">Aruz</button>` : ''}
              <button type="button" class="fav-btn ${isFav ? 'is-fav' : ''}" data-fav-beyit="${escapeHtml(bKey)}" aria-pressed="${isFav ? 'true' : 'false'}" title="${isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}">
                ${isFav ? '★' : '☆'}
              </button>
              <button type="button" class="btn btn-outline btn-sm copy-beyit-btn" data-beyit-id="${escapeHtml(bKey)}">
                Kopyala
              </button>
            </div>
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
    pickDailyWisdom();
    syncBeyitFilterControls();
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
          babFilter: null,
          onlyFavs: false
        };
        state.beyitVisibleCount = PAGE_SIZE;
        if (searchEl) searchEl.value = '';
        if (catEl) catEl.value = 'all';
        if (spkEl) spkEl.value = 'all';
        const favToggle = document.getElementById('beyit-fav-toggle');
        if (favToggle) {
          favToggle.classList.remove('is-active');
          favToggle.setAttribute('aria-pressed', 'false');
        }
        document.querySelectorAll('[data-view-mode]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.viewMode === 'all');
        });
        renderBeyitGrid();
      });
    }

    const favToggleBtn = document.getElementById('beyit-fav-toggle');
    if (favToggleBtn && !favToggleBtn.dataset.bound) {
      favToggleBtn.dataset.bound = '1';
      favToggleBtn.addEventListener('click', () => {
        state.beyitFilters.onlyFavs = !state.beyitFilters.onlyFavs;
        favToggleBtn.classList.toggle('is-active', state.beyitFilters.onlyFavs);
        favToggleBtn.setAttribute('aria-pressed', state.beyitFilters.onlyFavs ? 'true' : 'false');
        state.beyitVisibleCount = PAGE_SIZE;
        renderBeyitGrid();
      });
    }

    const exportBtn = document.getElementById('beyit-export-btn');
    if (exportBtn && !exportBtn.dataset.bound) {
      exportBtn.dataset.bound = '1';
      exportBtn.addEventListener('click', () => {
        const list = getFilteredBeyitler();
        if (!list.length) {
          showToast('Dışa aktarılacak beyit bulunamadı.');
          return;
        }
        const mdLines = [
          `# Kutadgu Bilig Çalışma Defteri (${list.length} Beyit)`,
          ''
        ];
        list.forEach((b) => {
          mdLines.push(`## Beyit ${b.beyit_no ?? b.id}${b.speaker ? ` — ${b.speaker}` : ''}`);
          if (b.karahanlica) mdLines.push(`> *${String(b.karahanlica).replace(/\n/g, ' / ')}*`);
          if (b.turkce) mdLines.push(`- **Türkçe:** ${b.turkce}`);
          if (b.english) mdLines.push(`- **English:** ${b.english}`);
          if (b.commentary) mdLines.push(`- **Yorum:** ${b.commentary}`);
          mdLines.push('');
        });
        const blob = new Blob([mdLines.join('\n')], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = state.beyitFilters.onlyFavs ? 'kutadgu-favorilerim.md' : 'kutadgu-beyit-seckisi.md';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`${list.length} beyit Markdown olarak indirildi.`);
      });
    }

    const exportCsvBtn = document.getElementById('beyit-export-csv-btn');
    if (exportCsvBtn && !exportCsvBtn.dataset.bound) {
      exportCsvBtn.dataset.bound = '1';
      exportCsvBtn.addEventListener('click', () => {
        const list = getFilteredBeyitler();
        if (!list.length) {
          showToast('Dışa aktarılacak beyit bulunamadı.');
          return;
        }
        const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' / ')}"`;
        const rows = [
          ['id', 'beyit_no', 'bab', 'speaker', 'category', 'karahanlica', 'turkce', 'english'].join(',')
        ];
        list.forEach((b) => {
          rows.push([
            csvCell(b.id),
            csvCell(b.beyit_no),
            csvCell(b.bab),
            csvCell(b.speaker),
            csvCell(b.category),
            csvCell(b.karahanlica),
            csvCell(b.turkce),
            csvCell(b.english)
          ].join(','));
        });
        const blob = new Blob([`\uFEFF${rows.join('\n')}`], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = state.beyitFilters.onlyFavs ? 'kutadgu-favorilerim.csv' : 'kutadgu-beyit-seckisi.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`${list.length} beyit CSV olarak indirildi.`);
      });
    }

    const dailyWisdomBtn = document.getElementById('daily-wisdom-btn');
    if (dailyWisdomBtn && !dailyWisdomBtn.dataset.bound) {
      dailyWisdomBtn.dataset.bound = '1';
      dailyWisdomBtn.addEventListener('click', pickDailyWisdom);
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
        const tagBtn = e.target.closest('[data-tag-jump]');
        if (tagBtn) {
          const tag = tagBtn.dataset.tagJump || '';
          state.beyitFilters.query = tag;
          state.beyitFilters.onlyFavs = false;
          state.beyitFilters.babFilter = null;
          state.beyitVisibleCount = PAGE_SIZE;
          syncBeyitFilterControls();
          renderBeyitGrid();
          showToast(`"#${tag}" etiketi filtrelendi.`);
          return;
        }
        const aruzBtn = e.target.closest('.aruz-jump-btn');
        if (aruzBtn) {
          const text = aruzBtn.dataset.aruzText || '';
          const aruzInput = document.getElementById('aruz-input');
          if (aruzInput) aruzInput.value = text;
          renderAruzOutput(text);
          switchTab('analitik');
          return;
        }
        const favBtn = e.target.closest('[data-fav-beyit]');
        if (favBtn) {
          const key = favBtn.dataset.favBeyit;
          if (state.favorites.beyitler.has(key)) {
            state.favorites.beyitler.delete(key);
            showToast('Beyit favorilerden çıkarıldı.');
          } else {
            state.favorites.beyitler.add(key);
            showToast('Beyit favorilere eklendi.');
          }
          saveFavorites();
          updateFavoriteBadges();
          renderBeyitGrid();
          return;
        }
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
    const onlyFavs = state.kavramFilters.onlyFavs;

    const filtered = state.data.kavramlar.filter((k) => {
      if (onlyFavs && !state.favorites.kavramlar.has(String(k.id ?? k.term))) return false;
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
      const kKey = String(k.id ?? k.term);
      const isFav = state.favorites.kavramlar.has(kKey);

      return `
        <article class="card kavram-card">
          <div class="kavram-head">
            <div>
              <h3 class="kavram-term">${escapeHtml(k.term)}</h3>
              ${variants.length ? `<p class="kavram-variants">Varyantlar: ${escapeHtml(variants.join(', '))}</p>` : ''}
            </div>
            <div class="card-actions-inline">
              <button type="button" class="fav-btn ${isFav ? 'is-fav' : ''}" data-fav-kavram="${escapeHtml(kKey)}" aria-pressed="${isFav ? 'true' : 'false'}" title="${isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'}">
                ${isFav ? '★' : '☆'}
              </button>
              <span class="badge">${escapeHtml(k.domain_label || k.domain || 'Genel')}</span>
            </div>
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
          <div style="margin-top: auto; padding-top: 0.35rem;">
            <button type="button" class="btn btn-outline btn-sm kavram-beyit-jump" data-beyit-term="${escapeHtml(k.term)}">İlgili Beyitleri Ara →</button>
          </div>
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
        state.kavramFilters = { query: '', domain: 'all', onlyFavs: false };
        if (searchEl) searchEl.value = '';
        const kFavToggle = document.getElementById('kavram-fav-toggle');
        if (kFavToggle) {
          kFavToggle.classList.remove('is-active');
          kFavToggle.setAttribute('aria-pressed', 'false');
        }
        renderKavramDomains();
        renderKavramGrid();
      });
    }

    const kFavToggleBtn = document.getElementById('kavram-fav-toggle');
    if (kFavToggleBtn && !kFavToggleBtn.dataset.bound) {
      kFavToggleBtn.dataset.bound = '1';
      kFavToggleBtn.addEventListener('click', () => {
        state.kavramFilters.onlyFavs = !state.kavramFilters.onlyFavs;
        kFavToggleBtn.classList.toggle('is-active', state.kavramFilters.onlyFavs);
        kFavToggleBtn.setAttribute('aria-pressed', state.kavramFilters.onlyFavs ? 'true' : 'false');
        renderKavramGrid();
      });
    }

    if (grid && !grid.dataset.bound) {
      grid.dataset.bound = '1';
      grid.addEventListener('click', (e) => {
        const favBtn = e.target.closest('[data-fav-kavram]');
        if (favBtn) {
          const key = favBtn.dataset.favKavram;
          if (state.favorites.kavramlar.has(key)) {
            state.favorites.kavramlar.delete(key);
            showToast('Kavram favorilerden çıkarıldı.');
          } else {
            state.favorites.kavramlar.add(key);
            showToast('Kavram favorilere eklendi.');
          }
          saveFavorites();
          updateFavoriteBadges();
          renderKavramGrid();
          return;
        }
        const beyitJump = e.target.closest('.kavram-beyit-jump');
        if (beyitJump) {
          const term = beyitJump.dataset.beyitTerm || '';
          state.beyitFilters = {
            query: term,
            category: 'all',
            speaker: 'all',
            viewMode: state.beyitFilters.viewMode,
            babFilter: null,
            onlyFavs: false
          };
          state.beyitVisibleCount = PAGE_SIZE;
          syncBeyitFilterControls();
          renderBeyitGrid();
          switchTab('beyitler');
          return;
        }
        const btn = e.target.closest('.kavram-pair-jump');
        if (!btn) return;
        const term = btn.dataset.pairTerm || '';
        if (!term) return;
        state.kavramFilters.domain = 'all';
        state.kavramFilters.onlyFavs = false;
        state.kavramFilters.query = term;
        syncKavramFilterControls();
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
          babFilter: babNo,
          onlyFavs: false
        };
        state.beyitVisibleCount = PAGE_SIZE;
        syncBeyitFilterControls();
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
      const isBroken = state.sim.brokenPillarIds.has(String(p.id));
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
    const brokenPillarCount = state.sim.brokenPillarIds.size;
    const healthScore = Math.max(0, 100 - (brokenPillarCount * 20) - (isBroken ? 40 : 0));
    const healthColor = healthScore >= 80 ? 'var(--success)' : healthScore >= 40 ? 'var(--gold)' : 'var(--danger)';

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

    const statusBadge = isBroken || brokenPillarCount > 0
      ? `<span class="badge badge-warn">Sistem Dengesi Bozuldu (${healthScore}%)</span>`
      : '<span class="badge badge-success">Adalet Dairesi İşliyor (100%)</span>';

    const statusText = isBroken
      ? `Halka ${brokenStep} koptuğu için 5 halkalı nedensellik zinciri çöktü.${brokenPillarCount ? ` Ayrıca ${brokenPillarCount} sütun sarsıldı.` : ''}`
      : brokenPillarCount > 0
        ? `${brokenPillarCount} devlet sütunu sarsıldığı için yönetişim dengesi tehlikede.`
        : 'Kanun, halk, hazine, ordu ve beka halkaları birbirini besliyor (Beyit 2057–2058).';

    container.innerHTML = `
      <div class="health-meter">
        <div class="health-meter-head">
          <span>Devlet Sağlığı Göstergesi</span>
          <span style="color: ${healthColor};">%${healthScore}</span>
        </div>
        <div class="health-bar-track">
          <div class="health-bar-fill" style="width: ${healthScore}%; background: ${healthColor};"></div>
        </div>
      </div>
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

    const isBroken = state.sim.brokenPillarIds.has(String(pillar.id));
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
          if (state.sim.brokenPillarIds.has(pid)) {
            state.sim.brokenPillarIds.delete(pid);
          } else {
            state.sim.brokenPillarIds.add(pid);
          }
        }
        renderSimulatorAll();
      });
    }

    if (breakBtn && !breakBtn.dataset.bound) {
      breakBtn.dataset.bound = '1';
      breakBtn.addEventListener('click', () => {
        const r = state.data.karakterler.adalet_dairesi;
        if (state.sim.focusType === 'pillar' && state.sim.focusId) {
          state.sim.brokenPillarIds.add(String(state.sim.focusId));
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
        state.sim.brokenPillarIds.clear();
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

    // 5. Devlet teşkilatı (makamlar) ve münazara soruları
    const makamItems = state.data.makamlar?.items || [];
    if (makamItems.length >= 4) {
      const mTitles = makamItems.map((m) => m.title);
      for (const m of shuffle(makamItems).slice(0, 2)) {
        const qMak = makeOptionQuestion(
          `Karahanlı devlet teşkilatında "${m.karahanlica}" unvanı aşağıdaki hangi makamı ifade eder?`,
          m.role_summary || '',
          m.title,
          mTitles,
          `${m.karahanlica} = ${m.title} (${m.bab_label || ''}). Modern karşılık: ${m.modern_karsilik || ''}`.trim()
        );
        if (qMak) questions.push(qMak);
      }
    }

    const munItems = state.data.munazaralar || [];
    if (munItems.length >= 4) {
      const munTitles = munItems.map((m) => m.title);
      const pickedMun = shuffle(munItems)[0];
      const qMun = makeOptionQuestion(
        `"${(pickedMun.participants || []).join(' ↔ ')}" tarafları arasındaki hangi büyük münazara aşağıdaki sentezle özetlenir?`,
        pickedMun.synthesis || pickedMun.subtitle || '',
        pickedMun.title,
        munTitles,
        `${pickedMun.title} (${pickedMun.bab_range || ''}).`
      );
      if (qMun) questions.push(qMun);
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

    const recordHtml = `
      <div class="quiz-record-bar">
        <span class="badge">Tamamlanan Sınav: ${state.quizStats.completed}</span>
        <span class="badge badge-lapis">En Yüksek Puan: ${state.quizStats.bestScore} / 10</span>
        <span class="badge badge-success">En Yüksek Rütbe: ${escapeHtml(state.quizStats.bestRank)}</span>
      </div>
    `;

    if (finished) {
      const rank = getRankForScore(score);
      const pct = Math.round((score / questions.length) * 100);
      stage.innerHTML = `
        ${recordHtml}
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
      ${recordHtml}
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
            state.quizStats.completed += 1;
            if (state.quiz.score >= state.quizStats.bestScore) {
              state.quizStats.bestScore = state.quiz.score;
              state.quizStats.bestRank = getRankForScore(state.quiz.score).title;
            }
            saveQuizStats();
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
  // MODÜL V: BÜYÜK MÜNAZARALAR (DRAMATİK DİYALOG TİYATROSU)
  // =========================================================================
  const SPEAKER_COLORS = {
    'kun-togdi': '#f59e0b',
    'ay-toldi': '#38bdf8',
    'ogdulmis': '#10b981',
    'odgurmis': '#a78bfa'
  };

  function renderMunazaraSelector() {
    const container = document.getElementById('munazara-selector');
    if (!container) return;
    const list = state.data.munazaralar;
    if (!list.length) {
      container.innerHTML = '<span class="muted-small">Münazara verisi bulunamadı.</span>';
      return;
    }
    if (!state.munazara.activeId) {
      state.munazara.activeId = list[0].id;
    }
    container.innerHTML = list.map((m) => {
      const active = m.id === state.munazara.activeId ? 'is-active' : '';
      return `
        <button type="button" class="pill-btn ${active}" data-mun-id="${escapeHtml(m.id)}">
          Sahne ${escapeHtml(m.scene_no)}: ${escapeHtml(m.participants.join(' ↔ '))}
        </button>
      `;
    }).join('');
  }

  function renderMunazaraStage() {
    const stage = document.getElementById('munazara-stage');
    if (!stage) return;
    const scene = state.data.munazaralar.find((m) => m.id === state.munazara.activeId) || state.data.munazaralar[0];
    if (!scene) {
      stage.innerHTML = '<div class="empty-state">Münazara sahneleri henüz yüklenmedi.</div>';
      return;
    }

    const mode = state.munazara.langMode;
    const showKar = mode === 'all' || mode === 'kar-tr';
    const showTr = mode === 'all' || mode === 'kar-tr' || mode === 'tr-en';
    const showEn = mode === 'all' || mode === 'tr-en';

    const firstSpeakerId = scene.turns?.[0]?.speaker_id || '';

    stage.innerHTML = `
      <article class="card-ornate munazara-header-card">
        <div class="munazara-meta-row">
          <span class="beyit-no-badge">Sahne ${escapeHtml(scene.scene_no)}</span>
          <span class="badge">${escapeHtml(scene.bab_range || '')}</span>
          ${(scene.participants || []).map((p) => `<span class="badge badge-lapis">${escapeHtml(p)}</span>`).join('')}
        </div>
        <h3 style="margin: 0.25rem 0 0;">${escapeHtml(scene.title)}</h3>
        ${scene.subtitle ? `<p class="muted" style="margin: 0;">${escapeHtml(scene.subtitle)}</p>` : ''}
        ${scene.setting ? `<p style="margin: 0.25rem 0 0;">${escapeHtml(scene.setting)}</p>` : ''}
        ${(scene.concepts || []).length ? `
          <div class="munazara-meta-row" style="margin-top: 0.35rem;">
            <span class="muted-small">Anahtar Kavramlar:</span>
            ${scene.concepts.map((c) => `<button type="button" class="pill-btn mun-concept-jump" data-concept="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
          </div>
        ` : ''}
      </article>

      <div class="munazara-turns">
        ${(scene.turns || []).map((t) => {
          const accent = SPEAKER_COLORS[t.speaker_id] || '#d4af37';
          const isRight = t.speaker_id && t.speaker_id !== firstSpeakerId;
          return `
            <article class="dialogue-turn ${isRight ? 'turn-right' : ''}" style="--turn-accent: ${accent}">
              <div class="dialogue-turn-head">
                <span class="dialogue-speaker">
                  <span class="speaker-dot"></span>
                  ${escapeHtml(t.speaker)}
                  ${t.role ? `<span class="muted-small" style="font-weight: 400;">— ${escapeHtml(t.role)}</span>` : ''}
                </span>
                ${t.ref ? `<span class="badge">${escapeHtml(t.ref)}</span>` : ''}
              </div>
              <div class="beyit-texts">
                ${showKar && t.karahanlica ? `
                  <div class="lang-block">
                    <span class="lang-label">Karahanlıca</span>
                    <p class="verse-text verse-karahanli">${escapeHtml(t.karahanlica)}</p>
                  </div>` : ''}
                ${showTr && t.turkce ? `
                  <div class="lang-block">
                    <span class="lang-label">Türkçe</span>
                    <p class="verse-text verse-turkce">${escapeHtml(t.turkce)}</p>
                  </div>` : ''}
                ${showEn && t.english ? `
                  <div class="lang-block">
                    <span class="lang-label">English</span>
                    <p class="verse-text verse-english">${escapeHtml(t.english)}</p>
                  </div>` : ''}
              </div>
            </article>
          `;
        }).join('')}
      </div>

      ${scene.synthesis ? `
        <article class="munazara-synthesis">
          <h4>Felsefi Sentez</h4>
          <p style="margin: 0;">${escapeHtml(scene.synthesis)}</p>
        </article>
      ` : ''}
    `;
  }

  function initMunazaraModule() {
    renderMunazaraSelector();
    renderMunazaraStage();

    const selector = document.getElementById('munazara-selector');
    if (selector && !selector.dataset.bound) {
      selector.dataset.bound = '1';
      selector.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mun-id]');
        if (!btn) return;
        state.munazara.activeId = btn.dataset.munId;
        renderMunazaraSelector();
        renderMunazaraStage();
      });
    }

    const langSwitch = document.getElementById('munazara-lang-switch');
    if (langSwitch && !langSwitch.dataset.bound) {
      langSwitch.dataset.bound = '1';
      langSwitch.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-mun-lang]');
        if (!btn) return;
        state.munazara.langMode = btn.dataset.munLang;
        langSwitch.querySelectorAll('[data-mun-lang]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderMunazaraStage();
      });
    }

    const stage = document.getElementById('munazara-stage');
    if (stage && !stage.dataset.bound) {
      stage.dataset.bound = '1';
      stage.addEventListener('click', (e) => {
        const chip = e.target.closest('.mun-concept-jump');
        if (!chip) return;
        const term = chip.dataset.concept || '';
        state.kavramFilters = { query: term, domain: 'all', onlyFavs: false };
        syncKavramFilterControls();
        renderKavramDomains();
        renderKavramGrid();
        switchTab('kavramlar');
      });
    }
  }

  // =========================================================================
  // MODÜL VI: KÜLLİYAT ANALİTİK & MÜTEKARİB ARUZ LABORATUVARI
  // =========================================================================
  const ARUZ_VOWELS = new Set('aeıioöuüâîûAEIİOÖUÜÂÎÛ');
  const ARUZ_LONG = new Set('âîûÂÎÛ');
  const MUTEKARIB_TEMPLATE = ['.', '-', '-', '.', '-', '-', '.', '-', '-', '.', '-'];
  const ARUZ_FEET_NAMES = ["fe'ûlün", "fe'ûlün", "fe'ûlün", "fe'ûl"];
  const ARUZ_PRESET_LINES = [
    'Bilig birle tengizke kirmek kerek',
    'İlig tutguka köp er at sü kerek',
    'Karanğku tüni ol ukuş bir yula',
    'Kılıç el alır hem yagını basar',
    'Keçer bu ajun barça konuk turur'
  ];

  function syllabifyWord(word) {
    const clean = word.replace(/[^A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]/g, '');
    if (!clean) return [];
    const vPos = [];
    for (let i = 0; i < clean.length; i += 1) {
      if (ARUZ_VOWELS.has(clean[i])) vPos.push(i);
    }
    if (vPos.length <= 1) return [clean];

    const out = [];
    let start = 0;
    for (let i = 0; i < vPos.length - 1; i += 1) {
      const v1 = vPos[i];
      const v2 = vPos[i + 1];
      const between = v2 - v1 - 1;
      let cut;
      if (between === 0) cut = v2;
      else if (between === 1) cut = v1 + 1;
      else cut = v2 - 1;
      out.push(clean.slice(start, cut));
      start = cut;
    }
    out.push(clean.slice(start));
    return out.filter(Boolean);
  }

  function analyzeAruz(line) {
    const words = String(line || '').trim().split(/\s+/).filter(Boolean);
    const syllables = [];
    const pattern = [];
    words.forEach((w) => {
      syllabifyWord(w).forEach((syl) => {
        syllables.push(syl);
        const endsVowel = ARUZ_VOWELS.has(syl[syl.length - 1]);
        const hasLong = [...syl].some((c) => ARUZ_LONG.has(c));
        pattern.push(hasLong || !endsVowel ? '-' : '.');
      });
    });
    if (pattern.length) pattern[pattern.length - 1] = '-';

    const cmpLen = Math.min(pattern.length, MUTEKARIB_TEMPLATE.length);
    let hits = 0;
    for (let i = 0; i < cmpLen; i += 1) {
      if (pattern[i] === MUTEKARIB_TEMPLATE[i]) hits += 1;
    }
    const denom = Math.max(pattern.length, MUTEKARIB_TEMPLATE.length, 1);
    const score = Math.round((hits / denom) * 1000) / 10;
    return { syllables, pattern, score };
  }

  function renderAruzOutput(rawText) {
    const outEl = document.getElementById('aruz-output');
    if (!outEl) return;
    const lines = String(rawText || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) {
      outEl.innerHTML = '<p class="muted-small">Çözümlemek için yukarıya bir Karahanlıca veya Türkçe dize (veya 2 satırlık beyit) yazın.</p>';
      return;
    }

    const lineResults = lines.map((line) => {
      const { syllables, pattern, score } = analyzeAruz(line);
      let imale = 0;
      let zihaf = 0;
      const groups = [];
      for (let g = 0; g < Math.max(4, Math.ceil(syllables.length / 3)); g += 1) {
        const start = g * 3;
        const chunk = syllables.slice(start, start + 3);
        if (!chunk.length) break;
        const footName = ARUZ_FEET_NAMES[g] || 'ek';
        const cardsHtml = chunk.map((syl, idx) => {
          const absIdx = start + idx;
          const mark = pattern[absIdx];
          const expected = MUTEKARIB_TEMPLATE[absIdx];
          let cls = '';
          let title = 'Fazla hece';
          if (expected) {
            if (mark === expected) {
              cls = 'is-match';
              title = 'Uyumlu';
            } else if (expected === '-' && mark === '.') {
              cls = 'is-mismatch';
              imale += 1;
              title = 'İmale (açık hece uzatılır)';
            } else {
              cls = 'is-mismatch';
              zihaf += 1;
              title = 'Zihaf (kapalı hece kısaltılır)';
            }
          }
          return `
            <div class="aruz-syl-card ${cls}" title="${escapeHtml(title)}">
              <span class="aruz-syl-text">${escapeHtml(syl)}</span>
              <span class="aruz-syl-mark">${mark === '.' ? '•' : '–'}</span>
            </div>
          `;
        }).join('');
        groups.push(`
          <div>
            <div class="aruz-foot-group">${cardsHtml}</div>
            <div class="aruz-foot-label">${escapeHtml(footName)}</div>
          </div>
        `);
      }
      return { line, syllables, score, imale, zihaf, groups };
    });

    const avgScore = Math.round((lineResults.reduce((acc, r) => acc + r.score, 0) / lineResults.length) * 10) / 10;

    outEl.innerHTML = `
      ${lineResults.length > 1 ? `
        <div class="aruz-summary-bar">
          <span><strong>${lineResults.length} mısra</strong> birlikte çözümlendi</span>
          <span class="aruz-score-pill">Ortalama Uyum: %${avgScore}</span>
        </div>
      ` : ''}
      ${lineResults.map((r, i) => `
        <div class="aruz-line-block">
          <div class="aruz-summary-bar">
            <span>${lineResults.length > 1 ? `<strong>Mısra ${i + 1}:</strong> ` : ''}<strong>${r.syllables.length} hece</strong> (ideal: 11)</span>
            <div class="aruz-diag-badges">
              <span class="badge">${r.imale} imale</span>
              <span class="badge">${r.zihaf} zihaf</span>
              <span class="aruz-score-pill">Uyum: %${r.score}</span>
            </div>
          </div>
          <div class="aruz-syllables-grid">${r.groups.join('')}</div>
        </div>
      `).join('')}
    `;
  }

  function computeWebConcordance(limit = 16) {
    const counts = new Map();
    const stopwords = new Set(['bir', 'hem', 'takı', 'munu', 'sen', 'men', 'kim', 'bol']);
    state.data.beyitler.forEach((b) => {
      const txt = String(b.karahanlica || '');
      const tokens = txt.match(/[A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû'’-]+/g) || [];
      tokens.forEach((tok) => {
        const clean = tok.replace(/^[-'’]+|[-'’]+$/g, '').toLocaleLowerCase('tr');
        if (clean.length < 3 || stopwords.has(clean)) return;
        counts.set(clean, (counts.get(clean) || 0) + 1);
      });
    });
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr'))
      .slice(0, limit);
  }

  function renderAnalyticsCharts() {
    const grid = document.getElementById('analytics-grid');
    if (!grid) return;

    const countBy = (items, keyFn, labelFn) => {
      const map = new Map();
      items.forEach((it) => {
        const k = keyFn(it);
        if (!k) return;
        const prev = map.get(k) || { key: k, label: labelFn(it), count: 0 };
        prev.count += 1;
        map.set(k, prev);
      });
      return [...map.values()].sort((a, b) => b.count - a.count);
    };

    const catStats = countBy(state.data.beyitler, (b) => b.category || 'diger', (b) => b.category_label || b.category || 'Diğer');
    const spkStats = countBy(state.data.beyitler, (b) => b.speaker || 'Anonim', (b) => b.speaker || 'Anonim').slice(0, 8);
    const domStats = countBy(state.data.kavramlar, (k) => k.domain || 'genel', (k) => k.domain_label || k.domain || 'Genel');
    const actMap = new Map((state.data.bablar.acts || []).map((a) => [a.id, a.title]));
    const actStats = countBy(state.data.bablar.items, (b) => b.act_id || 'diger', (b) => (actMap.get(b.act_id) || b.act_id).split(':')[0]);
    const concordance = computeWebConcordance(16);

    const buildChartCard = (title, subtitle, rows, actionType) => {
      const max = Math.max(...rows.map((r) => r.count), 1);
      return `
        <article class="card analytics-card">
          <div>
            <h3 style="margin: 0;">${escapeHtml(title)}</h3>
            <p class="muted-small" style="margin: 0.2rem 0 0;">${escapeHtml(subtitle)}</p>
          </div>
          <div class="bar-chart">
            ${rows.map((r) => `
              <button type="button" class="bar-row" data-chart-action="${actionType}" data-chart-key="${escapeHtml(r.key)}" title="${escapeHtml(r.label)} (${r.count}) — filtrelemek için tıklayın">
                <span class="bar-label">${escapeHtml(r.label)}</span>
                <span class="bar-track"><span class="bar-fill" style="width: ${Math.round((r.count / max) * 100)}%"></span></span>
                <span class="bar-value">${r.count}</span>
              </button>
            `).join('')}
          </div>
        </article>
      `;
    };

    const concordanceCard = concordance.length ? `
      <article class="card analytics-card concordance-card">
        <div>
          <h3 style="margin: 0;">Karahanlıca Konkordans (En Sık Geçen 16 Sözcük)</h3>
          <p class="muted-small" style="margin: 0.2rem 0 0;">İlgili beyitleri Beyit Kütüphanesinde açmak için bir sözcüğe tıklayın</p>
        </div>
        <div class="concordance-grid">
          ${concordance.map(([word, count]) => `
            <button type="button" class="word-chip" data-chart-action="beyit-word" data-chart-key="${escapeHtml(word)}">
              <span>${escapeHtml(word)}</span>
              <span class="word-chip-count">${count}</span>
            </button>
          `).join('')}
        </div>
      </article>
    ` : '';

    grid.innerHTML = [
      buildChartCard('Beyit Kategorileri Dağılımı', 'İlgili kategoriye gitmek için bir çubuğa tıklayın', catStats, 'beyit-cat'),
      buildChartCard('Konuşmacı Bazlı Beyitler', 'Karakterin beyitlerini filtrelemek için tıklayın', spkStats, 'beyit-spk'),
      buildChartCard('Kavram Sözlüğü Alanları', 'Alan filtresiyle sözlüğe geçmek için tıklayın', domStats, 'kavram-dom'),
      buildChartCard('5 Anlatı Perdesi (88 Bölüm)', 'Perdenin bablarını açmak için tıklayın', actStats, 'bab-act'),
      concordanceCard
    ].join('');
  }

  function initAnalyticsModule() {
    const presetsEl = document.getElementById('aruz-presets');
    const inputEl = document.getElementById('aruz-input');
    const randBtn = document.getElementById('aruz-random-btn');
    const grid = document.getElementById('analytics-grid');

    if (presetsEl && !presetsEl.dataset.bound) {
      presetsEl.dataset.bound = '1';
      presetsEl.innerHTML = ARUZ_PRESET_LINES.map((line) => (
        `<button type="button" class="pill-btn aruz-preset-btn" data-line="${escapeHtml(line)}">${escapeHtml(line)}</button>`
      )).join('');
      presetsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.aruz-preset-btn');
        if (!btn || !inputEl) return;
        inputEl.value = btn.dataset.line;
        renderAruzOutput(inputEl.value);
      });
    }

    if (inputEl && !inputEl.dataset.bound) {
      inputEl.dataset.bound = '1';
      inputEl.addEventListener('input', () => renderAruzOutput(inputEl.value));
    }

    if (randBtn && !randBtn.dataset.bound) {
      randBtn.dataset.bound = '1';
      randBtn.addEventListener('click', () => {
        const pool = state.data.beyitler.filter((b) => b.karahanlica);
        if (!pool.length || !inputEl) return;
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        inputEl.value = String(chosen.karahanlica).trim();
        renderAruzOutput(inputEl.value);
      });
    }

    if (grid && !grid.dataset.bound) {
      grid.dataset.bound = '1';
      grid.addEventListener('click', (e) => {
        const row = e.target.closest('[data-chart-action]');
        if (!row) return;
        const action = row.dataset.chartAction;
        const key = row.dataset.chartKey;

        if (action === 'beyit-cat') {
          state.beyitFilters = { query: '', category: key, speaker: 'all', viewMode: state.beyitFilters.viewMode, babFilter: null, onlyFavs: false };
          state.beyitVisibleCount = PAGE_SIZE;
          syncBeyitFilterControls();
          renderBeyitGrid();
          switchTab('beyitler');
        } else if (action === 'beyit-spk') {
          state.beyitFilters = { query: '', category: 'all', speaker: key, viewMode: state.beyitFilters.viewMode, babFilter: null, onlyFavs: false };
          state.beyitVisibleCount = PAGE_SIZE;
          syncBeyitFilterControls();
          renderBeyitGrid();
          switchTab('beyitler');
        } else if (action === 'beyit-word') {
          state.beyitFilters = { query: key, category: 'all', speaker: 'all', viewMode: state.beyitFilters.viewMode, babFilter: null, onlyFavs: false };
          state.beyitVisibleCount = PAGE_SIZE;
          syncBeyitFilterControls();
          renderBeyitGrid();
          switchTab('beyitler');
        } else if (action === 'kavram-dom') {
          state.kavramFilters = { query: '', domain: key, onlyFavs: false };
          syncKavramFilterControls();
          renderKavramDomains();
          renderKavramGrid();
          switchTab('kavramlar');
        } else if (action === 'bab-act') {
          state.babFilters.actId = key;
          renderBabActs();
          renderBabGrid();
          switchTab('bablar');
        }
      });
    }

    if (inputEl) renderAruzOutput(inputEl.value);
    renderAnalyticsCharts();
  }

  // =========================================================================
  // MODÜL VIII: KARAHANLI DEVLET TEŞKİLATI & TOPLUMSAL SÖZLEŞME
  // =========================================================================
  const WING_COLORS = {
    'egemenlik-ve-icra': '#f59e0b',
    'kilic-ve-guvenlik': '#38bdf8',
    'kalem-ve-diplomasi': '#10b981',
    'hazine-ve-saray': '#a78bfa'
  };

  function renderMakamWings() {
    const el = document.getElementById('makam-wings');
    if (!el) return;
    const { wings, items } = state.data.makamlar;
    const pills = [
      `<button type="button" class="pill-btn ${state.teskilat.wing === 'all' ? 'is-active' : ''}" data-wing-id="all">Tüm Kanatlar (${items.length})</button>`
    ];
    wings.forEach((w) => {
      const cnt = items.filter((m) => m.wing === w.id).length;
      const active = state.teskilat.wing === w.id ? 'is-active' : '';
      pills.push(
        `<button type="button" class="pill-btn ${active}" data-wing-id="${escapeHtml(w.id)}">${escapeHtml(w.label)} (${cnt})</button>`
      );
    });
    el.innerHTML = pills.join('');
  }

  function renderMakamGrid() {
    const grid = document.getElementById('makam-grid');
    const countInfo = document.getElementById('makam-count-info');
    if (!grid || !countInfo) return;
    const items = state.data.makamlar.items || [];
    const q = norm(state.teskilat.query.trim());
    const wing = state.teskilat.wing;

    const filtered = items.filter((m) => {
      if (wing !== 'all' && m.wing !== wing) return false;
      if (!q) return true;
      const hay = norm([
        m.title, m.karahanlica, m.wing_label, m.related_pillar,
        m.role_summary, m.modern_karsilik,
        toArray(m.liyakat_sartlari).join(' '),
        toArray(m.kirmizi_cizgiler).join(' ')
      ].join(' '));
      return hay.includes(q);
    });

    countInfo.textContent = `${filtered.length} / ${items.length} makam`;
    if (!filtered.length) {
      grid.innerHTML = '<div class="empty-state">Arama ölçütlerinize uyan devlet makamı bulunamadı.</div>';
      return;
    }

    grid.innerHTML = filtered.map((m) => {
      const wingColor = WING_COLORS[m.wing] || '#d4af37';
      return `
        <article class="card makam-card" style="--wing-color: ${wingColor}">
          <div class="makam-head">
            <div>
              <h3 class="makam-title">${escapeHtml(m.order)}. ${escapeHtml(m.title)}</h3>
              <p class="kavram-variants">${escapeHtml(m.karahanlica || '')}</p>
            </div>
            <span class="badge">${escapeHtml(m.related_pillar || '')}</span>
          </div>
          <div class="muted-small">${escapeHtml(m.wing_label || '')} • ${escapeHtml(m.bab_label || '')}</div>
          <p style="margin: 0;">${escapeHtml(m.role_summary || '')}</p>
          <div>
            <strong class="muted-small">Liyakat Şartları:</strong>
            <ul class="makam-list">
              ${toArray(m.liyakat_sartlari).map((l) => `<li>${escapeHtml(l)}</li>`).join('')}
            </ul>
          </div>
          <div>
            <strong class="muted-small" style="color: var(--danger);">Kırmızı Çizgiler:</strong>
            <div class="tag-list" style="margin-top: 0.3rem;">
              ${toArray(m.kirmizi_cizgiler).map((c) => `<span class="badge badge-warn">${escapeHtml(c)}</span>`).join('')}
            </div>
          </div>
          <p class="kavram-detail"><strong>Modern Karşılık:</strong> ${escapeHtml(m.modern_karsilik || '—')}</p>
          ${m.key_quote ? `<div class="commentary-box"><em>"${escapeHtml(m.key_quote)}"</em><br/><span class="muted-small">${escapeHtml(m.key_ref || '')}</span></div>` : ''}
          ${m.bab ? `
            <div style="margin-top: auto;">
              <button type="button" class="btn btn-outline btn-sm makam-jump-bab" data-bab-no="${escapeHtml(m.bab)}">Bab ${escapeHtml(m.bab)}'i Atlas'ta Aç →</button>
            </div>
          ` : ''}
        </article>
      `;
    }).join('');
  }

  function renderMakamCompare() {
    const selA = document.getElementById('makam-compare-a');
    const selB = document.getElementById('makam-compare-b');
    const out = document.getElementById('makam-compare-result');
    if (!selA || !selB || !out) return;
    const items = state.data.makamlar.items || [];
    if (!items.length) {
      out.innerHTML = '<p class="muted">Karşılaştırılacak makam verisi bulunamadı.</p>';
      return;
    }

    if (!selA.options.length) {
      const opts = items.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.order)}. ${escapeHtml(m.title)} (${escapeHtml(m.karahanlica)})</option>`).join('');
      selA.innerHTML = opts;
      selB.innerHTML = opts;
      state.teskilat.compareA = items[0].id;
      state.teskilat.compareB = items[Math.min(7, items.length - 1)].id;
      selA.value = state.teskilat.compareA;
      selB.value = state.teskilat.compareB;
    }

    const mA = items.find((m) => m.id === state.teskilat.compareA) || items[0];
    const mB = items.find((m) => m.id === state.teskilat.compareB) || items[items.length - 1];
    const renderCol = (m) => `
      <div class="compare-col">
        <div class="makam-head">
          <h4 class="makam-title" style="font-size: 1.05rem;">${escapeHtml(m.title)} (${escapeHtml(m.karahanlica)})</h4>
          <span class="badge">${escapeHtml(m.related_pillar)}</span>
        </div>
        <div class="muted-small">${escapeHtml(m.wing_label)} • Bab ${escapeHtml(m.bab)}</div>
        <p style="margin: 0; font-size: 0.9rem;">${escapeHtml(m.role_summary)}</p>
        <div><strong class="muted-small">Liyakat:</strong><ul class="makam-list">${toArray(m.liyakat_sartlari).map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>
        <div><strong class="muted-small" style="color: var(--danger);">Kırmızı Çizgiler:</strong><ul class="makam-list">${toArray(m.kirmizi_cizgiler).map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>
        <div class="muted-small"><strong>Modern:</strong> ${escapeHtml(m.modern_karsilik)}</div>
      </div>
    `;
    out.innerHTML = renderCol(mA) + renderCol(mB);
  }

  function renderSocialContract() {
    const stage = document.getElementById('social-contract-stage');
    if (!stage) return;
    const { social_contract: sc, red_lines: redLines } = state.data.makamlar;
    if (!sc && !redLines.length) {
      stage.innerHTML = '';
      return;
    }

    const contractHtml = sc ? `
      <article class="card">
        <h3 style="margin: 0 0 0.25rem; font-family: var(--font-serif); color: var(--text-accent);">${escapeHtml(sc.title)}</h3>
        <p class="muted-small" style="margin: 0 0 0.85rem;">${escapeHtml(sc.intro || '')}</p>
        <h4 style="margin: 0 0 0.45rem; font-size: 0.92rem;">Halkın Bey Üzerindeki 3 Hakkı</h4>
        ${(sc.halkin_haklari || []).map((h, i) => `
          <div class="contract-item">
            <strong>${i + 1}. ${escapeHtml(h.title)}</strong>
            <div class="verse-karahanli" style="font-size: 0.88rem;">${escapeHtml(h.karahanlica)}</div>
            <div class="muted-small">${escapeHtml(h.detail)}</div>
          </div>
        `).join('')}
        <h4 style="margin: 0.8rem 0 0.45rem; font-size: 0.92rem;">Beyin Halk Üzerindeki 3 Hakkı</h4>
        ${(sc.beyin_haklari || []).map((b, i) => `
          <div class="contract-item">
            <strong>${i + 1}. ${escapeHtml(b.title)}</strong>
            <div class="verse-karahanli" style="font-size: 0.88rem;">${escapeHtml(b.karahanlica)}</div>
            <div class="muted-small">${escapeHtml(b.detail)}</div>
          </div>
        `).join('')}
      </article>
    ` : '';

    const redLinesHtml = redLines.length ? `
      <article class="card">
        <h3 style="margin: 0 0 0.25rem; font-family: var(--font-serif); color: var(--danger);">5 Ortak Kırmızı Çizgi</h3>
        <p class="muted-small" style="margin: 0 0 0.5rem;">Bütün devlet görevlilerinde iktidarı ve itibarı içeriden çökerten beş temel zaaf:</p>
        <div class="redline-grid">
          ${redLines.map((rl, i) => `
            <div class="redline-card">
              <strong style="color: var(--text-primary);">${i + 1}. ${escapeHtml(rl.term)} (${escapeHtml(rl.karahanlica)})</strong>
              <p class="muted-small" style="margin: 0.35rem 0 0.2rem;">${escapeHtml(rl.risk)}</p>
              <p class="muted-small" style="margin: 0; font-style: italic;">Modern: ${escapeHtml(rl.modern_parallel)}</p>
            </div>
          `).join('')}
        </div>
      </article>
    ` : '';

    stage.innerHTML = contractHtml + redLinesHtml;
  }

  function initTeskilatModule() {
    renderMakamWings();
    renderMakamGrid();
    renderMakamCompare();
    renderSocialContract();

    const wingsEl = document.getElementById('makam-wings');
    const searchEl = document.getElementById('makam-search');
    const resetEl = document.getElementById('makam-reset-btn');
    const gridEl = document.getElementById('makam-grid');
    const selA = document.getElementById('makam-compare-a');
    const selB = document.getElementById('makam-compare-b');

    if (wingsEl && !wingsEl.dataset.bound) {
      wingsEl.dataset.bound = '1';
      wingsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-wing-id]');
        if (!btn) return;
        state.teskilat.wing = btn.dataset.wingId;
        renderMakamWings();
        renderMakamGrid();
      });
    }

    if (searchEl && !searchEl.dataset.bound) {
      searchEl.dataset.bound = '1';
      searchEl.addEventListener('input', (e) => {
        state.teskilat.query = e.target.value;
        renderMakamGrid();
      });
    }

    if (resetEl && !resetEl.dataset.bound) {
      resetEl.dataset.bound = '1';
      resetEl.addEventListener('click', () => {
        state.teskilat.wing = 'all';
        state.teskilat.query = '';
        if (searchEl) searchEl.value = '';
        renderMakamWings();
        renderMakamGrid();
      });
    }

    if (selA && !selA.dataset.bound) {
      selA.dataset.bound = '1';
      selA.addEventListener('change', (e) => {
        state.teskilat.compareA = e.target.value;
        renderMakamCompare();
      });
    }

    if (selB && !selB.dataset.bound) {
      selB.dataset.bound = '1';
      selB.addEventListener('change', (e) => {
        state.teskilat.compareB = e.target.value;
        renderMakamCompare();
      });
    }

    if (gridEl && !gridEl.dataset.bound) {
      gridEl.dataset.bound = '1';
      gridEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.makam-jump-bab');
        if (!btn) return;
        const babNo = btn.dataset.babNo;
        state.babFilters = { query: String(babNo), actId: 'all' };
        const babSearch = document.getElementById('bab-search');
        if (babSearch) babSearch.value = String(babNo);
        renderBabActs();
        renderBabGrid();
        switchTab('bablar');
      });
    }
  }

  // =========================================================================
  // Modül IX: Kozmoloji & Toplumsal Zümreler Atlası
  // =========================================================================
  function renderKozmolojiGrid() {
    const grid = document.getElementById('kozmo-grid');
    const countEl = document.getElementById('kozmo-count-info');
    if (!grid) return;

    const { planets, zodiac, elements, social_classes } = state.data.kozmoloji;
    const sec = state.kozmoloji.section;
    const q = norm(state.kozmoloji.query.trim());

    const cards = [];
    const pushIfMatch = (kindLabel, searchText, html) => {
      if (!q || norm(searchText).includes(q)) {
        cards.push(html);
      }
    };

    if (sec === 'all' || sec === 'planets') {
      planets.forEach((p) => {
        pushIfMatch('Gezegen', `${p.name_tr} ${p.karahanlica} ${p.layer} ${p.symbolism} ${p.classical_role}`, `
          <article class="kozmo-card">
            <div class="kozmo-head">
              <h3 class="kozmo-title"><span class="kozmo-color-dot" style="background:${escapeHtml(p.color || '#d4af37')};"></span>${escapeHtml(p.name_tr)}</h3>
              <span class="badge">Gezegen • Bab ${escapeHtml(p.bab)}</span>
            </div>
            <div class="kozmo-karahanli">${escapeHtml(p.karahanlica)} • ${escapeHtml(p.layer)}</div>
            <p style="margin:0;font-size:0.9rem;"><strong>Sembolizm:</strong> ${escapeHtml(p.symbolism)}</p>
            <p class="muted-small" style="margin:0;">${escapeHtml(p.classical_role)}</p>
          </article>
        `);
      });
    }

    if (sec === 'all' || sec === 'zodiac') {
      zodiac.forEach((z) => {
        pushIfMatch('Burç', `${z.name_tr} ${z.karahanlica} ${z.season} ${z.element} ${z.note}`, `
          <article class="kozmo-card">
            <div class="kozmo-head">
              <h3 class="kozmo-title">${escapeHtml(z.order)}. ${escapeHtml(z.name_tr)}</h3>
              <span class="badge">${escapeHtml(z.season)}</span>
            </div>
            <div class="kozmo-karahanli">${escapeHtml(z.karahanlica)} • ${escapeHtml(z.element)}</div>
            <p class="muted-small" style="margin:0;">${escapeHtml(z.note)}</p>
          </article>
        `);
      });
    }

    if (sec === 'all' || sec === 'elements') {
      elements.forEach((el) => {
        pushIfMatch('Unsur', `${el.name_tr} ${el.karahanlica} ${el.quality} ${el.temperament} ${el.social_metaphor}`, `
          <article class="kozmo-card">
            <div class="kozmo-head">
              <h3 class="kozmo-title">${escapeHtml(el.name_tr)}</h3>
              <span class="badge">Tört Töz</span>
            </div>
            <div class="kozmo-karahanli">${escapeHtml(el.karahanlica)} • ${escapeHtml(el.quality)}</div>
            <p style="margin:0;font-size:0.9rem;"><strong>Mizaç:</strong> ${escapeHtml(el.temperament)}</p>
            <p class="muted-small" style="margin:0;">${escapeHtml(el.social_metaphor)}</p>
          </article>
        `);
      });
    }

    if (sec === 'all' || sec === 'classes') {
      social_classes.forEach((sc) => {
        pushIfMatch('Zümre', `${sc.name_tr} ${sc.karahanlica} ${sc.role} ${sc.governance_advice} ${sc.modern_parallel} Bab ${sc.bab}`, `
          <article class="kozmo-card">
            <div class="kozmo-head">
              <h3 class="kozmo-title">${escapeHtml(sc.name_tr)}</h3>
              <span class="badge">Bab ${escapeHtml(sc.bab)}</span>
            </div>
            <div class="kozmo-karahanli">${escapeHtml(sc.karahanlica)}</div>
            <p style="margin:0;font-size:0.9rem;">${escapeHtml(sc.role)}</p>
            <p class="muted-small" style="margin:0;"><strong>Yönetim İlkesi:</strong> ${escapeHtml(sc.governance_advice)}</p>
            <p class="muted-small" style="margin:0;font-style:italic;">Modern: ${escapeHtml(sc.modern_parallel)}</p>
            <div style="margin-top:auto;">
              <button type="button" class="btn btn-outline btn-sm kozmo-jump-bab" data-bab-no="${escapeHtml(sc.bab)}">Bab ${escapeHtml(sc.bab)}'i Atlas'ta Aç →</button>
            </div>
          </article>
        `);
      });
    }

    if (countEl) countEl.textContent = `${cards.length} kayıt`;
    grid.innerHTML = cards.length
      ? cards.join('')
      : '<div class="empty-state">Arama ölçütünüze uygun kozmoloji veya toplumsal zümre kaydı bulunamadı.</div>';
  }

  function initKozmolojiModule() {
    renderKozmolojiGrid();

    const secWrap = document.getElementById('kozmo-sections');
    const searchEl = document.getElementById('kozmo-search');
    const resetBtn = document.getElementById('kozmo-reset-btn');
    const gridEl = document.getElementById('kozmo-grid');

    if (secWrap && !secWrap.dataset.bound) {
      secWrap.dataset.bound = '1';
      secWrap.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-kozmo-sec]');
        if (!btn) return;
        state.kozmoloji.section = btn.dataset.kozmoSec;
        secWrap.querySelectorAll('[data-kozmo-sec]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.kozmoSec === state.kozmoloji.section);
        });
        renderKozmolojiGrid();
      });
    }

    if (searchEl && !searchEl.dataset.bound) {
      searchEl.dataset.bound = '1';
      searchEl.addEventListener('input', (e) => {
        state.kozmoloji.query = e.target.value;
        renderKozmolojiGrid();
      });
    }

    if (resetBtn && !resetBtn.dataset.bound) {
      resetBtn.dataset.bound = '1';
      resetBtn.addEventListener('click', () => {
        state.kozmoloji.section = 'all';
        state.kozmoloji.query = '';
        if (searchEl) searchEl.value = '';
        if (secWrap) {
          secWrap.querySelectorAll('[data-kozmo-sec]').forEach((b) => {
            b.classList.toggle('is-active', b.dataset.kozmoSec === 'all');
          });
        }
        renderKozmolojiGrid();
      });
    }

    if (gridEl && !gridEl.dataset.bound) {
      gridEl.dataset.bound = '1';
      gridEl.addEventListener('click', (e) => {
        const btn = e.target.closest('.kozmo-jump-bab');
        if (!btn) return;
        const babNo = btn.dataset.babNo;
        state.babFilters = { query: String(babNo), actId: 'all' };
        const babSearch = document.getElementById('bab-search');
        if (babSearch) babSearch.value = String(babNo);
        renderBabActs();
        renderBabGrid();
        switchTab('bablar');
      });
    }
  }

  // =========================================================================
  // Modül X: Küresel Literatür, Nüshalar & Çok Dilli Arşiv
  // =========================================================================
  function getFilteredLiterature() {
    const items = state.data.literatur.items || [];
    const q = norm(state.literatur.query.trim());
    const src = state.literatur.source;
    const sortMode = state.literatur.sort;

    const filtered = items.filter((item) => {
      if (src !== 'all' && item.source !== src) return false;
      if (!q) return true;
      const hay = norm(`${item.title} ${(item.authors || []).join(' ')} ${item.venue || ''} ${item.publisher || ''} ${item.doi || ''} ${item.year || ''} ${item.type || ''}`);
      return hay.includes(q);
    });

    filtered.sort((a, b) => {
      if (sortMode === 'year-desc') {
        return (Number(b.year) || 0) - (Number(a.year) || 0);
      }
      if (sortMode === 'year-asc') {
        return (Number(a.year) || 9999) - (Number(b.year) || 9999);
      }
      const citDiff = (Number(b.citations) || 0) - (Number(a.citations) || 0);
      if (citDiff !== 0) return citDiff;
      const dlDiff = (Number(b.downloads) || 0) - (Number(a.downloads) || 0);
      if (dlDiff !== 0) return dlDiff;
      return (Number(b.year) || 0) - (Number(a.year) || 0);
    });
    return filtered;
  }

  function renderLitKpis() {
    const bar = document.getElementById('lit-kpi-bar');
    if (!bar) return;
    const lm = state.data.literatur.meta || {};
    const dm = state.data.dunya_arsivi.meta || {};
    const kpis = [
      { val: lm.count || state.data.literatur.items.length || 0, label: 'Tekil Akademik Yayın' },
      { val: lm.total_citations || 0, label: 'Toplam Crossref Atıfı' },
      { val: dm.manuscript_count || state.data.dunya_arsivi.manuscripts.length || 0, label: 'Ana Yazma Nüsha' },
      { val: dm.edition_count || state.data.dunya_arsivi.editions.length || 0, label: 'Tarihî Neşir & Çeviri' },
      { val: dm.language_count || state.data.dunya_arsivi.multilingual_titles.length || 0, label: 'Wikidata Dünya Dili' }
    ];
    bar.innerHTML = kpis.map((k) => `
      <div class="lit-kpi-card">
        <span class="lit-kpi-val">${escapeHtml(k.val)}</span>
        <span class="lit-kpi-label">${escapeHtml(k.label)}</span>
      </div>
    `).join('');
  }

  function renderLiteraturModule() {
    const stage = document.getElementById('lit-stage');
    const filterRow = document.getElementById('lit-filter-row');
    const pagEl = document.getElementById('lit-pagination');
    const countEl = document.getElementById('lit-count-info');
    if (!stage) return;

    const view = state.literatur.view;
    if (filterRow) filterRow.classList.toggle('hidden', view !== 'literature');

    document.querySelectorAll('[data-lit-view]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.litView === view);
    });

    if (view === 'literature') {
      const filtered = getFilteredLiterature();
      if (countEl) countEl.textContent = `${filtered.length} yayın`;
      const slice = filtered.slice(0, state.literatur.visibleCount);
      if (!slice.length) {
        stage.innerHTML = '<div class="empty-state">Arama ölçütünüze uygun yayın bulunamadı.</div>';
        if (pagEl) pagEl.classList.add('hidden');
        return;
      }

      const sourceLabel = { crossref: 'Crossref', openlibrary: 'Open Library', archive: 'Internet Archive' };
      stage.innerHTML = `<div class="lit-list">${slice.map((item) => `
        <article class="lit-card">
          <div class="lit-card-head">
            <h3 class="lit-title">${escapeHtml(item.title)}</h3>
            <span class="badge">${escapeHtml(sourceLabel[item.source] || item.source)}</span>
          </div>
          <div class="lit-meta-row">
            <span><strong>Yıl:</strong> ${escapeHtml(item.year || 'Belirtilmemiş')}</span>
            <span><strong>Yazar:</strong> ${escapeHtml((item.authors || []).join(', ') || 'Anonim / Belirtilmemiş')}</span>
            ${item.venue ? `<span><strong>Yayın Yeri:</strong> ${escapeHtml(item.venue)}</span>` : ''}
            ${item.publisher && item.publisher !== item.venue ? `<span><strong>Yayınevi:</strong> ${escapeHtml(item.publisher)}</span>` : ''}
            ${item.citations ? `<span><strong>Atıf:</strong> ${escapeHtml(item.citations)}</span>` : ''}
            ${item.downloads ? `<span><strong>İndirme:</strong> ${escapeHtml(item.downloads)}</span>` : ''}
          </div>
          ${item.url ? `
            <div>
              <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
                ${item.doi ? `DOI: ${escapeHtml(item.doi)} ↗` : 'Kaynağı Aç ↗'}
              </a>
            </div>
          ` : ''}
        </article>
      `).join('')}</div>`;
      if (pagEl) pagEl.classList.toggle('hidden', filtered.length <= slice.length);
      return;
    }

    if (pagEl) pagEl.classList.add('hidden');
    const da = state.data.dunya_arsivi;

    if (view === 'manuscripts') {
      const msHtml = (da.manuscripts || []).map((m) => `
        <article class="kozmo-card">
          <div class="kozmo-head">
            <h3 class="kozmo-title">${escapeHtml(m.name)}</h3>
            <span class="badge">${escapeHtml(m.script)}</span>
          </div>
          <div class="kozmo-karahanli">${escapeHtml(m.date)} • ${escapeHtml(m.city_country)}</div>
          <p class="muted-small" style="margin:0;"><strong>Kurum:</strong> ${escapeHtml(m.repository)}</p>
          <p class="muted-small" style="margin:0;"><strong>Keşif / Tıpkıbasım:</strong> ${escapeHtml(m.discoverer)} (${escapeHtml(m.discovery_year)}) • TDK ${escapeHtml(m.facsimile_year)}</p>
          <p style="margin:0;font-size:0.9rem;">${escapeHtml(m.philological_value)}</p>
          <ul class="makam-list">${toArray(m.features).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
        </article>
      `).join('');

      const edRows = (da.editions || []).map((e) => `
        <tr>
          <td><strong>${escapeHtml(e.year)}</strong></td>
          <td>${escapeHtml(e.editor_translator)}</td>
          <td><em>${escapeHtml(e.title)}</em></td>
          <td>${escapeHtml(e.language)}</td>
          <td>${escapeHtml(e.significance)}</td>
        </tr>
      `).join('');

      stage.innerHTML = `
        <div class="manuscript-grid">${msHtml}</div>
        <article class="card edition-table-wrap">
          <h3 style="margin:0 0 0.65rem;font-family:var(--font-serif);color:var(--text-accent);">Temel Neşirler ve Uluslararası Çeviriler (${(da.editions || []).length})</h3>
          <table class="edition-table">
            <thead>
              <tr><th>Yıl</th><th>Hazırlayan / Çeviren</th><th>Eser</th><th>Dil</th><th>Önemi</th></tr>
            </thead>
            <tbody>${edRows}</tbody>
          </table>
        </article>
      `;
      return;
    }

    if (view === 'timeline') {
      stage.innerHTML = `<div class="timeline-list">${(da.timeline || []).map((t) => `
        <div class="timeline-item">
          <div class="timeline-year">${escapeHtml(t.label)}</div>
          <div>
            <strong>${escapeHtml(t.title)}</strong>
            <span class="badge" style="margin-left:0.4rem;">${escapeHtml(t.category)}</span>
            <p class="muted-small" style="margin:0.25rem 0 0;">${escapeHtml(t.detail)}</p>
          </div>
        </div>
      `).join('')}</div>`;
      return;
    }

    // view === 'world'
    const authEntries = Object.entries(da.authority_ids || {});
    const authHtml = authEntries.length
      ? authEntries.map(([k, v]) => `<span class="stat-pill"><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</span>`).join(' ')
      : '<span class="muted-small">Otorite kimliği bulunamadı.</span>';

    const langsHtml = (da.multilingual_titles || []).map((l) => {
      const inner = `
        <span class="lang-chip-code">${escapeHtml(l.lang)}</span>
        <strong>${escapeHtml(l.label)}</strong>
        ${l.description ? `<span class="muted-small">${escapeHtml(l.description)}</span>` : ''}
      `;
      return l.wikipedia_url
        ? `<a class="lang-chip" href="${escapeHtml(l.wikipedia_url)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
        : `<div class="lang-chip">${inner}</div>`;
    }).join('');

    const entitiesHtml = (da.entities || []).map((en) => `
      <article class="kozmo-card">
        <div class="kozmo-head">
          <h3 class="kozmo-title">${escapeHtml(en.name_tr)}</h3>
          ${en.qid ? `<span class="badge">${escapeHtml(en.qid)}</span>` : ''}
        </div>
        ${en.summary_tr ? `<p style="margin:0;font-size:0.88rem;">${escapeHtml(en.summary_tr)}</p>` : ''}
        ${en.summary_en ? `<p class="muted-small" style="margin:0;font-style:italic;">${escapeHtml(en.summary_en)}</p>` : ''}
        <div style="display:flex;gap:0.45rem;flex-wrap:wrap;margin-top:auto;">
          ${en.wikipedia_tr ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(en.wikipedia_tr)}" target="_blank" rel="noopener noreferrer">Wikipedia TR ↗</a>` : ''}
          ${en.wikipedia_en ? `<a class="btn btn-outline btn-sm" href="${escapeHtml(en.wikipedia_en)}" target="_blank" rel="noopener noreferrer">Wikipedia EN ↗</a>` : ''}
        </div>
      </article>
    `).join('');

    stage.innerHTML = `
      <article class="card" style="margin-top:1rem;">
        <h3 style="margin:0 0 0.5rem;font-family:var(--font-serif);color:var(--text-accent);">Wikidata Otorite Kimlikleri (Q1753178)</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">${authHtml}</div>
      </article>
      <article class="card" style="margin-top:1rem;">
        <h3 style="margin:0 0 0.35rem;font-family:var(--font-serif);color:var(--text-accent);">Dünya Dillerinde Kutadgu Bilig (${(da.multilingual_titles || []).length} Dil)</h3>
        <div class="lang-chip-grid">${langsHtml}</div>
      </article>
      <h3 style="margin:1.25rem 0 0.4rem;font-family:var(--font-serif);color:var(--text-accent);">İlgili Tarihî &amp; Kültürel Varlık Özetleri</h3>
      <div class="kozmo-grid">${entitiesHtml}</div>
    `;
  }

  function exportFilteredLiteratureMarkdown() {
    const items = getFilteredLiterature();
    if (!items.length) {
      showToast('Dışa aktarılacak yayın bulunamadı.');
      return;
    }
    const lines = [
      '# Kutadgu Bilig — Küresel Akademik Kaynakça',
      '',
      `Toplam ${items.length} yayın:`,
      '',
      ...items.map((item, idx) => {
        const authors = (item.authors || []).join(', ') || 'Belirtilmemiş';
        const yr = item.year || 't.y.';
        const urlPart = item.url ? ` — [Bağlantı](${item.url})` : '';
        return `${idx + 1}. **${authors}** (${yr}). *${item.title}*. ${item.venue || item.publisher || item.source}${urlPart}`;
      })
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kutadgu-bilig-literatur.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
    showToast(`${items.length} yayın .md olarak indirildi.`);
  }

  function initLiteraturModule() {
    renderLitKpis();
    renderLiteraturModule();

    const viewsEl = document.getElementById('lit-views');
    const searchEl = document.getElementById('lit-search');
    const sourceEl = document.getElementById('lit-source');
    const sortEl = document.getElementById('lit-sort');
    const loadMoreBtn = document.getElementById('lit-load-more');
    const exportBtn = document.getElementById('lit-export-btn');

    if (viewsEl && !viewsEl.dataset.bound) {
      viewsEl.dataset.bound = '1';
      viewsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-lit-view]');
        if (!btn) return;
        state.literatur.view = btn.dataset.litView;
        renderLiteraturModule();
      });
    }

    if (searchEl && !searchEl.dataset.bound) {
      searchEl.dataset.bound = '1';
      searchEl.addEventListener('input', (e) => {
        state.literatur.query = e.target.value;
        state.literatur.visibleCount = 24;
        renderLiteraturModule();
      });
    }

    if (sourceEl && !sourceEl.dataset.bound) {
      sourceEl.dataset.bound = '1';
      sourceEl.addEventListener('change', (e) => {
        state.literatur.source = e.target.value;
        state.literatur.visibleCount = 24;
        renderLiteraturModule();
      });
    }

    if (sortEl && !sortEl.dataset.bound) {
      sortEl.dataset.bound = '1';
      sortEl.addEventListener('change', (e) => {
        state.literatur.sort = e.target.value;
        renderLiteraturModule();
      });
    }

    if (loadMoreBtn && !loadMoreBtn.dataset.bound) {
      loadMoreBtn.dataset.bound = '1';
      loadMoreBtn.addEventListener('click', () => {
        state.literatur.visibleCount += 24;
        renderLiteraturModule();
      });
    }

    if (exportBtn && !exportBtn.dataset.bound) {
      exportBtn.dataset.bound = '1';
      exportBtn.addEventListener('click', exportFilteredLiteratureMarkdown);
    }
  }

  // =========================================================================
  // Global Komut Paleti (Ctrl+K)
  // =========================================================================
  function searchCommandPalette(query) {
    const q = norm(String(query || '').trim());
    const results = [];

    if (!q) {
      state.data.kavramlar.slice(0, 3).forEach((k) => {
        results.push({ type: 'Kavram', title: k.term, sub: k.turkce, action: () => jumpToKavram(k.term) });
      });
      state.data.makamlar.items.slice(0, 3).forEach((m) => {
        results.push({ type: 'Makam', title: `${m.title} (${m.karahanlica})`, sub: m.modern_karsilik, action: () => jumpToMakam(m.title) });
      });
      state.data.munazaralar.slice(0, 2).forEach((d) => {
        results.push({ type: 'Münazara', title: `Sahne ${d.scene_no}: ${d.title}`, sub: d.bab_range, action: () => jumpToMunazara(d.id) });
      });
      return results;
    }

    state.data.beyitler.forEach((b) => {
      if (results.length >= 24) return;
      const hay = norm(`${b.beyit_no} ${b.karahanlica} ${b.turkce} ${b.english} ${b.speaker}`);
      if (hay.includes(q)) {
        results.push({
          type: 'Beyit',
          title: `Beyit ${b.beyit_no ?? b.id} — ${b.speaker || ''}`,
          sub: b.turkce || b.karahanlica,
          action: () => {
            state.beyitFilters = { query: String(b.beyit_no ?? b.id), category: 'all', speaker: 'all', viewMode: state.beyitFilters.viewMode, babFilter: null, onlyFavs: false };
            state.beyitVisibleCount = PAGE_SIZE;
            syncBeyitFilterControls();
            renderBeyitGrid();
            switchTab('beyitler');
          }
        });
      }
    });

    state.data.kavramlar.forEach((k) => {
      if (results.length >= 24) return;
      if (norm(`${k.term} ${k.turkce} ${k.english} ${k.etymology}`).includes(q)) {
        results.push({ type: 'Kavram', title: k.term, sub: k.turkce, action: () => jumpToKavram(k.term) });
      }
    });

    state.data.bablar.items.forEach((b) => {
      if (results.length >= 24) return;
      if (norm(`${b.bab_no} ${b.title} ${b.summary}`).includes(q)) {
        results.push({
          type: 'Bab',
          title: `Bab ${b.bab_no}: ${b.title}`,
          sub: b.beyit_range || '',
          action: () => {
            state.babFilters = { query: String(b.bab_no), actId: 'all' };
            const bs = document.getElementById('bab-search');
            if (bs) bs.value = String(b.bab_no);
            renderBabActs();
            renderBabGrid();
            switchTab('bablar');
          }
        });
      }
    });

    state.data.makamlar.items.forEach((m) => {
      if (results.length >= 24) return;
      if (norm(`${m.title} ${m.karahanlica} ${m.modern_karsilik} ${m.role_summary}`).includes(q)) {
        results.push({ type: 'Makam', title: `${m.title} (${m.karahanlica})`, sub: m.modern_karsilik, action: () => jumpToMakam(m.title) });
      }
    });

    state.data.munazaralar.forEach((d) => {
      if (results.length >= 24) return;
      if (norm(`${d.title} ${d.subtitle} ${(d.participants || []).join(' ')}`).includes(q)) {
        results.push({ type: 'Münazara', title: `Sahne ${d.scene_no}: ${d.title}`, sub: d.bab_range, action: () => jumpToMunazara(d.id) });
      }
    });

    (state.data.kozmoloji.planets || []).concat(state.data.kozmoloji.social_classes || []).forEach((item) => {
      if (results.length >= 24) return;
      if (norm(`${item.name_tr} ${item.karahanlica} ${item.symbolism || ''} ${item.role || ''}`).includes(q)) {
        results.push({
          type: 'Kozmoloji',
          title: `${item.name_tr} (${item.karahanlica})`,
          sub: item.symbolism || item.role || '',
          action: () => {
            state.kozmoloji.section = 'all';
            state.kozmoloji.query = item.karahanlica || item.name_tr;
            const ks = document.getElementById('kozmo-search');
            if (ks) ks.value = state.kozmoloji.query;
            renderKozmolojiGrid();
            switchTab('kozmoloji');
          }
        });
      }
    });

    (state.data.literatur.items || []).forEach((pub) => {
      if (results.length >= 24) return;
      if (norm(`${pub.title} ${(pub.authors || []).join(' ')} ${pub.venue || ''} ${pub.year || ''}`).includes(q)) {
        results.push({
          type: 'Yayın',
          title: pub.title,
          sub: `${(pub.authors || []).slice(0, 2).join(', ')} (${pub.year || 't.y.'})`,
          action: () => {
            state.literatur.view = 'literature';
            state.literatur.query = pub.title.slice(0, 32);
            const ls = document.getElementById('lit-search');
            if (ls) ls.value = state.literatur.query;
            renderLiteraturModule();
            switchTab('literatur');
          }
        });
      }
    });

    GALLERY_ARTWORKS.forEach((art, idx) => {
      if (results.length >= 24) return;
      if (norm(`${art.title} ${art.theme} ${art.ref} ${art.turkce} ${art.karahanlica}`).includes(q)) {
        results.push({
          type: 'Galeri',
          title: art.title,
          sub: `${art.theme} · ${art.ref}`,
          action: () => {
            switchTab('galeri');
            openLightbox(idx);
          }
        });
      }
    });

    (state.data.senaryolar.items || []).forEach((sc, idx) => {
      if (results.length >= 24) return;
      if (norm(`${sc.title} ${sc.category} ${sc.beyit_ref} ${sc.context} ${sc.karahanlica_quote}`).includes(q)) {
        results.push({
          type: 'Dîvân',
          title: `Senaryo ${sc.order}: ${sc.title}`,
          sub: `${sc.category} · ${sc.beyit_ref}`,
          action: () => {
            state.divan.finished = false;
            state.divan.currentIndex = idx;
            const picked = state.divan.answers[sc.id] || null;
            state.divan.selectedChoiceId = picked;
            renderDivanModule();
            switchTab('divan');
          }
        });
      }
    });

    (state.data.karsilastirma.thinkers || []).forEach((th) => {
      if (results.length >= 24) return;
      if (norm(`${th.name} ${th.work} ${th.tradition} ${th.region} ${th.core_ideal}`).includes(q)) {
        results.push({
          type: 'Medeniyet',
          title: `${th.name} — ${th.work}`,
          sub: `${th.era} · ${th.tradition}`,
          action: () => {
            if (!th.is_reference) state.karsilastirma.activeThinkerId = th.id;
            renderKarsilastirmaModule();
            switchTab('karsilastirma');
          }
        });
      }
    });

    return results.slice(0, 14);
  }

  function jumpToKavram(term) {
    state.kavramFilters = { query: term, domain: 'all', onlyFavs: false };
    syncKavramFilterControls();
    renderKavramDomains();
    renderKavramGrid();
    switchTab('kavramlar');
  }

  function jumpToMakam(title) {
    state.teskilat.wing = 'all';
    state.teskilat.query = title;
    const ms = document.getElementById('makam-search');
    if (ms) ms.value = title;
    renderMakamWings();
    renderMakamGrid();
    switchTab('teskilat');
  }

  function jumpToMunazara(id) {
    state.munazara.activeId = id;
    renderMunazaraSelector();
    renderMunazaraStage();
    switchTab('munazaralar');
  }

  function renderCmdResults() {
    const el = document.getElementById('cmd-palette-results');
    if (!el) return;
    if (!state.cmdPalette.results.length) {
      el.innerHTML = '<div class="empty-state" style="padding: 1.2rem;">Sonuç bulunamadı.</div>';
      return;
    }
    el.innerHTML = state.cmdPalette.results.map((r, i) => `
      <button type="button" class="cmd-item ${i === state.cmdPalette.activeIndex ? 'is-active' : ''}" data-cmd-idx="${i}" role="option" aria-selected="${i === state.cmdPalette.activeIndex ? 'true' : 'false'}">
        <span class="cmd-item-main">
          <span class="cmd-item-title">${escapeHtml(r.title)}</span>
          <span class="cmd-item-sub">${escapeHtml(r.sub || '')}</span>
        </span>
        <span class="badge">${escapeHtml(r.type)}</span>
      </button>
    `).join('');
  }

  function openCmdPalette() {
    const modal = document.getElementById('cmd-palette');
    const input = document.getElementById('cmd-palette-input');
    if (!modal || !input) return;
    state.cmdPalette.isOpen = true;
    modal.classList.remove('hidden');
    input.value = '';
    state.cmdPalette.results = searchCommandPalette('');
    state.cmdPalette.activeIndex = 0;
    renderCmdResults();
    setTimeout(() => input.focus(), 10);
  }

  function closeCmdPalette() {
    const modal = document.getElementById('cmd-palette');
    if (!modal) return;
    state.cmdPalette.isOpen = false;
    modal.classList.add('hidden');
  }

  function initCommandPalette() {
    const openBtn = document.getElementById('open-cmd-palette');
    const closeBtn = document.getElementById('cmd-palette-close');
    const modal = document.getElementById('cmd-palette');
    const input = document.getElementById('cmd-palette-input');
    const resultsEl = document.getElementById('cmd-palette-results');

    if (openBtn && !openBtn.dataset.bound) {
      openBtn.dataset.bound = '1';
      openBtn.addEventListener('click', openCmdPalette);
    }
    if (closeBtn && !closeBtn.dataset.bound) {
      closeBtn.dataset.bound = '1';
      closeBtn.addEventListener('click', closeCmdPalette);
    }
    if (modal && !modal.dataset.bound) {
      modal.dataset.bound = '1';
      modal.addEventListener('click', (e) => {
        if (e.target.dataset.cmdClose === '1') closeCmdPalette();
      });
    }
    if (input && !input.dataset.bound) {
      input.dataset.bound = '1';
      input.addEventListener('input', () => {
        state.cmdPalette.results = searchCommandPalette(input.value);
        state.cmdPalette.activeIndex = 0;
        renderCmdResults();
      });
      input.addEventListener('keydown', (e) => {
        const len = state.cmdPalette.results.length;
        if (e.key === 'Escape') {
          e.preventDefault();
          closeCmdPalette();
        } else if (e.key === 'ArrowDown' && len) {
          e.preventDefault();
          state.cmdPalette.activeIndex = (state.cmdPalette.activeIndex + 1) % len;
          renderCmdResults();
        } else if (e.key === 'ArrowUp' && len) {
          e.preventDefault();
          state.cmdPalette.activeIndex = (state.cmdPalette.activeIndex - 1 + len) % len;
          renderCmdResults();
        } else if (e.key === 'Enter' && len) {
          e.preventDefault();
          const chosen = state.cmdPalette.results[state.cmdPalette.activeIndex];
          closeCmdPalette();
          if (chosen?.action) chosen.action();
        }
      });
    }
    if (resultsEl && !resultsEl.dataset.bound) {
      resultsEl.dataset.bound = '1';
      resultsEl.addEventListener('click', (e) => {
        const item = e.target.closest('[data-cmd-idx]');
        if (!item) return;
        const chosen = state.cmdPalette.results[Number(item.dataset.cmdIdx)];
        closeCmdPalette();
        if (chosen?.action) chosen.action();
      });
    }
  }

  // =========================================================================
  // MODÜL XI: GÖRSEL GALERİ & HİKMET TABLOLARI (LIGHTBOX)
  // =========================================================================
  function getFilteredGalleryArtworks() {
    const grp = state.gallery.themeGroup || 'all';
    if (grp === 'all') return GALLERY_ARTWORKS.map((art, idx) => ({ art, idx }));
    return GALLERY_ARTWORKS
      .map((art, idx) => ({ art, idx }))
      .filter(({ art }) => art.themeGroup === grp);
  }

  function renderGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    const rows = getFilteredGalleryArtworks();
    if (!rows.length) {
      grid.innerHTML = '<div class="empty-state">Bu temada eser bulunamadı.</div>';
      return;
    }
    grid.innerHTML = rows.map(({ art, idx }) => `
      <article class="gallery-card card-ornate" tabindex="0" role="button" data-gallery-idx="${idx}" aria-label="${escapeHtml(art.title)} tablosunu büyüt">
        <div class="gallery-media">
          <img src="${escapeHtml(art.src)}" alt="${escapeHtml(art.title)}" loading="lazy" />
          <span class="gallery-overlay-pill">${escapeHtml(art.ref)}</span>
        </div>
        <div class="gallery-body">
          <p class="gallery-theme">${escapeHtml(art.theme)}</p>
          <h3 class="gallery-title">${escapeHtml(art.title)}</h3>
          <p class="gallery-kar">${escapeHtml(art.karahanlica).replace(/\n/g, '<br/>')}</p>
          <p class="gallery-tr">“${escapeHtml(art.turkce)}”</p>
          <div class="gallery-footer">
            <span class="muted-small">Nano Banana İllüstrasyonu</span>
            <button type="button" class="btn btn-outline btn-sm" data-gallery-open="${idx}">İncele</button>
          </div>
        </div>
      </article>
    `).join('');
  }

  function updateLightboxContent() {
    const art = GALLERY_ARTWORKS[state.gallery.activeIndex];
    if (!art) return;
    const img = document.getElementById('lightbox-img');
    if (img) {
      img.src = art.src;
      img.alt = art.title;
    }
    const refEl = document.getElementById('lightbox-ref');
    if (refEl) refEl.textContent = `${art.theme} · ${art.ref}`;
    const titleEl = document.getElementById('lightbox-title');
    if (titleEl) titleEl.textContent = art.title;
    const karEl = document.getElementById('lightbox-kar');
    if (karEl) karEl.innerHTML = escapeHtml(art.karahanlica).replace(/\n/g, '<br/>');
    const trEl = document.getElementById('lightbox-tr');
    if (trEl) trEl.textContent = `“${art.turkce}”`;
    const enEl = document.getElementById('lightbox-en');
    if (enEl) enEl.textContent = art.english;
    const noteEl = document.getElementById('lightbox-note');
    if (noteEl) noteEl.textContent = art.note;
    const counterEl = document.getElementById('lightbox-counter');
    if (counterEl) counterEl.textContent = `${state.gallery.activeIndex + 1} / ${GALLERY_ARTWORKS.length}`;
  }

  function openLightbox(index) {
    const modal = document.getElementById('gallery-lightbox');
    if (!modal) return;
    state.gallery.activeIndex = (index + GALLERY_ARTWORKS.length) % GALLERY_ARTWORKS.length;
    state.gallery.isOpen = true;
    updateLightboxContent();
    modal.classList.remove('hidden');
  }

  function closeLightbox() {
    const modal = document.getElementById('gallery-lightbox');
    if (!modal) return;
    state.gallery.isOpen = false;
    modal.classList.add('hidden');
  }

  function initGalleryModule() {
    renderGallery();
    const filterBar = document.getElementById('gallery-filter-bar');
    if (filterBar && !filterBar.dataset.bound) {
      filterBar.dataset.bound = '1';
      filterBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-gal-group]');
        if (!btn) return;
        state.gallery.themeGroup = btn.dataset.galGroup || 'all';
        filterBar.querySelectorAll('[data-gal-group]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderGallery();
      });
    }
    const grid = document.getElementById('gallery-grid');
    if (grid && !grid.dataset.bound) {
      grid.dataset.bound = '1';
      grid.addEventListener('click', (e) => {
        const card = e.target.closest('[data-gallery-idx]');
        if (!card) return;
        openLightbox(Number(card.dataset.galleryIdx));
      });
      grid.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest('[data-gallery-idx]');
        if (!card) return;
        e.preventDefault();
        openLightbox(Number(card.dataset.galleryIdx));
      });
    }

    const modal = document.getElementById('gallery-lightbox');
    if (modal && !modal.dataset.bound) {
      modal.dataset.bound = '1';
      modal.addEventListener('click', (e) => {
        if (e.target.dataset.lbClose === '1') closeLightbox();
      });
    }
    const closeBtn = document.getElementById('lightbox-close');
    if (closeBtn && !closeBtn.dataset.bound) {
      closeBtn.dataset.bound = '1';
      closeBtn.addEventListener('click', closeLightbox);
    }
    const prevBtn = document.getElementById('lightbox-prev');
    if (prevBtn && !prevBtn.dataset.bound) {
      prevBtn.dataset.bound = '1';
      prevBtn.addEventListener('click', () => {
        state.gallery.activeIndex = (state.gallery.activeIndex - 1 + GALLERY_ARTWORKS.length) % GALLERY_ARTWORKS.length;
        updateLightboxContent();
      });
    }
    const nextBtn = document.getElementById('lightbox-next');
    if (nextBtn && !nextBtn.dataset.bound) {
      nextBtn.dataset.bound = '1';
      nextBtn.addEventListener('click', () => {
        state.gallery.activeIndex = (state.gallery.activeIndex + 1) % GALLERY_ARTWORKS.length;
        updateLightboxContent();
      });
    }
    const searchBtn = document.getElementById('lightbox-search-btn');
    if (searchBtn && !searchBtn.dataset.bound) {
      searchBtn.dataset.bound = '1';
      searchBtn.addEventListener('click', () => {
        const art = GALLERY_ARTWORKS[state.gallery.activeIndex];
        closeLightbox();
        if (!art) return;
        state.beyitFilters = { query: art.searchQuery, category: 'all', speaker: 'all', viewMode: state.beyitFilters.viewMode, babFilter: null, onlyFavs: false };
        state.beyitVisibleCount = PAGE_SIZE;
        syncBeyitFilterControls();
        renderBeyitGrid();
        switchTab('beyitler');
      });
    }
    const copyBtn = document.getElementById('lightbox-copy-btn');
    if (copyBtn && !copyBtn.dataset.bound) {
      copyBtn.dataset.bound = '1';
      copyBtn.addEventListener('click', () => {
        const art = GALLERY_ARTWORKS[state.gallery.activeIndex];
        if (!art) return;
        const txt = `${art.title} (${art.ref})\n${art.karahanlica}\n“${art.turkce}”\n— Yusuf Has Hacib, Kutadgu Bilig`;
        copyTextToClipboard(txt);
      });
    }
  }

  // =========================================================================
  // MODÜL XII: DÎVÂN KARAR SİMÜLATÖRÜ
  // =========================================================================
  const DIVAN_PILLARS = [
    { key: 'adalet', label: 'Köni Törü (Adalet)', symbol: '☀', color: '#f59e0b' },
    { key: 'kut', label: 'Kut (Devlet İkbali)', symbol: '☾', color: '#38bdf8' },
    { key: 'akil', label: 'Ukuş (Akıl & Bilgi)', symbol: '✦', color: '#a78bfa' },
    { key: 'vicdan', label: 'Akıbet (Vicdan)', symbol: '⚖', color: '#34d399' }
  ];

  function loadDivanBest() {
    try {
      const raw = localStorage.getItem(DIVAN_BEST_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.score === 'number') return parsed;
    } catch (_) {
      // ignore storage errors
    }
    return null;
  }

  function saveDivanBest(score, title) {
    const prev = state.divan.best;
    if (!prev || score > prev.score) {
      state.divan.best = { score, title };
      try {
        localStorage.setItem(DIVAN_BEST_STORAGE_KEY, JSON.stringify(state.divan.best));
      } catch (_) {
        // ignore storage errors
      }
    }
    renderDivanBestBadge();
  }

  function renderDivanBestBadge() {
    const pill = document.getElementById('divan-best-pill');
    if (!pill) return;
    if (state.divan.best) {
      pill.textContent = `En İyi: %${state.divan.best.score} · ${state.divan.best.title}`;
      pill.classList.remove('hidden');
    } else {
      pill.classList.add('hidden');
    }
  }

  function recomputeDivanMeters() {
    const scenarios = state.data.senaryolar.items || [];
    const meters = { adalet: 50, kut: 50, akil: 50, vicdan: 50 };
    const history = [];
    scenarios.forEach((sc) => {
      const pickedId = state.divan.answers[sc.id];
      if (!pickedId) return;
      const chosen = (sc.choices || []).find((c) => c.id === pickedId);
      if (!chosen) return;
      Object.entries(chosen.impacts || {}).forEach(([k, delta]) => {
        if (k in meters) {
          meters[k] = Math.max(0, Math.min(100, meters[k] + Number(delta || 0)));
        }
      });
      history.push({ id: sc.id, order: sc.order, title: sc.title, choiceLabel: chosen.label, beyit_ref: sc.beyit_ref });
    });
    state.divan.meters = meters;
    state.divan.history = history;
  }

  function resetDivanSession() {
    state.divan.currentIndex = 0;
    state.divan.answers = {};
    state.divan.selectedChoiceId = null;
    state.divan.finished = false;
    recomputeDivanMeters();
    renderDivanModule();
  }

  function exportDivanReportMarkdown() {
    const m = state.divan.meters;
    const avg = Math.round((m.adalet + m.kut + m.akil + m.vicdan) / 4);
    const archetypes = state.data.senaryolar.archetypes || [];
    const arch = archetypes.find((a) => avg >= Number(a.min_score || 0)) || { title: 'Bilge Hükümdar', subtitle: '' };
    const lines = [
      '# Kutadgu Bilig — Dîvân Karar Simülatörü Karnesi',
      '',
      `- **Arketip:** ${arch.title} (${arch.subtitle || ''})`,
      `- **Genel Denge Skoru:** %${avg}`,
      `- **Köni Törü (Adalet):** %${m.adalet}`,
      `- **Kut (İkbal):** %${m.kut}`,
      `- **Ukuş (Akıl):** %${m.akil}`,
      `- **Akıbet (Vicdan):** %${m.vicdan}`,
      '',
      `## Karar Geçmişi (${state.divan.history.length} İkilem)`,
      ''
    ];
    state.divan.history.forEach((h, idx) => {
      lines.push(`${idx + 1}. **${h.title}** (${h.beyit_ref || ''}) — ${h.choiceLabel}`);
    });
    const blob = new Blob([lines.join('\n') + '\n'], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kutadgu-bilig-divan-karnesi.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Dîvân karnesi Markdown olarak indirildi ✓');
  }

  function renderDivanMeters() {
    const el = document.getElementById('divan-meters');
    if (!el) return;
    const m = state.divan.meters;
    const avg = Math.round((m.adalet + m.kut + m.akil + m.vicdan) / 4);
    el.innerHTML = DIVAN_PILLARS.map((p) => {
      const val = Math.max(0, Math.min(100, Number(m[p.key] ?? 50)));
      const tone = val >= 65 ? p.color : val >= 35 ? '#f59e0b' : '#ef4444';
      return `
        <div class="divan-meter-card card">
          <div class="divan-meter-head">
            <span><strong aria-hidden="true">${p.symbol}</strong> ${escapeHtml(p.label)}</span>
            <span class="divan-meter-val" style="color: ${tone};">%${val}</span>
          </div>
          <div class="health-bar-track">
            <div class="health-bar-fill" style="width: ${val}%; background: ${tone};"></div>
          </div>
        </div>
      `;
    }).join('') + `
      <div class="divan-meter-card divan-meter-overall card">
        <div class="divan-meter-head">
          <span><strong>❖</strong> Adalet Dairesi Dengesi</span>
          <span class="divan-meter-val">%${avg}</span>
        </div>
        <div class="health-bar-track">
          <div class="health-bar-fill" style="width: ${avg}%; background: var(--gold);"></div>
        </div>
      </div>
    `;
  }

  function formatImpactBadges(impacts) {
    if (!impacts || typeof impacts !== 'object') return '';
    const labels = { adalet: 'Törü', kut: 'Kut', akil: 'Ukuş', vicdan: 'Akıbet' };
    return Object.entries(impacts).map(([k, v]) => {
      const num = Number(v) || 0;
      const sign = num > 0 ? '+' : '';
      const cls = num > 0 ? 'badge-success' : num < 0 ? 'badge-warn' : '';
      return `<span class="badge ${cls}">${escapeHtml(labels[k] || k)} ${sign}${num}</span>`;
    }).join('');
  }

  function renderDivanStage() {
    const stage = document.getElementById('divan-stage');
    if (!stage) return;
    const scenarios = state.data.senaryolar.items || [];
    if (!scenarios.length) {
      stage.innerHTML = '<div class="empty-state">Dîvân karar senaryoları verisi bulunamadı.</div>';
      return;
    }

    if (state.divan.finished) {
      const m = state.divan.meters;
      const avg = Math.round((m.adalet + m.kut + m.akil + m.vicdan) / 4);
      const archetypes = state.data.senaryolar.archetypes || [];
      const arch = archetypes.find((a) => avg >= Number(a.min_score || 0)) || {
        title: 'Bilge Hükümdar',
        subtitle: 'Dîvân Oturumu Tamamlandı',
        summary: 'Tüm karar ikilemlerini tamamladınız.'
      };
      stage.innerHTML = `
        <article class="card-ornate divan-result">
          <span class="badge">Hükümdarlık Karnesi • Ortalama Denge %${avg}</span>
          <h3 class="divan-result-title">${escapeHtml(arch.title)}</h3>
          <p class="divan-result-sub">${escapeHtml(arch.subtitle || '')}</p>
          <p class="divan-result-summary">${escapeHtml(arch.summary || '')}</p>
          <div class="divan-history-list">
            <h4>Oturum Karar Özeti (${state.divan.history.length} İkilem)</h4>
            <ul>
              ${state.divan.history.map((h) => `
                <li>
                  <strong>${escapeHtml(h.title)}:</strong> ${escapeHtml(h.choiceLabel)}
                </li>
              `).join('')}
            </ul>
          </div>
          <div class="divan-actions">
            <button type="button" class="btn btn-outline" id="divan-export-md">Karneni İndir (.md)</button>
            <button type="button" class="btn btn-gold" id="divan-play-again">Yeniden Oturum Aç</button>
          </div>
        </article>
      `;
      return;
    }

    const idx = Math.max(0, Math.min(scenarios.length - 1, state.divan.currentIndex));
    const sc = scenarios[idx];
    const choices = sc.choices || [];
    const activeChoiceId = state.divan.answers[sc.id] || state.divan.selectedChoiceId || null;
    const chosen = activeChoiceId
      ? choices.find((c) => c.id === activeChoiceId)
      : null;

    stage.innerHTML = `
      <article class="card-ornate divan-card">
        <div class="divan-card-top">
          <div class="divan-badges">
            <span class="badge">İkilem ${idx + 1} / ${scenarios.length}</span>
            <span class="badge">${escapeHtml(sc.category || '')}</span>
            <span class="badge">${escapeHtml(sc.beyit_ref || '')}</span>
          </div>
          <div class="divan-step-nav">
            ${scenarios.map((s, sIdx) => `
              <button type="button" class="divan-dot ${sIdx === idx ? 'is-active' : ''} ${state.divan.answers[s.id] ? 'is-done' : ''}" data-divan-jump="${sIdx}" title="İkilem ${s.order}: ${escapeHtml(s.title)}" aria-label="İkilem ${s.order}">${s.order}</button>
            `).join('')}
          </div>
        </div>

        <h3 class="divan-title">${escapeHtml(sc.title)}</h3>

        <blockquote class="divan-epigraph">
          <p class="divan-kar">${escapeHtml(sc.karahanlica_quote || '')}</p>
          <p class="divan-tr">“${escapeHtml(sc.turkce_quote || '')}”</p>
        </blockquote>

        <p class="divan-context">${escapeHtml(sc.context || '')}</p>

        <div class="divan-choices">
          ${choices.map((ch, cIdx) => {
            const letter = ['A', 'B', 'C', 'D'][cIdx] || String(cIdx + 1);
            const isPicked = chosen && chosen.id === ch.id;
            return `
              <button type="button" class="divan-choice-btn ${isPicked ? 'is-picked' : ''}" data-divan-choice="${escapeHtml(ch.id)}" ${chosen ? 'disabled' : ''}>
                <span class="divan-choice-letter">${letter}</span>
                <span class="divan-choice-text">${escapeHtml(ch.label)}</span>
              </button>
            `;
          }).join('')}
        </div>

        ${chosen ? `
          <div class="divan-verdict">
            <div class="divan-verdict-head">
              <h4>Meclis Sonucu &amp; Yusuf Has Hacib'in Hükmü</h4>
              <div class="divan-impact-row">${formatImpactBadges(chosen.impacts)}</div>
            </div>
            <p><strong>Sonuç:</strong> ${escapeHtml(chosen.outcome || '')}</p>
            <p class="divan-verdict-note"><strong>Kutadgu Bilig Hükmü:</strong> ${escapeHtml(chosen.kutadgu_verdict || '')}</p>
            <div class="divan-actions">
              <button type="button" class="btn btn-gold" id="divan-next-btn">
                ${idx + 1 < scenarios.length ? 'Sonraki İkileme Geç →' : 'Hükümdarlık Karnesini Gör →'}
              </button>
            </div>
          </div>
        ` : ''}
      </article>
    `;
  }

  function renderDivanModule() {
    renderDivanMeters();
    renderDivanStage();
  }

  function initDivanModule() {
    state.divan.best = loadDivanBest();
    renderDivanBestBadge();
    recomputeDivanMeters();
    renderDivanModule();
    const restartBtn = document.getElementById('divan-restart-btn');
    if (restartBtn && !restartBtn.dataset.bound) {
      restartBtn.dataset.bound = '1';
      restartBtn.addEventListener('click', () => {
        resetDivanSession();
        showToast('Yeni Dîvân oturumu başlatıldı ✓');
      });
    }
    const stage = document.getElementById('divan-stage');
    if (stage && !stage.dataset.bound) {
      stage.dataset.bound = '1';
      stage.addEventListener('click', (e) => {
        const jumpBtn = e.target.closest('[data-divan-jump]');
        if (jumpBtn) {
          const scenarios = state.data.senaryolar.items || [];
          state.divan.finished = false;
          state.divan.currentIndex = Number(jumpBtn.dataset.divanJump);
          const sc = scenarios[state.divan.currentIndex];
          state.divan.selectedChoiceId = sc ? (state.divan.answers[sc.id] || null) : null;
          renderDivanModule();
          return;
        }
        const choiceBtn = e.target.closest('[data-divan-choice]');
        if (choiceBtn) {
          const scenarios = state.data.senaryolar.items || [];
          const sc = scenarios[state.divan.currentIndex];
          if (!sc || state.divan.answers[sc.id]) return;
          const chosen = (sc.choices || []).find((c) => c.id === choiceBtn.dataset.divanChoice);
          if (!chosen) return;
          state.divan.answers[sc.id] = chosen.id;
          state.divan.selectedChoiceId = chosen.id;
          recomputeDivanMeters();
          renderDivanModule();
          return;
        }
        if (e.target.id === 'divan-next-btn') {
          const scenarios = state.data.senaryolar.items || [];
          if (state.divan.currentIndex + 1 < scenarios.length) {
            state.divan.currentIndex += 1;
            const nextSc = scenarios[state.divan.currentIndex];
            state.divan.selectedChoiceId = nextSc ? (state.divan.answers[nextSc.id] || null) : null;
          } else {
            state.divan.finished = true;
            const m = state.divan.meters;
            const avg = Math.round((m.adalet + m.kut + m.akil + m.vicdan) / 4);
            const archetypes = state.data.senaryolar.archetypes || [];
            const arch = archetypes.find((a) => avg >= Number(a.min_score || 0)) || { title: 'Bilge Hükümdar' };
            saveDivanBest(avg, arch.title);
          }
          renderDivanModule();
          return;
        }
        if (e.target.id === 'divan-export-md') {
          exportDivanReportMarkdown();
          return;
        }
        if (e.target.id === 'divan-play-again') {
          resetDivanSession();
        }
      });
    }
  }

  // =========================================================================
  // MODÜL XIII: MEDENİYETLER & KAVRAM TAKIMYILDIZI
  // =========================================================================
  const GRAPH_GROUP_COLORS = {
    hukuk: '#f59e0b',
    devlet: '#38bdf8',
    akil: '#60a5fa',
    ahlak: '#34d399'
  };
  const GRAPH_REL_META = {
    destekler: { label: 'Destekler', color: '#34d399', dash: '' },
    kosuludur: { label: 'Koşuludur', color: '#f59e0b', dash: '' },
    karsitidir: { label: 'Karşıtıdır', color: '#ef4444', dash: '6,4' },
    temsil_eder: { label: 'Temsil Eder', color: '#c084fc', dash: '3,3' }
  };

  function getCmpThinkers() {
    const thinkers = state.data.karsilastirma.thinkers || [];
    const ref = thinkers.find((t) => t.is_reference) || thinkers[0] || null;
    const others = thinkers.filter((t) => !ref || t.id !== ref.id);
    const active = others.find((t) => t.id === state.karsilastirma.activeThinkerId) || others[0] || ref;
    return { ref, others, active };
  }

  function renderComparePills() {
    const el = document.getElementById('cmp-thinker-pills');
    if (!el) return;
    const { others, active } = getCmpThinkers();
    el.innerHTML = others.map((th) => `
      <button type="button" class="pill-btn ${active && active.id === th.id ? 'is-active' : ''}" data-cmp-thinker="${escapeHtml(th.id)}">
        ${escapeHtml(th.name)} <span class="muted-small">(${escapeHtml(th.year)})</span>
      </button>
    `).join('');
  }

  function buildRadarPolygon(axes, scores, cx, cy, radius) {
    return axes.map((ax, i) => {
      const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
      const v = Math.max(0, Math.min(100, Number(scores?.[ax.id] ?? 0))) / 100;
      const x = cx + Math.cos(angle) * radius * v;
      const y = cy + Math.sin(angle) * radius * v;
      return { x, y, v, val: Number(scores?.[ax.id] ?? 0) };
    });
  }

  function renderCompareRadar(ref, active) {
    const wrap = document.getElementById('cmp-radar-wrap');
    if (!wrap) return;
    const axes = state.data.karsilastirma.axes || [];
    if (!ref || !active || !axes.length) {
      wrap.innerHTML = '<div class="empty-state">Karşılaştırma verisi yüklenemedi.</div>';
      return;
    }

    const size = 380;
    const cx = size / 2;
    const cy = size / 2;
    const r = 122;

    const rings = [0.25, 0.5, 0.75, 1].map((frac) => {
      const pts = axes.map((_, i) => {
        const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
        return `${(cx + Math.cos(angle) * r * frac).toFixed(1)},${(cy + Math.sin(angle) * r * frac).toFixed(1)}`;
      }).join(' ');
      return `<polygon points="${pts}" class="radar-ring" />`;
    }).join('');

    const spokes = axes.map((ax, i) => {
      const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
      const x2 = cx + Math.cos(angle) * r;
      const y2 = cy + Math.sin(angle) * r;
      const lx = cx + Math.cos(angle) * (r + 32);
      const ly = cy + Math.sin(angle) * (r + 28);
      return `
        <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="radar-spoke" />
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="middle" class="radar-label">${escapeHtml(ax.short_label || ax.label)}</text>
      `;
    }).join('');

    const refPts = buildRadarPolygon(axes, ref.scores, cx, cy, r);
    const actPts = buildRadarPolygon(axes, active.scores, cx, cy, r);
    const toStr = (arr) => arr.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

    wrap.innerHTML = `
      <svg viewBox="0 0 ${size} ${size}" class="cmp-radar-svg" role="img" aria-label="${escapeHtml(ref.name)} ve ${escapeHtml(active.name)} karşılaştırmalı radar grafiği">
        ${rings}
        ${spokes}
        <polygon points="${toStr(refPts)}" class="radar-poly-ref" />
        <polygon points="${toStr(actPts)}" class="radar-poly-act" />
        ${refPts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" class="radar-dot-ref" />`).join('')}
        ${actPts.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" class="radar-dot-act" />`).join('')}
      </svg>
      <div class="cmp-radar-legend">
        <span><i class="legend-swatch swatch-ref"></i> ${escapeHtml(ref.name)} (${escapeHtml(ref.year)})</span>
        <span><i class="legend-swatch swatch-act"></i> ${escapeHtml(active.name)} (${escapeHtml(active.year)})</span>
      </div>
      <table class="cmp-axis-table">
        <thead>
          <tr><th>Eksen</th><th>${escapeHtml(ref.name.split(' ')[0])}</th><th>${escapeHtml(active.name.split(' ')[0])}</th><th>Fark</th></tr>
        </thead>
        <tbody>
          ${axes.map((ax) => {
            const rv = Number(ref.scores?.[ax.id] ?? 0);
            const av = Number(active.scores?.[ax.id] ?? 0);
            const diff = av - rv;
            const cls = diff > 0 ? 'diff-pos' : diff < 0 ? 'diff-neg' : '';
            return `<tr>
              <td title="${escapeHtml(ax.description || '')}">${escapeHtml(ax.short_label || ax.label)}</td>
              <td><strong>${rv}</strong></td>
              <td><strong>${av}</strong></td>
              <td class="${cls}">${diff > 0 ? '+' : ''}${diff}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    `;
  }

  function renderCompareDetail(ref, active) {
    const stage = document.getElementById('cmp-detail-stage');
    if (!stage) return;
    if (!active) {
      stage.innerHTML = '';
      return;
    }
    stage.innerHTML = `
      <article class="card-ornate cmp-detail-card">
        <div class="cmp-card-head">
          <div>
            <span class="badge">${escapeHtml(active.era)} • ${escapeHtml(active.region)}</span>
            <h3>${escapeHtml(active.name)} — <em>${escapeHtml(active.work)}</em></h3>
            <p class="muted-small">${escapeHtml(active.tradition)}</p>
          </div>
          <span class="badge badge-gold">${escapeHtml(active.year)}</span>
        </div>

        <blockquote class="cmp-quote">“${escapeHtml(active.signature_quote || '')}”</blockquote>

        <div class="cmp-meta-grid">
          <div class="cmp-meta-box">
            <h4>Temel İdeal</h4>
            <p>${escapeHtml(active.core_ideal || '')}</p>
          </div>
          <div class="cmp-meta-box">
            <h4>Meşruiyet Kaynağı</h4>
            <p>${escapeHtml(active.legitimacy_source || '')}</p>
          </div>
          <div class="cmp-meta-box">
            <h4>Yönetici Modeli</h4>
            <p>${escapeHtml(active.ruler_model || '')}</p>
          </div>
          <div class="cmp-meta-box">
            <h4>Hukuk &amp; Adalet Dairesi</h4>
            <p>${escapeHtml(active.justice_circle_relation || '')}</p>
          </div>
        </div>

        <div class="cmp-split-grid">
          <div class="cmp-box cmp-box-parallel">
            <h4>Kutadgu Bilig ile Paralellikler</h4>
            <ul>${(active.kutadgu_parallels || []).map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
          </div>
          <div class="cmp-box cmp-box-contrast">
            <h4>Temel Ayrışmalar</h4>
            <ul>${(active.kutadgu_contrasts || []).map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
          </div>
        </div>

        <div class="cmp-chip-row">
          <span class="muted-small">İlgili Bablar:</span>
          ${(active.related_babs || []).map((bNo) => `<button type="button" class="chip-btn" data-cmp-bab="${bNo}">Bab ${bNo}</button>`).join('')}
          <span class="muted-small" style="margin-left: 0.4rem;">Kavramlar:</span>
          ${(active.related_concepts || []).map((c) => `<button type="button" class="chip-btn" data-cmp-concept="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}
        </div>
      </article>
    `;
  }

  function renderConceptGraph() {
    const wrap = document.getElementById('concept-graph-svg-wrap');
    if (!wrap) return;
    const nodes = state.data.karsilastirma.concept_nodes || [];
    const allLinks = state.data.karsilastirma.concept_links || [];
    if (!nodes.length) {
      wrap.innerHTML = '<div class="empty-state">Kavram ağı verisi yüklenemedi.</div>';
      return;
    }

    const relFilter = state.karsilastirma.graphRelFilter || 'all';
    const links = relFilter === 'all' ? allLinks : allLinks.filter((l) => l.relation === relFilter);
    const selectedId = state.karsilastirma.selectedNodeId || nodes[0].id;
    const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));

    const neighborIds = new Set([selectedId]);
    links.forEach((l) => {
      if (l.source === selectedId) neighborIds.add(l.target);
      if (l.target === selectedId) neighborIds.add(l.source);
    });

    const edgesSvg = links.map((l) => {
      const a = nodeMap[l.source];
      const b = nodeMap[l.target];
      if (!a || !b) return '';
      const meta = GRAPH_REL_META[l.relation] || { color: '#94a3b8', dash: '' };
      const isHot = l.source === selectedId || l.target === selectedId;
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${meta.color}" stroke-dasharray="${meta.dash}" class="graph-edge ${isHot ? 'is-hot' : 'is-dimmed'}" />`;
    }).join('');

    const nodesSvg = nodes.map((n) => {
      const fill = GRAPH_GROUP_COLORS[n.group] || '#d4af37';
      const isSel = n.id === selectedId;
      const isNeighbor = neighborIds.has(n.id);
      const r = isSel ? 26 : 20;
      return `
        <g class="graph-node ${isSel ? 'is-selected' : isNeighbor ? 'is-neighbor' : 'is-dimmed'}" data-graph-node="${escapeHtml(n.id)}" tabindex="0" role="button" aria-label="${escapeHtml(n.label)} kavramı">
          <circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${fill}" fill-opacity="${isSel ? '0.32' : '0.18'}" stroke="${fill}" stroke-width="${isSel ? 3 : 1.8}" />
          <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" class="graph-node-label">${escapeHtml(n.label)}</text>
        </g>
      `;
    }).join('');

    wrap.innerHTML = `
      <svg viewBox="0 0 760 448" class="concept-graph-svg" role="img" aria-label="Kutadgu Bilig etkileşimli kavram ağı">
        ${edgesSvg}
        ${nodesSvg}
      </svg>
    `;
  }

  function renderConceptInspector() {
    const el = document.getElementById('concept-graph-inspector');
    if (!el) return;
    const nodes = state.data.karsilastirma.concept_nodes || [];
    const allLinks = state.data.karsilastirma.concept_links || [];
    if (!nodes.length) {
      el.innerHTML = '<div class="empty-state">Veri yok.</div>';
      return;
    }
    const node = nodes.find((n) => n.id === state.karsilastirma.selectedNodeId) || nodes[0];
    const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
    const connected = allLinks.filter((l) => l.source === node.id || l.target === node.id);

    el.innerHTML = `
      <span class="badge">${escapeHtml(node.group.toUpperCase())}</span>
      <h3 class="graph-ins-title">${escapeHtml(node.label)}</h3>
      <p class="graph-ins-sub">${escapeHtml(node.turkce)}</p>
      <div class="graph-ins-actions">
        <button type="button" class="btn btn-gold btn-sm" id="graph-open-kavram" data-term="${escapeHtml(node.term_ref || node.label)}">Sözlükte Aç</button>
        <button type="button" class="btn btn-outline btn-sm" id="graph-search-beyit" data-term="${escapeHtml(node.term_ref || node.label)}">Beyitlerde Ara</button>
      </div>
      <div class="graph-conn-list">
        <h4>Doğrudan Bağlantılar (${connected.length})</h4>
        ${connected.map((l) => {
          const otherId = l.source === node.id ? l.target : l.source;
          const other = nodeMap[otherId];
          const rel = GRAPH_REL_META[l.relation] || { label: l.relation, color: '#94a3b8' };
          const dir = l.source === node.id ? '→' : '←';
          return `
            <button type="button" class="graph-conn-item" data-graph-jump="${escapeHtml(otherId)}">
              <div class="graph-conn-head">
                <strong>${dir} ${escapeHtml(other ? other.label : otherId)}</strong>
                <span class="badge" style="border-color: ${rel.color}; color: ${rel.color};">${escapeHtml(rel.label)}: ${escapeHtml(l.label)}</span>
              </div>
              <p class="muted-small">${escapeHtml(l.note || '')}</p>
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderKarsilastirmaModule() {
    const { ref, active } = getCmpThinkers();
    renderComparePills();
    renderCompareRadar(ref, active);
    renderCompareDetail(ref, active);
    renderConceptGraph();
    renderConceptInspector();
  }

  function initKarsilastirmaModule() {
    renderKarsilastirmaModule();

    const pills = document.getElementById('cmp-thinker-pills');
    if (pills && !pills.dataset.bound) {
      pills.dataset.bound = '1';
      pills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cmp-thinker]');
        if (!btn) return;
        state.karsilastirma.activeThinkerId = btn.dataset.cmpThinker;
        const { ref, active } = getCmpThinkers();
        renderComparePills();
        renderCompareRadar(ref, active);
        renderCompareDetail(ref, active);
      });
    }

    const detail = document.getElementById('cmp-detail-stage');
    if (detail && !detail.dataset.bound) {
      detail.dataset.bound = '1';
      detail.addEventListener('click', (e) => {
        const babBtn = e.target.closest('[data-cmp-bab]');
        if (babBtn) {
          state.babFilters = { query: babBtn.dataset.cmpBab, actId: 'all' };
          const bs = document.getElementById('bab-search');
          if (bs) bs.value = babBtn.dataset.cmpBab;
          renderBabActs();
          renderBabGrid();
          switchTab('bablar');
          return;
        }
        const conBtn = e.target.closest('[data-cmp-concept]');
        if (conBtn) jumpToKavram(conBtn.dataset.cmpConcept);
      });
    }

    const relBar = document.getElementById('graph-rel-filters');
    if (relBar && !relBar.dataset.bound) {
      relBar.dataset.bound = '1';
      relBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-graph-rel]');
        if (!btn) return;
        state.karsilastirma.graphRelFilter = btn.dataset.graphRel || 'all';
        relBar.querySelectorAll('[data-graph-rel]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderConceptGraph();
      });
    }

    const graphWrap = document.getElementById('concept-graph-svg-wrap');
    if (graphWrap && !graphWrap.dataset.bound) {
      graphWrap.dataset.bound = '1';
      graphWrap.addEventListener('click', (e) => {
        const g = e.target.closest('[data-graph-node]');
        if (!g) return;
        state.karsilastirma.selectedNodeId = g.dataset.graphNode;
        renderConceptGraph();
        renderConceptInspector();
      });
      graphWrap.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const g = e.target.closest('[data-graph-node]');
        if (!g) return;
        e.preventDefault();
        state.karsilastirma.selectedNodeId = g.dataset.graphNode;
        renderConceptGraph();
        renderConceptInspector();
      });
    }

    const ins = document.getElementById('concept-graph-inspector');
    if (ins && !ins.dataset.bound) {
      ins.dataset.bound = '1';
      ins.addEventListener('click', (e) => {
        const jump = e.target.closest('[data-graph-jump]');
        if (jump) {
          state.karsilastirma.selectedNodeId = jump.dataset.graphJump;
          renderConceptGraph();
          renderConceptInspector();
          return;
        }
        if (e.target.id === 'graph-open-kavram') {
          jumpToKavram(e.target.dataset.term || '');
          return;
        }
        if (e.target.id === 'graph-search-beyit') {
          state.beyitFilters = { query: e.target.dataset.term || '', category: 'all', speaker: 'all', viewMode: state.beyitFilters.viewMode, babFilter: null, onlyFavs: false };
          state.beyitVisibleCount = PAGE_SIZE;
          syncBeyitFilterControls();
          renderBeyitGrid();
          switchTab('beyitler');
        }
      });
    }
  }

  // =========================================================================
  // Klavye Kısayolları
  // =========================================================================
  function initKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
      if (state.gallery.isOpen) {
        if (e.key === 'Escape') {
          closeLightbox();
          return;
        }
        if (e.key === 'ArrowLeft') {
          state.gallery.activeIndex = (state.gallery.activeIndex - 1 + GALLERY_ARTWORKS.length) % GALLERY_ARTWORKS.length;
          updateLightboxContent();
          return;
        }
        if (e.key === 'ArrowRight') {
          state.gallery.activeIndex = (state.gallery.activeIndex + 1) % GALLERY_ARTWORKS.length;
          updateLightboxContent();
          return;
        }
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (state.cmdPalette.isOpen) closeCmdPalette();
        else openCmdPalette();
        return;
      }

      if (state.cmdPalette.isOpen) {
        if (e.key === 'Escape') closeCmdPalette();
        return;
      }

      const tag = (document.activeElement?.tagName || '').toLowerCase();
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'Escape' && isTyping) {
        document.activeElement.blur();
        return;
      }

      if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '/') {
        const searchMap = {
          beyitler: 'beyit-search',
          kavramlar: 'kavram-search',
          bablar: 'bab-search',
          analitik: 'aruz-input',
          teskilat: 'makam-search',
          kozmoloji: 'kozmo-search',
          literatur: 'lit-search'
        };
        const targetId = searchMap[state.activeTab];
        const el = targetId ? document.getElementById(targetId) : null;
        if (el) {
          e.preventDefault();
          el.focus();
        }
        return;
      }

      if (e.key === 't' || e.key === 'T') {
        const toggleBtn = document.getElementById('theme-toggle');
        if (toggleBtn) toggleBtn.click();
        return;
      }

      if (e.key === '0' && VALID_TABS.length >= 10) {
        switchTab(VALID_TABS[9]);
        return;
      }
      if (e.key === '-' && VALID_TABS.length >= 11) {
        switchTab(VALID_TABS[10]);
        return;
      }
      if (e.key === '=' && VALID_TABS.length >= 12) {
        switchTab(VALID_TABS[11]);
        return;
      }
      if (e.key === '[' && VALID_TABS.length >= 13) {
        switchTab(VALID_TABS[12]);
        return;
      }

      const num = Number(e.key);
      if (num >= 1 && num <= Math.min(9, VALID_TABS.length)) {
        switchTab(VALID_TABS[num - 1]);
      }
    });
  }

  // =========================================================================
  // Başlatma
  // =========================================================================
  function init() {
    loadFavorites();
    loadQuizStats();
    initTheme();
    initTabs();
    initQuizEvents();
    initCommandPalette();
    initKeyboardShortcuts();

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

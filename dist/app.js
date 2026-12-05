(function () {
  'use strict';

  // ---------------------------------------------------------------------------
  // Settings
  // ---------------------------------------------------------------------------
  const EVENTS_URL = './data/events.json?v=20261205-1';
  const DEFAULT_CENTER = { lat: 35.6812, lng: 139.7671, label: '東京駅' };
  const DEFAULT_RADIUS_KM = 10;
  const MAX_RADIUS_KM = 100;
  const PAGE_SIZE = 60;
  const GEOCODE_ENDPOINT = 'https://nominatim.openstreetmap.org/search';
  const GEOCODE_TIMEOUT_MS = 10000;
  const PREFS_KEY = 'live-radar.prefs.v1';
  const DOW = ['日', '月', '火', '水', '木', '金', '土'];
  const JST_OFFSET_MS = 9 * 3600 * 1000;

  // Footer visitor counter: each browser is counted once per day with the Abacus counting API.
  const VISITOR_API = 'https://abacus.jasoncameron.dev';
  const VISITOR_COUNTER = 'live-hisator-notebook/visitors';
  const VISITOR_COUNT_OFFSET = 0;
  const VISITOR_DAY_KEY = 'live-radar.visitor-day.v1';

  const CATEGORY_ORDER = [
    'ロック・バンド',
    'J-POP・ポップス',
    'アイドル',
    'フェス・対バン',
    'ジャズ・アコースティック',
    'クラシック',
    'お笑い・ステージ',
  ];

  // All 47 Japanese prefectures (including e+ regional slug for deep-linking)
  const PREFECTURES = Object.freeze([
    { short: '北海道', full: '北海道', slug: 'hokkaido', eplus: 'hokkaido-tohoku/hokkaido', lat: 43.0686, lng: 141.3508 },
    { short: '青森', full: '青森県', slug: 'aomori', eplus: 'hokkaido-tohoku/aomori', lat: 40.8244, lng: 140.7400 },
    { short: '岩手', full: '岩手県', slug: 'iwate', eplus: 'hokkaido-tohoku/iwate', lat: 39.7020, lng: 141.1545 },
    { short: '宮城', full: '宮城県', slug: 'miyagi', eplus: 'hokkaido-tohoku/miyagi', lat: 38.2601, lng: 140.8824 },
    { short: '秋田', full: '秋田県', slug: 'akita', eplus: 'hokkaido-tohoku/akita', lat: 39.7186, lng: 140.1024 },
    { short: '山形', full: '山形県', slug: 'yamagata', eplus: 'hokkaido-tohoku/yamagata', lat: 38.2486, lng: 140.3275 },
    { short: '福島', full: '福島県', slug: 'fukushima', eplus: 'hokkaido-tohoku/fukushima', lat: 37.7542, lng: 140.4592 },
    { short: '茨城', full: '茨城県', slug: 'ibaraki', eplus: 'kanto/ibaraki', lat: 36.3708, lng: 140.4760 },
    { short: '栃木', full: '栃木県', slug: 'tochigi', eplus: 'kanto/tochigi', lat: 36.5590, lng: 139.8984 },
    { short: '群馬', full: '群馬県', slug: 'gunma', eplus: 'kanto/gunma', lat: 36.3229, lng: 139.0129 },
    { short: '埼玉', full: '埼玉県', slug: 'saitama', eplus: 'kanto/saitama', lat: 35.9063, lng: 139.6240 },
    { short: '千葉', full: '千葉県', slug: 'chiba', eplus: 'kanto/chiba', lat: 35.6131, lng: 140.1134 },
    { short: '東京', full: '東京都', slug: 'tokyo', eplus: 'kanto/tokyo', lat: 35.6812, lng: 139.7671 },
    { short: '神奈川', full: '神奈川県', slug: 'kanagawa', eplus: 'kanto/kanagawa', lat: 35.4658, lng: 139.6223 },
    { short: '新潟', full: '新潟県', slug: 'niigata', eplus: 'kanto/niigata', lat: 37.9122, lng: 139.0616 },
    { short: '富山', full: '富山県', slug: 'toyama', eplus: 'chubu/toyama', lat: 36.7016, lng: 137.2133 },
    { short: '石川', full: '石川県', slug: 'ishikawa', eplus: 'chubu/ishikawa', lat: 36.5781, lng: 136.6480 },
    { short: '福井', full: '福井県', slug: 'fukui', eplus: 'chubu/fukui', lat: 36.0619, lng: 136.2235 },
    { short: '山梨', full: '山梨県', slug: 'yamanashi', eplus: 'kanto/yamanashi', lat: 35.6672, lng: 138.5689 },
    { short: '長野', full: '長野県', slug: 'nagano', eplus: 'kanto/nagano', lat: 36.6431, lng: 138.1887 },
    { short: '岐阜', full: '岐阜県', slug: 'gifu', eplus: 'chubu/gifu', lat: 35.4095, lng: 136.7566 },
    { short: '静岡', full: '静岡県', slug: 'shizuoka', eplus: 'chubu/shizuoka', lat: 34.9717, lng: 138.3891 },
    { short: '愛知', full: '愛知県', slug: 'aichi', eplus: 'chubu/aichi', lat: 35.1709, lng: 136.8815 },
    { short: '三重', full: '三重県', slug: 'mie', eplus: 'chubu/mie', lat: 34.7341, lng: 136.5105 },
    { short: '滋賀', full: '滋賀県', slug: 'shiga', eplus: 'kansai/shiga', lat: 35.0226, lng: 135.9612 },
    { short: '京都', full: '京都府', slug: 'kyoto', eplus: 'kansai/kyoto', lat: 35.0037, lng: 135.7595 },
    { short: '大阪', full: '大阪府', slug: 'osaka', eplus: 'kansai/osaka', lat: 34.7025, lng: 135.4959 },
    { short: '兵庫', full: '兵庫県', slug: 'hyogo', eplus: 'kansai/hyogo', lat: 34.6933, lng: 135.1955 },
    { short: '奈良', full: '奈良県', slug: 'nara', eplus: 'kansai/nara', lat: 34.6808, lng: 135.8194 },
    { short: '和歌山', full: '和歌山県', slug: 'wakayama', eplus: 'kansai/wakayama', lat: 34.2323, lng: 135.1917 },
    { short: '鳥取', full: '鳥取県', slug: 'tottori', eplus: 'chugoku-shikoku/tottori', lat: 35.4938, lng: 134.2260 },
    { short: '島根', full: '島根県', slug: 'shimane', eplus: 'chugoku-shikoku/shimane', lat: 35.4641, lng: 133.0637 },
    { short: '岡山', full: '岡山県', slug: 'okayama', eplus: 'chugoku-shikoku/okayama', lat: 34.6665, lng: 133.9185 },
    { short: '広島', full: '広島県', slug: 'hiroshima', eplus: 'chugoku-shikoku/hiroshima', lat: 34.3946, lng: 132.4573 },
    { short: '山口', full: '山口県', slug: 'yamaguchi', eplus: 'chugoku-shikoku/yamaguchi', lat: 34.1731, lng: 131.4807 },
    { short: '徳島', full: '徳島県', slug: 'tokushima', eplus: 'chugoku-shikoku/tokushima', lat: 34.0746, lng: 134.5514 },
    { short: '香川', full: '香川県', slug: 'kagawa', eplus: 'chugoku-shikoku/kagawa', lat: 34.3507, lng: 134.0466 },
    { short: '愛媛', full: '愛媛県', slug: 'ehime', eplus: 'chugoku-shikoku/ehime', lat: 33.8400, lng: 132.7515 },
    { short: '高知', full: '高知県', slug: 'kochi', eplus: 'chugoku-shikoku/kochi', lat: 33.5670, lng: 133.5435 },
    { short: '福岡', full: '福岡県', slug: 'fukuoka', eplus: 'kyushu-okinawa/fukuoka', lat: 33.5902, lng: 130.4017 },
    { short: '佐賀', full: '佐賀県', slug: 'saga', eplus: 'kyushu-okinawa/saga', lat: 33.2643, lng: 130.2974 },
    { short: '長崎', full: '長崎県', slug: 'nagasaki', eplus: 'kyushu-okinawa/nagasaki', lat: 32.7525, lng: 129.8705 },
    { short: '熊本', full: '熊本県', slug: 'kumamoto', eplus: 'kyushu-okinawa/kumamoto', lat: 32.8025, lng: 130.7079 },
    { short: '大分', full: '大分県', slug: 'oita', eplus: 'kyushu-okinawa/oita', lat: 33.2327, lng: 131.6067 },
    { short: '宮崎', full: '宮崎県', slug: 'miyazaki', eplus: 'kyushu-okinawa/miyazaki', lat: 31.9158, lng: 131.4317 },
    { short: '鹿児島', full: '鹿児島県', slug: 'kagoshima', eplus: 'kyushu-okinawa/kagoshima', lat: 31.5838, lng: 130.5416 },
    { short: '沖縄', full: '沖縄県', slug: 'okinawa', eplus: 'kyushu-okinawa/okinawa', lat: 26.2145, lng: 127.6792 },
  ]);

  const PREF_BY_SHORT = Object.fromEntries(PREFECTURES.map(function (p) { return [p.short, p]; }));

  // 18 Japanese live music & concert sources (12 live-aggregated + 6 external portals)
  const EVENT_SOURCES = Object.freeze([
    {
      id: 'zepp',
      name: 'Zepp',
      desc: '全国6都市9会場（札幌・東京3館・横浜・名古屋・大阪2館・福岡）の公式スケジュール',
      aggregated: true,
      urlFor: function () { return 'https://www.zepp.co.jp/'; },
    },
    {
      id: 'diskgarage',
      name: 'DISK GARAGE',
      desc: '首都圏（東京・神奈川・埼玉・千葉ほか）最大級のコンサートプロモーター公演カレンダー',
      aggregated: true,
      urlFor: function () { return 'https://diskgarage.com/artist/date'; },
    },
    {
      id: 'sundayfolk',
      name: 'SUNDAY FOLK',
      desc: '東海エリア（名古屋・愛知・静岡・岐阜・三重）のライブ・コンサート公演情報',
      aggregated: true,
      urlFor: function () { return 'https://www.sundayfolk.com/calendar/'; },
    },
    {
      id: 'soundc',
      name: 'SOUND CREATOR',
      desc: '関西（大阪・京都・兵庫・滋賀・奈良・和歌山）のドームからライブハウスまでの公演一覧',
      aggregated: true,
      urlFor: function () { return 'https://www.sound-c.co.jp/schedule/'; },
    },
    {
      id: 'shimizu',
      name: '清水音泉',
      desc: '大阪・京都・神戸のロックバンド・ライブハウス公演に強い関西プロモーター',
      aggregated: true,
      urlFor: function () { return 'https://www.shimizuonsen.com/schedule/'; },
    },
    {
      id: 'kyodo_west',
      name: 'キョードー西日本',
      desc: '九州・沖縄（福岡・熊本・大分・長崎・鹿児島・宮崎・佐賀・沖縄）の公式スケジュール',
      aggregated: true,
      urlFor: function () { return 'https://www.kyodo-west.co.jp/schedule.php'; },
    },
    {
      id: 'kyodo_tohoku',
      name: 'キョードー東北',
      desc: '東北6県（宮城・青森・岩手・秋田・山形・福島）のコンサート・ライブ公演情報',
      aggregated: true,
      urlFor: function () { return 'https://www.kyodo-tohoku.com/schedule/'; },
    },
    {
      id: 'kyodo_hokuriku',
      name: 'キョードー北陸',
      desc: '新潟・長野・富山・石川・福井のライブ・ホールツアー公演スケジュール',
      aggregated: true,
      urlFor: function () { return 'https://www.kyodo-hokuriku.co.jp/schedule/'; },
    },
    {
      id: 'mountalive',
      name: 'Mount Alive',
      desc: '北海道（札幌・旭川・函館・帯広ほか）のライブハウス＆ホール公演スケジュール',
      aggregated: true,
      urlFor: function () { return 'https://www.mountalive.com/schedule/'; },
    },
    {
      id: 'duke',
      name: 'DUKE',
      desc: '四国4県（香川・愛媛・徳島・高知）のコンサート・ライブ公演チケット情報',
      aggregated: true,
      urlFor: function () { return 'https://www.duke.co.jp/tickets/'; },
    },
    {
      id: 'candy',
      name: 'キャンディープロモーション',
      desc: '中国地方（広島・岡山・山口・鳥取・島根）のライブ・コンサート公演情報',
      aggregated: true,
      urlFor: function () { return 'https://www.candy-p.com/web.php?menu=performance'; },
    },
    {
      id: 'tiget',
      name: 'TIGET',
      desc: '全国47都道府県のライブハウス・インディーズ・アイドル・クラシック・お笑いライブ',
      aggregated: true,
      urlFor: function () { return 'https://tiget.net/events?categories=1&sort=play_date'; },
    },
    {
      id: 'eplus',
      name: 'イープラス (e+)',
      desc: '国内最大級のライブ・コンサート・フェス・ライブハウス公演チケット情報',
      aggregated: false,
      urlFor: function (pref) {
        return pref ? 'https://eplus.jp/sf/live/' + pref.eplus : 'https://eplus.jp/sf/live';
      },
    },
    {
      id: 'pia',
      name: 'チケットぴあ',
      desc: 'J-POP・ロック・アイドル・洋楽来日・クラシックまで網羅する大手プレイガイド',
      aggregated: false,
      urlFor: function () { return 'https://t.pia.jp/music/'; },
    },
    {
      id: 'ltike',
      name: 'ローチケ',
      desc: 'ローソンチケットのコンサート・全国ツアー・音楽フェス検索',
      aggregated: false,
      urlFor: function () { return 'https://l-tike.com/concert/'; },
    },
    {
      id: 'livepocket',
      name: 'LivePocket',
      desc: 'ライブハウス公演・対バン・インディーズ・アイドルイベントの電子チケット検索',
      aggregated: false,
      urlFor: function (pref) {
        return pref
          ? 'https://livepocket.jp/event/search?word=' + encodeURIComponent(pref.short)
          : 'https://livepocket.jp/event/search';
      },
    },
    {
      id: 'livefans',
      name: 'LiveFans',
      desc: '全国のライブ・コンサートの公演スケジュールとセットリスト情報',
      aggregated: false,
      urlFor: function () { return 'https://www.livefans.jp/'; },
    },
    {
      id: 'peatix',
      name: 'Peatix',
      desc: '地域のジャズ・アコースティック・ミニライブ・音楽コミュニティイベント検索',
      aggregated: false,
      urlFor: function (pref) {
        const q = pref ? 'ライブ ' + pref.short : 'ライブ 音楽';
        return 'https://peatix.com/search?q=' + encodeURIComponent(q);
      },
    },
  ]);

  const SOURCE_BY_ID = Object.fromEntries(EVENT_SOURCES.map(function (s) { return [s.id, s]; }));

  const licenseApi = window.hisatorLicense || null;

  const dom = {
    placeForm: document.getElementById('place-form'),
    placeInput: document.getElementById('place-input'),
    locateBtn: document.getElementById('locate-btn'),
    centerLabel: document.getElementById('center-label'),
    radiusRange: document.getElementById('radius-range'),
    radiusOut: document.getElementById('radius-out'),
    radiusPresets: document.getElementById('radius-presets'),
    liveFilterBox: document.getElementById('live-filter-box'),
    keywordInput: document.getElementById('keyword-input'),
    keywordClearBtn: document.getElementById('keyword-clear-btn'),
    quickFilterChips: document.getElementById('quick-filter-chips'),
    categoryChips: document.getElementById('category-chips'),
    dateFilter: document.getElementById('date-filter'),
    sortSelect: document.getElementById('sort-select'),
    sourceFilter: document.getElementById('source-filter'),
    resultCount: document.getElementById('result-count'),
    shareBtn: document.getElementById('share-btn'),
    sourcesBar: document.getElementById('sources-bar'),
    sourcesMeta: document.getElementById('sources-meta'),
    eventList: document.getElementById('event-list'),
    listMoreWrap: document.getElementById('list-more-wrap'),
    listMoreBtn: document.getElementById('list-more-btn'),
    portalHub: document.getElementById('portal-hub'),
    sampleNote: document.getElementById('sample-note'),
    footerVisitors: document.getElementById('footer-visitors'),
    footerVisitorsCount: document.getElementById('footer-visitors-count'),
    toast: document.getElementById('toast'),
    dialogSources: document.getElementById('dialog-sources'),
    sourcesBody: document.getElementById('sources-body'),
    dialogLicense: document.getElementById('dialog-license'),
    licenseBody: document.getElementById('license-body'),
    dialogAdPopup: document.getElementById('dialog-ad-popup'),
    headerAdBtns: document.querySelectorAll('[data-open-ad]'),
    adSlots: document.querySelectorAll('[data-ad-slot]'),
    licenseOpeners: document.querySelectorAll('[data-open-license]'),
    sourcesOpeners: document.querySelectorAll('[data-open-sources]'),
    adPopupLicenseBtn: document.getElementById('ad-popup-license-btn'),
    adPopupDismissBtn: document.getElementById('ad-popup-dismiss-btn'),
  };

  const state = {
    center: Object.assign({}, DEFAULT_CENTER),
    radiusKm: DEFAULT_RADIUS_KM,
    keyword: '',
    onlyAvailable: false,
    venueType: '', // '' | 'livehouse' | 'hall'
    category: 'all',
    dateFilter: 'all',
    source: 'all',
    sort: 'distance',
    selectedId: null,
    visibleCount: PAGE_SIZE,
    events: [],
    sources: [],
    updatedAt: null,
    isSample: false,
  };

  let centerSeq = 0;
  let radiusFitTimer = null;
  let geocodeController = null;

  // ---------------------------------------------------------------------------
  // Utilities
  // ---------------------------------------------------------------------------
  function safeGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // storage unavailable
    }
  }

  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function distanceKm(a, b) {
    const R = 6371;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const h =
      Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  function formatDistance(km) {
    if (km < 1) return Math.max(10, Math.round((km * 1000) / 10) * 10) + 'm';
    if (km < 10) return km.toFixed(1) + 'km';
    return Math.round(km) + 'km';
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toJstParts(d) {
    const j = new Date(d.getTime() + JST_OFFSET_MS);
    return {
      year: j.getUTCFullYear(),
      month: j.getUTCMonth() + 1,
      day: j.getUTCDate(),
      dow: j.getUTCDay(),
      hours: j.getUTCHours(),
      minutes: j.getUTCMinutes(),
    };
  }

  function jstDayNumber(d) {
    return Math.floor((d.getTime() + JST_OFFSET_MS) / 86400000);
  }

  function formatLocalTime(d) {
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function formatUpdatedDate(raw) {
    if (!raw) return '';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return '';
    const p = toJstParts(d);
    return p.month + '/' + p.day + '更新';
  }

  function clampRadius(r) {
    const n = Math.round(Number(r));
    if (!Number.isFinite(n)) return DEFAULT_RADIUS_KM;
    return Math.min(MAX_RADIUS_KM, Math.max(1, n));
  }

  function isValidLatLng(lat, lng) {
    return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
  }

  function cancelPendingFit() {
    if (radiusFitTimer !== null) {
      window.clearTimeout(radiusFitTimer);
      radiusFitTimer = null;
    }
  }

  function normalizeSearchText(s) {
    return String(s || '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  }

  function nearestPrefecture(center) {
    let best = PREF_BY_SHORT['東京'];
    let bestD = Infinity;
    for (let i = 0; i < PREFECTURES.length; i += 1) {
      const p = PREFECTURES[i];
      const d = distanceKm(center, p);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  function formatScheduleLine(ev) {
    if (ev.openTime && ev.startTime) {
      return '開場 ' + ev.openTime + ' / 開演 ' + ev.startTime;
    }
    if (ev.startTime) {
      return ev.startTime + ' 開演';
    }
    if (ev.openTime) {
      return ev.openTime + ' 開場';
    }
    return '時間・詳細は公式サイト';
  }

  function formatPopupDate(ev) {
    const p = toJstParts(ev.start);
    const base = p.month + '/' + p.day + '(' + DOW[p.dow] + ')';
    if (ev.startTime) return base + ' ' + ev.startTime + '開演';
    return base;
  }

  let toastTimer = null;
  function showToast(text) {
    dom.toast.textContent = text;
    dom.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      dom.toast.hidden = true;
    }, 2600);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  // ---------------------------------------------------------------------------
  // Map
  // ---------------------------------------------------------------------------
  let map = null;
  let radiusCircle = null;
  let centerMarker = null;
  let markerLayer = null;
  const markersById = new Map();

  function initMap() {
    if (typeof window.L === 'undefined') {
      document.getElementById('map').textContent = '地図を読み込めませんでした。通信環境を確認して再読み込みしてください。';
      return;
    }
    map = L.map('map', { zoomControl: true, attributionControl: true }).setView(
      [state.center.lat, state.center.lng],
      12
    );
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
    }).addTo(map);

    radiusCircle = L.circle([state.center.lat, state.center.lng], {
      radius: state.radiusKm * 1000,
      color: '#D97706',
      weight: 2,
      fillColor: '#FFB830',
      fillOpacity: 0.1,
      interactive: false,
    }).addTo(map);

    centerMarker = L.marker([state.center.lat, state.center.lng], {
      icon: L.divIcon({ className: '', html: '<div class="center-pin"></div>', iconSize: [18, 18], iconAnchor: [9, 9] }),
      keyboard: false,
      zIndexOffset: 1000,
      title: '検索の中心',
    }).addTo(map);

    markerLayer = L.layerGroup().addTo(map);

    if (typeof ResizeObserver === 'function') {
      let resizeTimer = null;
      new ResizeObserver(function () {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(function () {
          map.invalidateSize({ pan: false });
        }, 120);
      }).observe(document.getElementById('map'));
    }

    map.on('click', function (e) {
      setCenter(e.latlng.lat, e.latlng.lng, '地図で選んだ地点', { fit: true });
    });
  }

  function pinIcon(label, selected) {
    return L.divIcon({
      className: '',
      html: '<div class="pin' + (selected ? ' is-selected' : '') + '"><span>' + label + '</span></div>',
      iconSize: [30, 30],
      iconAnchor: [15, 30],
      popupAnchor: [0, -28],
    });
  }

  function updateMarkerSelected(entry, selected) {
    if (!entry) return;
    const iconEl = entry.marker.getElement();
    const pinEl = iconEl ? iconEl.querySelector('.pin') : null;
    if (pinEl) {
      pinEl.classList.toggle('is-selected', selected);
    } else {
      entry.marker.setIcon(pinIcon(String(entry.index + 1), selected));
    }
    entry.marker.setZIndexOffset(selected ? 500 : 0);
  }

  function fitToRadius() {
    if (!map || !radiusCircle) return;
    map.fitBounds(radiusCircle.getBounds(), { padding: [16, 16], animate: false });
  }

  function syncMapCenter() {
    if (!map) return;
    const ll = [state.center.lat, state.center.lng];
    radiusCircle.setLatLng(ll);
    radiusCircle.setRadius(state.radiusKm * 1000);
    centerMarker.setLatLng(ll);
  }

  function renderMarkers(list) {
    if (!map) return;
    markerLayer.clearLayers();
    markersById.clear();
    list.forEach(function (item, i) {
      const ev = item.event;
      const marker = L.marker([ev.lat, ev.lng], {
        icon: pinIcon(String(i + 1), ev.id === state.selectedId),
        title: ev.title,
        zIndexOffset: ev.id === state.selectedId ? 500 : 0,
      });
      const popup = el('div');
      const badges = el('div', 'popup-badges');
      badges.appendChild(el('span', 'cat-tag', ev.category));
      if (ev.sourceName) {
        const srcBadge = el('span', 'source-tag', ev.sourceName);
        if (ev.source) srcBadge.dataset.src = ev.source;
        badges.appendChild(srcBadge);
      }
      if (ev.statusLabel) {
        badges.appendChild(
          el('span', 'status-tag ' + (ev.status === 'sold_out' ? 'is-sold-out' : 'is-on-sale'), ev.statusLabel)
        );
      }
      popup.appendChild(badges);
      popup.appendChild(el('span', 'popup-title', ev.title));
      const place = [ev.area, ev.venue].filter(Boolean).join('｜');
      popup.appendChild(
        el(
          'span',
          'popup-meta',
          formatPopupDate(ev) + (place ? '｜' + place : '') + '（' + formatDistance(item.distance) + '）'
        )
      );
      if (ev.url) {
        const popupActions = el('div', 'popup-actions');
        const applyLink = el('a', 'popup-apply-link', (ev.sourceName ? ev.sourceName + 'で詳細・チケット' : '詳細・チケット') + ' ↗');
        applyLink.href = ev.url;
        applyLink.target = '_blank';
        applyLink.rel = 'noopener noreferrer';
        popupActions.appendChild(applyLink);
        popup.appendChild(popupActions);
      }
      marker.bindPopup(popup);
      marker.on('click', function () {
        selectEvent(ev.id, { scrollList: true, panMap: false, keepOpen: true });
      });
      marker.addTo(markerLayer);
      markersById.set(ev.id, { marker: marker, index: i });
    });
  }

  // ---------------------------------------------------------------------------
  // Events data & filtering
  // ---------------------------------------------------------------------------
  function normalizeEvent(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const lat = Number(raw.lat);
    const lng = Number(raw.lng);
    const start = new Date(raw.start);
    if (!isValidLatLng(lat, lng) || Number.isNaN(start.getTime()) || !raw.title) return null;
    const end = raw.end ? new Date(raw.end) : new Date(start.getTime() + 3 * 3600 * 1000);
    const srcId = String(raw.source || '');
    const srcName = String(raw.sourceName || (SOURCE_BY_ID[srcId] ? SOURCE_BY_ID[srcId].name : ''));
    const title = String(raw.title);
    const artist = String(raw.artist || '');
    const area = String(raw.area || '');
    const venue = String(raw.venue || '');
    const category = String(raw.category || 'ロック・バンド');
    return {
      id: String(raw.id || title + raw.start),
      source: srcId,
      sourceName: srcName,
      title: title,
      artist: artist,
      category: category,
      start: start,
      end: Number.isNaN(end.getTime()) ? start : end,
      hasTime: Boolean(raw.hasTime),
      openTime: String(raw.openTime || ''),
      startTime: String(raw.startTime || ''),
      area: area,
      venue: venue,
      venueType: String(raw.venueType || ''),
      lat: lat,
      lng: lng,
      priceMin: Number.isFinite(raw.priceMin) ? raw.priceMin : null,
      priceText: String(raw.priceText || ''),
      status: String(raw.status || ''),
      statusLabel: String(raw.statusLabel || ''),
      description: String(raw.description || ''),
      url: /^https?:\/\//.test(raw.url || '') ? raw.url : '',
      searchBlob: normalizeSearchText([title, artist, venue, area, category, srcName].join(' ')),
    };
  }

  async function loadEvents() {
    try {
      const res = await fetch(EVENTS_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.events;
      state.isSample = Boolean(data && data.sample);
      state.updatedAt = data && data.updated ? String(data.updated) : null;
      state.sources = data && Array.isArray(data.sources) ? data.sources : [];
      state.events = (Array.isArray(list) ? list : []).map(normalizeEvent).filter(Boolean);
    } catch (_) {
      state.events = [];
      dom.resultCount.textContent = 'ライブ情報を読み込めませんでした';
      return false;
    }
    return true;
  }

  function matchesDate(ev, now) {
    switch (state.dateFilter) {
      case 'soon': {
        const diffDays = jstDayNumber(ev.start) - jstDayNumber(now);
        return diffDays >= 0 && diffDays <= 1;
      }
      case 'week':
        return ev.start - now <= 7 * 86400000;
      case 'month':
        return ev.start - now <= 30 * 86400000;
      case 'weekend': {
        const d = toJstParts(ev.start).dow;
        return d === 0 || d === 6;
      }
      default:
        return true;
    }
  }

  function matchesKeyword(ev) {
    const q = normalizeSearchText(state.keyword);
    if (!q) return true;
    const tokens = q.split(' ').filter(Boolean);
    for (let i = 0; i < tokens.length; i += 1) {
      if (!ev.searchBlob.includes(tokens[i])) return false;
    }
    return true;
  }

  function matchesConditions(ev) {
    if (state.onlyAvailable && ev.status === 'sold_out') return false;
    if (state.venueType && ev.venueType !== state.venueType) return false;
    return true;
  }

  function computeResults(opts) {
    const ignoreSource = Boolean(opts && opts.ignoreSource);
    const now = new Date();
    const out = [];
    for (const ev of state.events) {
      if (ev.end < now) continue;
      if (state.category !== 'all' && ev.category !== state.category) continue;
      if (!ignoreSource && state.source !== 'all' && ev.source !== state.source) continue;
      if (!matchesDate(ev, now)) continue;
      if (!matchesConditions(ev)) continue;
      if (!matchesKeyword(ev)) continue;
      const d = distanceKm(state.center, ev);
      if (d > state.radiusKm) continue;
      out.push({ event: ev, distance: d });
    }
    out.sort(function (a, b) {
      if (state.sort === 'date') return a.event.start - b.event.start || a.distance - b.distance;
      if (state.sort === 'price') {
        const pa = a.event.priceMin == null ? Infinity : a.event.priceMin;
        const pb = b.event.priceMin == null ? Infinity : b.event.priceMin;
        return pa - pb || a.distance - b.distance;
      }
      return a.distance - b.distance || a.event.start - b.event.start;
    });
    return out;
  }

  function nearestOutside() {
    const now = new Date();
    let best = null;
    for (const ev of state.events) {
      if (ev.end < now) continue;
      if (state.category !== 'all' && ev.category !== state.category) continue;
      if (state.source !== 'all' && ev.source !== state.source) continue;
      if (!matchesDate(ev, now)) continue;
      if (!matchesConditions(ev)) continue;
      if (!matchesKeyword(ev)) continue;
      const d = distanceKm(state.center, ev);
      if (d > state.radiusKm && (!best || d < best.distance)) {
        best = { event: ev, distance: d };
      }
    }
    return best;
  }

  function countUpcomingBySource() {
    const now = new Date();
    const counts = {};
    for (const ev of state.events) {
      if (ev.end < now || !ev.source) continue;
      counts[ev.source] = (counts[ev.source] || 0) + 1;
    }
    return counts;
  }

  // ---------------------------------------------------------------------------
  // Rendering
  // ---------------------------------------------------------------------------
  function renderCategoryChips() {
    const now = new Date();
    const present = new Set(state.events.filter(function (e) { return e.end >= now; }).map(function (e) { return e.category; }));
    const cats = CATEGORY_ORDER.filter(function (c) { return present.has(c); });
    present.forEach(function (c) {
      if (!cats.includes(c)) cats.push(c);
    });
    if (state.category !== 'all' && !cats.includes(state.category)) state.category = 'all';
    dom.categoryChips.textContent = '';
    ['all'].concat(cats).forEach(function (cat) {
      const btn = el('button', 'chip', cat === 'all' ? 'すべて' : cat);
      btn.type = 'button';
      btn.dataset.cat = cat;
      btn.setAttribute('aria-pressed', String(state.category === cat));
      dom.categoryChips.appendChild(btn);
    });
  }

  function renderSourceFilter() {
    if (!dom.sourceFilter) return;
    const counts = countUpcomingBySource();
    const activeIds = Object.keys(counts).sort(function (a, b) {
      return counts[b] - counts[a];
    });
    if (state.source !== 'all' && !activeIds.includes(state.source)) {
      state.source = 'all';
    }
    dom.sourceFilter.textContent = '';
    const allOpt = el(
      'option',
      '',
      activeIds.length > 0 ? 'すべての情報源（' + activeIds.length + 'サイト掲載）' : 'すべての情報源'
    );
    allOpt.value = 'all';
    dom.sourceFilter.appendChild(allOpt);
    activeIds.forEach(function (sid) {
      const meta = SOURCE_BY_ID[sid];
      const name = meta ? meta.name : sid;
      const opt = el('option', '', name + '（全国 ' + counts[sid] + '件）');
      opt.value = sid;
      dom.sourceFilter.appendChild(opt);
    });
    dom.sourceFilter.value = state.source;
    dom.sourceFilter.hidden = activeIds.length === 0;
  }

  function renderSourcesBar() {
    if (!dom.sourcesBar || !dom.sourcesMeta) return;
    const counts = countUpcomingBySource();
    const activeCount = Object.keys(counts).length;
    const totalUpcoming = Object.values(counts).reduce(function (a, b) { return a + b; }, 0);
    const updatedText = formatUpdatedDate(state.updatedAt);
    const parts = [];
    if (activeCount > 0) {
      parts.push(activeCount + 'サイトから全国' + totalUpcoming.toLocaleString('ja-JP') + '公演掲載中');
    } else {
      parts.push('全' + EVENT_SOURCES.length + 'サイトの情報源に対応');
    }
    if (updatedText) parts.push(updatedText);
    dom.sourcesMeta.textContent = parts.join('・');
    dom.sourcesBar.hidden = false;
  }

  function renderPortalHub() {
    if (!dom.portalHub) return;
    const pref = nearestPrefecture(state.center);
    const externalSources = EVENT_SOURCES.filter(function (s) {
      return !s.aggregated;
    });
    dom.portalHub.textContent = '';

    const head = el('div', 'portal-hub-head');
    head.appendChild(el('h2', 'portal-hub-title', pref.full + '周辺を大手チケットサイトでも探す'));
    const allBtn = el('button', 'sources-bar-btn', '全' + EVENT_SOURCES.length + 'サイト一覧');
    allBtn.type = 'button';
    allBtn.addEventListener('click', function () {
      openDialog('sources', allBtn);
    });
    head.appendChild(allBtn);
    dom.portalHub.appendChild(head);

    dom.portalHub.appendChild(
      el(
        'p',
        'portal-hub-sub',
        '地図掲載の12サイトに加え、主要プレイガイド・ライブ検索サイトも' + pref.full + '周辺で直接チェックできます。'
      )
    );

    const grid = el('div', 'portal-hub-grid');
    externalSources.forEach(function (src) {
      const a = el('a', 'portal-link-card');
      a.href = src.urlFor(pref);
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.appendChild(el('span', 'portal-link-name', src.name + ' ↗'));
      a.appendChild(el('span', 'portal-link-desc', src.desc));
      grid.appendChild(a);
    });
    dom.portalHub.appendChild(grid);
    dom.portalHub.hidden = false;
  }

  function renderRadiusUi() {
    dom.radiusRange.value = String(state.radiusKm);
    dom.radiusOut.textContent = state.radiusKm + ' km';
    dom.radiusPresets.querySelectorAll('[data-r]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(Number(b.dataset.r) === state.radiusKm));
    });
  }

  function renderQuickFilterUi() {
    const active = Boolean(state.keyword.trim() || state.onlyAvailable || state.venueType);
    if (dom.liveFilterBox) dom.liveFilterBox.classList.toggle('is-active', active);
    if (dom.keywordClearBtn) dom.keywordClearBtn.hidden = !state.keyword;
    if (dom.quickFilterChips) {
      dom.quickFilterChips.querySelectorAll('[data-cond]').forEach(function (b) {
        const c = b.dataset.cond;
        const pressed =
          (c === 'available' && state.onlyAvailable) ||
          (c === 'livehouse' && state.venueType === 'livehouse') ||
          (c === 'hall' && state.venueType === 'hall');
        b.setAttribute('aria-pressed', String(pressed));
      });
    }
  }

  function buildCard(item, index) {
    const ev = item.event;
    const isSelected = ev.id === state.selectedId;
    const li = el('li', 'event-card' + (isSelected ? ' is-selected' : ''));
    li.dataset.id = ev.id;
    li.tabIndex = 0;
    li.setAttribute('aria-label', ev.title);
    li.setAttribute('aria-expanded', String(isSelected));

    const p = toJstParts(ev.start);
    const weekend = p.dow === 0 || p.dow === 6;
    const badge = el('div', 'date-badge' + (weekend ? ' is-weekend' : ''));
    badge.appendChild(el('span', 'date-month', p.month + '月'));
    badge.appendChild(el('span', 'date-day', String(p.day)));
    badge.appendChild(el('span', 'date-dow', DOW[p.dow] + '曜'));
    li.appendChild(badge);

    const main = el('div', 'event-main');
    const top = el('div', 'event-meta-top');
    top.appendChild(el('span', 'distance-tag', (index + 1) + '. ' + formatDistance(item.distance)));
    top.appendChild(el('span', 'cat-tag', ev.category));
    if (ev.sourceName) {
      const srcTag = el('span', 'source-tag', ev.sourceName);
      if (ev.source) srcTag.dataset.src = ev.source;
      top.appendChild(srcTag);
    }
    if (ev.statusLabel) {
      top.appendChild(
        el('span', 'status-tag ' + (ev.status === 'sold_out' ? 'is-sold-out' : 'is-on-sale'), ev.statusLabel)
      );
    }
    main.appendChild(top);
    main.appendChild(el('h2', 'event-title', ev.title));

    const facts = el('ul', 'event-facts');
    function fact(k, v, cls) {
      const row = el('li');
      row.appendChild(el('span', 'k', k));
      row.appendChild(el('span', cls || '', v));
      facts.appendChild(row);
    }
    if (ev.artist && !ev.title.includes(ev.artist)) {
      fact('出演', ev.artist);
    }
    fact('時間', formatScheduleLine(ev));
    const placeText = [ev.area, ev.venue].filter(Boolean).join('｜');
    if (placeText) fact('会場', placeText);
    if (ev.priceText) fact('料金', ev.priceText, 'price');
    main.appendChild(facts);

    if (ev.description) main.appendChild(el('p', 'event-desc', ev.description));

    const actions = el('div', 'event-actions');
    if (ev.url) {
      const detail = el(
        'a',
        'btn btn-primary btn-sm',
        (ev.sourceName ? ev.sourceName + 'で詳細・チケット' : '詳細・チケット') + ' ↗'
      );
      detail.href = ev.url;
      detail.target = '_blank';
      detail.rel = 'noopener noreferrer';
      actions.appendChild(detail);
    }
    const mapsLink = el('a', 'btn btn-secondary btn-sm', '経路 ↗');
    mapsLink.href = 'https://www.google.com/maps/dir/?api=1&destination=' + ev.lat + ',' + ev.lng;
    mapsLink.target = '_blank';
    mapsLink.rel = 'noopener noreferrer';
    actions.appendChild(mapsLink);
    main.appendChild(actions);

    li.appendChild(main);
    return li;
  }

  function hasActiveFilters() {
    return Boolean(
      state.category !== 'all' ||
      state.dateFilter !== 'all' ||
      state.source !== 'all' ||
      state.keyword.trim() !== '' ||
      state.onlyAvailable ||
      state.venueType !== ''
    );
  }

  function render() {
    const results = computeResults();
    const shown = results.slice(0, state.visibleCount);
    dom.resultCount.textContent = '';
    dom.resultCount.appendChild(document.createTextNode('半径' + state.radiusKm + 'km以内に '));
    dom.resultCount.appendChild(el('strong', '', String(results.length)));
    dom.resultCount.appendChild(document.createTextNode(' 公演'));
    if (state.keyword.trim()) {
      dom.resultCount.appendChild(el('span', 'results-filter-badge', '「' + state.keyword.trim() + '」'));
    }

    if (state.selectedId && !shown.some(function (r) { return r.event.id === state.selectedId; })) {
      state.selectedId = null;
      if (map) map.closePopup();
    }

    dom.eventList.textContent = '';
    if (results.length === 0) {
      const empty = el('li', 'empty-state');
      empty.appendChild(el('p', '', 'この条件ではライブが見つかりませんでした。'));
      const near = nearestOutside();
      const emptyActions = el('div', 'empty-state-actions');

      if (hasActiveFilters()) {
        const resetBtn = el('button', 'btn btn-secondary btn-sm', '絞り込みをすべて解除');
        resetBtn.type = 'button';
        resetBtn.addEventListener('click', function () {
          state.category = 'all';
          state.dateFilter = 'all';
          state.source = 'all';
          state.keyword = '';
          state.onlyAvailable = false;
          state.venueType = '';
          state.visibleCount = PAGE_SIZE;
          dom.dateFilter.value = 'all';
          if (dom.sourceFilter) dom.sourceFilter.value = 'all';
          if (dom.keywordInput) dom.keywordInput.value = '';
          savePrefs();
          updateUrl();
          render();
        });
        emptyActions.appendChild(resetBtn);
      }

      if (near) {
        const needed = Math.ceil(near.distance + 1);
        if (needed <= MAX_RADIUS_KM && needed > state.radiusKm) {
          const btn = el(
            'button',
            'btn btn-secondary btn-sm',
            '半径を' + needed + 'kmに広げる（最寄り ' + formatDistance(near.distance) + '）'
          );
          btn.type = 'button';
          btn.addEventListener('click', function () {
            setRadius(needed, { fit: true });
          });
          emptyActions.appendChild(btn);
        } else if (near.distance > MAX_RADIUS_KM) {
          const areaLabel = near.event.area || near.event.venue;
          empty.appendChild(
            el(
              'p',
              'empty-state-sub',
              '最寄りの掲載公演は ' + areaLabel + '（約 ' + formatDistance(near.distance) + ' 先・検索上限 ' + MAX_RADIUS_KM + 'km の外）です。'
            )
          );
          const moveBtn = el('button', 'btn btn-secondary btn-sm', areaLabel + ' を中心にする');
          moveBtn.type = 'button';
          moveBtn.addEventListener('click', function () {
            setCenter(near.event.lat, near.event.lng, areaLabel, { fit: true });
          });
          emptyActions.appendChild(moveBtn);
        }
      }

      const pref = nearestPrefecture(state.center);
      const openAllBtn = el('button', 'btn btn-primary btn-sm', pref.full + 'の情報源（全' + EVENT_SOURCES.length + 'サイト）を見る');
      openAllBtn.type = 'button';
      openAllBtn.addEventListener('click', function () {
        openDialog('sources', openAllBtn);
      });
      emptyActions.appendChild(openAllBtn);
      if (emptyActions.children.length > 0) empty.appendChild(emptyActions);
      dom.eventList.appendChild(empty);
      if (dom.listMoreWrap) dom.listMoreWrap.hidden = true;
    } else {
      const frag = document.createDocumentFragment();
      shown.forEach(function (item, i) {
        frag.appendChild(buildCard(item, i));
      });
      dom.eventList.appendChild(frag);
      if (dom.listMoreWrap && dom.listMoreBtn) {
        const remaining = results.length - shown.length;
        if (remaining > 0) {
          const nextBatch = Math.min(PAGE_SIZE, remaining);
          dom.listMoreBtn.textContent = 'さらに' + nextBatch + '公演を表示（残り ' + remaining + '件）';
          dom.listMoreWrap.hidden = false;
        } else {
          dom.listMoreWrap.hidden = true;
        }
      }
    }

    if (dom.sampleNote) {
      dom.sampleNote.textContent =
        '※ Zepp・DISK GARAGE・SUNDAY FOLK・SOUND CREATOR・清水音泉・キョードー西日本・キョードー東北・キョードー北陸・Mount Alive・DUKE・キャンディープロモーション・TIGET の公開スケジュールをもとに毎日自動更新しています。最新のチケット残席・開場開演時刻・開催可否は各公式サイトでご確認ください。';
      dom.sampleNote.hidden = false;
    }

    renderSourcesBar();
    renderPortalHub();
    renderMarkers(shown);
    renderRadiusUi();
    renderQuickFilterUi();
    if (dom.sourceFilter) dom.sourceFilter.value = state.source;
    dom.categoryChips.querySelectorAll('[data-cat]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.cat === state.category));
    });
  }

  function selectEvent(id, opts) {
    cancelPendingFit();
    const prevId = state.selectedId;
    const nextId = prevId === id && !(opts && opts.keepOpen) ? null : id;
    state.selectedId = nextId;

    let selectedCard = null;
    dom.eventList.querySelectorAll('.event-card').forEach(function (card) {
      const isSelected = card.dataset.id === state.selectedId;
      card.classList.toggle('is-selected', isSelected);
      card.setAttribute('aria-expanded', String(isSelected));
      if (isSelected) selectedCard = card;
    });

    if (prevId && prevId !== nextId) {
      updateMarkerSelected(markersById.get(prevId), false);
    }
    if (nextId) {
      updateMarkerSelected(markersById.get(nextId), true);
    }

    if (!state.selectedId) {
      if (map) map.closePopup();
      return;
    }

    const entry = markersById.get(state.selectedId);
    if (entry && opts && opts.panMap && map) {
      map.panTo(entry.marker.getLatLng(), { animate: false });
      entry.marker.openPopup();
    }
    if (opts && opts.scrollList && selectedCard) {
      selectedCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  // ---------------------------------------------------------------------------
  // State changes
  // ---------------------------------------------------------------------------
  function savePrefs() {
    safeSet(
      PREFS_KEY,
      JSON.stringify({
        radiusKm: state.radiusKm,
        sort: state.sort,
        onlyAvailable: state.onlyAvailable,
        venueType: state.venueType,
      })
    );
  }

  function updateUrl() {
    const params = new URLSearchParams(window.location.search);
    params.set('lat', state.center.lat.toFixed(5));
    params.set('lng', state.center.lng.toFixed(5));
    params.set('r', String(state.radiusKm));
    if (state.keyword.trim()) params.set('q', state.keyword.trim());
    else params.delete('q');
    const conds = [];
    if (state.onlyAvailable) conds.push('available');
    if (state.venueType) conds.push(state.venueType);
    if (conds.length > 0) params.set('cond', conds.join(','));
    else params.delete('cond');
    if (state.category !== 'all') params.set('cat', state.category);
    else params.delete('cat');
    if (state.dateFilter !== 'all') params.set('d', state.dateFilter);
    else params.delete('d');
    if (state.source !== 'all') params.set('src', state.source);
    else params.delete('src');
    if (state.sort !== 'distance') params.set('sort', state.sort);
    else params.delete('sort');
    params.delete('previewAd');
    try {
      window.history.replaceState(null, '', window.location.pathname + '?' + params.toString());
    } catch (_) {
      // ignore (e.g. file://)
    }
  }

  function setCenter(lat, lng, label, opts) {
    centerSeq += 1;
    cancelPendingFit();
    state.center = { lat: lat, lng: lng, label: label };
    state.visibleCount = PAGE_SIZE;
    dom.centerLabel.textContent = label;
    syncMapCenter();
    if (opts && opts.fit) fitToRadius();
    updateUrl();
    render();
  }

  function setRadius(r, opts) {
    state.radiusKm = clampRadius(r);
    state.visibleCount = PAGE_SIZE;
    syncMapCenter();
    if (opts && opts.fit) {
      cancelPendingFit();
      fitToRadius();
    }
    if (!(opts && opts.deferPersist)) {
      savePrefs();
      updateUrl();
    }
    render();
  }

  function locate(opts) {
    const silent = Boolean(opts && opts.silent);
    if (!('geolocation' in navigator)) {
      if (!silent) showToast('このブラウザは位置情報に対応していません');
      return;
    }
    const reqSeq = centerSeq;
    if (!silent) dom.locateBtn.disabled = true;
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        if (!silent) dom.locateBtn.disabled = false;
        if (silent && reqSeq !== centerSeq) return;
        setCenter(pos.coords.latitude, pos.coords.longitude, '現在地', { fit: true });
        if (!silent) showToast('現在地を中心にしました');
      },
      function (err) {
        if (!silent) dom.locateBtn.disabled = false;
        if (silent) return;
        if (err && err.code === 1) {
          showToast('位置情報の利用が許可されていません。地名検索か地図タップで指定してください');
        } else {
          showToast('現在地を取得できませんでした');
        }
      },
      { enableHighAccuracy: false, timeout: 12000, maximumAge: 5 * 60 * 1000 }
    );
  }

  async function geocode(query) {
    if (geocodeController) geocodeController.abort();
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    geocodeController = controller;
    const timer = controller
      ? window.setTimeout(function () {
          controller.abort();
        }, GEOCODE_TIMEOUT_MS)
      : null;
    const url =
      GEOCODE_ENDPOINT +
      '?format=jsonv2&limit=1&countrycodes=jp&accept-language=ja&q=' +
      encodeURIComponent(query);
    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const list = await res.json();
      if (!Array.isArray(list) || list.length === 0) return null;
      const hit = list[0];
      const lat = Number(hit.lat);
      const lng = Number(hit.lon);
      if (!isValidLatLng(lat, lng)) return null;
      return { lat: lat, lng: lng, label: hit.name || query };
    } finally {
      if (timer !== null) window.clearTimeout(timer);
      if (geocodeController === controller) geocodeController = null;
    }
  }

  // ---------------------------------------------------------------------------
  // Dialogs (sources + ad popup + ad-free settings)
  // ---------------------------------------------------------------------------
  const dialogs = { sources: dom.dialogSources, license: dom.dialogLicense, ad: dom.dialogAdPopup };
  let activeDialogName = null;
  let dialogOpener = null;
  let pendingAdPopup = false;
  let currentAdIsPreview = false;
  let licenseMessage = null;

  function renderSourcesPanel() {
    const body = dom.sourcesBody;
    if (!body) return;
    body.textContent = '';
    const pref = nearestPrefecture(state.center);
    const totalCounts = countUpcomingBySource();
    const inRadiusCounts = {};
    computeResults({ ignoreSource: true }).forEach(function (item) {
      const sid = item.event.source;
      if (sid) inRadiusCounts[sid] = (inRadiusCounts[sid] || 0) + 1;
    });

    const areaStrip = el('div', 'sources-modal-area');
    areaStrip.appendChild(el('span', '', '対象エリア：' + pref.full + '周辺（地図の中心に合わせて自動切替）'));
    const updated = formatUpdatedDate(state.updatedAt);
    if (updated) areaStrip.appendChild(el('span', 'source-dir-count', updated));
    body.appendChild(areaStrip);

    const sec1 = el('section', 'sources-section');
    const liveSources = EVENT_SOURCES.filter(function (s) { return s.aggregated; });
    sec1.appendChild(el('h3', 'sources-section-title', '地図・一覧に掲載中の情報源（' + liveSources.length + 'サイト）'));
    sec1.appendChild(
      el(
        'p',
        'sources-section-desc',
        '全国主要プロモーター・会場・チケットサイトの公開スケジュールを毎日自動で収集・更新しています。'
      )
    );
    const grid1 = el('div', 'sources-modal-grid');
    liveSources.forEach(function (src) {
      const card = el('div', 'source-dir-card');
      const top = el('div', 'source-dir-top');
      top.appendChild(el('span', 'source-dir-name', src.name));
      const nHere = inRadiusCounts[src.id] || 0;
      const nAll = totalCounts[src.id] || 0;
      const countText = nHere > 0 ? '範囲内 ' + nHere + '件 / 全国 ' + nAll + '件' : '全国 ' + nAll + '件';
      top.appendChild(el('span', 'source-dir-count', countText));
      card.appendChild(top);
      card.appendChild(el('p', 'source-dir-desc', src.desc));

      const acts = el('div', 'source-dir-actions');
      if (nAll > 0) {
        const isCurrent = state.source === src.id;
        const filterBtn = el(
          'button',
          'btn ' + (isCurrent ? 'btn-primary' : 'btn-secondary') + ' btn-sm',
          isCurrent ? '絞り込み解除' : 'この情報源で絞る'
        );
        filterBtn.type = 'button';
        filterBtn.addEventListener('click', function () {
          state.source = isCurrent ? 'all' : src.id;
          state.visibleCount = PAGE_SIZE;
          if (dom.sourceFilter) dom.sourceFilter.value = state.source;
          updateUrl();
          render();
          closeDialog();
          showToast(isCurrent ? '情報源の絞り込みを解除しました' : src.name + ' の公演で絞り込みました');
        });
        acts.appendChild(filterBtn);
      }
      const siteLink = el('a', 'btn btn-secondary btn-sm', '公式で探す ↗');
      siteLink.href = src.urlFor(pref);
      siteLink.target = '_blank';
      siteLink.rel = 'noopener noreferrer';
      acts.appendChild(siteLink);
      card.appendChild(acts);
      grid1.appendChild(card);
    });
    sec1.appendChild(grid1);
    body.appendChild(sec1);

    const sec2 = el('section', 'sources-section');
    const extSources = EVENT_SOURCES.filter(function (s) { return !s.aggregated; });
    sec2.appendChild(el('h3', 'sources-section-title', 'さらに探せる外部チケットサイト（' + extSources.length + 'サイト）'));
    sec2.appendChild(
      el(
        'p',
        'sources-section-desc',
        pref.full + '周辺の主要プレイガイド・ライブ検索サイトへ直接移動して探せます。'
      )
    );
    const grid2 = el('div', 'sources-modal-grid');
    extSources.forEach(function (src) {
      const card = el('div', 'source-dir-card');
      const top = el('div', 'source-dir-top');
      top.appendChild(el('span', 'source-dir-name', src.name));
      card.appendChild(top);
      card.appendChild(el('p', 'source-dir-desc', src.desc));
      const acts = el('div', 'source-dir-actions');
      const siteLink = el('a', 'btn btn-primary btn-sm', pref.short + '周辺で探す ↗');
      siteLink.href = src.urlFor(pref);
      siteLink.target = '_blank';
      siteLink.rel = 'noopener noreferrer';
      acts.appendChild(siteLink);
      card.appendChild(acts);
      grid2.appendChild(card);
    });
    sec2.appendChild(grid2);
    body.appendChild(sec2);
  }

  function getLicenseStatus() {
    if (licenseApi) return licenseApi.getStatus();
    return { plan: 'free', isAdFree: false, uid: null, verifiedAt: null, reason: null };
  }

  function focusFirst(dialogEl) {
    const title = dialogEl.querySelector('.modal-title');
    if (title) title.focus({ preventScroll: true });
  }

  function openDialog(name, opener) {
    const node = dialogs[name];
    if (!node) return;
    if (activeDialogName && activeDialogName !== name) {
      closeDialog({ restoreFocus: false, suppressPendingAd: true });
    }
    activeDialogName = name;
    dialogOpener = opener || document.activeElement;
    if (name === 'license') renderLicensePanel();
    if (name === 'sources') renderSourcesPanel();
    node.hidden = false;
    document.body.style.overflow = 'hidden';
    focusFirst(node);
  }

  function closeDialog(opts) {
    if (!activeDialogName) return;
    const closingName = activeDialogName;
    const restoreFocus = !opts || opts.restoreFocus !== false;
    dialogs[closingName].hidden = true;
    activeDialogName = null;
    document.body.style.overflow = '';
    const opener = dialogOpener;
    dialogOpener = null;

    if (closingName === 'ad') {
      const wasPreview = currentAdIsPreview;
      currentAdIsPreview = false;
      if (!wasPreview && licenseApi) licenseApi.recordAdDismissed();
    }
    if (closingName === 'license') licenseMessage = null;

    if (restoreFocus && opener && document.contains(opener) && opener.offsetParent !== null) {
      opener.focus({ preventScroll: true });
    }

    if (closingName !== 'ad' && pendingAdPopup && !(opts && opts.suppressPendingAd)) {
      pendingAdPopup = false;
      if (!getLicenseStatus().isAdFree) showAdPopupDialog({ preview: false });
    }
  }

  function isTyping() {
    const a = document.activeElement;
    return Boolean(a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && a.type !== 'range');
  }

  function showAdPopupDialog(options) {
    const preview = Boolean(options && options.preview);
    const manual = Boolean(options && options.manual);
    if (!preview && !manual && getLicenseStatus().isAdFree) return;

    if (!preview && !manual && isTyping()) {
      pendingAdPopup = true;
      return;
    }
    if (activeDialogName && activeDialogName !== 'ad') {
      if (preview || manual) {
        closeDialog({ restoreFocus: false, suppressPendingAd: true });
      } else {
        pendingAdPopup = true;
        return;
      }
    }
    if (activeDialogName === 'ad') return;

    currentAdIsPreview = preview;
    dom.adPopupDismissBtn.textContent = preview ? '閉じる（プレビュー）' : '閉じる（次は30分後）';
    openDialog('ad', (options && options.openerEl) || document.activeElement);
    if (!preview && licenseApi && typeof licenseApi.recordAdShown === 'function') {
      licenseApi.recordAdShown();
    }
  }

  function showPendingAdIfAny() {
    if (!pendingAdPopup || activeDialogName || isTyping()) return;
    pendingAdPopup = false;
    if (!getLicenseStatus().isAdFree) {
      window.setTimeout(function () {
        showAdPopupDialog({ preview: false });
      }, 0);
    }
  }

  function formatDateTime(ms) {
    const d = new Date(ms);
    return d.getFullYear() + '/' + pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()) + ' ' + formatLocalTime(d);
  }

  function applyLicenseUi() {
    const lic = getLicenseStatus();
    dom.headerAdBtns.forEach(function (btn) {
      btn.hidden = lic.isAdFree;
    });
    dom.adSlots.forEach(function (slot) {
      slot.hidden = lic.isAdFree;
    });
    const footerBtn = document.getElementById('footer-license-btn');
    if (footerBtn) {
      footerBtn.textContent = lic.isAdFree ? 'Hisator ' + lic.plan.toUpperCase() + '（広告非表示）' : '広告非表示';
    }
    if (lic.isAdFree && activeDialogName === 'ad') {
      pendingAdPopup = false;
      closeDialog({ restoreFocus: false, suppressPendingAd: true });
    }
    if (activeDialogName === 'license') renderLicensePanel();
  }

  function renderLicensePanel() {
    const body = dom.licenseBody;
    body.textContent = '';
    const lic = getLicenseStatus();

    const feedbackP = el('p', 'auth-message');
    feedbackP.hidden = true;
    function setMessage(kind, text) {
      licenseMessage = { kind: kind, text: text };
      feedbackP.className = 'auth-message ' + (kind === 'error' ? 'is-error' : 'is-success');
      feedbackP.textContent = text;
      feedbackP.hidden = false;
    }
    if (licenseMessage) setMessage(licenseMessage.kind, licenseMessage.text);

    const statusBox = el('div', 'license-status-card' + (lic.isAdFree ? ' is-pro' : ''));
    const head = el('div', 'license-status-head');
    head.appendChild(
      el(
        'span',
        'license-plan-badge',
        lic.isAdFree ? '✓ HisatorNotebook ' + lic.plan.toUpperCase() + ' で広告非表示中' : '広告あり'
      )
    );
    if (lic.uid) {
      const clearBtn = el('button', 'btn btn-danger btn-sm', '登録を解除');
      clearBtn.type = 'button';
      clearBtn.addEventListener('click', function () {
        licenseMessage = null;
        if (licenseApi) licenseApi.clearUid();
      });
      head.appendChild(clearBtn);
    }
    statusBox.appendChild(head);

    let descText;
    if (lic.isAdFree) {
      descText = 'HisatorNotebook ' + lic.plan.toUpperCase() + ' の利用者 ID で広告を非表示にしています。画面中央の広告・PRバナー・ヘッダーの広告ボタンは表示されません。';
    } else if (lic.reason === 'lapsed') {
      descText = '登録した利用者 ID をログイン済みのアカウントとして確認できなくなったため、広告表示に戻りました。';
    } else if (lic.reason === 'unverified') {
      descText = 'しばらく利用者 ID を確認できていないため、広告表示に戻っています。インターネットに接続すると自動で再確認します。';
    } else {
      descText = 'HisatorNotebook に Google アカウントでログインしている方は、Free プランでも利用者 ID (UID) を入力すると広告が非表示になります。';
    }
    statusBox.appendChild(el('p', 'license-status-desc', descText));

    const metaList = el('ul', 'license-meta-list');
    if (lic.uid) metaList.appendChild(el('li', '', '登録中の利用者 ID：' + lic.uid));
    if (lic.isAdFree && lic.verifiedAt) metaList.appendChild(el('li', '', '最終確認：' + formatDateTime(lic.verifiedAt)));
    if (!lic.isAdFree && licenseApi) {
      const nextAt = licenseApi.getNextAdAt();
      if (nextAt) {
        const mins = Math.max(0, Math.ceil((nextAt - Date.now()) / 60000));
        metaList.appendChild(
          el(
            'li',
            '',
            mins === 0
              ? '次回の広告：間もなく画面中央に表示されます（30分に1回）'
              : '次回の広告まで：約 ' + mins + ' 分（30分に1回、画面中央に表示）'
          )
        );
      }
    }
    if (metaList.children.length > 0) statusBox.appendChild(metaList);

    if (!lic.isAdFree && licenseApi) {
      const previewWrap = el('div');
      previewWrap.style.marginTop = '10px';
      const previewBtn = el('button', 'btn btn-secondary btn-sm', '画面中央の広告をプレビュー');
      previewBtn.type = 'button';
      previewBtn.addEventListener('click', function () {
        licenseApi.triggerAdPreview();
      });
      previewWrap.appendChild(previewBtn);
      statusBox.appendChild(previewWrap);
    }
    body.appendChild(statusBox);

    if (lic.isAdFree) {
      body.appendChild(feedbackP);
      return;
    }

    const form = el('form', 'auth-form');
    form.noValidate = true;
    const field = el('div', 'form-field');
    const label = el('label', 'form-label', 'HisatorNotebook の利用者 ID (UID)');
    label.htmlFor = 'adfree-uid-input';
    const input = el('input', 'form-input');
    input.id = 'adfree-uid-input';
    input.type = 'text';
    input.maxLength = 160;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.setAttribute('autocapitalize', 'off');
    input.placeholder = '利用者 ID を貼り付け';
    if (lic.uid) input.value = lic.uid;
    field.appendChild(label);
    field.appendChild(input);
    field.appendChild(
      el('span', 'field-hint', 'HisatorNotebook の設定 →「Google アカウント」にある「利用者 ID (UID)」をコピーして貼り付けてください。')
    );

    const verifyBtn = el('button', 'btn btn-primary', '確認して広告を非表示にする');
    verifyBtn.type = 'submit';

    form.appendChild(field);
    form.appendChild(feedbackP);
    form.appendChild(verifyBtn);

    const errorText = {
      empty: '利用者 ID (UID) を入力してください。',
      format: '利用者 ID の形式が正しくありません。HisatorNotebook からコピーした ID をそのまま貼り付けてください。',
      'not-pro': 'この利用者 ID はログイン済みのアカウントではありません。HisatorNotebook の設定 →「Google アカウント」でログインしてから、そこに表示される利用者 ID を入力してください。',
      'rate-limit': '確認の回数が多すぎます。1分ほど待ってから再度お試しください。',
      storage: 'ブラウザの保存領域が利用できないため、登録できません。',
      network: '確認できませんでした。インターネット接続を確認して、しばらくしてから再度お試しください。',
    };

    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!licenseApi) {
        setMessage('error', errorText.network);
        return;
      }
      verifyBtn.disabled = true;
      verifyBtn.textContent = '確認中...';
      const res = await licenseApi.applyUid(input.value);
      verifyBtn.disabled = false;
      verifyBtn.textContent = '確認して広告を非表示にする';
      if (!res.ok) {
        setMessage('error', errorText[res.reason] || errorText.network);
        return;
      }
      licenseMessage = {
        kind: 'success',
        text: 'HisatorNotebook ' + res.status.plan.toUpperCase() + ' を確認しました！広告を非表示にしました。',
      };
      if (activeDialogName === 'license') renderLicensePanel();
    });
    body.appendChild(form);
  }

  // ---------------------------------------------------------------------------
  // Visitor counter (footer) — Abacus API, counted once per browser per day
  // ---------------------------------------------------------------------------
  let visitorCount = null;

  function renderVisitorCount() {
    if (!dom.footerVisitors || !dom.footerVisitorsCount) return;
    if (visitorCount === null) {
      dom.footerVisitors.hidden = true;
      return;
    }
    let text;
    try {
      text = visitorCount.toLocaleString('ja-JP');
    } catch (_) {
      text = String(visitorCount);
    }
    dom.footerVisitorsCount.textContent = text;
    dom.footerVisitors.hidden = false;
  }

  function loadVisitorCount() {
    if (!dom.footerVisitors || typeof window.fetch !== 'function') return;
    if (!/^https?:$/.test(window.location.protocol)) return;
    const now = new Date();
    const today = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
    const lastDay = safeGet(VISITOR_DAY_KEY);
    const alreadyCounted = lastDay === today;
    const primaryUrl = VISITOR_API + (alreadyCounted ? '/get/' : '/hit/') + VISITOR_COUNTER;
    const fallbackUrl = VISITOR_API + '/hit/' + VISITOR_COUNTER;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller
      ? window.setTimeout(function () {
          controller.abort();
        }, 8000)
      : 0;

    function fetchJson(u) {
      return window
        .fetch(u, { cache: 'no-store', credentials: 'omit', signal: controller ? controller.signal : undefined })
        .then(function (res) {
          return res.ok ? res.json() : null;
        });
    }

    fetchJson(primaryUrl)
      .then(function (data) {
        if (!data && alreadyCounted) return fetchJson(fallbackUrl);
        return data;
      })
      .then(function (data) {
        const raw = data ? (data.value !== undefined ? data.value : data.count) : undefined;
        const n = Number(raw);
        if (raw === undefined || raw === null || !Number.isFinite(n) || n < 0) return;
        if (!alreadyCounted) safeSet(VISITOR_DAY_KEY, today);
        visitorCount = Math.floor(n) + VISITOR_COUNT_OFFSET;
        renderVisitorCount();
      })
      .catch(function () {})
      .then(function () {
        if (timer) window.clearTimeout(timer);
      });
  }

  async function copyText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // fallback below
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  // ---------------------------------------------------------------------------
  // Events binding
  // ---------------------------------------------------------------------------
  function bindEvents() {
    let geocodeReqId = 0;
    dom.placeForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const q = dom.placeInput.value.trim();
      if (!q) return;
      const myReqId = ++geocodeReqId;
      const startSeq = centerSeq;
      const btn = dom.placeForm.querySelector('button');
      btn.disabled = true;
      try {
        const hit = await geocode(q);
        if (myReqId !== geocodeReqId) return;
        if (!hit) {
          showToast('「' + q + '」が見つかりませんでした');
        } else if (startSeq === centerSeq) {
          dom.placeInput.blur();
          setCenter(hit.lat, hit.lng, hit.label, { fit: true });
        }
      } catch (_) {
        if (myReqId !== geocodeReqId) return;
        showToast('地名検索に失敗しました。時間をおいて再度お試しください');
      } finally {
        if (myReqId === geocodeReqId) btn.disabled = false;
      }
    });

    dom.placeInput.addEventListener('blur', function () {
      window.setTimeout(showPendingAdIfAny, 300);
    });

    dom.locateBtn.addEventListener('click', function () {
      locate({ silent: false });
    });

    dom.radiusRange.addEventListener('input', function () {
      setRadius(dom.radiusRange.value, { deferPersist: true });
      cancelPendingFit();
      radiusFitTimer = window.setTimeout(function () {
        radiusFitTimer = null;
        fitToRadius();
      }, 250);
    });

    dom.radiusRange.addEventListener('change', function () {
      savePrefs();
      updateUrl();
    });

    dom.radiusPresets.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-r]');
      if (btn) setRadius(btn.dataset.r, { fit: true });
    });

    if (dom.keywordInput) {
      dom.keywordInput.addEventListener('input', function () {
        state.keyword = dom.keywordInput.value;
        state.visibleCount = PAGE_SIZE;
        updateUrl();
        render();
      });
      dom.keywordInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          dom.keywordInput.blur();
        }
      });
      dom.keywordInput.addEventListener('blur', function () {
        window.setTimeout(showPendingAdIfAny, 300);
      });
    }

    if (dom.keywordClearBtn) {
      dom.keywordClearBtn.addEventListener('click', function () {
        state.keyword = '';
        state.visibleCount = PAGE_SIZE;
        if (dom.keywordInput) dom.keywordInput.value = '';
        updateUrl();
        render();
        if (dom.keywordInput) dom.keywordInput.focus();
      });
    }

    if (dom.quickFilterChips) {
      dom.quickFilterChips.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-cond]');
        if (!btn) return;
        const c = btn.dataset.cond;
        if (c === 'available') {
          state.onlyAvailable = !state.onlyAvailable;
        } else if (c === 'livehouse' || c === 'hall') {
          state.venueType = state.venueType === c ? '' : c;
        }
        state.visibleCount = PAGE_SIZE;
        savePrefs();
        updateUrl();
        render();
      });
    }

    dom.categoryChips.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.category = btn.dataset.cat;
      state.visibleCount = PAGE_SIZE;
      updateUrl();
      render();
    });

    dom.dateFilter.addEventListener('change', function () {
      state.dateFilter = dom.dateFilter.value;
      state.visibleCount = PAGE_SIZE;
      updateUrl();
      render();
    });

    dom.sortSelect.addEventListener('change', function () {
      state.sort = dom.sortSelect.value;
      state.visibleCount = PAGE_SIZE;
      savePrefs();
      updateUrl();
      render();
    });

    if (dom.sourceFilter) {
      dom.sourceFilter.addEventListener('change', function () {
        state.source = dom.sourceFilter.value;
        state.visibleCount = PAGE_SIZE;
        updateUrl();
        render();
      });
    }

    if (dom.listMoreBtn) {
      dom.listMoreBtn.addEventListener('click', function () {
        state.visibleCount += PAGE_SIZE;
        render();
      });
    }

    dom.eventList.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) return;
      const card = e.target.closest('.event-card');
      if (card) selectEvent(card.dataset.id, { panMap: true });
    });

    dom.eventList.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.event-card');
      if (!card || e.target !== card) return;
      e.preventDefault();
      selectEvent(card.dataset.id, { panMap: true });
    });

    dom.shareBtn.addEventListener('click', async function () {
      updateUrl();
      const url = window.location.href;
      const kwText = state.keyword.trim() ? '（「' + state.keyword.trim() + '」）' : '';
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'ライブレーダー',
            text: '半径' + state.radiusKm + 'kmのライブ情報' + kwText,
            url: url,
          });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      const copied = await copyText(url);
      showToast(copied ? 'この条件のURLをコピーしました' : 'URLをコピーできませんでした');
    });

    // Dialogs
    document.querySelectorAll('[data-dialog-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeDialog();
      });
    });
    let overlayPointerDown = null;
    Object.keys(dialogs).forEach(function (name) {
      if (!dialogs[name]) return;
      dialogs[name].addEventListener('mousedown', function (e) {
        overlayPointerDown = e.target === dialogs[name] ? name : null;
      });
      dialogs[name].addEventListener('click', function (e) {
        if (e.target === dialogs[name] && overlayPointerDown === name) closeDialog();
        overlayPointerDown = null;
      });
    });
    document.addEventListener('keydown', function (e) {
      if (!activeDialogName) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDialog();
        return;
      }
      if (e.key === 'Tab') {
        const panel = dialogs[activeDialogName];
        const focusables = Array.from(
          panel.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')
        ).filter(function (node) {
          return node.offsetParent !== null;
        });
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !panel.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !panel.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    dom.sourcesOpeners.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDialog('sources', btn);
      });
    });

    dom.licenseOpeners.forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDialog('license', btn);
      });
    });

    dom.headerAdBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        showAdPopupDialog({ manual: true, openerEl: btn });
      });
    });

    dom.adPopupLicenseBtn.addEventListener('click', function () {
      closeDialog({ restoreFocus: false, suppressPendingAd: true });
      openDialog('license', document.getElementById('footer-license-btn'));
    });
  }

  // ---------------------------------------------------------------------------
  // Init
  // ---------------------------------------------------------------------------
  function readInitialState() {
    try {
      const prefs = JSON.parse(safeGet(PREFS_KEY) || 'null');
      if (prefs) {
        if (prefs.radiusKm) state.radiusKm = clampRadius(prefs.radiusKm);
        if (['distance', 'date', 'price'].includes(prefs.sort)) state.sort = prefs.sort;
        if (typeof prefs.onlyAvailable === 'boolean') state.onlyAvailable = prefs.onlyAvailable;
        if (['', 'livehouse', 'hall'].includes(prefs.venueType)) state.venueType = prefs.venueType;
      }
    } catch (_) {
      // ignore broken prefs
    }
    const params = new URLSearchParams(window.location.search);
    const lat = parseFloat(params.get('lat'));
    const lng = parseFloat(params.get('lng'));
    const fromUrl = isValidLatLng(lat, lng);
    if (fromUrl) state.center = { lat: lat, lng: lng, label: '共有された地点' };
    if (params.get('r')) state.radiusKm = clampRadius(params.get('r'));
    if (params.has('q')) state.keyword = params.get('q') || '';
    if (params.has('cond')) {
      const set = new Set((params.get('cond') || '').split(','));
      state.onlyAvailable = set.has('available');
      state.venueType = set.has('livehouse') ? 'livehouse' : set.has('hall') ? 'hall' : '';
    }
    if (params.get('cat')) state.category = params.get('cat');
    if (['all', 'soon', 'week', 'month', 'weekend'].includes(params.get('d'))) state.dateFilter = params.get('d');
    if (params.get('src')) state.source = params.get('src');
    if (['distance', 'date', 'price'].includes(params.get('sort'))) state.sort = params.get('sort');

    dom.dateFilter.value = state.dateFilter;
    dom.sortSelect.value = state.sort;
    dom.centerLabel.textContent = state.center.label;
    if (dom.keywordInput) dom.keywordInput.value = state.keyword;
    return fromUrl;
  }

  async function init() {
    const centerFromUrl = readInitialState();
    initMap();
    syncMapCenter();
    fitToRadius();
    bindEvents();

    if (licenseApi) {
      licenseApi.setAdTriggerHandler(function (opts) {
        showAdPopupDialog(opts);
      });
      licenseApi.onChange(applyLicenseUi);
    }
    applyLicenseUi();
    loadVisitorCount();

    renderRadiusUi();
    renderQuickFilterUi();
    const ok = await loadEvents();
    if (ok) {
      renderCategoryChips();
      renderSourceFilter();
      render();
    } else {
      renderSourcesBar();
      renderPortalHub();
    }

    // Use the current location automatically only when the browser already allows it
    if (!centerFromUrl && navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then(function (p) {
          if (p.state === 'granted') locate({ silent: true });
        })
        .catch(function () {});
    }
  }

  init();
})();

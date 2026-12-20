// /seguir/#ABCDEFGHJKLM: the link a trip's organizer sends to family and friends from the app («Enlace para la
// familia»). The page shows the trip read-only, day by day, from GET /v1/follow/{code} on nippon2go-api, which sends
// only the title, the dates, each day's city and its plans with their time (never notes, flights, stays, bookings or
// anyone's name).
// - The code (12 characters from the invitations' alphabet, with or without dashes) stays in the fragment, so it never
//   reaches this site's server, nor other sites as a referrer.
// - "Today" is the date in Japan (Asia/Tokyo), as the trip's days are, and so is «Actualizado». Before the trip the
//   page says how many days are left, after it that it is over; with only a month, or no dates yet, neither.
// - Plans in the order the server sends them, which is the order the apps show the day, never sorted by time. Google
//   places have no stored name (Google's terms), so they come with title null and show their kind (Visita, Comida,
//   Actividad) in grey, without calling Google.
// - Everything from the server goes in as text (textContent), never as HTML. Colours come from the app's cities
//   (CityTheme) by the canonical name the server sends; any other city is grey. The names are the app's own in each
//   language (its Core.json and Catalog.json); an unknown city is shown as it came.
// - In the app's 7 languages, from the browser's, as abrir.js picks it (English when it isn't one of the seven).
//   French uses «tu», like the app, with a no-break space before ? ! : ; and inside « ».
// - The store buttons go through /go/?c=seguidor, which sends each phone to its store and counts the taps without
//   cookies; &lang= keeps /go/ in the reader's language (without it /go/ is in Spanish). Nothing else is counted, no
//   cookies, nothing stored on the device.
// - Errors: 404 (follow_not_found, and the {"error":"not_found"} production gives until the server has the route) and
//   410 (revoked or expired) say the link no longer works, as does a link without a valid code; 429, a server error or
//   no network offer «Reintentar».
(function () {
  var API = 'https://nippon2go-api-820725286359.europe-southwest1.run.app';
  var CODE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/;
  var DAY = /^\d{4}-\d{2}-\d{2}$/;
  var MONTH = /^\d{4}-\d{2}$/;
  var HOME = { es: '/es/', en: '/', fr: '/fr/', de: '/de/', it: '/it/', ko: '/ko/', zh: '/zh-hant/' };
  var PRIVACY = { es: '/es/privacidad/', en: '/privacy/', fr: '/fr/confidentialite/', de: '/de/datenschutz/',
    it: '/it/privacy/', ko: '/ko/privacy/', zh: '/zh-hant/privacy/' };

  var TEXT = {
    es: { locale: 'es-ES', page: 'Seguir el viaje', trip: 'Viaje a Japón', loading: 'Cargando el viaje…',
      day: '1 día', days: '{n} días', dayN: 'Día {n}', today: 'Hoy', todayDay: 'Hoy · día {n}',
      startsIn: 'Empieza en {n} días', startsTomorrow: 'Empieza mañana', ended: 'Viaje terminado',
      plan: '1 plan', plans: '{n} planes', noPlans: 'Sin planes', cities: 'Ciudades',
      updated: 'Actualizado el {date} (hora de Japón)', privacy: 'Privacidad',
      cta: '¿Vas a Japón? Planifícalo gratis con Nippon2Go',
      goneTitle: 'Este enlace ya no funciona',
      goneText: 'Puede que haya caducado o que lo hayan anulado. Pide uno nuevo a quien organiza el viaje.',
      failTitle: 'No hemos podido cargar el viaje', failText: 'Comprueba la conexión y vuelve a intentarlo.',
      retry: 'Reintentar' },
    en: { locale: 'en-GB', page: 'Follow the trip', trip: 'Trip to Japan', loading: 'Loading the trip…',
      day: '1 day', days: '{n} days', dayN: 'Day {n}', today: 'Today', todayDay: 'Today · day {n}',
      startsIn: 'Starts in {n} days', startsTomorrow: 'Starts tomorrow', ended: 'Trip finished',
      plan: '1 plan', plans: '{n} plans', noPlans: 'No plans', cities: 'Cities',
      updated: 'Updated {date} (Japan time)', privacy: 'Privacy',
      cta: 'Going to Japan? Plan it free with Nippon2Go',
      goneTitle: 'This link no longer works',
      goneText: 'It may have expired or been cancelled. Ask the person organizing the trip for a new one.',
      failTitle: 'We couldn’t load the trip', failText: 'Check your connection and try again.',
      retry: 'Retry' },
    fr: { locale: 'fr-FR', page: 'Suivre le voyage', trip: 'Voyage au Japon', loading: 'Chargement du voyage…',
      day: '1 jour', days: '{n} jours', dayN: 'Jour {n}', today: 'Aujourd’hui', todayDay: 'Aujourd’hui · jour {n}',
      startsIn: 'Commence dans {n} jours', startsTomorrow: 'Commence demain', ended: 'Voyage terminé',
      plan: '1 activité', plans: '{n} activités', noPlans: 'Aucune activité', cities: 'Villes',
      updated: 'Mis à jour le {date} (heure du Japon)', privacy: 'Confidentialité',
      cta: 'Tu pars au Japon\u00a0? Planifie ton voyage gratuitement avec Nippon2Go',
      goneTitle: 'Ce lien ne fonctionne plus',
      goneText: 'Il a peut-être expiré ou été annulé. Demandes-en un nouveau à la personne qui organise le voyage.',
      failTitle: 'Impossible de charger le voyage', failText: 'Vérifie ta connexion et réessaie.',
      retry: 'Réessayer' },
    de: { locale: 'de-DE', page: 'Reise verfolgen', trip: 'Japanreise', loading: 'Reise wird geladen…',
      day: '1 Tag', days: '{n} Tage', dayN: 'Tag {n}', today: 'Heute', todayDay: 'Heute · Tag {n}',
      startsIn: 'Beginnt in {n} Tagen', startsTomorrow: 'Beginnt morgen', ended: 'Reise beendet',
      plan: '1 Vorhaben', plans: '{n} Vorhaben', noPlans: 'Keine Vorhaben', cities: 'Städte',
      updated: 'Aktualisiert am {date} (japanische Zeit)', privacy: 'Datenschutz',
      cta: 'Du reist nach Japan? Plane deine Reise kostenlos mit Nippon2Go',
      goneTitle: 'Dieser Link funktioniert nicht mehr',
      goneText: 'Vielleicht ist er abgelaufen oder wurde deaktiviert. Bitte die Person, die die Reise organisiert, um einen neuen.',
      failTitle: 'Die Reise konnte nicht geladen werden', failText: 'Prüfe deine Verbindung und versuche es noch einmal.',
      retry: 'Erneut versuchen' },
    it: { locale: 'it-IT', page: 'Segui il viaggio', trip: 'Viaggio in Giappone', loading: 'Caricamento del viaggio…',
      day: '1 giorno', days: '{n} giorni', dayN: 'Giorno {n}', today: 'Oggi', todayDay: 'Oggi · giorno {n}',
      startsIn: 'Inizia tra {n} giorni', startsTomorrow: 'Inizia domani', ended: 'Viaggio concluso',
      plan: '1 tappa', plans: '{n} tappe', noPlans: 'Nessuna tappa', cities: 'Città',
      updated: 'Aggiornato il {date} (ora del Giappone)', privacy: 'Privacy',
      cta: 'Vai in Giappone? Pianificalo gratis con Nippon2Go',
      goneTitle: 'Questo link non funziona più',
      goneText: 'Potrebbe essere scaduto o essere stato annullato. Chiedine uno nuovo a chi organizza il viaggio.',
      failTitle: 'Non siamo riusciti a caricare il viaggio', failText: 'Controlla la connessione e riprova.',
      retry: 'Riprova' },
    ko: { locale: 'ko-KR', page: '여행 따라가기', trip: '일본 여행', loading: '여행을 불러오는 중…',
      day: '1일', days: '{n}일', dayN: '{n}일차', today: '오늘', todayDay: '오늘 · {n}일차',
      startsIn: '{n}일 후 시작', startsTomorrow: '내일 시작', ended: '여행 종료',
      plan: '일정 1개', plans: '일정 {n}개', noPlans: '일정 없음', cities: '도시',
      updated: '{date} 업데이트 (일본 시간)', privacy: '개인정보 보호',
      cta: '일본에 가나요? Nippon2Go로 무료로 계획하세요',
      goneTitle: '더 이상 사용할 수 없는 링크입니다',
      goneText: '만료되었거나 취소되었을 수 있어요. 여행을 계획한 사람에게 새 링크를 요청하세요.',
      failTitle: '여행을 불러오지 못했어요', failText: '인터넷 연결을 확인하고 다시 시도하세요.',
      retry: '다시 시도' },
    zh: { locale: 'zh-Hant-TW', page: '追蹤行程', trip: '日本之旅', loading: '正在載入行程…',
      day: '1 天', days: '{n} 天', dayN: '第 {n} 天', today: '今天', todayDay: '今天 · 第 {n} 天',
      startsIn: '{n} 天後出發', startsTomorrow: '明天出發', ended: '旅程已結束',
      plan: '1 項行程', plans: '{n} 項行程', noPlans: '沒有安排', cities: '城市',
      updated: '更新於 {date}（日本時間）', privacy: '隱私',
      cta: '要去日本嗎？用 Nippon2Go 免費規劃行程',
      goneTitle: '這個連結已經失效',
      goneText: '連結可能已到期或被取消。請向規劃行程的人索取新的連結。',
      failTitle: '無法載入行程', failText: '請檢查網路連線後再試一次。',
      retry: '重試' }
  };

  // The app's cities by their canonical name (what the server sends): CityTheme's colour and the app's name in each
  // language where it differs (Core.json and Catalog.json). «Sin ciudad» and «Por decidir» are the app's own too.
  var CITIES = {
    'Tokio': { color: '#1F3B5E', en: 'Tokyo', fr: 'Tokyo', it: 'Tokyo', ko: '도쿄', zh: '東京' },
    'Kyoto': { color: '#477549', ko: '교토', zh: '京都' },
    'Osaka': { color: '#C44529', ko: '오사카', zh: '大阪' },
    'Nara': { color: '#6B4F8C', ko: '나라', zh: '奈良' },
    'Kamakura': { color: '#7A5C3B', ko: '가마쿠라', zh: '鎌倉' },
    'Yokohama': { color: '#2E7090', ko: '요코하마', zh: '橫濱' },
    'Hiroshima': { color: '#A33B54', ko: '히로시마', zh: '廣島' },
    'Hakone': { color: '#7A4E86', ko: '하코네', zh: '箱根' },
    'Kawaguchiko': { color: '#3F5C9A', ko: '가와구치코', zh: '河口湖' },
    'Nikko': { color: '#9A6E14', ko: '닛코', zh: '日光' },
    'Miyajima': { color: '#1E7B78', ko: '미야지마', zh: '宮島' },
    'Kanazawa': { color: '#9C3D6E', ko: '가나자와', zh: '金澤' },
    'Takayama': { color: '#5F6A26', ko: '다카야마', zh: '高山' },
    'Sin ciudad': { en: 'No city', fr: 'Sans ville', de: 'Keine Stadt', it: 'Nessuna città', ko: '도시 없음', zh: '未指定城市' },
    'Por decidir': { en: 'To be decided', fr: 'À décider', de: 'Noch offen', it: 'Da decidere', ko: '미정', zh: '待決定' }
  };
  var GREY = '#6E655E';
  // The plan kinds, named as the app names them (Visita, Comida, Actividad).
  var KINDS = {
    visit: { es: 'Visita', en: 'Visit', fr: 'Visite', de: 'Besichtigung', it: 'Visita', ko: '방문', zh: '參觀' },
    food: { es: 'Comida', en: 'Food', fr: 'Cuisine', de: 'Essen', it: 'Cibo', ko: '음식', zh: '美食' },
    activity: { es: 'Actividad', en: 'Activity', fr: 'Activité', de: 'Aktivität', it: 'Attività', ko: '액티비티', zh: '活動' }
  };

  // The same choice as abrir.js: the first of the browser's languages that the app has, else English.
  function language() {
    var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).toLowerCase().split('-')[0];
      if (TEXT[code]) return code;
    }
    return 'en';
  }
  var lang = language();
  var T = TEXT[lang];
  function $(id) { return document.getElementById(id); }
  function fill(text, values) { return text.replace(/\{(\w+)\}/g, function (_, key) { return values[key]; }); }
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  // The app's canonical name for what the server sends («kioto», «Tokyo», «Nikkō» too, as TravelCityNames does).
  function canonical(city) {
    var key = String(city).trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (key === 'kioto') return 'Kyoto';
    if (key === 'tokyo') return 'Tokio';
    for (var name in CITIES) {
      if (name.toLowerCase() === key) return name;
    }
    return city;
  }
  function cityName(city) {
    if (typeof city !== 'string' || !city.trim()) city = 'Sin ciudad';
    var known = CITIES[canonical(city)];
    if (!known) return city;
    return known[lang] || canonical(city);
  }
  function cityColor(city) {
    var known = typeof city === 'string' ? CITIES[canonical(city)] : null;
    return (known && known.color) || GREY;
  }
  function count(n, one, many) { return n === 1 ? one : fill(many, { n: n }); }

  // Dates. A trip day is a calendar date with no time zone, so it is formatted in UTC; times are shown in Japan's.
  function parseDay(text) {
    var parts = text.split('-').map(Number);
    return new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  }
  function addDays(text, n) {
    return new Date(parseDay(text).getTime() + n * 86400000).toISOString().slice(0, 10);
  }
  function daysBetween(from, to) { return Math.round((parseDay(to) - parseDay(from)) / 86400000); }
  function japanToday() {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date()).forEach(function (part) { p[part.type] = part.value; });
    return p.year + '-' + p.month + '-' + p.day;
  }
  // «lun 5 abr»: in Spanish as the app writes it, without the browser's dots and comma.
  function shortDate(text) {
    try {
      var f = new Intl.DateTimeFormat(T.locale, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
      if (lang !== 'es') return f.format(parseDay(text));
      var p = {};
      f.formatToParts(parseDay(text)).forEach(function (part) { p[part.type] = part.value; });
      return [p.weekday, p.day, p.month].join(' ').replace(/\./g, '');
    } catch (e) { return text; }
  }
  // «2027年4月3日至14日»: browsers write Chinese ranges as 2027/4/3至2027/4/14.
  function chineseRange(start, end) {
    var a = start.split('-').map(Number), b = end.split('-').map(Number);
    var first = a[0] + '年' + a[1] + '月' + a[2] + '日';
    if (a[0] !== b[0]) return first + '至' + b[0] + '年' + b[1] + '月' + b[2] + '日';
    return first + '至' + (a[1] !== b[1] ? b[1] + '月' : '') + b[2] + '日';
  }
  function tripDates(timing, dayCount) {
    var days = dayCount ? count(dayCount, T.day, T.days) : '';
    var when = '';
    try {
      if (timing.kind === 'exact' && DAY.test(timing.start) && DAY.test(timing.end)) {
        var f = new Intl.DateTimeFormat(T.locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
        when = f.formatRange ? f.formatRange(parseDay(timing.start), parseDay(timing.end))
          : f.format(parseDay(timing.start)) + ' – ' + f.format(parseDay(timing.end));
        if (lang === 'es') when = when.replace(/\./g, '');
        // Italian ranges come as «03–14 apr»: without the leading zero.
        if (lang === 'it') when = when.replace(/\b0(\d)/g, '$1');
        if (lang === 'zh') when = chineseRange(timing.start, timing.end);
      } else if (timing.kind === 'month' && MONTH.test(timing.month)) {
        when = new Intl.DateTimeFormat(T.locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(parseDay(timing.month + '-01'));
      }
    } catch (e) { when = ''; }
    return [when, days].filter(Boolean).join(' · ');
  }
  function updatedText(iso) {
    var date = new Date(iso);
    if (typeof iso !== 'string' || isNaN(date.getTime())) return '';
    try {
      var options = { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Tokyo' };
      var yearOf = function (d) { return new Intl.DateTimeFormat('en-US', { year: 'numeric', timeZone: 'Asia/Tokyo' }).format(d); };
      if (yearOf(date) !== yearOf(new Date())) options.year = 'numeric';
      var text = new Intl.DateTimeFormat(T.locale, options).format(date);
      return fill(T.updated, { date: lang === 'es' ? text.replace(/\./g, '') : text });
    } catch (e) { return ''; }
  }

  // The page's fixed texts and links, in the reader's language.
  document.documentElement.lang = lang === 'zh' ? 'zh-Hant-TW' : lang;
  document.title = T.page + ' · Nippon2Go';
  $('home').href = HOME[lang];
  $('privacy').href = PRIVACY[lang];
  $('privacy').textContent = T.privacy;
  $('cta').textContent = T.cta;
  $('retry').textContent = T.retry;
  $('bar').setAttribute('aria-label', T.cities);
  Array.prototype.forEach.call(document.querySelectorAll('.stores a'), function (a) {
    a.href = '/go/?c=seguidor&lang=' + lang;
  });

  function showState(kind) {
    $('trip').hidden = kind !== 'trip';
    $('state').hidden = kind === 'trip';
    $('state-icon').hidden = kind === 'loading';
    $('retry').hidden = kind !== 'fail';
    $('state-title').hidden = kind === 'loading';
    $('state-title').textContent = kind === 'gone' ? T.goneTitle : kind === 'fail' ? T.failTitle : '';
    $('state-text').textContent = kind === 'gone' ? T.goneText : kind === 'fail' ? T.failText : T.loading;
    if (kind !== 'trip') document.title = (kind === 'gone' ? T.goneTitle : T.page) + ' · Nippon2Go';
  }

  function planList(plans) {
    var list = el('ul', 'plans');
    plans.forEach(function (plan) {
      plan = plan || {};
      var row = el('li', 'plan');
      row.appendChild(el('span', 'time', typeof plan.time === 'string' ? plan.time : ''));
      var named = typeof plan.title === 'string' && plan.title.trim() !== '';
      var kind = KINDS[plan.kind] || KINDS.activity;
      row.appendChild(el('span', named ? 'title' : 'title kind', named ? plan.title : kind[lang]));
      list.appendChild(row);
    });
    return list;
  }

  function render(trip) {
    var timing = trip.timing && typeof trip.timing === 'object' ? trip.timing : {};
    var exact = timing.kind === 'exact' && DAY.test(timing.start) && DAY.test(timing.end);
    var days = trip.days.filter(function (day) { return day && typeof day === 'object'; });
    var today = exact ? japanToday() : null;
    function dateOf(day, index) {
      if (DAY.test(day.date)) return day.date;
      return exact ? addDays(timing.start, (Number(day.number) || index + 1) - 1) : null;
    }
    function plansOf(day) { return Array.isArray(day.plans) ? day.plans : []; }
    function numberOf(day, index) { return Number(day.number) || index + 1; }

    var title = typeof trip.title === 'string' && trip.title.trim() ? trip.title : T.trip;
    $('title').textContent = title;
    document.title = title + ' · Nippon2Go';
    $('dates').textContent = tripDates(timing, days.length || Number(timing.dayCount) || 0);

    // The bar: one segment per run of days in the same city.
    var bar = $('bar');
    bar.textContent = '';
    var runs = [];
    days.forEach(function (day, index) {
      var key = typeof day.city === 'string' && day.city.trim() ? canonical(day.city) : null;
      var last = runs[runs.length - 1];
      if (last && last.key === key) last.days++;
      else runs.push({ key: key, city: day.city, days: 1, today: false });
      if (today && dateOf(day, index) === today) runs[runs.length - 1].today = true;
    });
    runs.forEach(function (run) {
      var segment = el('div', run.today ? 'segment today' : 'segment');
      segment.style.flex = run.days + ' 1 0';
      segment.style.background = cityColor(run.city);
      var name = cityName(run.city);
      segment.title = name + ' · ' + count(run.days, T.day, T.days);
      segment.appendChild(el('span', 'label', name));
      bar.appendChild(segment);
    });
    bar.setAttribute('aria-label', T.cities + ': ' + runs.map(function (run) {
      return cityName(run.city) + ' (' + count(run.days, T.day, T.days) + ')';
    }).join(', '));

    // Today, or how long until the trip, or that it is over (only with exact dates).
    var now = $('now');
    now.textContent = '';
    if (exact) {
      var card = el('div', 'now');
      if (today < timing.start) {
        var left = daysBetween(today, timing.start);
        card.appendChild(el('p', 'now-big', left === 1 ? T.startsTomorrow : fill(T.startsIn, { n: left })));
      } else if (today > timing.end) {
        card.style.borderLeftColor = GREY;
        card.appendChild(el('p', 'now-big', T.ended));
      } else {
        var index = -1;
        days.forEach(function (day, i) { if (index < 0 && dateOf(day, i) === today) index = i; });
        if (index >= 0) {
          var day = days[index];
          var color = cityColor(day.city);
          card.style.borderLeftColor = color;
          var head = el('p', 'now-head', [fill(T.todayDay, { n: numberOf(day, index) }), shortDate(today), cityName(day.city)].join(' · '));
          head.style.color = color;
          card.appendChild(head);
          if (plansOf(day).length) card.appendChild(planList(plansOf(day)));
          else card.appendChild(el('p', 'empty', T.noPlans));
        } else {
          card = null;
        }
      }
      if (card) now.appendChild(card);
    }

    // Every day, as a row that opens on its plans.
    var list = $('days');
    list.textContent = '';
    days.forEach(function (day, index) {
      var plans = plansOf(day);
      var date = dateOf(day, index);
      var item = el(plans.length ? 'details' : 'div', 'day');
      var row = el(plans.length ? 'summary' : 'div', 'day-row');
      var dot = el('span', 'dot');
      dot.style.background = cityColor(day.city);
      dot.setAttribute('aria-hidden', 'true');
      row.appendChild(dot);
      var label = el('span', 'day-label');
      label.appendChild(el('b', '', fill(T.dayN, { n: numberOf(day, index) })));
      label.appendChild(document.createTextNode([''].concat(date ? [shortDate(date)] : [], [cityName(day.city)]).join(' · ')));
      if (today && date === today) label.appendChild(el('span', 'tag', T.today));
      row.appendChild(label);
      var right = el('span', 'day-count', plans.length ? count(plans.length, T.plan, T.plans) : T.noPlans);
      if (plans.length) {
        var chevron = el('span', 'chevron', '›');
        chevron.setAttribute('aria-hidden', 'true');
        right.appendChild(chevron);
      }
      row.appendChild(right);
      item.appendChild(row);
      if (plans.length) item.appendChild(planList(plans));
      list.appendChild(item);
    });

    var updated = updatedText(trip.updatedAt);
    $('updated').textContent = updated;
    $('sep').hidden = !updated;

    showState('trip');
    fitLabels();
  }

  // A city's name shows inside its segment only when it fits.
  function fitLabels() {
    Array.prototype.forEach.call(document.querySelectorAll('#bar .segment'), function (segment) {
      var label = segment.firstChild;
      label.style.visibility = '';
      if (label.offsetWidth > segment.clientWidth - 12) label.style.visibility = 'hidden';
    });
  }
  window.addEventListener('resize', fitLabels);

  function code() {
    var text = '';
    try { text = decodeURIComponent((location.hash || '').slice(1)); } catch (e) { return null; }
    text = text.toUpperCase().replace(/[\s-]/g, '');
    return CODE.test(text) ? text : null;
  }

  function load() {
    var current = code();
    if (!current) return showState('gone');
    showState('loading');
    fetch(API + '/v1/follow/' + current, { credentials: 'omit', cache: 'no-store' })
      .then(function (response) {
        if (response.status === 400 || response.status === 404 || response.status === 410) return 'gone';
        if (!response.ok) throw new Error('status ' + response.status);
        return response.json();
      })
      .then(function (trip) {
        if (trip === 'gone') return showState('gone');
        if (!trip || typeof trip !== 'object' || !Array.isArray(trip.days)) throw new Error('unexpected response');
        render(trip);
      })
      .catch(function () { showState('fail'); });
  }

  $('retry').addEventListener('click', load);
  // Another link pasted over this one.
  window.addEventListener('hashchange', load);
  load();
})();

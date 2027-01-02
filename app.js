/* Le schermate del sito, sul modello della versione light dell'app. */
(function () {
  'use strict';
  const PLAY = 'https://play.google.com/store/apps/details?id=app.milestonely';
  const SITE = 'https://milestonely.app';
  const PRIVACY = 'https://mjf76.github.io/milestonely-privacy/';
  const LANGS = { it: 'Italiano', en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español' };
  const EMOJI = { Coppia: '❤️', Nascita: '🎂', Personalizzato: '✨' };
  const E = Engine, F = Format, root = document.getElementById('app');

  /* ---------- Dati, solo nel browser ---------- */
  const KEY = 'milestonely';
  let canSave = true;
  let state = { events: [], theme: 'light', lang: 'system' };

  const isoOf = (t) => {
    const p = E.parts(t), z = (n, k) => String(n).padStart(k, '0');
    return `${z(p.y, 4)}-${z(p.m, 2)}-${z(p.d, 2)}`;
  };
  function cleanEvent(e) {
    const m = e && /^(\d{4})-(\d\d)-(\d\d)$/.exec(e.date);
    const date = m && E.valid(+m[1], +m[2], +m[3], Infinity);
    if (date === null || date === undefined || !EMOJI[e.type] || !e.id) return null;
    return { id: String(e.id), name: String(e.name || '').slice(0, 40), type: e.type, date };
  }
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY)) || {};
      state = {
        events: (Array.isArray(d.events) ? d.events : []).map(cleanEvent).filter(Boolean),
        theme: d.theme === 'dark' ? 'dark' : 'light',
        lang: LANGS[d.lang] ? d.lang : 'system',
      };
    } catch (e) { /* dati illeggibili o salvataggio vietato: si parte da zero */ }
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({
        ...state, events: state.events.map((e) => ({ ...e, date: isoOf(e.date) })) }));
      canSave = true;
    } catch (e) { canSave = false; }
  }

  /* ---------- Lingua e tema ---------- */
  let lang = 'it';
  const t = (k, arg) => F.tr(lang, k, arg);
  const num = (n) => F.num(n, lang);
  function applyPrefs() {
    const wanted = (navigator.languages || [navigator.language || 'en']).map((x) => x.slice(0, 2).toLowerCase());
    lang = state.lang !== 'system' ? state.lang : wanted.find((x) => LANGS[x]) || 'en';
    document.documentElement.lang = lang;
    document.documentElement.dataset.theme = state.theme;
    document.title = t('pageTitle');
    document.querySelector('meta[name=description]').content = t('pageDesc');
    document.querySelector('meta[name=theme-color]').content = state.theme === 'dark' ? '#17161F' : '#F5F4FF';
  }

  const daysCaption = (type, n) =>
    t(type === 'Coppia' ? 'liteDaysCouple' : type === 'Nascita' ? 'liteDaysBirth' : 'liteDaysOther', n);
  const unitName = (u, n) => t({ years: 'liteUnitYears', months: 'liteUnitMonths', weeks: 'liteUnitWeeks',
    days: 'liteDaysOther', hours: 'liteUnitHours', minutes: 'liteUnitMinutes', seconds: 'liteUnitSeconds' }[u], n);
  const label = (m) => `${num(m.value)} ${unitName(m.unit, m.value)}`;

  /* ---------- Piccoli aiuti ---------- */
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else if (k === 'style') el.style.cssText = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
    el.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
    return el;
  }
  // Icone Material (Apache 2.0), le stesse dell'app.
  const PATHS = {
    settings: 'M19.43 12.98c.04-.32.07-.64.07-.98s-.03-.66-.07-.98l2.11-1.65c.19-.15.24-.42.12-.64l-2-3.46c-.09-.16-.26-.25-.44-.25-.06 0-.12.01-.17.03l-2.49 1c-.52-.4-1.08-.73-1.69-.98l-.38-2.65C14.46 2.18 14.25 2 14 2h-4c-.25 0-.46.18-.49.42l-.38 2.65c-.61.25-1.17.59-1.69.98l-2.49-1c-.06-.02-.12-.03-.18-.03-.17 0-.34.09-.43.25l-2 3.46c-.13.22-.07.49.12.64l2.11 1.65c-.04.32-.07.65-.07.98s.03.66.07.98l-2.11 1.65c-.19.15-.24.42-.12.64l2 3.46c.09.16.26.25.44.25.06 0 .12-.01.17-.03l2.49-1c.52.4 1.08.73 1.69.98l.38 2.65c.03.24.24.42.49.42h4c.25 0 .46-.18.49-.42l.38-2.65c.61-.25 1.17-.59 1.69-.98l2.49 1c.06.02.12.03.18.03.17 0 .34-.09.43-.25l2-3.46c.12-.22.07-.49-.12-.64l-2.11-1.65zm-1.98-1.71c.04.31.05.52.05.73s-.02.43-.05.73l-.14 1.13.89.7 1.08.84-.7 1.21-1.27-.51-1.04-.42-.9.68c-.43.32-.84.56-1.25.73l-1.06.43-.16 1.13-.2 1.35h-1.4l-.19-1.35-.16-1.13-1.06-.43c-.43-.18-.83-.41-1.23-.71l-.91-.7-1.06.43-1.27.51-.7-1.21 1.08-.84.89-.7-.14-1.13c-.03-.31-.05-.54-.05-.74s.02-.43.05-.73l.14-1.13-.89-.7-1.08-.84.7-1.21 1.27.51 1.04.42.9-.68c.43-.32.84-.56 1.25-.73l1.06-.43.16-1.13.2-1.35h1.39l.19 1.35.16 1.13 1.06.43c.43.18.83.41 1.23.71l.91.7 1.06-.43 1.27-.51.7 1.21-1.07.85-.89.7.14 1.13zM12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z',
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    edit: 'M14.06 9.02l.92.92L5.92 19H5v-.92l9.06-9.06M17.66 3c-.25 0-.51.1-.7.29l-1.83 1.83 3.75 3.75 1.83-1.83c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.2-.2-.45-.29-.71-.29zm-3.6 3.19L3 17.25V21h3.75L17.81 9.94l-3.75-3.75z',
    del: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM8 9h8v10H8V9zm7.5-5l-1-1h-5l-1 1H5v2h14V4z',
    share: 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z',
    calendar: 'M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2zm-8 4H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z',
    add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    bell: 'M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z',
    moon: 'M9.37 5.51A7.35 7.35 0 0 0 9.1 7.5c0 4.08 3.32 7.4 7.4 7.4.68 0 1.35-.09 1.99-.27A7.014 7.014 0 0 1 12 19c-3.86 0-7-3.14-7-7 0-2.93 1.81-5.45 4.37-6.49zM12 3a9 9 0 1 0 9 9c0-.46-.04-.92-.1-1.36a5.389 5.389 0 0 1-4.4 2.26 5.403 5.403 0 0 1-3.14-9.8c-.44-.06-.9-.1-1.36-.1z',
    globe: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.92 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.987 7.987 0 0 1 5.08 16zm2.95-8H5.08a7.987 7.987 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z',
    play: 'M5 3v18l15-9L5 3z',
    shield: 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm7 10c0 4.52-2.98 8.69-7 9.93-4.02-1.24-7-5.41-7-9.93V6.3l7-3.11 7 3.11V11z',
    download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
  };
  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    p.setAttribute('d', PATHS[name]);
    svg.append(p);
    return svg;
  }
  const iconBtn = (name, title, onclick, cls = '') =>
    h('button', { class: `icon ${cls}`, type: 'button', title, 'aria-label': title, onclick }, icon(name));
  const playBtn = (cls = '') => h('a', { class: `btn ${cls}`, href: PLAY, target: '_blank', rel: 'noopener' },
    icon('play'), t('getApp'));

  /* Finestra: si chiude con Esc, col tasto indietro o toccando fuori. */
  function openDialog(cls, build, name) {
    const dlg = h('dialog', { class: cls, 'aria-label': name });
    dlg.append(...[build(dlg)].flat());
    // Conta solo se anche la pressione è iniziata fuori (non selezionando testo).
    let outside = false;
    const isOut = (ev) => {
      const r = dlg.getBoundingClientRect();
      return ev.target === dlg && (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom);
    };
    dlg.addEventListener('pointerdown', (ev) => { outside = isOut(ev); });
    dlg.addEventListener('click', (ev) => { if (outside && isOut(ev)) dlg.close(); });
    // L'evento "close" arriva in ritardo: la finestra va tolta subito.
    dlg.close = () => { HTMLDialogElement.prototype.close.call(dlg); dlg.remove(); };
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
    return dlg;
  }

  /* ---------- Modulo: tipo, data, nome facoltativo ---------- */
  function dateForm(existing, submitLabel, onSubmit) {
    let type = existing ? existing.type : 'Coppia';
    let date = existing ? existing.date : null;
    const p2 = (n) => String(n).padStart(2, '0');
    const masked = (x) => { const p = E.parts(x); return `${p2(p.d)}/${p2(p.m)}/${String(p.y).padStart(4, '0')}`; };

    const buttons = [['Coppia', 'liteTypeCouple'], ['Nascita', 'liteTypeBirth'], ['Personalizzato', 'liteTypeOther']]
      .map(([v, k]) => h('button', { class: 'type', type: 'button', 'data-type': v, onclick: () => { type = v; sync(); } },
        h('span', { 'aria-hidden': 'true' }, EMOJI[v]), h('b', null, t(k))));
    const dateIn = h('input', { id: 'f-date', inputmode: 'numeric', autocomplete: 'off', placeholder: t('dateHint'),
      'aria-describedby': 'f-error', value: date === null ? '' : masked(date) });
    const dateLabel = h('label', { for: 'f-date' });
    const picker = h('input', { type: 'date', min: '1900-01-01', 'aria-label': t('selectDate'), tabindex: '-1' });
    const error = h('div', { class: 'error', id: 'f-error', role: 'alert' });
    const dateField = h('div', { class: 'field date' }, dateIn, dateLabel,
      h('span', { class: 'pick', title: t('selectDate') }, icon('calendar'), picker), error);
    const nameIn = h('input', { id: 'f-name', maxlength: '40', autocomplete: 'off', autocapitalize: 'sentences',
      value: existing ? existing.name : '' });
    const submit = h('button', { class: 'btn submit', type: 'submit' }, submitLabel);

    function sync() {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === type)));
      dateLabel.textContent = t(type === 'Coppia' ? 'liteStartDateCouple' : type === 'Nascita' ? 'liteStartDateBirth' : 'liteStartDateOther');
      nameIn.placeholder = t(type === 'Coppia' ? 'liteNameHintCouple' : type === 'Nascita' ? 'nameHintBirth' : 'nameHintCustom');
      const bad = dateIn.value.length === 10 && date === null;
      const msg = bad ? t('liteInvalidDate') : '';
      if (error.textContent !== msg) error.textContent = msg;
      dateField.classList.toggle('bad', bad);
      dateIn.setAttribute('aria-invalid', String(bad));
      submit.disabled = date === null;
    }
    dateIn.addEventListener('input', () => {
      dateIn.value = E.mask(dateIn.value);
      date = E.parseMasked(dateIn.value, E.wallNow());
      sync();
    });
    picker.addEventListener('click', () => {
      picker.max = isoOf(E.wallNow());
      if (date !== null) picker.value = isoOf(date);
      try { picker.showPicker(); } catch (e) { /* ci pensa il browser */ }
    });
    picker.addEventListener('change', () => {
      const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(picker.value);
      if (!m) return;
      dateIn.value = `${m[3]}/${m[2]}/${m[1]}`;
      date = E.parseMasked(dateIn.value, E.wallNow());
      sync();
    });
    sync();
    return h('form', {
      class: 'form', novalidate: true,
      onsubmit: (ev) => {
        ev.preventDefault();
        if (date === null) return;
        onSubmit({
          id: existing ? existing.id : Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name: nameIn.value.trim() || t(type === 'Coppia' ? 'liteDefaultCouple' : type === 'Nascita' ? 'defaultNameBirth' : 'defaultNameCustom'),
          type, date,
        });
      },
    }, h('div', { class: 'types' }, buttons), dateField,
    h('div', { class: 'field' }, nameIn, h('label', { for: 'f-name' }, t('liteNameLabel'))), submit);
  }
  function formDialog(existing, done) {
    const title = t(existing ? 'liteEditDate' : 'liteNewDate');
    openDialog('sheet', (dlg) => [sheetHead(title, dlg),
      dateForm(existing, t(existing ? 'save' : 'liteDiscover'), (ev) => { dlg.close(); done(ev); })], title);
  }
  const sheetHead = (title, dlg) => h('div', { class: 'head' }, h('p', { class: 'title' }, title),
    iconBtn('close', t('close'), () => dlg.close()));

  function upsert(ev) {
    load0();
    const i = state.events.findIndex((e) => e.id === ev.id);
    if (i < 0) state.events.push(ev); else state.events[i] = ev;
    save();
  }
  // Rilegge prima di scrivere: un'altra scheda può aver cambiato l'elenco.
  function load0() { if (canSave) load(); }

  /* ---------- Schermate ---------- */
  let ticker = 0, shownDay = 0, cameFromHome = false;

  const topBar = () => h('header', { class: 'bar' }, h('span', { class: 'brand' }, 'Milestonely'),
    iconBtn('settings', t('settings'), settings));
  const promo = (wide) => h('section', { class: `promo ${wide ? 'wide' : ''}` },
    h('div', { class: 'grow' }, h('strong', null, t('appTitle')), h('p', null, t('appBody'))), playBtn());
  // Pagine in solo italiano, create da _strumenti/pagine.py.
  const IDEAS = { 'san-valentino': 'San Valentino', '1000-giorni': '1.000 giorni insieme',
    'anniversari-di-matrimonio': 'Anniversari di matrimonio' };
  const ideas = () => h('p', null, Object.entries(IDEAS).flatMap(([slug, name], i) =>
    [i ? ' · ' : '', h('a', { href: `/${slug}/` }, name)]));
  const footer = () => h('footer', { class: 'foot' },
    lang === 'it' ? ideas() : null,
    h('p', null, t(canSave ? 'onlyHere' : 'noStorage')),
    h('p', null, h('a', { href: PRIVACY, target: '_blank', rel: 'noopener' }, t('litePrivacy')),
      ' · ', h('a', { href: 'mailto:milestonely.app@gmail.com' }, 'milestonely.app@gmail.com')));

  function welcome() {
    return h('div', { class: 'page' }, topBar(), h('main', { class: 'welcome' },
      h('div', null, h('h1', null, t('liteWelcomeTitle')), h('p', { class: 'lead' }, t('liteWelcomeBody'))),
      dateForm(null, t('liteDiscover'), (ev) => { upsert(ev); go(ev.id); })),
    promo(true), footer());
  }

  function home(now) {
    const rows = state.events.map((ev) => ({ ev, next: E.upcoming(ev.date, now)[0] }))
      .sort((a, b) => a.next.day - b.next.day);
    const ad = Ads.slot('home', t('adLabel'));
    const fab = h('button', { class: 'btn fab', type: 'button', onclick: () => formDialog(null, (ev) => { upsert(ev); cameFromHome = true; go(ev.id); }) },
      icon('add'), t('liteNewDate'));
    // Con la pubblicità il pulsante resta dentro l'elenco: non deve mai
    // passare sopra un annuncio (AdSense vieta i clic accidentali).
    return h('div', { class: `page ${ad ? 'has-ad' : 'has-fab'}` }, topBar(), h('main', null, h('div', null,
      h('div', { class: 'cards' }, rows.map(({ ev, next }) => {
        const days = E.daysBetween(ev.date, now);
        return h('a', { class: `card ${ev.type}`, href: `#${ev.id}`, onclick: () => { cameFromHome = true; } },
          h('div', { class: 'name' }, `${EMOJI[ev.type]}  ${ev.name}`),
          h('div', { class: 'big' }, h('b', null, num(days)), daysCaption(ev.type, days)),
          h('div', { class: 'track' }, h('i', { style: `width:${E.progressToNext(ev.date, now, next) * 100}%` })),
          h('div', { class: 'next' }, h('strong', null, label(next)),
            h('span', null, `${t('liteInDays', E.daysBetween(now, next.day))} · ${F.fmtDate(next.day, lang, false)}`)));
      })), fab),
      ad, promo(true)), footer());
  }

  function detail(ev, now) {
    const days = E.daysBetween(ev.date, now), next = E.upcoming(ev.date, now), text = num(days);
    const values = {};
    const rows = ['months', 'weeks', 'moons', 'hours', 'minutes', 'seconds'].map((u) => {
      const dt = h('dt'), dd = h('dd');
      values[u] = [dt, dd];
      return h('div', null, dt, dd);
    });
    const tick = () => {
      const n = E.wallNow();
      if (E.dayOf(n) !== shownDay) return render();
      const e = E.elapsed(ev.date, n);
      for (const [u, [dt, dd]] of Object.entries(values)) {
        const name = u === 'moons' ? `🌙 ${t('liteUnitMoons', e[u])}` : unitName(u, e[u]);
        if (dt.textContent !== name) dt.textContent = name;
        const v = num(e[u]);
        if (dd.textContent !== v) dd.textContent = v;
      }
    };
    tick();
    ticker = setInterval(tick, 1000);
    const remove = () => openDialog('confirm', (dlg) => [
      h('p', null, t('deleteEventConfirm', { name: ev.name })),
      h('div', { class: 'actions' },
        h('button', { type: 'button', onclick: () => dlg.close() }, t('cancel')),
        h('button', { type: 'button', class: 'danger', onclick: () => {
          dlg.close();
          load0();
          state.events = state.events.filter((x) => x.id !== ev.id);
          save();
          leave();
        } }, t('delete')))], t('delete'));
    return h('div', { class: 'page' }, h('main', null,
      h('section', { class: `hero ${ev.type}` },
        h('div', { class: 'tools' }, iconBtn('back', 'Milestonely', leave, 'back'),
          iconBtn('edit', t('actionEdit'), () => formDialog(ev, (x) => { upsert(x); render(); })),
          iconBtn('del', t('delete'), remove)),
        h('h1', { class: 'name' }, `${EMOJI[ev.type]}  ${ev.name}`),
        h('div', { class: 'days', style: `--n:${text.length}` }, text),
        h('div', { class: 'cap' }, daysCaption(ev.type, days)),
        h('div', { class: 'since' }, t('liteSince', { date: F.fmtDate(ev.date, lang, true) })),
        h('button', { class: 'btn white', type: 'button', onclick: () => shareDialog(ev, next[0]) }, icon('share'), t('liteShare'))),
      h('div', { class: 'cols' },
        h('section', null, h('h2', null, t('liteUpcoming')), next.map((m) =>
          h('button', { class: 'tile', type: 'button', onclick: () => shareDialog(ev, m) },
            h('span', null, h('b', null, label(m)),
              `${F.fmtDate(m.day, lang, true)} · ${t('liteInDays', E.daysBetween(now, m.day))}`), icon('share')))),
        h('div', { class: 'side' },
          h('section', null, h('h2', null, t('liteTimeTogether')), h('dl', { class: 'counters' }, rows)),
          Ads.slot('detail', t('adLabel')), promo(false)))), footer());
  }

  function settings() {
    openDialog('sheet', (dlg) => {
      const change = (k, v, reopen) => {
        load0(); state[k] = v; save(); applyPrefs(); render();
        if (reopen) { dlg.close(); settings(); }
      };
      const sel = h('select', { id: 's-lang', onchange: () => change('lang', sel.value, true) },
        h('option', { value: 'system' }, t('languageSystem')),
        Object.entries(LANGS).map(([v, n]) => h('option', { value: v }, n)));
      sel.value = state.lang;
      const dark = h('input', { type: 'checkbox', class: 'switch', role: 'switch',
        onchange: () => change('theme', dark.checked ? 'dark' : 'light') });
      dark.checked = state.theme === 'dark';
      return [sheetHead(t('settings'), dlg),
        h('div', { class: 'row' }, icon('bell'), h('span', { class: 'grow' }, t('appTitle'), h('small', null, t('appBody')))),
        playBtn('submit'),
        h('label', { class: 'row' }, icon('moon'), h('span', { class: 'grow' }, `${t('themeLabel')}: ${t('themeDarkMode')}`), dark),
        h('div', { class: 'row' }, icon('globe'), h('label', { class: 'grow', for: 's-lang' }, t('language')), sel),
        Ads.active && h('button', { class: 'row', type: 'button', onclick: () => { dlg.close(); Ads.reopenConsent(); } },
          icon('shield'), h('span', { class: 'grow' }, t('adsPrivacy')))].filter(Boolean);
    }, t('settings'));
  }

  /* ---------- Immagine da condividere (1080x1350, formato 4:5) ---------- */
  const GRADIENT = { Coppia: ['#B83262', '#7B3FA8'], Nascita: ['#6A5FD0', '#3F3799'], Personalizzato: ['#167A5B', '#1F5F8B'] };
  function drawCard(canvas, ev, m) {
    const now = E.wallNow(), days = E.daysBetween(ev.date, now), left = E.daysBetween(now, m.day);
    const W = 320, H = 400, c = canvas.getContext('2d');
    canvas.width = 1080; canvas.height = 1350;
    c.scale(1080 / W, 1080 / W);
    // Gradiente da angolo ad angolo come in Flutter.
    const g = c.createLinearGradient(0, 0, W, H);
    GRADIENT[ev.type].forEach((x, i) => g.addColorStop(i, x));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#FFF'; c.textAlign = 'center';
    const font = (w, s) => { c.font = `${w} ${s}px Roboto, system-ui, "Segoe UI", sans-serif`; };
    const line = (text, y, w, size, max = W - 48) => {
      font(w, size);
      const wide = c.measureText(text).width;
      if (wide > max) font(w, size * max / wide);
      c.fillText(text, W / 2, y);
    };
    c.font = '34px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    c.fillText(EMOJI[ev.type], W / 2, 57);
    // Nome: al massimo due righe.
    font(600, 20);
    const fits = (s) => c.measureText(s).width <= W - 48;
    const cut = (s) => { if (fits(s)) return s; const a = [...s]; while (a.length && !fits(a.join('') + '…')) a.pop(); return a.join('') + '…'; };
    let first = '', rest = ev.name.split(/\s+/);
    while (rest.length && fits((first + ' ' + rest[0]).trim())) first = (first + ' ' + rest.shift()).trim();
    if (!first) { const a = [...rest.shift()]; while (a.length && fits(first + a[0])) first += a.shift(); rest.unshift(a.join('')); }
    c.fillText(first, W / 2, 89);
    if (rest.length) c.fillText(cut(rest.join(' ')), W / 2, 113);
    const shift = rest.length ? 8 : 0;
    if ('letterSpacing' in c) c.letterSpacing = '-2px';
    line(num(days), 189 + shift, 800, 84);
    if ('letterSpacing' in c) c.letterSpacing = '0px';
    line(daysCaption(ev.type, days), 221 + shift, 400, 22);
    c.fillStyle = 'rgba(255,255,255,.16)';
    const box = [24, 252, 272, 92, 16];
    c.beginPath();
    if (c.roundRect) c.roundRect(...box); else c.rect(...box.slice(0, 4));
    c.fill();
    c.fillStyle = '#FFF';
    line(t('liteNextParty'), 277, 400, 13, 252);
    line(label(m), 303, 800, 20, 252);
    line(left === 0 ? t('liteInDays', 0) : F.fmtDate(m.day, lang, true), 327, 400, 15, 252);
    line('Milestonely', 371, 700, 14);
    return t('liteShareText', { headline: `${num(days)} ${daysCaption(ev.type, days)}`, name: ev.name }) + '\n' + SITE;
  }
  function shareDialog(ev, m) {
    openDialog('share', (dlg) => {
      const canvas = h('canvas', { role: 'img', 'aria-label': `${ev.name}: ${label(m)}` });
      const act = h('button', { class: 'btn', type: 'button', disabled: true }, icon('share'), t('liteShare'));
      const ready = Promise.all([400, 700].map((w) => document.fonts.load(`${w} 20px Roboto`))).catch(() => {});
      ready.then(() => {
        const text = drawCard(canvas, ev, m);
        // L'immagine si prepara subito: alcuni browser condividono solo
        // immediatamente dopo il tocco.
        canvas.toBlob((blob) => {
          if (!blob) return;
          const file = new File([blob], 'milestonely.png', { type: 'image/png' });
          const data = { files: [file], text };
          const canShare = !!(navigator.canShare && navigator.canShare(data));
          const download = () => {
            const a = h('a', { href: URL.createObjectURL(blob), download: 'milestonely.png' });
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 10000);
          };
          if (!canShare) act.replaceChildren(icon('download'), t('saveImage'));
          act.disabled = false;
          act.addEventListener('click', async () => {
            if (!canShare) { download(); return; }
            try { await navigator.share(data); dlg.close(); } catch (e) {
              if (e.name !== 'AbortError') download();
            }
          });
        }, 'image/png');
      });
      return [canvas, h('div', { class: 'actions' },
        h('button', { class: 'btn white', type: 'button', onclick: () => dlg.close() }, t('close')), act)];
    }, t('liteShare'));
  }

  /* ---------- Navigazione ---------- */
  const go = (id) => { location.hash = id; };
  function leave() {
    if (cameFromHome) { cameFromHome = false; history.back(); return; }
    history.replaceState(null, '', location.pathname + location.search);
    render(); scrollTo(0, 0);
  }
  function render() {
    clearInterval(ticker);
    const now = E.wallNow();
    shownDay = E.dayOf(now);
    const id = location.hash.slice(1);
    const ev = state.events.find((e) => e.id === id);
    if (id && !ev) history.replaceState(null, '', location.pathname + location.search);
    const page = ev ? detail(ev, now) : state.events.length ? home(now) : welcome();
    root.replaceChildren(page);
    Ads.fill(root.querySelector('.ad'));
  }
  addEventListener('hashchange', () => {
    document.querySelectorAll('dialog').forEach((d) => d.close());
    if (!location.hash) cameFromHome = false;
    render();
    scrollTo(0, 0);
  });
  // Tornando sulla pagina un altro giorno i conteggi devono essere aggiornati.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && E.dayOf(E.wallNow()) !== shownDay && state.events.length) render();
  });
  addEventListener('storage', (ev) => { if (ev.key === KEY || ev.key === null) { load(); applyPrefs(); render(); } });

  // Prova soltanto se il salvataggio è permesso: non lascia niente.
  try { localStorage.setItem(KEY + '-prova', '1'); localStorage.removeItem(KEY + '-prova'); } catch (e) { canSave = false; }
  load();
  applyPrefs();
  render();
})();

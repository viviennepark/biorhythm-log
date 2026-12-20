{
// ---------- 기본 목록 (설정 탭에서 추가한 항목은 시트에 저장돼 모든 기기에 보임) ----------
const RATINGS = ['기분', '불안·긴장', '슬픔·우울', '짜증·예민', '활력', '집중력', '신체 컨디션'];
const RATING_EN = ['Mood', 'Anxiety', 'Sadness', 'Irritability', 'Energy', 'Focus', 'Physical condition'];
const DEFAULT_PLACES = ['공릉동 집', '이촌동 집', '학교', '윈터스쿨', '이동 중', '카페', '식당', '헬스장'];
let PLACES = (() => { try { const v = JSON.parse(localStorage.getItem('bio.places')); return Array.isArray(v) && v.length ? v : DEFAULT_PLACES; } catch { return DEFAULT_PLACES; } })();
const MEALS = ['샐러드', '계란', '고기', '해산물', '한식', '이탈리안', '양식', '싸 온 도시락', '단백질 요거트', '오트·통곡물 빵', '과일', '빵·과자·단 것', '외식·배달', '걸렀음'];
// Apple 건강 '마음 상태'처럼: 기분 점수에 맞는 감정 단어를 먼저 보여주고, 여러 개 고르기
const EMO = {
  high: ['Joyful', 'Grateful', 'Excited', 'Passionate', 'Hopeful', 'Confident', 'Proud', 'Motivated', 'Calm', 'Peaceful', 'Content', 'Relieved', 'Satisfied', 'Amused'],
  mid: ['Content', 'Calm', 'Hopeful', 'Bored', 'Indifferent', 'Tired', 'Restless', 'Distracted', 'Pensive'],
  low: ['Overwhelmed', 'Frustrated', 'Irritated', 'Anxious', 'Worried', 'Stressed', 'Disappointed', 'Discouraged', 'Sad', 'Lonely', 'Drained', 'Guilty', 'Ashamed', 'Jealous', 'Hopeless', 'Angry'],
};
const EMO_FIELD = ['emo', '감정', 'Name the feeling', { ends: null }];
const TAGS = ['시험', '수행·발표', '여행', '이동', '아픔', '잠 부족', '늦잠', '가족 시간', '친구', '윈터스쿨', '특별한 일'];
const EXERCISES = ['필라테스', '헬스(근력)', '홈트', '러닝', '걷기·산책', '스트레칭', '요가', '수영', '자전거'];

const MINUTES = Array.from({ length: 36 }, (_, i) => (i + 1) * 5); // 5분–3시간, iPhone·iPad에서는 휠로 열림

// 제목 옆 작은 별 (섹션마다 다르게, 아주 작게)
// 𓇼 는 기기마다 글꼴이 없을 수 있어서 같은 모양을 직접 그림
const SHAPES = { '𓇼': 'M12.00 2.00 L13.53 9.90 L21.51 8.91 L14.47 12.80 L17.88 20.09 L12.00 14.60 L6.12 20.09 L9.53 12.80 L2.49 8.91 L10.47 9.90Z', '✴︎': 'M12.00 2.00 L13.38 8.67 L19.07 4.93 L15.33 10.62 L22.00 12.00 L15.33 13.38 L19.07 19.07 L13.38 15.33 L12.00 22.00 L10.62 15.33 L4.93 19.07 L8.67 13.38 L2.00 12.00 L8.67 10.62 L4.93 4.93 L10.62 8.67Z' };
function hiero(c, sz, dy) {
  const i = el('i', { class: 'hiero', style: `width:${sz}em;height:${sz}em;transform:translateY(${dy}em)` });
  const v = svgEl('svg', { viewBox: '0 0 24 24', width: '100%', height: '100%' });
  v.append(svgEl('path', { d: SHAPES[c], fill: 'currentColor', stroke: 'currentColor', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }));
  i.append(v); return i;
}
// [글자, 크기(em), 높이(em)] — 제목마다 작은 별자리처럼
const DECO = {
  아침: [['✶', .5, -.6], ['˚', .44, -1.0], ['⋆', .4, -.18]],
  점심: [['✷', .5, -.6], ['˚', .44, -1.0], ['⋆', .4, -.18]],
  오후: [['✴︎', .4, -.64], ['˚', .36, -1.02]],
  밤: [['𓇼', .4, -.5], ['˚', .44, -1.04], ['⋆', .4, -.16]],
  하루: [['✷', .5, -.6], ['˚', .44, -1.0], ['✴︎', .4, -.2]],
};
const SECTIONS = [
  { key: '아침', label: 'Morning', hint: 'Mood · sleep · breakfast' },
  { key: '점심', label: 'Lunch', hint: 'Mood · lunch · medication' },
  { key: '오후', label: 'Afternoon', hint: 'Mood' },
  { key: '밤', label: 'Night', hint: 'Mood · dinner' },
  { key: '하루', label: 'The Whole Day', hint: 'Exercise · caffeine · stress · sleep spot', wide: true },
];

// 각 화면의 항목: [종류, id, 이름, 옵션]
function spec(sec) {
  const mood = [['card', 'How you feel', [
    ...RATINGS.flatMap((r, i) => { const f = ['scale', r, RATING_EN[i], { min: 1, max: 7, req: true, ends: r === '기분' ? ['bad', 'great'] : r.match(/불안|슬픔|짜증/) ? ['none', 'severe'] : ['low', 'high'] }]; return r === '기분' ? [f, EMO_FIELD] : [f]; }),
    ['chips', '장소', 'Where', { opts: PLACES, remember: true, kind: 'place' }],
  ]]];
  const memo = [['card', 'Note', [['text', '메모', '', { area: true, ph: 'Optional · one line is enough' }]]]];
  if (sec === '아침') return [...mood,
    ['card', 'Last Night', [
      ['two', [['time', '전날 취침 시각', 'In bed', { remember: true }], ['time', '기상 시각', 'Woke up', { remember: true }]]],
      ['num', '잠드는 데 걸린 시간(분)', 'Minutes to fall asleep', { quick: [5, 10, 20, 30] }],
      ['num', '밤중에 깬 횟수', 'Times woke up', { quick: [0, 1, 2, 3] }],
      ['scale', '수면의 질(1–7)', 'Sleep quality', { min: 1, max: 7, ends: ['bad', 'great'] }],
      ['time', '전날 마지막 휴대폰 시각', 'Last phone use', { remember: true }],
      ['chips', '야식 종류', 'Late-night snack (leave empty if none)', { opts: MEALS, multi: true, kind: 'meal' }],
    ]],
    ['card', 'Weight', [['num', '몸무게(kg)', 'kg · optional', { step: 0.1 }]]],
    ['card', 'Breakfast', [['chips', 'meal', 'What you ate', { opts: MEALS, multi: true, kind: 'meal' }]]],
    ...memo];
  if (sec === '점심') return [...mood,
    ['card', 'Lunch', [['chips', 'meal', 'What you ate', { opts: MEALS, multi: true, kind: 'meal' }]]],
    ['card', 'Medication', [['chips', '약 복용', 'Taken?', { opts: ['예', '아니오'] }], ['time', '복용 시각', 'Time', { now: true }]]],
    ...memo];
  if (sec === '오후') return [...mood, ...memo];
  if (sec === '밤') return [...mood,
    ['card', 'Dinner', [['chips', 'meal', 'What you ate', { opts: MEALS, multi: true, kind: 'meal' }], ['time', 'mealTime', 'Dinner time', {}]]],
    ['card', 'Gratitude', [['text', '감사', '', { ph: 'One thing you\'re grateful for today · optional' }]]],
    ...memo];
  return [ // 하루 전체
    ['card', 'Day Tags', [['chips', '태그', 'What shaped today?', { opts: TAGS, multi: true, kind: 'tag' }]]],
    ['card', 'Exercise', [['ex', '운동', 'Pick everything you did, then set the time', {}]]],
    ['card', 'Food & Drink', [
      ['num', '카페인(잔)', 'Caffeine (cups)', { quick: [0, 1, 2, 3] }],
      ['time', '마지막 카페인 시각', 'Last caffeine', {}],
      ['scale', '단 것(0–3)', 'Sweets', { min: 0, max: 3, ends: ['none', 'a lot'] }],
    ]],
    ['card', 'Daily Life', [
      ['num', '낮잠(분)', 'Nap (min)', { quick: [0, 20, 30, 60] }],
      ['chips', '오전 햇빛 10분 이상', 'Morning sunlight 10+ min', { opts: ['예', '아니오'] }],
      ['two', [['num', '걸음 수', 'Steps', {}], ['num', '스크린타임(분)', 'Screen time (min)', {}]]],
      ['num', '공부 시간(시간)', 'Study (hours)', { step: 0.5 }],
    ]],
    ['card', 'Mind & Body', [
      ['scale', '스트레스 사건(0–3)', 'Stressful event', { min: 0, max: 3, ends: ['none', 'big'] }],
      ['text', '스트레스 내용', '', { ph: 'What happened · optional' }],
      ['chips', '월경', 'Period', { opts: ['없음', '시작', '중', '마지막 날'] }],
      ['scale', '월경 증상(0–3)', 'Period symptoms', { min: 0, max: 3, ends: ['none', 'severe'] }],
      ['chips', '오늘 자는 곳', 'Sleeping at', { opts: PLACES.filter(p => /집|home|기숙사|윈터스쿨/i.test(p)), remember: true, kind: 'place' }],
      ['scale', '내일 아침 기분 예상(1–7)', 'Tomorrow morning, I expect to feel', { min: 1, max: 7, ends: ['bad', 'great'] }],
    ]],
    ['card', 'One Line', [['text', '한 줄 메모', '', { area: true, ph: 'Optional' }]]],
  ];
}

// ---------- 저장소 ----------
const LS = {
  get(k, d) { try { const v = localStorage.getItem('bio.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('bio.' + k, JSON.stringify(v)); } catch {} },
};
const $ = id => document.getElementById(id);
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const DOW = '일월화수목금토';
const dowOf = s => { const [y, m, d] = s.split('-').map(Number); return DOW[new Date(y, m - 1, d).getDay()]; };
const el = (tag, attrs = {}, kids = []) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'on') for (const [ev, fn] of Object.entries(v)) e.addEventListener(ev, fn);
    else if (k === 'text') e.textContent = v;
    else if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v);
  }
  for (const c of [].concat(kids)) if (c) e.append(c);
  return e;
};

let cur = null;   // { sec, date, vals }
let serverIds = new Set(LS.get('serverIds', []));
let extraOpts = { meal: [], exercise: [], tag: [], place: [], ...LS.get('extraOpts', {}) };
let raw = LS.get('raw', {}); // 시트에서 받은 원래 줄 (id → 열 이름: 값)
let hist = LS.get('hist', {}); // id → { date, sec, r: {기분..}, tags, memo, vals }

function defaultDate(sec) {
  const n = new Date();
  if (n.getHours() < 4) n.setDate(n.getDate() - 1); // 새벽 4시 전에는 모든 기록이 전날 것
  return ymd(n);
}
function guessSection() {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  return h < 4 ? '밤' : h < 11 ? '아침' : h < 14.5 ? '점심' : h < 19.5 ? '오후' : '밤';
}
const doneIds = () => new Set([...LS.get('localIds', []), ...serverIds]);
const idOf = (date, sec) => `${date}_${sec}`;

// ---------- 홈 ----------
function renderHome() {
  const t = new Date();
  const date = defaultDate();
  $('today').textContent = parseYmd(date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const h = t.getHours();
  $('hello').textContent = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const done = doneIds();
  const g = guessSection();
  $('sections').replaceChildren(...SECTIONS.map(s => {
    const isDone = done.has(idOf(date, s.key));
    const prevLabel = '';
    return el('button', {
      class: `sec${isDone ? ' done' : ''}${s.wide ? ' wide' : ''}`,
      on: { click: () => openForm(s.key) },
    }, [el('b', {}, [s.label, el('span', { class: 'deco', 'aria-hidden': 'true' }, DECO[s.key].map(([c, sz, dy]) => SHAPES[c] ? hiero(c, sz, dy) : el('i', { text: c, style: `font-size:${sz}em;transform:translateY(${dy}em)` })))]), el('small', { text: (isDone ? 'Logged · tap to edit' : (s.key === g ? 'Now — ' : '') + s.hint) + prevLabel })]);
  }));
  const q = LS.get('queue', []);
  $('queueNote').hidden = !q.length && !!LS.get('url', '');
  $('queueNote').textContent = !LS.get('url', '') ? 'Connect your Google Sheet in Settings. Until then, entries stay on this device.'
    : `${q.length} waiting to sync · sends automatically when you're online`;
  const dir = LS.get('direction', '');
  $('direction').textContent = dir ? `“${dir}”` : 'Add your direction sentence'
  $('direction').classList.toggle('empty', !dir);
  // 시트와 연결이 안 되면 홈에 작은 안내
  const sq = LS.get('queue', []), surl = LS.get('url', ''), last = LS.get('lastSync', 0);
  const off = !surl ? 'Not connected to your sheet · open ⚙︎' : (sq.length && Date.now() - last > 10 * 60e3) ? `${sq.length} not synced yet · check ⚙︎` : '';
  let sb = $('syncNote'); if (!sb) { sb = el('button', { id: 'syncNote', class: 'syncNote', type: 'button', on: { click: () => $('gear').click() } }); $('direction').after(sb); }
  sb.textContent = off; sb.hidden = !off;
  renderToday();
  show('home');
}

function show(v) { for (const id of ['home', 'form', 'settings', 'week']) $(id).hidden = id !== v; window.scrollTo(0, 0); }

// ---------- 입력 화면 ----------
function openForm(sec, date) {
  date = date || defaultDate(sec);
  const draft = LS.get('draft.' + idOf(date, sec), null);
  const loc = hist[idOf(date, sec)], rw = raw[idOf(date, sec)];
  const sheetNewer = rw && (!loc?.vals || String(rw['저장 시각'] || '') > String(loc.savedAt || ''));
  // 이 기기 값 + 시트 값을 합침. 둘 다 있으면 더 최근에 저장된 쪽이 우선, 한쪽에만 있는 항목(식사·수면 등)은 그대로 유지
  const fromSheet = rw ? valsFromSheet(sec, date) : null, fromLocal = loc?.vals ? { ...loc.vals } : null;
  const saved = fromSheet && fromLocal ? (sheetNewer ? { ...fromLocal, ...fromSheet } : { ...fromSheet, ...fromLocal }) : fromSheet || fromLocal;
  const vals = draft || saved || {};
  if (!draft && !saved) { // 기억해 둔 값 채우기 (장소, 취침·기상 시각 등)
    walk(spec(sec), f => { if (f[3]?.remember) { const v = LS.get('last.' + f[1], null); if (v != null) vals[f[1]] = v; } if (f[3]?.now) vals[f[1]] = hm(new Date()); });
  }
  cur = { sec, date, vals };
  $('formTitle').textContent = SECTIONS.find(s => s.key === sec).label;
  $('date').value = date;
  $('formMsg').textContent = '';
  renderFields();
  show('form');
}
function walk(items, fn) { for (const it of items) { if (it[0] === 'card') walk(it[2], fn); else if (it[0] === 'two') walk(it[1], fn); else fn(it); } }

function renderFields() {
  $('fields').replaceChildren(...spec(cur.sec).map(c => el('div', { class: 'card' }, [el('h2', { text: c[1] }), ...c[2].map(renderField)])));
}
function setVal(id, v) { cur.vals[id] = v; $('formMsg').textContent = ''; LS.set('draft.' + idOf(cur.date, cur.sec), cur.vals); }

function renderField(f) {
  const [type, id, label, o = {}] = f;
  if (type === 'two') return el('div', { class: 'two' }, id.map(renderField));
  const row = el('div', { class: 'row', 'data-id': id });
  const lab = label ? el('div', { class: 'lab' }, [el('span', { text: label }), o.ends ? el('small', { text: `${o.min} ${o.ends[0]} — ${o.max} ${o.ends[1]}` }) : null]) : null;
  if (lab) row.append(lab);
  const v = cur.vals[id];
  if (type === 'scale') {
    const box = el('div', { class: 'scale', role: 'group', 'aria-label': label });
    for (let n = o.min; n <= o.max; n++) box.append(el('button', { type: 'button', class: v === n ? 'on' : '', 'aria-pressed': String(v === n), text: n, on: { click: () => { setVal(id, v === n ? undefined : n); row.replaceWith(renderField(f)); if (id === '기분') { const er = document.querySelector('.row[data-id="감정"]'); if (er) er.replaceWith(renderField(EMO_FIELD)); } } } }));
    row.append(box);
  } else if (type === 'emo') {
    const m = cur.vals['기분'];
    const set = m == null ? null : m <= 3 ? EMO.low : m === 4 ? EMO.mid : EMO.high;
    const sel = new Set(v || []);
    lab.append(el('small', { text: 'optional · pick any' }));
    if (!set) row.append(el('p', { class: 'note tight', text: 'Tap your mood first, then pick the words that fit.' }));
    else {
      const all = !!cur.vals._emoAll;
      const opts = all ? [...new Set([...set, ...EMO.high, ...EMO.mid, ...EMO.low])] : [...new Set([...set, ...sel])];
      const box = el('div', { class: 'chips emo' }, opts.map(p => el('button', { type: 'button', class: sel.has(p) ? 'on' : '', 'aria-pressed': String(sel.has(p)), text: p, on: { click: () => {
        sel.has(p) ? sel.delete(p) : sel.add(p); setVal(id, [...sel]); row.replaceWith(renderField(f));
      } } })));
      box.append(el('button', { type: 'button', class: 'add', text: all ? 'Fewer' : 'More feelings', on: { click: () => { cur.vals._emoAll = !all; row.replaceWith(renderField(f)); } } }));
      row.append(box);
    }
  } else if (type === 'chips') {
    const opts = [...o.opts, ...(o.kind ? extraOpts[o.kind] || [] : [])];
    const sel = o.multi ? new Set(v || []) : v;
    const box = el('div', { class: 'chips' }, opts.map(p => {
      const on = o.multi ? sel.has(p) : sel === p;
      return el('button', { type: 'button', class: on ? 'on' : '', 'aria-pressed': String(on), text: p, on: { click: () => {
        if (o.multi) { on ? sel.delete(p) : sel.add(p); setVal(id, [...sel]); } else setVal(id, on ? undefined : p);
        row.replaceWith(renderField(f));
      } } });
    }));
    if (o.kind) box.append(addButton(o.kind, () => row.replaceWith(renderField(f))));
    row.append(box);
  } else if (type === 'time') {
    row.append(el('input', { type: 'time', value: v || '', 'aria-label': label, on: { change: e => setVal(id, e.target.value) } }));
  } else if (type === 'num') {
    const inp = el('input', { type: 'number', inputmode: o.step ? 'decimal' : 'numeric', step: o.step || 1, min: 0, value: v ?? '', 'aria-label': label, on: { input: e => setVal(id, e.target.value === '' ? undefined : Number(e.target.value)) } });
    row.append(inp);
    if (o.quick) row.append(el('div', { class: 'chips', style: 'margin-top:8px' }, o.quick.map(q => el('button', { type: 'button', class: v === q ? 'on' : '', text: q, on: { click: () => { setVal(id, q); row.replaceWith(renderField(f)); } } }))));
  } else if (type === 'text') {
    row.append(el(o.area ? 'textarea' : 'input', { type: o.area ? undefined : 'text', placeholder: o.ph || '', 'aria-label': id, on: { input: e => setVal(id, e.target.value) } }));
    row.lastChild.value = v || '';
  } else if (type === 'ex') {
    const sel = v || {}; // { 운동이름: 분 }
    const opts = [...EXERCISES, ...(extraOpts.exercise || [])];
    const box = el('div', { class: 'chips' }, opts.map(p => el('button', { type: 'button', class: p in sel ? 'on' : '', 'aria-pressed': String(p in sel), text: p, on: { click: () => {
      const n = { ...sel }; if (p in n) delete n[p]; else n[p] = 30; setVal(id, n); row.replaceWith(renderField(f));
    } } })));
    box.append(addButton('exercise', () => row.replaceWith(renderField(f))));
    row.append(box);
    for (const [name, min] of Object.entries(sel)) {
      const pick = el('select', { 'aria-label': name + ' 시간(분)', on: { change: e => { const n = { ...cur.vals[id] }; n[name] = Number(e.target.value); setVal(id, n); } } },
        MINUTES.map(m => el('option', { value: m, text: m < 60 ? m + ' min' : `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` })));
      pick.value = String(min);
      row.append(el('div', { class: 'mins' }, [el('span', { text: name }), pick]));
    }
  }
  return row;
}

function addButton(kind, rerender) {
  const b = el('button', { type: 'button', class: 'add', text: '+ Add' });
  b.addEventListener('click', () => {
    const inp = el('input', { type: 'text', placeholder: { meal: 'e.g. 쌀국수', exercise: 'e.g. 클라이밍', place: 'e.g. 도서관', tag: 'e.g. 생일' }[kind] || '', style: 'width:12em' });
    const ok = el('button', { type: 'button', text: 'Add' });
    const add = () => {
      const name = inp.value.trim(); if (!name) return rerender();
      extraOpts[kind] = [...new Set([...(extraOpts[kind] || []), name])]; LS.set('extraOpts', extraOpts);
      enqueue([{ tab: '앱_설정', id: `opt:${kind}:${name}`, row: { 종류: kind, 이름: name } }]);
      rerender();
    };
    ok.addEventListener('click', add);
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    b.replaceWith(el('span', { class: 'chips' }, [inp, ok])); inp.focus();
  });
  return b;
}

// ---------- 저장 ----------
function buildRecords() {
  const { sec, date, vals } = cur;
  const now = new Date();
  const base = { 날짜: date, 요일: dowOf(date) };
  const stamp = { '저장 시각': `${ymd(now)} ${hm(now)}`, 기기: /iPad/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent)) ? 'iPad' : /iPhone|Android/.test(navigator.userAgent) ? '휴대폰' : '컴퓨터' };
  const recs = [];
  const join = a => (a || []).join(', ');
  if (sec === '하루') {
    const ex = vals['운동'] || {};
    const row = { ...base };
    walk(spec(sec), f => { if (f[1] !== '운동') row[f[1]] = Array.isArray(vals[f[1]]) ? vals[f[1]].join(', ') : vals[f[1]] ?? ''; });
    row['운동'] = Object.entries(ex).map(([k, m]) => `${k} ${m}분`).join(', ');
    row['운동 시간 합계(분)'] = Object.values(ex).reduce((a, b) => a + b, 0) || '';
    recs.push({ tab: '앱_하루', id: idOf(date, '하루'), row: { ...row, ...stamp } });
    return recs;
  }
  const row = { ...base, 회차: sec, '기록 시각': hm(now), 장소: vals['장소'] || '' };
  RATINGS.forEach(r => row[r] = vals[r] ?? '');
  row['감정'] = (vals['감정'] || []).join(', ');
  if (sec === '밤') row['감사'] = vals['감사'] || '';
  row['메모'] = vals['메모'] || '';
  if (sec === '점심') { row['약 복용'] = vals['약 복용'] || ''; row['복용 시각'] = vals['약 복용'] === '예' ? vals['복용 시각'] || '' : ''; }
  recs.push({ tab: '앱_기록', id: idOf(date, sec), row: { ...row, ...stamp } });
  if (sec === '아침') {
    const s = { ...base };
    ['전날 취침 시각', '잠드는 데 걸린 시간(분)', '기상 시각', '밤중에 깬 횟수', '수면의 질(1–7)', '전날 마지막 휴대폰 시각', '몸무게(kg)'].forEach(k => s[k] = vals[k] ?? '');
    s['어젯밤 야식'] = (vals['야식 종류'] || []).length ? '예' : '아니오';
    s['야식 종류'] = join(vals['야식 종류']);
    if (Object.entries(s).some(([k, v]) => !['날짜', '요일', '어젯밤 야식'].includes(k) && v !== '' && v != null)) recs.push({ tab: '앱_아침', id: idOf(date, '수면'), row: { ...s, ...stamp } });
  }
  const meal = { 아침: '아침', 점심: '점심', 밤: '저녁' }[sec];
  if (meal && (vals.meal || []).length) {
    recs.push({ tab: '앱_식사', id: idOf(date, '식사_' + meal), row: { ...base, 끼니: meal, 시각: sec === '밤' ? vals.mealTime || '' : '', '먹은 것': join(vals.meal), 걸렀음: vals.meal.includes('걸렀음') ? '예' : '', ...stamp } });
  }
  return recs;
}

function save() {
  cur.date = $('date').value || cur.date;
  if (cur.sec !== '하루') {
    const miss = RATINGS.filter(r => cur.vals[r] == null);
    document.querySelectorAll('#fields .row').forEach(r => r.classList.toggle('missing', miss.includes(r.dataset.id)));
    if (miss.length) { $('formMsg').textContent = `Tap a number for: ${miss.map(m => RATING_EN[RATINGS.indexOf(m)]).join(', ')}`; document.querySelector('.row.missing')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  }
  const recs = buildRecords();
  walk(spec(cur.sec), f => { if (f[3]?.remember && cur.vals[f[1]] != null) LS.set('last.' + f[1], cur.vals[f[1]]); });
  const ids = LS.get('localIds', []);
  const id = idOf(cur.date, cur.sec);
  LS.set('localIds', [...new Set([...ids, id])].slice(-200));
  try { localStorage.removeItem('bio.draft.' + id); } catch {}
  const r = {}; RATINGS.forEach(k => { if (cur.vals[k] != null) r[k] = cur.vals[k]; });
  hist[id] = { date: cur.date, sec: cur.sec, r, tags: cur.vals['태그'] || [], memo: cur.vals['메모'] || cur.vals['한 줄 메모'] || '', at: hm(new Date()), savedAt: `${ymd(new Date())} ${hm(new Date())}`, vals: cur.vals };
  saveHist();
  enqueue(recs);
  toast('Saved');
  renderHome();
}

function enqueue(recs) {
  const q = LS.get('queue', []);
  for (const r of recs) { const i = q.findIndex(x => x.tab === r.tab && x.id === r.id); if (i >= 0) q[i] = r; else q.push(r); }
  LS.set('queue', q);
  flush();
}

let flushing = false;
async function flush() {
  const url = LS.get('url', ''), secret = LS.get('secret', '');
  const q = LS.get('queue', []);
  if (flushing || !url || !q.length) return;
  flushing = true;
  try {
    const res = await fetch(url, { method: 'POST', body: JSON.stringify({ secret, records: q }) });
    const j = await res.json();
    if (j.ok) {
      const sent = new Set(j.saved);
      LS.set('queue', LS.get('queue', []).filter(r => !sent.has(r.id) || !q.some(x => x.id === r.id && JSON.stringify(x) === JSON.stringify(r))));
      j.saved.forEach(id => serverIds.add(id)); LS.set('serverIds', [...serverIds].slice(-200));
    } else if (j.error === 'wrong secret') toast('Password doesn\'t match. Check Settings.');
  } catch { /* 오프라인이면 다음에 다시 보냄 */ }
  flushing = false;
  if (!$('home').hidden) renderHome();
}

async function pull() {
  const url = LS.get('url', ''), secret = LS.get('secret', '');
  if (!url) return null;
  try {
    let res, j;
    try { res = await fetch(`${url}?action=status&secret=${encodeURIComponent(secret)}`); } catch { return { ok: false, error: 'unreachable' }; }
    try { j = await res.json(); } catch { return { ok: false, error: 'not json' }; }
    if (!j.ok) return j;
    LS.set('lastSync', Date.now());
    serverIds = new Set(j.ids); LS.set('serverIds', j.ids);
    LS.set('scriptV', j.v || (j.rows?.tabs ? 3 : j.rows ? 2 : 1));
    const ex = { meal: [], exercise: [], tag: [], place: [] };
    const plRow = (j.options || []).filter(o => o.kind === 'places').pop();
    if (plRow && !LS.get('queue', []).some(r => r.id === 'places')) { const l = String(plRow.name || '').split(',').map(x => x.trim()).filter(Boolean); if (l.length) { PLACES = l; LS.set('places', l); } }
    const dirRow = (j.options || []).filter(o => o.kind === 'direction').pop();
    if (dirRow && !LS.get('queue', []).some(r => r.id === 'direction')) LS.set('direction', String(dirRow.name || ''));
    for (const o of j.options || []) if (ex[o.kind] && o.name) ex[o.kind].push(String(o.name));
    for (const k of Object.keys(ex)) extraOpts[k] = [...new Set([...(extraOpts[k] || []), ...ex[k]])];
    LS.set('extraOpts', extraOpts);
    mergeRows(j.rows);
    if (!$('home').hidden) renderHome();
    if (!$('week').hidden) renderWeek();
    return j;
  } catch (e) { return { ok: false, error: String(e) }; }
}

let tt;
function toast(t) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 2200); }

// ---------- 설정 ----------
$('direction').addEventListener('click', () => $('gear').click());
$('savePlaces').addEventListener('click', () => {
  const l = $('placesText').value.split(',').map(x => x.trim()).filter(Boolean);
  PLACES = l.length ? l : DEFAULT_PLACES; LS.set('places', PLACES);
  enqueue([{ tab: '앱_설정', id: 'places', row: { 종류: 'places', 이름: PLACES.join(', ') } }]);
  $('placesMsg').className = 'msg ok'; $('placesMsg').textContent = 'Saved';
});
$('saveDir').addEventListener('click', () => {
  const t = $('dirText').value.trim();
  LS.set('direction', t);
  enqueue([{ tab: '앱_설정', id: 'direction', row: { 종류: 'direction', 이름: t } }]);
  $('dirMsg').className = 'msg ok'; $('dirMsg').textContent = t ? 'Saved ✓ It\'s on your home screen now.' : 'Cleared.';
});
$('gear').addEventListener('click', () => { $('placesText').value = PLACES.join(', '); $('placesMsg').textContent = ''; $('dirText').value = LS.get('direction', ''); $('dirMsg').textContent = ''; $('oldScript').hidden = !LS.get('url', '') || LS.get('scriptV', 3) >= 3; $('url').value = LS.get('url', ''); $('secret').value = LS.get('secret', ''); $('setMsg').textContent = ''; showLink(); show('settings'); });
// 다른 기기 연결 링크: 주소와 비밀번호를 링크 안에 담아, 열기만 하면 자동 연결
function connectLink() {
  const raw = JSON.stringify({ u: LS.get('url', ''), s: LS.get('secret', '') });
  return location.origin + location.pathname + '#connect=' + btoa(unescape(encodeURIComponent(raw))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function showLink() {
  const has = !!LS.get('url', '');
  $('linkBox').hidden = !has;
  if (has) $('link').value = connectLink();
}
$('copyLink').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText($('link').value); $('copyLink').textContent = 'Copied ✓'; }
  catch { $('link').select(); $('copyLink').textContent = 'Select & copy'; }
  setTimeout(() => $('copyLink').textContent = 'Copy link', 2000);
});
(function readConnect() {
  const m = location.hash.match(/^#connect=([\w-]+)/);
  if (!m) return;
  try {
    const b = m[1].replace(/-/g, '+').replace(/_/g, '/');
    const o = JSON.parse(decodeURIComponent(escape(atob(b + '==='.slice((b.length + 3) % 4)))));
    if (o.u && String(o.u).startsWith('https://script.google.com/')) { LS.set('url', o.u); LS.set('secret', o.s || ''); toast('Connected to your sheet'); }
  } catch {}
  history.replaceState(null, '', location.pathname);
})();
$('saveSettings').addEventListener('click', async () => {
  LS.set('url', $('url').value.trim()); LS.set('secret', $('secret').value.trim());
  const m = $('setMsg'); m.className = 'msg'; m.textContent = 'Checking…';
  const j = await pull();
  if (j?.ok) { m.className = 'msg ok'; m.textContent = 'Connected ✓'; flush(); showLink(); }
  else {
    const u = $('url').value.trim();
    m.textContent = j?.error === 'wrong secret' ? 'Password doesn\'t match the SECRET in Apps Script.'
      : !/^https:\/\/script\.google\.com\/.+\/exec$/.test(u) ? 'Use the Web app URL from Apps Script. It starts with script.google.com and ends in /exec.'
      : j?.error === 'unreachable' ? 'The script didn\'t answer. In Deploy, set "Who has access" to Anyone, then deploy again.'
      : j?.error === 'not json' ? 'The script sent a page, not data. Save Code.gs, then Deploy → New deployment.'
      : 'Couldn\'t connect: ' + (j?.error || 'unknown');
  }
});
$('back').addEventListener('click', renderHome);
$('back2').addEventListener('click', renderHome);
$('save').addEventListener('click', save);
$('date').addEventListener('change', e => { const v = cur.vals; cur.date = e.target.value; cur.vals = v; LS.set('draft.' + idOf(cur.date, cur.sec), v); });
window.addEventListener('online', flush);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { pull(); flush(); if (!$('home').hidden) renderHome(); } });

// ---------- 기록 모음 (이 기기 + 시트) ----------
// 이 기기에 저장된 입력값이 없을 때, 시트의 줄로 입력 화면을 다시 채우기
function valsFromSheet(sec, date) {
  const src = { ...(raw[idOf(date, '수면')] && sec === '아침' ? raw[idOf(date, '수면')] : {}), ...(raw[idOf(date, sec)] || {}) };
  if (!raw[idOf(date, sec)]) return null;
  const split = v => String(v || '').split(',').map(t => t.trim()).filter(Boolean);
  const vals = {};
  walk(spec(sec), f => {
    const [type, id, , o = {}] = f; const v = src[id];
    if (v === undefined || v === '') return;
    if (type === 'scale' || type === 'num') { const n = Number(v); if (!isNaN(n)) vals[id] = n; }
    else if (type === 'chips' || type === 'emo') vals[id] = o.multi || type === 'emo' ? split(v) : String(v);
    else if (type === 'ex') { const ex = {}; for (const part of split(v)) { const m = part.match(/^(.*?)\s*(\d+)\s*분$/); if (m) ex[m[1]] = Number(m[2]); } vals[id] = ex; }
    else vals[id] = String(v);
  });
  const meal = { 아침: '아침', 점심: '점심', 밤: '저녁' }[sec];
  const mr = meal && raw[idOf(date, '식사_' + meal)];
  if (mr) { vals.meal = split(mr['먹은 것']); if (sec === '밤' && mr['시각']) vals.mealTime = String(mr['시각']); }
  return vals;
}
function saveHist() {
  const keys = Object.keys(hist).sort();
  if (keys.length > 600) for (const k of keys.slice(0, keys.length - 600)) delete hist[k];
  LS.set('hist', hist);
}
function mergeRows(rows) {
  if (!rows) return;
  const pend = new Set(LS.get('queue', []).map(r => r.id));
  for (const list of [rows.checkins, rows.days, ...Object.values(rows.tabs || {})]) for (const row of list || []) { const id = String(row.id || ''); if (id && !pend.has(id)) raw[id] = row; }
  const rk = Object.keys(raw).sort(); if (rk.length > 900) for (const k of rk.slice(0, rk.length - 900)) delete raw[k];
  LS.set('raw', raw);
  const pending = new Set(LS.get('queue', []).map(r => r.id));
  const num = v => (v === '' || v == null || isNaN(Number(v)) ? undefined : Number(v));
  for (const row of rows.checkins || []) {
    const id = String(row.id || ''); if (!id || pending.has(id)) continue;
    const r = {}; RATINGS.forEach(k => { const v = num(row[k]); if (v != null) r[k] = v; });
    hist[id] = { ...(hist[id] || {}), date: String(row['날짜']), sec: String(row['회차']), r, memo: String(row['메모'] || ''), at: String(row['기록 시각'] || '') };
  }
  for (const row of rows.days || []) {
    const id = String(row.id || ''); if (!id || pending.has(id)) continue;
    const tags = String(row['태그'] || '').split(',').map(t => t.trim()).filter(Boolean);
    hist[id] = { ...(hist[id] || {}), date: String(row['날짜']), sec: '하루', r: {}, tags, memo: String(row['한 줄 메모'] || '') };
  }
  saveHist();
}

// 기분 1–7 → 색 (낮음: 차분한 보라회색 · 중간: 연하늘 · 높음: 햇살 금색)
const MOOD_COLORS = ['#6f6f9e', '#8b95c9', '#a9bde6', '#c9def4', '#a8dcef', '#f2d896', '#f0b979'];
const moodColor = v => MOOD_COLORS[Math.max(1, Math.min(7, Math.round(v))) - 1];
const SLOTS = ['아침', '점심', '오후', '밤'];
const SLOT_EN = { 아침: 'Morning', 점심: 'Lunch', 오후: 'Afternoon', 밤: 'Night' };
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const svgEl = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };

// ---------- 오늘: 하루를 나는 비행 경로 (Focus Flight 느낌) ----------
const SLOT_TIME = { 아침: '07:00', 점심: '12:30', 오후: '16:30', 밤: '22:30' };
function renderToday() {
  const date = defaultDate();
  const done = doneIds();
  const W = 360, H = 162, cx = W / 2, cy = 148, R = 104;
  // 시각 → 각도: 정류장 시각에 정확히 정류장 위를 지나도록 구간별로 이어 붙임 (새벽 4시 전은 하루 끝)
  const KNOTS = [[6, 170], [7, 160], [12.5, 160 - 140 / 3], [16.5, 160 - 280 / 3], [22.5, 20], [24, 10]];
  const t2a = hhmm => { const [hh, m] = hhmm.split(':').map(Number); let t = hh + m / 60; if (t < 4) t += 24; t = Math.min(24, Math.max(6, t));
    for (let k = 1; k < KNOTS.length; k++) if (t <= KNOTS[k][0]) { const [t0, d0] = KNOTS[k - 1], [t1, d1] = KNOTS[k]; return Math.PI * (d0 + (d1 - d0) * (t - t0) / (t1 - t0)) / 180; }
    return Math.PI * 10 / 180; };
  const pt = a => [cx + R * Math.cos(a), cy - R * Math.sin(a)];
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'arc', role: 'img', 'aria-label': 'Today' });
  const defs = svgEl('defs', {});
  const sky = svgEl('linearGradient', { id: 'skyg', x1: 0, y1: 0, x2: 1, y2: 0 });
  sky.append(svgEl('stop', { offset: '0%', 'stop-color': '#eaf5ff', class: 'skyStart' }), svgEl('stop', { offset: '45%', 'stop-color': '#8cc4f0' }), svgEl('stop', { offset: '100%', 'stop-color': '#4a6fb0' }));
  defs.append(sky); svg.append(defs);
  const [x0, y0] = pt(t2a('06:00')), [x1, y1] = pt(t2a('24:00'));
  svg.append(svgEl('line', { x1: 24, y1: cy, x2: W - 24, y2: cy, class: 'horizon' }));
  svg.append(svgEl('path', { d: `M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1}`, class: 'route' }));
  const now = new Date(), nowA = t2a(hm(now)), [nx, ny] = pt(nowA);
  svg.append(svgEl('path', { d: `M ${x0} ${y0} A ${R} ${R} 0 0 1 ${nx} ${ny}`, class: 'flown' }));
  let n = 0;
  // 정류장은 실제 시각 대신 고르게 배치 (160°, 113°, 67°, 20°), 이름은 원 바깥쪽에
  // 기록한 칸 = 유리 구슬 (밝은 화면은 남색, 어두운 화면은 흰색)
  const navy = svgEl('radialGradient', { id: 'pearlNavy', cx: '35%', cy: '30%', r: '75%' });
  navy.append(svgEl('stop', { offset: '0%', 'stop-color': '#7fa6dc' }), svgEl('stop', { offset: '55%', 'stop-color': '#2f528c' }), svgEl('stop', { offset: '100%', 'stop-color': '#152c55' }));
  const white = svgEl('radialGradient', { id: 'pearlWhite', cx: '35%', cy: '30%', r: '75%' });
  white.append(svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }), svgEl('stop', { offset: '60%', 'stop-color': '#e9f2fc' }), svgEl('stop', { offset: '100%', 'stop-color': '#a9c3e2' }));
  const halo = svgEl('radialGradient', { id: 'haloG' });
  halo.append(svgEl('stop', { offset: '0%', 'stop-color': '#ffffff', 'stop-opacity': .6 }), svgEl('stop', { offset: '55%', 'stop-color': '#e6f0ff', 'stop-opacity': .22 }), svgEl('stop', { offset: '100%', 'stop-color': '#e6f0ff', 'stop-opacity': 0 }));
  const psh = svgEl('radialGradient', { id: 'pshG' });
  psh.append(svgEl('stop', { offset: '50%', 'stop-color': '#0a1e3c', 'stop-opacity': .3 }), svgEl('stop', { offset: '100%', 'stop-color': '#0a1e3c', 'stop-opacity': 0 }));
  defs.append(navy, white, halo, psh);
  SLOTS.forEach((sec, i) => {
    const a = Math.PI * (160 - i * 140 / 3) / 180;
    const [x, y] = pt(a);
    const isDone = done.has(idOf(date, sec));
    if (isDone) n++;
    const g = svgEl('g', { class: 'station' + (isDone ? ' done' : ''), tabindex: 0, role: 'button', 'aria-label': `${SLOT_EN[sec]} ${isDone ? 'logged' : 'not logged'}` });
    if (isDone) {
      g.append(svgEl('circle', { cx: x, cy: y + 1.2, r: 8, class: 'pshadow' }));
      g.append(svgEl('circle', { cx: x, cy: y, r: 7.5, class: 'dot' }));
      g.append(svgEl('ellipse', { cx: x - 2.3, cy: y - 3, rx: 3, ry: 1.7, class: 'spec' }));
    } else g.append(svgEl('circle', { cx: x, cy: y, r: 6, class: 'dot' }));
    const L = R + 30, lx = cx + L * Math.cos(a), ly = cy - L * Math.sin(a);
    const top = i === 1 || i === 2;
    const anchor = top ? 'middle' : i === 0 ? 'end' : 'start';
    const ax = top ? lx : lx + (i === 0 ? 6 : -6);
    const ny0 = top ? ly - 5 : ly - 2;
    const t = svgEl('text', { x: ax, y: ny0, class: 'slab', 'text-anchor': anchor }); t.textContent = SLOT_EN[sec];
    const tt = svgEl('text', { x: ax, y: ny0 + 13, class: 'stime', 'text-anchor': anchor }); tt.textContent = SLOT_TIME[sec];
    g.append(t, tt);
    g.addEventListener('click', () => openForm(sec));
    g.addEventListener('keydown', e => { if (e.key === 'Enter') openForm(sec); });
    svg.append(g);
  });
  // 해 → 달: 아침엔 해, 저녁 6시부터는 달. 지나갈수록 하늘에 별이 늘어남
  const h = now.getHours() + now.getMinutes() / 60;
  const night = h >= 18 || h < 5;
  const sunG = svgEl('radialGradient', { id: 'sunG', cx: '38%', cy: '35%', r: '70%' });
  sunG.append(svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }), svgEl('stop', { offset: '60%', 'stop-color': '#f2f8ff' }), svgEl('stop', { offset: '100%', 'stop-color': '#cfe2f6' }));
  const moonG = svgEl('radialGradient', { id: 'moonG', cx: '40%', cy: '35%', r: '75%' });
  moonG.append(svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }), svgEl('stop', { offset: '60%', 'stop-color': '#eef3fb' }), svgEl('stop', { offset: '100%', 'stop-color': '#cbd7e8' }));
  defs.append(sunG, moonG);
  // 별: 저녁에 가까울수록 더 많이, 더 밝게
  // 작은 별 여러 종류 (밤이 가까울수록 밝아짐)
  const STARS = [[300, 30, '✧', 8], [326, 54, '⋆', 8], [346, 30, '⋆', 6], [320, 12, '✧', 5], [284, 50, '⋆', 6], [342, 78, '✧', 5], [180, 12, '⋆', 6], [206, 64, '⋆', 5], [156, 68, '✧', 4.5], [270, 16, '⋆', 5], [34, 38, '✧', 6], [58, 20, '⋆', 6], [18, 66, '⋆', 5], [86, 48, '✧', 4.5]];
  const glow = Math.max(0, Math.min(1, (h - 12) / 8));
  STARS.forEach(([x, y, c, sz], i) => { const t = svgEl('text', { x, y, class: 'star', 'text-anchor': 'middle', style: `font-size:${sz}px;opacity:${(i > 9 ? .3 : .2 + .7 * glow).toFixed(2)}` }); t.textContent = c; svg.append(t); });
  const body = svgEl('g', { transform: `translate(${nx} ${ny})`, class: 'orb' + (night ? ' moon' : ' sun') });
  if (night) {
    // 오늘 날짜의 실제 달 모양 (기준 신월 2000-01-06 18:14 UTC, 삭망월 29.53일)
    const p = ((((now.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % 29.530588853) + 29.530588853) % 29.530588853 / 29.530588853;
    const r = 10, rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
    const waxing = p < 0.5, crescent = p < 0.25 || p > 0.75;
    const outer = waxing ? 1 : 0, inner = waxing ? (crescent ? 0 : 1) : (crescent ? 1 : 0);
    body.append(svgEl('circle', { r: 17, class: 'orb-halo' }));
    body.append(svgEl('circle', { r, class: 'moon-dark' }));
    if (Math.abs(p - 0.5) < 0.03) body.append(svgEl('circle', { r, fill: 'url(#moonG)', class: 'orb-core' }));
    else if (p > 0.03 && p < 0.97) body.append(svgEl('path', { d: `M 0 ${-r} A ${r} ${r} 0 0 ${outer} 0 ${r} A ${rx} ${r} 0 0 ${inner} 0 ${-r} Z`, fill: 'url(#moonG)', class: 'orb-core' }));
    body.append(svgEl('circle', { r, class: 'moon-rim' }));
  } else {
    body.append(svgEl('circle', { r: 17, class: 'orb-halo' }));
    for (let k = 0; k < 12; k++) { const a2 = k * Math.PI / 6; body.append(svgEl('line', { x1: 12 * Math.cos(a2), y1: 12 * Math.sin(a2), x2: 15 * Math.cos(a2), y2: 15 * Math.sin(a2), class: 'ray' })); }
    body.append(svgEl('circle', { r: 9, fill: 'url(#sunG)', class: 'orb-core' }));
  }
  svg.append(body);
  const big = svgEl('text', { x: cx, y: cy - 46, class: 'arc-big', 'text-anchor': 'middle' }); big.textContent = `${n} of 4`;
  const dayDone = done.has(idOf(defaultDate('하루'), '하루'));
  const small = svgEl('text', { x: cx, y: cy - 24, class: 'arc-small', 'text-anchor': 'middle' });
  small.textContent = n === 4 && dayDone ? 'a complete day' : dayDone ? 'whole day logged' : n === 4 ? 'the whole day remains' : 'check-ins today';
  svg.append(big, small);
  $('todayArc').replaceChildren(svg);
}

// ---------- 나의 한 주 ----------
let weekOffset = 0;
function weekStart(off) { const d = parseYmd(defaultDate()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + off * 7); return d; }
function weekDays(off) { const s = weekStart(off); return Array.from({ length: 7 }, (_, i) => { const d = new Date(s); d.setDate(s.getDate() + i); return ymd(d); }); }
function entriesFor(days) { const set = new Set(days); return Object.entries(hist).filter(([, h]) => set.has(h.date)).map(([id, h]) => ({ id, ...h })); }
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const f1 = v => v == null ? '–' : v.toFixed(1);

function renderWeek() {
  const days = weekDays(weekOffset), prev = weekDays(weekOffset - 1);
  const es = entriesFor(days), ps = entriesFor(prev);
  const fmt = d => parseYmd(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  $('weekRange').textContent = weekOffset === 0 ? `This week · ${fmt(days[0])} – ${fmt(days[6])}` : `${fmt(days[0])} – ${fmt(days[6])}`;
  $('nextWeek').disabled = weekOffset >= 0;
  const checks = es.filter(e => e.sec !== '하루' && e.r && e.r['기분'] != null);

  // 기분 지도: 7일 × 4회차
  const map = el('div', { class: 'moodmap' });
  map.append(el('span'), ...days.map(d => el('span', { class: 'mm-day', text: 'MTWTFSS'[(parseYmd(d).getDay() + 6) % 7] + ' ' + parseYmd(d).getDate() })));
  const today = defaultDate();
  for (const sec of SLOTS) {
    map.append(el('span', { class: 'mm-slot', text: SLOT_EN[sec] }));
    for (const d of days) {
      const h = hist[idOf(d, sec)];
      const v = h?.r?.['기분'];
      const cell = el('button', { type: 'button', class: 'mm-cell' + (v == null ? ' empty' : '') + (d > today ? ' future' : ''), 'aria-label': `${d} ${SLOT_EN[sec]} ${v == null ? 'no entry' : 'mood ' + v}` });
      if (v != null) { cell.style.background = moodColor(v); cell.textContent = v; }
      if (d <= today) cell.addEventListener('click', () => openForm(sec, d));
      map.append(cell);
    }
  }
  const tagRow = el('div', { class: 'mm-tags' }, [el('span'), ...days.map(d => { const t = hist[idOf(d, '하루')]?.tags || []; return el('span', { class: 'mm-tag', title: t.join(', '), text: t.length ? t.slice(0, 2).join('\n') : '' }); })]);
  $('wMap').replaceChildren(map, tagRow, el('div', { class: 'legend' }, [el('span', { text: 'low' }), el('i', { style: `background:linear-gradient(90deg,${MOOD_COLORS.join(',')})` }), el('span', { text: 'high' })]));

  // 평균
  const stat = (k, label) => {
    const a = avg(checks.map(e => e.r[k]).filter(v => v != null));
    const b = avg(ps.filter(e => e.r?.[k] != null).map(e => e.r[k]));
    const d = a != null && b != null ? a - b : null;
    return el('div', { class: 'stat' }, [el('b', { text: f1(a) }), el('span', { text: label }), el('small', { text: d == null ? 'no data last week' : (Math.abs(d) < 0.05 ? 'same as last week' : `${d > 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(1)} vs last week`) })]);
  };
  $('wStats').replaceChildren(stat('기분', 'Mood'), stat('활력', 'Energy'), stat('집중력', 'Focus'));

  // 시간대별
  $('wSlots').replaceChildren(...SLOTS.map(sec => {
    const a = avg(checks.filter(e => e.sec === sec).map(e => e.r['기분']));
    return el('div', { class: 'bar' }, [el('span', { text: SLOT_EN[sec] }), el('div', { class: 'track' }, [a == null ? null : el('i', { style: `width:${(a / 7) * 100}%;background:${moodColor(a)}` })]), el('b', { text: f1(a) })]);
  }));

  // 기록 횟수
  const past = days.filter(d => d <= today).length;
  const nDay = es.filter(e => e.sec === '하루').length;
  $('wCount').replaceChildren(el('div', { class: 'stat' }, [el('b', { text: `${checks.length}` }), el('span', { text: `of ${past * 4} check-ins` })]), el('div', { class: 'stat' }, [el('b', { text: `${nDay}` }), el('span', { text: `of ${past} whole days` })]));

  // 태그
  const tagMood = {};
  for (const d of days) for (const t of hist[idOf(d, '하루')]?.tags || []) {
    const ms = SLOTS.map(s => hist[idOf(d, s)]?.r?.['기분']).filter(v => v != null);
    (tagMood[t] = tagMood[t] || []).push(...ms);
  }
  const tags = Object.entries(tagMood);
  $('wTags').replaceChildren(...(tags.length ? tags.map(([t, ms]) => el('div', { class: 'bar' }, [el('span', { text: t }), el('div', { class: 'track' }, [ms.length ? el('i', { style: `width:${(avg(ms) / 7) * 100}%;background:${moodColor(avg(ms))}` }) : null]), el('b', { text: f1(avg(ms)) })])) : [el('p', { class: 'note tight', text: 'Tag your days in The Whole Day to see how they shape your mood.' })]));

  // 기록
  const list = es.slice().sort((a, b) => (b.date + (SLOTS.indexOf(b.sec) + 1)).localeCompare(a.date + (SLOTS.indexOf(a.sec) + 1)));
  $('wHist').replaceChildren(...(list.length ? list.map(e => {
    const dd = parseYmd(e.date).toLocaleDateString('en-US', { weekday: 'short' });
    const label = e.sec === '하루' ? 'Whole day' : SLOT_EN[e.sec] || e.sec;
    const nums = e.sec === '하루' ? (e.tags || []).join(' · ') : ['기분', '활력', '집중력'].map((k, i) => `${['Mood', 'Energy', 'Focus'][i]} ${e.r?.[k] ?? '–'}`).join('  ');
    return el('button', { type: 'button', class: 'hrow', on: { click: () => openForm(e.sec, e.date) } }, [
      el('i', { class: 'hdot', style: e.r?.['기분'] != null ? `background:${moodColor(e.r['기분'])}` : '' }),
      el('div', {}, [el('b', { text: `${dd} · ${label}` }), el('span', { text: nums }), e.memo ? el('em', { text: e.memo }) : null]),
    ]);
  }) : [el('p', { class: 'note tight', text: 'No entries this week yet.' })]));
  show('week');
}
$('weekBtn').addEventListener('click', () => { weekOffset = 0; renderWeek(); });
$('back3').addEventListener('click', renderHome);
$('prevWeek').addEventListener('click', () => { weekOffset--; renderWeek(); });
$('nextWeek').addEventListener('click', () => { if (weekOffset < 0) { weekOffset++; renderWeek(); } });

renderHome();
pull().then(flush);
}

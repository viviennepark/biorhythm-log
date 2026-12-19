{
// ---------- 기본 목록 (설정 탭에서 추가한 항목은 시트에 저장돼 모든 기기에 보임) ----------
const RATINGS = ['기분', '불안·긴장', '슬픔·우울', '짜증·예민', '활력', '집중력', '신체 컨디션'];
const PLACES = ['공릉동 집', '이촌동 집', '학교', '윈터스쿨', '이동 중', '기타'];
const MEALS = ['샐러드', '계란', '고기', '해산물', '한식', '이탈리안', '양식', '싸 온 도시락', '단백질 요거트', '오트·통곡물 빵', '과일', '빵·과자·단 것', '외식·배달', '걸렀음'];
const EXERCISES = ['필라테스', '헬스(근력)', '홈트', '러닝', '걷기·산책', '스트레칭', '요가', '수영', '자전거'];

const MINUTES = Array.from({ length: 36 }, (_, i) => (i + 1) * 5); // 5분–3시간, iPhone·iPad에서는 휠로 열림

const SECTIONS = [
  { key: '아침', hint: '기분 + 잠' },
  { key: '점심', hint: '기분 + 점심 + 약' },
  { key: '오후', hint: '기분' },
  { key: '밤', hint: '기분 + 저녁' },
  { key: '하루', label: '하루 전체', hint: '운동 · 카페인 · 스트레스 등', wide: true },
];

// 각 화면의 항목: [종류, id, 이름, 옵션]
function spec(sec) {
  const mood = [['card', '지금 상태', [
    ...RATINGS.map(r => ['scale', r, r, { min: 1, max: 7, req: true, ends: r === '기분' ? ['나쁨', '좋음'] : r.match(/불안|슬픔|짜증/) ? ['없음', '심함'] : ['낮음', '높음'] }]),
    ['chips', '장소', '장소', { opts: PLACES, remember: true }],
  ]]];
  const memo = [['card', '메모 (선택)', [['text', '메모', '', { area: true, ph: '한 줄이면 충분해요' }]]]];
  if (sec === '아침') return [...mood,
    ['card', '어젯밤 잠', [
      ['two', [['time', '전날 취침 시각', '잠자리에 든 시각', { remember: true }], ['time', '기상 시각', '일어난 시각', { remember: true }]]],
      ['num', '잠드는 데 걸린 시간(분)', '잠드는 데 걸린 시간(분)', { quick: [5, 10, 20, 30] }],
      ['num', '밤중에 깬 횟수', '밤중에 깬 횟수', { quick: [0, 1, 2, 3] }],
      ['scale', '수면의 질(1–7)', '수면의 질', { min: 1, max: 7, ends: ['나쁨', '좋음'] }],
      ['time', '전날 마지막 휴대폰 시각', '마지막으로 휴대폰 본 시각', { remember: true }],
      ['chips', '야식 종류', '어젯밤 야식 (없으면 비워 두기)', { opts: MEALS, multi: true, kind: 'meal' }],
    ]],
    ['card', '몸무게 (선택)', [['num', '몸무게(kg)', '몸무게(kg)', { step: 0.1 }]]],
    ['card', '아침 식사', [['chips', 'meal', '먹은 것', { opts: MEALS, multi: true, kind: 'meal' }]]],
    ...memo];
  if (sec === '점심') return [...mood,
    ['card', '점심', [['chips', 'meal', '먹은 것', { opts: MEALS, multi: true, kind: 'meal' }]]],
    ['card', '약', [['chips', '약 복용', '약 먹었나요?', { opts: ['예', '아니오'] }], ['time', '복용 시각', '복용 시각', { now: true }]]],
    ...memo];
  if (sec === '오후') return [...mood, ...memo];
  if (sec === '밤') return [...mood,
    ['card', '저녁', [['chips', 'meal', '먹은 것', { opts: MEALS, multi: true, kind: 'meal' }], ['time', 'mealTime', '저녁 먹은 시각', {}]]],
    ...memo];
  return [ // 하루 전체
    ['card', '운동', [['ex', '운동', '한 운동 모두 고르고 시간을 정하세요', {}]]],
    ['card', '먹고 마신 것', [
      ['num', '카페인(잔)', '카페인(잔)', { quick: [0, 1, 2, 3] }],
      ['time', '마지막 카페인 시각', '마지막 카페인 시각', {}],
      ['scale', '단 것(0–3)', '단 것', { min: 0, max: 3, ends: ['안 먹음', '많이'] }],
    ]],
    ['card', '생활', [
      ['num', '낮잠(분)', '낮잠(분)', { quick: [0, 20, 30, 60] }],
      ['chips', '오전 햇빛 10분 이상', '오전 햇빛 10분 이상', { opts: ['예', '아니오'] }],
      ['two', [['num', '걸음 수', '걸음 수', {}], ['num', '스크린타임(분)', '스크린타임(분)', {}]]],
      ['num', '공부 시간(시간)', '공부 시간(시간)', { step: 0.5 }],
    ]],
    ['card', '마음과 몸', [
      ['scale', '스트레스 사건(0–3)', '스트레스 사건', { min: 0, max: 3, ends: ['없음', '큼'] }],
      ['text', '스트레스 내용', '', { ph: '무슨 일이었는지 (선택)' }],
      ['chips', '월경', '월경', { opts: ['없음', '시작', '중', '마지막 날'] }],
      ['scale', '월경 증상(0–3)', '월경 증상', { min: 0, max: 3, ends: ['없음', '심함'] }],
      ['chips', '오늘 자는 곳', '오늘 자는 곳', { opts: PLACES.filter(p => p.includes('집') || p === '윈터스쿨' || p === '기타'), remember: true }],
      ['scale', '내일 아침 기분 예상(1–7)', '내일 아침 기분 예상', { min: 1, max: 7, ends: ['나쁨', '좋음'] }],
    ]],
    ['card', '한 줄 메모 (선택)', [['text', '한 줄 메모', '', { area: true }]]],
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
let extraOpts = LS.get('extraOpts', { meal: [], exercise: [] });

function defaultDate(sec) {
  const n = new Date();
  if (n.getHours() < 4 && (sec === '밤' || sec === '하루')) n.setDate(n.getDate() - 1); // 자정 넘어 적는 밤 기록은 전날로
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
  const date = ymd(t);
  $('today').textContent = `${t.getMonth() + 1}월 ${t.getDate()}일 ${DOW[t.getDay()]}요일`;
  const done = doneIds();
  const g = guessSection();
  $('sections').replaceChildren(...SECTIONS.map(s => {
    const d = s.key === '하루' || s.key === '밤' ? defaultDate(s.key) : date;
    const isDone = done.has(idOf(d, s.key));
    return el('button', {
      class: `sec${isDone ? ' done' : ''}${s.wide ? ' wide' : ''}`,
      on: { click: () => openForm(s.key) },
    }, [el('b', { text: (s.label || s.key) + (isDone ? ' ✓' : '') }), el('small', { text: isDone ? '기록함 · 눌러서 고치기' : (s.key === g ? '지금 할 차례 · ' : '') + s.hint })]);
  }));
  const q = LS.get('queue', []);
  $('queueNote').hidden = !q.length && !!LS.get('url', '');
  $('queueNote').textContent = !LS.get('url', '') ? '⚙︎ 설정에서 Google 시트 연결 주소를 넣어 주세요. 그 전까지는 이 기기에만 저장돼요.'
    : `아직 시트로 못 보낸 기록 ${q.length}개 · 인터넷이 연결되면 자동으로 보내요.`;
  show('home');
}

function show(v) { for (const id of ['home', 'form', 'settings']) $(id).hidden = id !== v; window.scrollTo(0, 0); }

// ---------- 입력 화면 ----------
function openForm(sec, date) {
  date = date || defaultDate(sec);
  const draft = LS.get('draft.' + idOf(date, sec), null);
  const vals = draft || {};
  if (!draft) { // 기억해 둔 값 채우기 (장소, 취침·기상 시각 등)
    walk(spec(sec), f => { if (f[3]?.remember) { const v = LS.get('last.' + f[1], null); if (v != null) vals[f[1]] = v; } if (f[3]?.now) vals[f[1]] = hm(new Date()); });
  }
  cur = { sec, date, vals };
  $('formTitle').textContent = (SECTIONS.find(s => s.key === sec).label || sec) + ' 기록';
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
  const lab = label ? el('div', { class: 'lab' }, [el('span', { text: label }), o.ends ? el('small', { text: `${o.min} ${o.ends[0]} · ${o.max} ${o.ends[1]}` }) : null]) : null;
  if (lab) row.append(lab);
  const v = cur.vals[id];
  if (type === 'scale') {
    const box = el('div', { class: 'scale', role: 'group', 'aria-label': label });
    for (let n = o.min; n <= o.max; n++) box.append(el('button', { type: 'button', class: v === n ? 'on' : '', 'aria-pressed': String(v === n), text: n, on: { click: () => { setVal(id, v === n ? undefined : n); row.replaceWith(renderField(f)); } } }));
    row.append(box);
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
        MINUTES.map(m => el('option', { value: m, text: m < 60 ? m + '분' : `${Math.floor(m / 60)}시간${m % 60 ? ' ' + (m % 60) + '분' : ''}` })));
      pick.value = String(min);
      row.append(el('div', { class: 'mins' }, [el('span', { text: name }), pick]));
    }
  }
  return row;
}

function addButton(kind, rerender) {
  const b = el('button', { type: 'button', class: 'add', text: '+ 직접 추가' });
  b.addEventListener('click', () => {
    const inp = el('input', { type: 'text', placeholder: kind === 'meal' ? '예: 쌀국수' : '예: 클라이밍', style: 'width:12em' });
    const ok = el('button', { type: 'button', text: '추가' });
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
    walk(spec(sec), f => { if (f[1] !== '운동') row[f[1]] = vals[f[1]] ?? ''; });
    row['운동'] = Object.entries(ex).map(([k, m]) => `${k} ${m}분`).join(', ');
    row['운동 시간 합계(분)'] = Object.values(ex).reduce((a, b) => a + b, 0) || '';
    recs.push({ tab: '앱_하루', id: idOf(date, '하루'), row: { ...row, ...stamp } });
    return recs;
  }
  const row = { ...base, 회차: sec, '기록 시각': hm(now), 장소: vals['장소'] || '' };
  RATINGS.forEach(r => row[r] = vals[r] ?? '');
  row['메모'] = vals['메모'] || '';
  if (sec === '점심') { row['약 복용'] = vals['약 복용'] || ''; row['복용 시각'] = vals['약 복용'] === '예' ? vals['복용 시각'] || '' : ''; }
  recs.push({ tab: '앱_기록', id: idOf(date, sec), row: { ...row, ...stamp } });
  if (sec === '아침') {
    const s = { ...base };
    ['전날 취침 시각', '잠드는 데 걸린 시간(분)', '기상 시각', '밤중에 깬 횟수', '수면의 질(1–7)', '전날 마지막 휴대폰 시각', '몸무게(kg)'].forEach(k => s[k] = vals[k] ?? '');
    s['어젯밤 야식'] = (vals['야식 종류'] || []).length ? '예' : '아니오';
    s['야식 종류'] = join(vals['야식 종류']);
    recs.push({ tab: '앱_아침', id: idOf(date, '수면'), row: { ...s, ...stamp } });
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
    if (miss.length) { $('formMsg').textContent = `${miss.join(', ')} 점수를 눌러 주세요.`; document.querySelector('.row.missing')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
  }
  const recs = buildRecords();
  walk(spec(cur.sec), f => { if (f[3]?.remember && cur.vals[f[1]] != null) LS.set('last.' + f[1], cur.vals[f[1]]); });
  const ids = LS.get('localIds', []);
  const id = idOf(cur.date, cur.sec);
  LS.set('localIds', [...new Set([...ids, id])].slice(-200));
  try { localStorage.removeItem('bio.draft.' + id); } catch {}
  enqueue(recs);
  toast('저장했어요 ✓');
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
    } else if (j.error === 'wrong secret') toast('비밀 키가 맞지 않아요. 설정을 확인해 주세요.');
  } catch { /* 오프라인이면 다음에 다시 보냄 */ }
  flushing = false;
  if (!$('home').hidden) renderHome();
}

async function pull() {
  const url = LS.get('url', ''), secret = LS.get('secret', '');
  if (!url) return null;
  try {
    const res = await fetch(`${url}?action=status&secret=${encodeURIComponent(secret)}`);
    const j = await res.json();
    if (!j.ok) return j;
    serverIds = new Set(j.ids); LS.set('serverIds', j.ids);
    const ex = { meal: [], exercise: [] };
    for (const o of j.options || []) if (ex[o.kind] && o.name) ex[o.kind].push(String(o.name));
    for (const k of Object.keys(ex)) extraOpts[k] = [...new Set([...(extraOpts[k] || []), ...ex[k]])];
    LS.set('extraOpts', extraOpts);
    if (!$('home').hidden) renderHome();
    return j;
  } catch (e) { return { ok: false, error: String(e) }; }
}

let tt;
function toast(t) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 2200); }

// ---------- 설정 ----------
$('gear').addEventListener('click', () => { $('url').value = LS.get('url', ''); $('secret').value = LS.get('secret', ''); $('setMsg').textContent = ''; show('settings'); });
$('saveSettings').addEventListener('click', async () => {
  LS.set('url', $('url').value.trim()); LS.set('secret', $('secret').value.trim());
  const m = $('setMsg'); m.className = 'msg'; m.textContent = '확인하는 중…';
  const j = await pull();
  if (j?.ok) { m.className = 'msg ok'; m.textContent = '연결됐어요 ✓'; flush(); }
  else m.textContent = j?.error === 'wrong secret' ? '비밀 키가 Apps Script의 SECRET과 달라요.' : '연결하지 못했어요. 주소를 다시 확인해 주세요.';
});
$('back').addEventListener('click', renderHome);
$('back2').addEventListener('click', renderHome);
$('save').addEventListener('click', save);
$('date').addEventListener('change', e => { const v = cur.vals; cur.date = e.target.value; cur.vals = v; LS.set('draft.' + idOf(cur.date, cur.sec), v); });
window.addEventListener('online', flush);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { pull(); flush(); if (!$('home').hidden) renderHome(); } });

renderHome();
pull().then(flush);
}

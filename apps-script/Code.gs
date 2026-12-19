/**
 * 바이오리듬 기록 앱 → Google 시트 연결 (Apps Script)
 *
 * 버전 3 (12/19): 모든 '앱_' 탭을 읽어서 다른 기기에서도 전 기록 수정 가능
 * 버전 2 (12/19): '나의 한 주' 화면용 최근 기록 읽기 추가
 *
 * 설치: 기록 시트에서 [확장 프로그램] → [Apps Script] → 이 코드를 붙여넣기
 *       → SECRET 값을 나만 아는 문장으로 바꾸기 → [배포] → [새 배포]
 *       → 유형: 웹 앱 / 실행: 나 / 액세스: 모든 사용자 → 배포 → 웹 앱 URL 복사
 *
 * 앱은 기존 탭을 건드리지 않고 '앱_' 으로 시작하는 새 탭에만 씁니다.
 * 같은 날 같은 회차를 다시 저장하면 새 줄을 만들지 않고 그 줄을 고칩니다.
 */
const SECRET = 'CHANGE_ME'; // ← 앱 설정 화면의 '비밀 키'와 똑같이 바꾸세요

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out({ ok: false, error: 'bad json' }); }
  if (body.secret !== SECRET) return out({ ok: false, error: 'wrong secret' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const saved = [];
    (body.records || []).forEach(r => { upsert(r.tab, r.id, r.row); saved.push(r.id); });
    return out({ ok: true, saved: saved });
  } finally { lock.releaseLock(); }
}

function doGet(e) {
  const p = e.parameter || {};
  if (p.secret !== SECRET) return out({ ok: false, error: 'wrong secret' });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (p.action === 'status') {
    // 최근 기록 id 목록 (날짜_회차) → 다른 기기에서 한 기록도 홈 화면에 ✓ 표시
    const ids = [];
    ['앱_기록', '앱_하루'].forEach(name => {
      const sh = ss.getSheetByName(name);
      if (!sh || sh.getLastRow() < 2) return;
      const n = Math.min(60, sh.getLastRow() - 1);
      sh.getRange(sh.getLastRow() - n + 1, 1, n, 1).getValues().forEach(v => ids.push(String(v[0])));
    });
    const opts = [];
    const st = ss.getSheetByName('앱_설정');
    if (st && st.getLastRow() > 1) {
      st.getRange(2, 1, st.getLastRow() - 1, 3).getValues().forEach(v => opts.push({ kind: v[1], name: v[2] }));
    }
    // 나의 한 주 화면용: 최근 기록 (회차별 최대 240줄, 하루 최대 80줄)
    const rows = { checkins: recent(ss, '앱_기록', 240), days: recent(ss, '앱_하루', 80), tabs: {} };
    // 앱_ 으로 시작하는 모든 탭 (수면·식사 등) → 다른 기기에서 고칠 때도 전에 적은 내용이 보이게
    ss.getSheets().forEach(sh => { const n = sh.getName(); if (n.indexOf('앱_') === 0 && n !== '앱_설정') rows.tabs[n] = recent(ss, n, 240); });
    return out({ ok: true, v: 3, ids: ids, options: opts, rows: rows });
  }
  return out({ ok: true, hello: 'biorhythm' });
}

function recent(ss, name, n) {
  const sh = ss.getSheetByName(name);
  if (!sh || sh.getLastRow() < 2) return [];
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  const k = Math.min(n, sh.getLastRow() - 1);
  return sh.getRange(sh.getLastRow() - k + 1, 1, k, headers.length).getDisplayValues()
    .map(r => { const o = {}; headers.forEach((h, i) => o[h] = r[i]); return o; });
}

function upsert(tabName, id, row) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(tabName);
  const keys = ['id'].concat(Object.keys(row));
  if (!sh) {
    sh = ss.insertSheet(tabName);
    sh.getRange(1, 1, 1, keys.length).setValues([keys]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  let headers = sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].map(String);
  // 새 항목이 생기면 열을 오른쪽에 추가
  keys.forEach(k => {
    if (headers.indexOf(k) === -1) {
      headers.push(k);
      sh.getRange(1, headers.length).setValue(k).setFontWeight('bold');
    }
  });
  const values = headers.map(h => h === 'id' ? id : (row[h] === undefined ? '' : row[h]));
  let target = 0;
  if (sh.getLastRow() > 1) {
    const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
    for (let i = ids.length - 1; i >= 0; i--) { if (String(ids[i][0]) === id) { target = i + 2; break; } }
  }
  if (!target) target = sh.getLastRow() + 1;
  const range = sh.getRange(target, 1, 1, values.length);
  // 07:05 같은 시각·날짜는 글자로, 점수는 숫자로 저장
  range.setNumberFormats([values.map(v => typeof v === 'number' ? '0' : '@')]);
  range.setValues([values]);
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

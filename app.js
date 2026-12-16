/* 컴활 2급 필기 CBT 모의고사 - 엔진
 * 문제 은행 두 갈래
 *   1) window.COMHWAL2_PAST  : 실제 기출 회차 (이 저장소의 data/past.js)
 *   2) window.COMHWAL2_DATA  : 개념게임(comhwal2)과 공유하는 단원별 문제
 */
'use strict';

var DATA = window.COMHWAL2_DATA || {};
var PAST = window.COMHWAL2_PAST || null;
var SUBJECTS = [
  { key: 'comp', label: '1과목', name: '컴퓨터 일반' },
  { key: 'excel', label: '2과목', name: '스프레드시트 일반' },
];
var SUBJ_NAME = { comp: '컴퓨터 일반', excel: '스프레드시트 일반' };
var PASS_AVG = 60, FAIL_UNDER = 40;   // 합격 평균 / 과락 기준

var exam = null;   // { qs:[], idx, minutes, deadline, timer, startTime }

/* ---------- 유틸 ---------- */
var $ = function (id) { return document.getElementById(id); };
function show(id) { $(id).classList.remove('hidden'); }
function hide(id) { $(id).classList.add('hidden'); }
function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function pad2(n) { return (n < 10 ? '0' : '') + n; }

/* ---------- 문제 은행 ---------- */
// 개념게임 단원 문제 → 평평한 배열
function poolOf(key) {
  var s = DATA[key];
  var arr = [];
  if (s && s.units) s.units.forEach(function (u) {
    (u.quiz || []).forEach(function (q) {
      arr.push({ subj: key, subjName: s.name, q: q.q, o: q.o, a: q.a, ex: q.ex, unit: u.name });
    });
  });
  return arr;
}
// 기출 120선 → 평평한 배열
function bestPool(subjKey) {
  if (!PAST || !PAST.best || !PAST.best.items) return [];
  return PAST.best.items
    .filter(function (x) { return !subjKey || x.subj === subjKey; })
    .map(function (x) {
      return { subj: x.subj, subjName: SUBJ_NAME[x.subj], q: x.q, o: x.o, a: x.a, ex: x.ex, unit: x.tag || '기출 120선', dan: x.dan };
    });
}
// 모든 기출 회차의 문항
function roundPool(subj) {
  if (!PAST || !PAST.rounds) return [];
  var out = [];
  PAST.rounds.forEach(function (r) {
    (r.qs || []).forEach(function (x) {
      if (!subj || x.subj === subj) out.push({ subj: x.subj, subjName: SUBJ_NAME[x.subj], q: x.q, o: x.o, a: x.a, ex: x.ex, unit: r.name, ver: x.ver, dan: x.dan, k27: x.k27, k27n: x.k27n });
    });
  });
  return out;
}
/* ── 단원별 기출 ─────────────────────────────────────────
   회차 문항과 120선에 달린 dan(개념게임 단원 id)으로 모은다.
   이름·아이콘은 개념게임(comhwal2) 단원과 같게 — 개념게임에서 배우고 여기서 기출로 확인한다. */
var DANS = {
  comp: [['win', '🪟', '한글 Windows 기본'], ['file', '📁', '파일과 폴더 관리'], ['winsys', '🛠️', 'Windows 시스템 관리'],
         ['sys', '⚙️', '컴퓨터 시스템과 자료 표현'], ['hw', '💾', '기억장치와 하드웨어'], ['sw', '🧩', '소프트웨어와 프로그래밍'],
         ['net', '🌐', '인터넷 활용'], ['multi', '🎬', '멀티미디어'], ['security', '🔒', '컴퓨터 보안과 정보 윤리']],
  excel: [['basic', '🧾', '엑셀 기본과 데이터 입력'], ['format', '🎨', '셀 서식과 조건부 서식'], ['formula', '🧮', '수식과 셀 참조'],
          ['func', '🔧', '주요 함수'], ['data', '🗂️', '데이터 관리(정렬·필터)'], ['analysis', '📈', '데이터 분석과 차트'],
          ['print', '🖨️', '출력과 매크로']],
};
/* 같은 문제가 여러 회차·120선에 겹쳐 있어 dupKey 로 한 번만 넣는다. 최신 회차가 먼저 남도록 연도 역순. */
function danPool(subj, dan) {
  var rounds = roundPool(subj).filter(function (x) { return x.dan === dan; })
    .sort(function (a, b) { return a.unit < b.unit ? 1 : a.unit > b.unit ? -1 : 0; });
  var all = rounds.concat(bestPool(subj).filter(function (x) { return x.dan === dan; }));
  var seen = {};
  return all.filter(function (x) { var k = dupKey(x); if (seen[k]) return false; seen[k] = 1; return true; });
}
function startDanRun(subj, dan, name) {
  LAST_START = function () { startDanRun(subj, dan, name); };
  var items = danPool(subj, dan);
  if (!items.length) { alert('이 단원의 기출을 불러오지 못했습니다.'); return; }
  var mins = Math.max(10, items.length);
  var on = mixOn(), rnd = mixRnd('dan:' + subj + '/' + dan);
  var src = on ? shuffledBy(items, rnd) : items;
  exam = {
    qs: src.map(function (x) { return makeQ(x, !on, rnd); }),
    idx: 0, minutes: mins, deadline: Date.now() + mins * 60000,
    timer: null, startTime: Date.now(), title: '단원별 기출 · ' + name, isReview: true,
  };
  enterExam();
}
function roundById(id) {
  if (!PAST || !PAST.rounds) return null;
  return PAST.rounds.filter(function (r) { return r.id === id; })[0] || null;
}

/* ── 수업용 고정 순서 ──────────────────────────────────────
   ?fix=… 로 들어오면 fixorder.js 가 켜진다. 이때 기출 회차는 기본이 «섞지 않음» —
   시험지 번호가 그대로라 "12번 보세요" 가 통한다. 켜더라도 그날 시드로 우리끼리
   난수를 만들어 쓰므로 학생 전원이 같은 순서를 받는다. */
function fixMode() { return !!(window.FixOrder && window.FixOrder.on); }
function mixRnd(key) {
  if (!fixMode()) return Math.random;
  var h = 2166136261, k = String(key);
  for (var i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = (h * 16777619) >>> 0; }
  var a = ((window.FixOrder.seed >>> 0) ^ h) >>> 0;
  return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffledBy(a, rnd) {
  a = a.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor((rnd || Math.random)() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
var CIRC4 = ['①', '②', '③', '④'];
var CIRCRE = /[①②③④]/, AGGREG = /모두 (옳|맞|정답|해당)|위 모두|위의 모두|정답이 없|해당 없/;
/* 보기를 섞으면 안 되는 문항 — 문제·보기에 ①~④ 가 적혀 있거나 «위 모두 옳다» 류 */
function optLocked(item) {
  return CIRCRE.test(item.q || '') || item.o.some(function (o) { return CIRCRE.test(o) || AGGREG.test(o); });
}
function makeQ(item, keepOrder, rnd) {
  var lock = keepOrder || optLocked(item);
  var order = item.o.map(function (_, i) { return i; });
  if (!lock) order = shuffledBy(order, rnd);
  var opts = order.map(function (i) { return { t: item.o[i], correct: i === item.a }; });
  var to = []; order.forEach(function (old, now) { to[old] = now; });
  /* 해설이 «③은 알파 버전» 처럼 번호를 짚는 곳이 있어 함께 옮긴다 */
  var ex = item.ex;
  if (!lock) ex = String(item.ex == null ? '' : item.ex)
    .replace(/[①②③④]/g, function (c) { return CIRC4[to[CIRC4.indexOf(c)]]; });
  return {
    subj: item.subj, subjName: item.subjName || SUBJ_NAME[item.subj], unit: item.unit,
    q: item.q, opts: opts, ans: opts.findIndex(function (o) { return o.correct; }),
    ex: ex, sel: null, flag: false, ver: item.ver, k27: item.k27, k27n: item.k27n,
  };
}
/* 2016~2020 기출(Windows 7·엑셀 2010 시절)은 지문을 원문 그대로 두고 작은 표시만 붙인다.
   전사할 때 Windows 10·엑셀 2021 에서도 정답이 같은 문항만 실었다 — 달라지는 문항은 그때 뺐다.
   2027 출제기준(Windows 11, 2027-01-01~)에 맞춰 k27 표시를 더했다.
     k27:'out'   — 2027 기준에서 빠진 범위(멀티미디어 개요·특징·하드웨어·응용 프로그램)
     k27:'win11' — Windows 11 에서 화면·메뉴가 달라진 문항, k27n 에 달라진 점 */
var VER_LABEL = { win7: '원문: Windows 7 기준', xl2010: '원문: Excel 2010 기준' };
function verTag(q) {
  if (!q) return '';
  var s = VER_LABEL[q.ver] ? '<div class="vertag">📎 ' + VER_LABEL[q.ver] + ' · 출제 당시 환경으로 풉니다. 현재 버전과 메뉴·명칭이 다를 수 있습니다.</div>' : '';
  if (q.k27 === 'out') s += '<div class="vertag k27">📌 2027 출제기준(2027-01-01~)에서 빠진 범위예요 — 참고로만 풀어 보세요</div>';
  if (q.k27 === 'win11') s += '<div class="vertag k27">🪟 Windows 11 에서는 달라요 — ' + (q.k27n || '') + '</div>';
  return s;
}
function normTxt(t) { return String(t == null ? '' : t).replace(/<[^>]*>/g, '').replace(/[\s'"‘’“”·.,?]/g, ''); }
function dupKey(x) { return normTxt(x.q).slice(0, 40) + '|' + normTxt(x.o[x.a]).slice(0, 15); }
function buildExam(counts, minutes, bestFirst) {
  var qs = [];
  SUBJECTS.forEach(function (s) {
    var want = counts[s.key] || 0;
    // bestFirst면 실제 기출(120선·회차)을 먼저 채우고 모자란 만큼 개념 문제로 보충
    var pool = bestFirst
      ? shuffle(bestPool(s.key).concat(roundPool(s.key))).concat(shuffle(poolOf(s.key)))
      : shuffle(poolOf(s.key).concat(bestPool(s.key)).concat(roundPool(s.key)));
    // 같은 문제가 여러 은행에 겹쳐 들어있을 수 있어 중복 제거.
    // "조건부 서식…옳지 않은 것은?"처럼 지문이 같고 보기만 다른 기출이 있어 정답 보기까지 키에 넣는다.
    // 교재마다 띄어쓰기·보기 순서가 달라 태그·공백을 빼고, 첫 보기 대신 «정답 보기»로 비교한다
    // (예전 키 «지문 앞50자|첫 보기 앞30자»는 겹치는 109쌍 중 30쌍을 놓쳤다).
    var seen = {}, added = 0;
    for (var j = 0; j < pool.length && added < want; j++) {
      var k = dupKey(pool[j]);
      if (seen[k]) continue;
      seen[k] = 1;
      qs.push(makeQ(pool[j]));
      added++;
    }
  });
  return { qs: qs, idx: 0, minutes: minutes, deadline: 0, timer: null, startTime: Date.now() };
}

/* ---------- 누적 오답 (회차를 넘어 쌓임) ---------- */
var WKEY = 'comhwal2_cbt_wrong_v1';
function loadWrong() { try { return JSON.parse(localStorage.getItem(WKEY)) || []; } catch (e) { return []; } }
function saveWrong(a) { try { localStorage.setItem(WKEY, JSON.stringify(a)); } catch (e) { } }
function wkey(subj, qtext) { return subj + '|' + String(qtext).slice(0, 60); }
function allPool(subj) { return poolOf(subj).concat(bestPool(subj)).concat(roundPool(subj)); }
function recordWrongs(qs) {
  var list = loadWrong();
  var map = {}; list.forEach(function (w) { map[wkey(w.subj, w.q)] = w; });
  qs.forEach(function (q) {
    var k = wkey(q.subj, q.q);
    if (q.sel === q.ans) { delete map[k]; }            // 맞히면 목록에서 제거
    else { map[k] = { subj: q.subj, q: String(q.q).slice(0, 60) }; }
  });
  saveWrong(Object.keys(map).map(function (k) { return map[k]; }));
}
function reviewPool() {   // 누적 오답 → 실제 문항으로 복원 (복원 못 하면 자동 정리)
  var out = [], keep = [], pruned = false;
  loadWrong().forEach(function (w) {
    var pool = allPool(w.subj);
    var src = pool.filter(function (x) { return String(x.q).slice(0, 60) === w.q; })[0];
    if (src) { out.push(src); keep.push(w); } else { pruned = true; }
  });
  if (pruned) saveWrong(keep);
  return out;
}
function startReviewExam() {
  LAST_START = function () { if (loadWrong().length) startReviewExam(); else renderStart(); };
  var pool = reviewPool();
  if (!pool.length) { alert('복습할 오답이 없어요.'); renderStart(); return; }
  var mins = Math.max(5, Math.ceil(pool.length * 0.75));
  exam = {
    qs: shuffle(pool).map(function (x) { return makeQ(x); }),
    idx: 0, minutes: mins, deadline: Date.now() + mins * 60000,
    timer: null, startTime: Date.now(), isReview: true, title: '오답 다시 풀기',
  };
  enterExam();
}

/* ---------- 시작 화면 ---------- */
var MODES = [
  // 공부 순서대로: 과목별 → 하프 → 실전
  { nm: '1과목 컴퓨터 일반만', ds: '20문항 · 20분', counts: { comp: 20 }, min: 20, best: false },
  { nm: '2과목 스프레드시트만', ds: '20문항 · 20분', counts: { excel: 20 }, min: 20, best: false },
  { nm: '🎲 하프 모의고사', ds: '20문항 · 20분 · 2과목', counts: { comp: 10, excel: 10 }, min: 20, best: true },
  { nm: '🎲 실전 모의고사(랜덤)', ds: '40문항 · 40분 · 2과목', counts: { comp: 20, excel: 20 }, min: 40, best: true },
];
function makeCard(title, desc, color, onclick) {
  var el = document.createElement('div');
  el.className = 'modecard';
  if (color) el.style.borderColor = color;
  el.innerHTML = '<div><div class="nm">' + title + '</div><div class="ds">' + desc + '</div></div>' +
    '<div style="color:' + (color || 'var(--pri2)') + ';font-weight:800">▶</div>';
  el.onclick = onclick;
  return el;
}
var OPEN_YEARS = {};
function renderStart() {
  hide('loading'); hide('exam'); hide('result'); hide('review');
  if (window.CBTHome) { hide('start'); return homeRender(); }   // 공용 첫 화면 틀(links/cbt-home.js). 못 불러오면 아래 예전 화면
  show('start');
  var mb = $('examMix'), mn = $('examMixNote');
  if (mb && !mb.dataset.set) {
    mb.dataset.set = '1'; mb.checked = !fixMode();
    if (mn) mn.innerHTML = fixMode()
      ? '🎓 <b>수업용 링크</b>로 들어왔습니다. 꺼 두면 기출은 시험지 번호 그대로라 «12번 보세요» 가 그대로 통합니다. 켜더라도 오늘 이 링크로 들어온 학생은 모두 같은 순서를 받습니다.'
      : '기출 회차에 든 문제는 그대로이고 나오는 <b>차례</b>와 <b>보기 차례</b>만 바뀝니다. (랜덤 모의고사는 원래부터 섞여 나옵니다)';
  }
  var box = $('modeList'); box.innerHTML = '';
  if (window.PrintExam) PrintExam.refresh();

  // 1) 누적 오답
  var wn = loadWrong().length;
  if (wn) {
    box.appendChild(makeCard('🔁 오답 다시 풀기',
      '회차를 넘어 쌓인 <b style="color:var(--warn)">' + wn + '문항</b> · 맞히면 목록에서 빠져요',
      'var(--warn)', startReviewExam));
  }

  // 2) 실제 기출 회차 — 20회가 넘어 연도별로 접는다 (연 상태는 화면을 다시 그려도 유지)
  if (PAST && PAST.rounds && PAST.rounds.length) {
    var byYear = {};
    PAST.rounds.forEach(function (r) {
      var y = String(r.id).slice(0, 4);
      (byYear[y] = byYear[y] || []).push(r);
    });
    Object.keys(byYear).sort().reverse().forEach(function (y) {
      var list = byYear[y].slice().sort(function (a, b) { return a.id < b.id ? -1 : a.id > b.id ? 1 : 0; });
      var nq = list.reduce(function (t, r) { return t + (r.qs || []).length; }, 0);
      var d = document.createElement('details');
      d.className = 'yeargrp';
      d.open = !!OPEN_YEARS[y];
      d.ontoggle = function () { OPEN_YEARS[y] = d.open; };
      d.innerHTML = '<summary><span class="yn">📄 ' + y + '년 실제 기출</span>' +
        '<span class="yd">' + list.length + '회 · ' + nq + '문항' + (+y <= 2020 ? ' · Windows 7·엑셀 2010 시절' : '') + '</span></summary>';
      var inner = document.createElement('div');
      inner.className = 'opts-mode';
      list.forEach(function (r) {
        inner.appendChild(makeCard(r.name,
          '<b style="color:var(--ok)">실제 기출</b> ' + (r.qs || []).length + '문항 · ' + (r.minutes || 40) + '분',
          'var(--ok)', function () { startPastRound(r.id); }));
      });
      d.appendChild(inner);
      box.appendChild(d);
    });
  }
  // 2-1) 단원별 기출 — 단원 하나를 골라 그 단원 기출만 모아 푼다
  if (PAST && PAST.rounds && PAST.rounds.length) {
    var dd = document.createElement('details');
    dd.className = 'yeargrp dangrp';
    dd.open = !!OPEN_YEARS.dan;
    dd.ontoggle = function () { OPEN_YEARS.dan = dd.open; };
    var totalDan = 0, html = '';
    SUBJECTS.forEach(function (s) {
      html += '<div class="danhead">' + s.label + ' ' + s.name + '</div><div class="dangrid">';
      DANS[s.key].forEach(function (d) {
        var n = danPool(s.key, d[0]).length; totalDan += n;
        html += '<button type="button" class="dancard" data-s="' + s.key + '" data-d="' + d[0] + '"' + (n ? '' : ' disabled') + '>' +
          '<span class="di">' + d[1] + '</span><span class="dn">' + d[2] + '</span><span class="dc">' + n + '문항</span></button>';
      });
      html += '</div>';
    });
    dd.innerHTML = '<summary><span class="yn">📚 단원별 기출</span><span class="yd">단원 16개 · ' + totalDan +
      '문항 · 한 단원만 골라 풀기</span></summary><div class="danbody">' + html + '</div>';
    Array.prototype.forEach.call(dd.querySelectorAll('.dancard'), function (b) {
      b.onclick = function () {
        var d = DANS[b.dataset.s].filter(function (x) { return x[0] === b.dataset.d; })[0];
        startDanRun(b.dataset.s, d[0], d[2]);
      };
    });
    box.appendChild(dd);
  }
  // 3) 자주 출제되는 기출 모음
  if (PAST && PAST.best && PAST.best.items && PAST.best.items.length) {
    box.appendChild(makeCard('⭐ ' + PAST.best.name,
      '자주 나오는 기출만 ' + PAST.best.items.length + '문항 · 넉넉한 시간', 'var(--gold)', startBestRun));
  }

  // 4) 랜덤 모의고사
  MODES.forEach(function (m) {
    box.appendChild(makeCard(m.nm, m.ds, null, function () { startExam(m); }));
  });

  // 5) 기출이 아직 안 열렸으면 잠금 칸을 보인다 (개념 모의고사는 위에 이미 열려 있다)
  paintLock();
}

/* ---------- 첫 화면 — 공용 틀 links/cbt-home.js ----------
   11개 CBT 도구가 같은 배치·같은 밝은 색(시험 화면과 같음)을 쓴다. 내용과 단추가 할 일만 여기서 넘긴다.
   예전 #start 화면은 지우지 않는다 — 틀을 못 불러오면 그대로 쓴다.
   같은 id(잠금 칸·시험지 PDF 자리)가 두 벌이 되지 않게 예전 쪽 id 는 처음 한 번 바꿔 둔다.
   섞기 스위치는 예전 #examMix 를 그대로 기억 장소로 쓴다(mixOn 이 그것을 읽음). */
var PAST_N = 0;            // 잠긴 기출 문항 수(past.enc 의 n)
function pastOpen() { return !!(PAST && ((PAST.rounds && PAST.rounds.length) || (PAST.best && PAST.best.items && PAST.best.items.length))); }
function homeOnce() {
  if (homeOnce.done) return; homeOnce.done = true;
  ['pePrint', 'lockPw', 'lockGo', 'lockMsg', 'lockN'].forEach(function (id) { var e = $(id); if (e) e.id = id + '-old'; });
  var mb = $('examMix'); if (mb && !mb.dataset.set) { mb.dataset.set = '1'; mb.checked = !fixMode(); }
}
function homeRender() {
  homeOnce();
  var open = pastOpen(), wn = loadWrong().length, mb = $('examMix');
  var modes = [
    { id: 'learn', kind: 'learn', icon: '📘', title: '개념 먼저 배우기', desc: '컴활 2급 필기 개념게임 — 단원별로 정답을 보며 익혀요',
      href: 'https://hongyul67-cpu.github.io/comhwal2/' },
    { id: 'exam', kind: 'exam', icon: '🎲', title: '실전 모의고사', desc: '랜덤 40문항 · 40분 · 2과목 · 합격 판정', primary: true,
      onClick: function () { startExam(MODES[3]); } }
  ];
  if (open && PAST.best && PAST.best.items && PAST.best.items.length)
    modes.push({ id: 'best', kind: 'exam', icon: '⭐', title: PAST.best.name, desc: '자주 나오는 기출만 ' + PAST.best.items.length + '문항 · 넉넉한 시간', onClick: startBestRun });
  modes.push({ id: 'review', kind: 'review', icon: '🔁', title: '오답 다시 풀기',
    desc: wn ? '회차를 넘어 쌓인 오답 · 맞히면 목록에서 빠져요' : '아직 쌓인 오답이 없어요', badge: wn ? wn + '문항' : '', disabled: !wn,
    onClick: startReviewExam });

  var secs = [];
  secs.push({ id: 'set', type: 'options', title: '⚙️ 시험 설정', rows: [{
    type: 'check', key: 'mix', label: '기출 회차도 문제·보기 순서 섞기', value: !!(mb && mb.checked),
    onChange: function (v) { if (mb) mb.checked = v; },
    note: fixMode()
      ? '🎓 <b>수업용 링크</b>로 들어왔습니다. 꺼 두면 기출은 시험지 번호 그대로라 «12번 보세요» 가 그대로 통합니다. 켜더라도 오늘 이 링크로 들어온 학생은 모두 같은 순서를 받습니다.'
      : '기출 회차에 든 문제는 그대로이고 나오는 <b>차례</b>와 <b>보기 차례</b>만 바뀝니다. (랜덤 모의고사는 원래부터 섞여 나옵니다)'
  }] });
  if (open && PAST.rounds && PAST.rounds.length) {
    var items = [], meta = {};
    PAST.rounds.slice().sort(function (a, b) { return a.id < b.id ? 1 : a.id > b.id ? -1 : 0; }).forEach(function (r) {
      var y = String(r.id).slice(0, 4) + '년 실제 기출', n = (r.qs || []).length;
      meta[y] = meta[y] || { c: 0, q: 0, old: +String(r.id).slice(0, 4) <= 2020 }; meta[y].c++; meta[y].q += n;
      // 회차마다 연습(고르면 바로 정답·해설, 시간 제한 없음) · 실전 — 전기기능사 회차 목록과 같은 꼴
      items.push({ id: 'row:' + r.id, group: y, kind: 'exam', title: r.name, meta: '실제 기출 ' + n + '문항 · ' + (r.minutes || 40) + '분',
        actions: [{ id: 'prac:' + r.id, text: '✏️ 연습', onClick: function () { startPastRound(r.id, true); } },
                  { id: 'round:' + r.id, text: '실전 ' + (r.minutes || 40) + '분 ▶', primary: true, onClick: function () { startPastRound(r.id); } }] });
    });
    // 같은 연도 안에서는 1회 → 2회 차례로
    items.sort(function (a, b) { return a.group < b.group ? 1 : a.group > b.group ? -1 : (a.id < b.id ? -1 : 1); });
    var gm = {}; Object.keys(meta).forEach(function (y) { gm[y] = meta[y].c + '회 · ' + meta[y].q + '문항' + (meta[y].old ? ' · Windows 7·엑셀 2010 시절' : ''); });
    secs.push({ id: 'rounds', type: 'list', title: '📄 실제 기출 회차', desc: '연도를 눌러 펼치세요 · ✏️ 연습은 고르면 바로 정답·해설, 실전은 다 풀고 채점', groupFold: true, groupMeta: gm, items: items });
    var dans = [], total = 0;
    SUBJECTS.forEach(function (s) {
      DANS[s.key].forEach(function (d) {
        var n = danPool(s.key, d[0]).length; total += n;
        dans.push({ id: 'dan:' + s.key + '/' + d[0], group: s.label + ' ' + s.name, icon: d[1], title: d[2], meta: n + '문항', disabled: !n,
          onClick: function () { startDanRun(s.key, d[0], d[2]); } });
      });
    });
    secs.push({ id: 'dan', type: 'grid', title: '📚 단원별 기출', desc: '단원 16개 · ' + total + '문항 · 한 단원만 골라 풀기', fold: true, items: dans });
  }
  secs.push({ id: 'random', type: 'list', title: '🎯 과목별 · 하프 모의고사', desc: '개념 문항 + 기출을 섞어 랜덤으로', items: [
    { id: 'subj1', kind: 'exam', title: MODES[0].nm, meta: MODES[0].ds, onClick: function () { startExam(MODES[0]); } },
    { id: 'subj2', kind: 'exam', title: MODES[1].nm, meta: MODES[1].ds, onClick: function () { startExam(MODES[1]); } },
    { id: 'half', kind: 'exam', title: MODES[2].nm, meta: MODES[2].ds, onClick: function () { startExam(MODES[2]); } }
  ] });
  secs.push({ id: 'files', type: 'list', title: '📎 자료', items: [
    { id: 'xlsx', kind: 'link', title: '📗 엑셀 예제파일 내려받기', meta: '이론 체험 + 실기 예제 — 내려받아 엑셀에서 바로 연습',
      href: 'https://hongyul67-cpu.github.io/comhwal2-excel/excel-files.html', target: '_blank' }
  ] });

  var teacher = isTeacherNow();
  CBTHome.render({
    tool: '컴퓨터활용능력 2급 필기', icon: '💻', sub: 'CBT 모의고사 · 실제 시험처럼 풀고 과락·합격까지 자동 판정',
    stats: [{ value: '2과목', label: '컴퓨터일반 · 엑셀' }, { value: '40문항', label: '과목당 20문항' }, { value: '40분', label: '제한 시간' },
            { value: '60점', label: '합격(과락 40)' }].concat(hasRank() ? [{ value: CH2Rank.tierOf(CH2Rank.rp()).name, label: '내 계급', sub: CH2Rank.rp() + ' RP' }] : []),
    notice: '<b>2026년은 Windows 10, 2027년 1월부터는 Windows 11과 인공지능 기초</b> · Office 2021은 공통입니다. 옛 기출은 제시한 환경으로 풉니다. 조건을 보완한 문항은 학습용으로 표시했습니다. 일부 회차는 문항 수가 달라 과목별 정답률의 평균으로 연습 점수를 냅니다.',
    lock: open ? { open: true, title: '실제 기출 ' + (PAST_N ? PAST_N + '문항 ' : '') + '열림' + (teacher && LOCK_INFO.sem ? ' — ' + LOCK_INFO.sem + '학기 교사 코드' : '') } : {
      title: '실제 기출 ' + (PAST_N ? PAST_N + '문항' : '') + '은 코드를 넣어야 열려요',
      desc: '시중 교재를 옮긴 문항이라 그대로 공개할 수 없습니다. 선생님께 받은 <b>이번 주 코드(8자리)</b>나 암호를 넣으세요.<br>' +
            '아래 <b>랜덤·과목별 모의고사</b>는 자작 개념 문항이라 코드 없이 바로 풀 수 있어요.',
      html: '<div class="ch-row"><input class="ch-input" id="lockPw" type="password" autocomplete="off" placeholder="이번 주 코드 또는 암호">' +
            '<button type="button" class="ch-btn pri" id="lockGo">열기</button></div><div id="lockMsg" class="lk-m"></div>',
      after: function (el) {
        var inp = el.querySelector('#lockPw'), btn = el.querySelector('#lockGo');
        btn.onclick = function () { var pw = inp.value.replace(/\s+/g, ''); if (!pw) { inp.focus(); return; } unlockPast(pw, false); };
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') btn.click(); });
      }
    },
    modes: modes,
    sections: secs,
    teacher: {
      html: (teacher ? '<div class="ch-muted">이번 주 학생 코드</div><div style="font-size:24px;font-weight:900;letter-spacing:.08em;margin:2px 0 10px" id="tWeek">…</div>' : '') +
            '<div class="ch-row"><button type="button" class="ch-btn" data-ch="slides" id="slidesBtn">📽️ 수업 슬라이드 열기</button></div><div id="pePrint" style="margin-top:10px"></div>',
      after: function (el) {
        el.querySelector('#slidesBtn').onclick = function () { var b = $('openBoard'); if (b) b.click(); };
        if (teacher) weekNow().then(function (c) {
          var w = el.querySelector('#tWeek'); if (w) w.textContent = c ? c.slice(0, 4) + ' ' + c.slice(4) : '–';
        });
      }
    },
    foot: '실제 기출 회차 + <b>컴활 2급 필기 개념게임</b> 문제 은행<br>합격 기준 — 매 과목 100점 만점 환산 · 한 과목이라도 <b>40점 미만이면 과락</b> · 과락 없이 <b>평균 60점 이상</b>이면 합격'
  });
  if (window.PrintExam) PrintExam.refresh();
}

/* ---------- 시험 진행 ---------- */
function enterExam() {
  if (window.CBTExam) return cbtRun();
  hide('start'); hide('result'); hide('review'); hide('loading'); show('exam');
  $('totalCnt').textContent = exam.qs.length;
  startTimer();
  renderQ();
}
/* 시험·결과 화면은 공용 cbt-exam.js (11개 CBT 도구가 같은 모양, 실제 시험장 형식).
   채점 뒤 기록(누적 오답·계급·결과 제출)은 이 파일이 그대로 한다. 못 불러오면 예전 화면.
   기출 회차·모의고사는 합격 판정(과목 평균 60 · 과락 40), 단원별·120선·오답 연습은 판정 없이 점수만 */
var LAST_START = null;   // 결과 화면의 「같은 시험 다시」 — 마지막에 고른 시험을 그대로 다시 연다
function cbtRun() {
  var ex = exam, rev = !!ex.isReview, prac = !!ex.isPractice;
  hide('start'); hide('result'); hide('review'); hide('loading'); hide('exam');
  CBTExam.start({
    tool: '컴퓨터활용능력 2급 필기', title: ex.title || '모의고사', practice: prac,
    items: ex.qs.map(function (q, i) {
      return { q: verTag(q) + q.q, o: q.opts.map(function (o) { return o.t; }), a: q.ans, subject: q.subjName, no: i + 1,
        e: q.ex + (window.EXFIG ? EXFIG.html({ subj: q.subj, q: q.q, a: q.opts[q.ans] && q.opts[q.ans].t, ex: q.ex }) : '') };
    }),
    minutes: prac ? undefined : ex.minutes, calc: true,
    pass: (rev || prac) ? false : { score: PASS_AVG, subjectMin: FAIL_UNDER, by: 'subjectAvg', exactAverage: true },
    subjects: SUBJECTS.map(function (s) { return s.name; }),
    css: '.vertag{font-size:.85em;margin:0 0 8px;padding:5px 9px;border-radius:8px;background:#fff4e6;color:#9a3412;font-weight:600}',
    retryText: '같은 시험 다시',
    onRetry: function () { (LAST_START || renderStart)(); },
    onExit: function () { renderStart(); },
    onFinish: function (r) {
      exam = ex;
      ex.qs.forEach(function (q, i) { q.sel = r.answers[i] == null ? null : r.answers[i]; });
      ex.result = grade();
      ex.durationSec = r.sec;
      // 누적 오답 갱신(맞힌 건 제거, 틀린 건 추가). 연습은 중간에 끝낼 수 있어 고른 문항만 — 안 푼 문항까지 오답으로 쌓지 않는다
      recordWrongs(prac ? ex.qs.filter(function (q) { return q.sel !== null; }) : ex.qs);
      /* 랭킹전 — 필기 CBT 는 실전이므로 RP 2배, 합격하면 보너스 30. 연습(정답을 보며 풂)은 계급 점수 없음 */
      ex.rp = hasRank() && !prac
        ? CH2Rank.award(ex.result.totalCorrect, ex.result.totalQ - ex.result.totalCorrect, 2, (!rev && ex.result.pass) ? 30 : 0)
        : null;
      return { html: (prac ? '<div style="font-size:14px;margin-bottom:6px">틀린 문제는 <b>오답 다시 풀기</b>에 쌓였어요 · 쌓인 오답 <b style="color:#c2410c">' + loadWrong().length + '문항</b> · 계급 점수는 실전에서 올라요</div>' : '') +
        (rev ? '<div style="font-size:14px;margin-bottom:6px">맞힌 문제는 오답 목록에서 빠졌어요 · 남은 오답 <b style="color:#c2410c">' + loadWrong().length + '문항</b></div>' : '') +
        rankBanner(ex.rp) + submitBtnHtml() };
    }
  });
}
function startExam(m) {
  LAST_START = function () { startExam(m); };
  exam = buildExam(m.counts, m.min, m.best);
  if (!exam.qs.length) { alert('문제를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'); return; }
  exam.title = m.nm;
  exam.deadline = Date.now() + m.min * 60000;
  enterExam();
}
function mixOn() { var b = $('examMix'); return !!(b && b.checked); }
/* 기출 회차 — 스위치를 끄면 시험지 그대로(문제·보기 순서 원본) */
function startPastRound(id, prac) {
  LAST_START = function () { startPastRound(id, prac); };
  var r = roundById(id);
  if (!r || !r.qs || !r.qs.length) { alert('해당 회차를 불러오지 못했습니다.'); return; }
  var mins = r.minutes || 40;
  var on = mixOn(), rnd = mixRnd('round:' + id);
  var src = r.qs.map(function (x) { return { subj: x.subj, q: x.q, o: x.o, a: x.a, ex: x.ex, unit: r.name, ver: x.ver, k27: x.k27, k27n: x.k27n }; });
  if (on) src = shuffledBy(src, rnd);
  exam = {
    qs: src.map(function (x) { return makeQ(x, !on, rnd); }),
    idx: 0, minutes: mins, deadline: Date.now() + mins * 60000,
    timer: null, startTime: Date.now(), title: (prac ? '✏️ 연습 · ' : '') + r.name, isPast: true, isPractice: !!prac,
  };
  enterExam();
}
function startBestRun() {
  LAST_START = startBestRun;
  var items = bestPool(null);
  if (!items.length) { alert('기출 모음을 불러오지 못했습니다.'); return; }
  var mins = Math.max(20, items.length);
  var on = mixOn(), rnd = mixRnd('best');
  var src = on ? shuffledBy(items, rnd) : items;
  exam = {
    qs: src.map(function (x) { return makeQ(x, !on, rnd); }),
    idx: 0, minutes: mins, deadline: Date.now() + mins * 60000,
    timer: null, startTime: Date.now(), title: PAST.best.name, isReview: true,
  };
  enterExam();
}
function startTimer() {
  clearInterval(exam.timer);
  tick();
  exam.timer = setInterval(tick, 1000);
}
function tick() {
  var left = Math.max(0, Math.round((exam.deadline - Date.now()) / 1000));
  var mm = Math.floor(left / 60), ss = left % 60;
  var el = $('timer');
  el.textContent = pad2(mm) + ':' + pad2(ss);
  el.classList.toggle('warn', left <= 300);
  if (left <= 0) { clearInterval(exam.timer); doSubmit(true); }
}
function answeredCount() {
  return exam.qs.filter(function (q) { return q.sel !== null; }).length;
}
function renderQ() {
  var q = exam.qs[exam.idx];
  var total = exam.qs.length;
  $('subjTag').textContent = q.subjName;
  $('answeredCnt').textContent = answeredCount();
  var opts = q.opts.map(function (o, i) {
    return '<div class="opt' + (q.sel === i ? ' sel' : '') + '" onclick="pick(' + i + ')">' +
      '<div class="k">' + '①②③④'[i] + '</div><div>' + o.t + '</div></div>';
  }).join('');
  $('qhost').innerHTML =
    '<div class="qcard">' +
      '<div class="qmeta"><div class="no">' + (exam.idx + 1) + ' / ' + total + ' · ' + q.subjName + '</div>' +
        '<button class="flagbtn' + (q.flag ? ' on' : '') + '" onclick="toggleFlag()">🚩 다시 볼 문제</button></div>' +
      verTag(q) +
      '<div class="qtext">' + q.q + '</div>' +
      '<div class="opts">' + opts + '</div>' +
    '</div>';
  $('prevBtn').disabled = exam.idx === 0;
  $('nextBtn').textContent = exam.idx === total - 1 ? '끝 · 제출하기' : '다음 →';
}
function pick(i) {
  exam.qs[exam.idx].sel = i;
  renderQ();
}
function toggleFlag() {
  exam.qs[exam.idx].flag = !exam.qs[exam.idx].flag;
  renderQ();
}
function go(d) {
  if (d > 0 && exam.idx === exam.qs.length - 1) { confirmSubmit(); return; }
  exam.idx = Math.min(exam.qs.length - 1, Math.max(0, exam.idx + d));
  renderQ();
}
function jump(i) { exam.idx = i; closePalette(); renderQ(); }

/* ---------- 팔레트 ---------- */
function openPalette() {
  var total = exam.qs.length;
  var cells = exam.qs.map(function (q, i) {
    var cls = 'pcell' + (q.sel !== null ? ' answered' : '') + (q.flag ? ' flagged' : '') + (i === exam.idx ? ' cur' : '');
    return '<div class="' + cls + '" onclick="jump(' + i + ')">' + (i + 1) + '</div>';
  }).join('');
  var d = document.createElement('div');
  d.className = 'drawer'; d.id = 'paletteDrawer';
  d.onclick = function (e) { if (e.target === d) closePalette(); };
  d.innerHTML = '<div class="panel"><div class="row" style="justify-content:space-between">' +
    '<b>문제 이동 (' + answeredCount() + '/' + total + ' 완료)</b>' +
    '<button class="btn ghost" style="padding:6px 12px" onclick="closePalette()">닫기</button></div>' +
    '<div class="palette">' + cells + '</div>' +
    '<div class="legend"><span><i style="background:var(--pri)"></i>푼 문제</span>' +
    '<span><i style="background:var(--card2);outline:2px solid var(--warn)"></i>다시 볼 문제</span>' +
    '<span><i style="background:var(--card2)"></i>안 푼 문제</span></div>' +
    '<button class="btn green" style="width:100%;margin-top:16px" onclick="closePalette();confirmSubmit()">답안 제출하기</button>' +
    '</div>';
  document.body.appendChild(d);
  document.body.classList.add('dw-open');   /* 떠 있는 위젯 숨기기 */
}
function closePalette() {
  var d = $('paletteDrawer'); if (d) d.remove();
  document.body.classList.remove('dw-open');
}

/* ---------- 제출·채점 ---------- */
function confirmSubmit() {
  var un = exam.qs.length - answeredCount();
  var msg = un > 0 ? ('아직 풀지 않은 문제가 ' + un + '개 있습니다.\n제출하시겠어요?') : '답안을 제출하시겠어요?';
  if (confirm(msg)) doSubmit(false);
}
function grade() {
  var per = {};
  SUBJECTS.forEach(function (s) { per[s.key] = { total: 0, correct: 0, name: s.name }; });
  exam.qs.forEach(function (q) {
    if (!per[q.subj]) per[q.subj] = { total: 0, correct: 0, name: SUBJ_NAME[q.subj] || q.subj };
    per[q.subj].total++;
    if (q.sel === q.ans) per[q.subj].correct++;
  });
  var used = Object.keys(per).filter(function (k) { return per[k].total > 0; });
  var scores = used.map(function (k) {
    var p = per[k];
    return { key: k, name: p.name, correct: p.correct, total: p.total, score: Math.round(10000 * p.correct / p.total) / 100 };
  });
  var n = 0, d = 1;
  scores.forEach(function (x) { n = n * x.total + x.correct * d; d *= x.total; });
  d *= scores.length;
  var avg = d ? Math.round(10000 * n / d) / 100 : 0;
  var hasFail = scores.some(function (x) { return 100 * x.correct < FAIL_UNDER * x.total; });
  var pass = d > 0 && !hasFail && 100 * n >= PASS_AVG * d;
  var totalCorrect = exam.qs.filter(function (q) { return q.sel === q.ans; }).length;
  return { scores: scores, avg: avg, pass: pass, hasFail: hasFail, totalCorrect: totalCorrect, totalQ: exam.qs.length };
}
function doSubmit(auto) {
  clearInterval(exam.timer);
  closePalette();
  exam.result = grade();
  exam.durationSec = Math.round((Date.now() - exam.startTime) / 1000);
  recordWrongs(exam.qs);          // 누적 오답 갱신(맞힌 건 제거, 틀린 건 추가)
  /* 랭킹전 — 필기 CBT 는 실전이므로 RP 2배, 합격하면 보너스 30 */
  exam.rp = hasRank()
    ? CH2Rank.award(exam.result.totalCorrect,
                    exam.result.totalQ - exam.result.totalCorrect,
                    2, (!exam.isReview && exam.result.pass) ? 30 : 0)
    : null;
  showResult(auto);
}

function showResult(auto) {
  hide('exam'); hide('review'); show('result');
  var r = exam.result;
  // 오답 복습·기출모음 회차는 합격/불합격 판정 대신 정답률만 보여줌
  var isRev = !!exam.isReview;
  var verdict = isRev ? (r.totalCorrect + ' / ' + r.totalQ) : (r.pass ? '합격' : '불합격');
  var emoji = isRev ? (r.avg >= 80 ? '🎉' : '💪') : (r.pass ? '🎉' : '💪');
  var ss = r.scores.map(function (x) {
    // 과락은 합격을 따지는 시험에서만 — 단원별·120선·오답 연습에는 붙이지 않는다
    var low = !isRev && x.score < FAIL_UNDER;
    var failMark = low ? '<div class="flag">과락</div>' : '';
    return '<div class="ss"><div class="nm">' + x.name + '</div>' +
      '<div class="sc' + (low ? ' fail' : '') + '">' + x.score + '</div>' +
      '<div class="nm">' + x.correct + '/' + x.total + '</div>' + failMark + '</div>';
  }).join('');
  var wrongN = r.totalQ - r.totalCorrect;
  var sub = auto ? '<div style="color:var(--no);font-size:13px;margin-bottom:6px">⏰ 시간 종료로 자동 제출됨</div>' : '';
  $('result').innerHTML =
    '<div class="result">' + sub +
      (exam.title ? '<div style="color:var(--tx2);font-size:13px;font-weight:700">' + exam.title + '</div>' : '') +
      '<div style="font-size:48px">' + emoji + '</div>' +
      '<div class="verdict ' + (isRev ? (r.avg >= 60 ? 'pass' : 'fail') : (r.pass ? 'pass' : 'fail')) + '">' + verdict + '</div>' +
      '<div class="totscore">' + (isRev ? '정답률' : '평균') + ' <b style="color:var(--tx)">' + r.avg + '점</b> · 정답 ' + r.totalCorrect + '/' + r.totalQ +
        ' · 소요 ' + Math.floor(exam.durationSec / 60) + '분</div>' +
      (isRev ? '<div style="color:var(--tx2);font-size:13px;margin:6px 0">맞힌 문제는 오답 목록에서 빠졌어요 · 남은 오답 <b style="color:var(--warn)">' + loadWrong().length + '문항</b></div>' : '') +
      '<div class="subjscores">' + ss + '</div>' +
      (!isRev && r.hasFail ? '<div style="color:var(--no);font-size:13px;margin-bottom:8px">한 과목 이상 40점 미만(과락)입니다.</div>' : '') +
      rankBanner(exam.rp) +
      submitBtnHtml() +
      '<div class="row" style="justify-content:center;margin-top:8px;flex-wrap:wrap">' +
        '<button class="btn sec" onclick="openReview()">📝 오답노트 (' + wrongN + ')</button>' +
        '<button class="btn" onclick="renderStart()">다시 풀기</button>' +
      '</div>' +
    '</div>';
}

/* ---------- 랭킹전(2급 공용 계급) ---------- */
function hasRank() { return !!window.CH2Rank; }
function rankBanner(r) { return (hasRank() && r) ? CH2Rank.bannerHtml(r) : ''; }
function rankTier() { return hasRank() ? CH2Rank.tierOf(CH2Rank.rp()).name : undefined; }

/* ---------- 결과 제출(collector) ---------- */
function submitEnabled() {
  return !!(window.ResultCollector && ResultCollector.config && ResultCollector.config.endpoint);
}
function submitBtnHtml() {
  
  return '<div class="row" style="justify-content:center;margin:6px 0 12px">' +
    '<button class="btn green" id="cbtSubmit" onclick="submitResult()">📤 선생님께 결과 제출</button></div>';
}
/* 틀린 문제를 "무엇을 틀렸는지"로 (규약 §1 ②) — "7번 하이퍼링크→인덱스" */
function rcShort(t, len) {
  t = String(t == null ? '' : t).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length > len ? t.slice(0, len - 1) + '\u2026' : t;
}
function rcWrongList() {
  var qs = (typeof exam !== 'undefined' && exam.qs) ? exam.qs : [];
  var out = [];
  qs.forEach(function (q, i) {
    if (q.sel === q.ans) return;
    var ch = q.choices || q.opts || [];
    var txt = function (o) { return (o && typeof o === 'object') ? (o.t != null ? o.t : o.text) : o; };
    var mine = (q.sel != null && ch[q.sel] != null) ? rcShort(txt(ch[q.sel]), 16) : '\ubb34\uc751\ub2f5';
    var ans = (ch[q.ans] != null) ? rcShort(txt(ch[q.ans]), 16) : '?';
    out.push((q.no != null ? q.no : (i + 1)) + '\ubc88 ' + mine + '\u2192' + ans);
  });
  return out;
}
function submitGuide() {
  alert(['이 링크로는 제출이 되지 않아요.', '',
    '선생님이 나눠 준 제출용 링크(주소 뒤에 ?rc=... 가 붙은 링크)로',
    '들어와야 반·번호를 입력하고 결과를 보낼 수 있습니다.', '',
    '연습은 지금 이대로 계속 하셔도 됩니다.'].join(String.fromCharCode(10)));
}
function submitResult() {
  if (!submitEnabled()) { submitGuide(); return; }
  var r = exam.result;
  // 시트 탭은 하나로 — 회차는 mode 로 (규약 §1 ①)
  ResultCollector.config.tool = '컴활 2급 필기CBT';
  ResultCollector.open({
    tier: rankTier(),               /* 생기부 — 현재 계급 */
    score: r.avg,
    correct: r.totalCorrect,
    total: r.totalQ,
    durationSec: exam.durationSec,
    labels: { score: '평균점수', correct: '맞힘', total: '문항수' },
    mode: '컴활 2급 필기 — ' + (exam.title || '모의고사') +
          (exam.isReview ? ' (복습)' : exam.isPractice ? ' (연습)' : (r.pass ? ' (합격)' : ' (불합격)')),
    extra: [exam.isPractice ? '필기 바로 채점 연습' : '필기 모의고사 응시'],
    wrong: rcWrongList(),
  });
}

/* ---------- 오답노트 ---------- */
function openReview() {
  var wrong = exam.qs.filter(function (q) { return q.sel !== q.ans; });
  hide('result'); show('review');
  $('reviewTitle').textContent = '오답노트 · ' + wrong.length + '문항';
  if (!wrong.length) {
    $('reviewHost').innerHTML = '<div class="qcard" style="text-align:center">🏆 틀린 문제가 없어요! 완벽합니다.</div>';
    return;
  }
  $('reviewHost').innerHTML = wrong.map(function (q) {
    var opts = q.opts.map(function (o, i) {
      var cls = 'opt';
      if (i === q.ans) cls += ' correct';
      else if (i === q.sel) cls += ' wrong';
      return '<div class="' + cls + '"><div class="k">' + '①②③④'[i] + '</div><div>' + o.t +
        (i === q.ans ? ' ✔' : (i === q.sel ? ' ✖(내 답)' : '')) + '</div></div>';
    }).join('');
    return '<div class="reviewitem"><div class="no" style="font-size:12px;color:var(--tx2);font-weight:700;margin-bottom:6px">' +
      q.subjName + ' · ' + (q.unit || '') + '</div>' + verTag(q) +
      '<div class="qtext" style="font-size:16px">' + q.q + '</div>' +
      '<div class="opts">' + opts + '</div>' +
      '<div class="exp"><b>해설</b><br>' + q.ex + '</div>' +
      (window.EXFIG ? EXFIG.html({ subj: q.subj, q: q.q, a: q.opts[q.ans] && q.opts[q.ans].t, ex: q.ex }) : '') +
      '</div>';
  }).join('');
}

/* ---------- 초기화 ---------- */
function refreshGlobals() {
  DATA = window.COMHWAL2_DATA || DATA || {};
  PAST = window.COMHWAL2_PAST || PAST || null;
}
function dataReady() {
  var conceptOk = DATA.comp && DATA.comp.units && DATA.excel && DATA.excel.units;
  var pastOk = PAST && ((PAST.rounds && PAST.rounds.length) || (PAST.best && PAST.best.items && PAST.best.items.length));
  return !!(conceptOk || pastOk);
}
// 배포된 comhwal2에서 못 받아온 경우(로컬 개발 등) 상대 경로로 재시도
function retryLocal(done) {
  var left = 2;
  ['comp', 'excel'].forEach(function (k) {
    var s = document.createElement('script');
    s.src = '../comhwal2/data/' + k + '.js';
    s.onload = s.onerror = function () { if (!--left) done(); };
    document.head.appendChild(s);
  });
}
function init() {
  refreshGlobals();
  if (dataReady()) { renderStart(); return; }
  retryLocal(function () {
    refreshGlobals();
    if (dataReady()) renderStart();
    else $('loading').textContent = '문제 은행을 불러오지 못했습니다. 인터넷 연결을 확인하고 새로고침해 주세요.';
  });
}
window.addEventListener('load', init);

/* =========================================================
   실제 기출 잠금 해제
   ─────────────────────────────────────────────────────────
   기출 회차·120선은 기출공략집을 옮긴 것이라 그대로 공개할 수 없다.
   정적 호스팅에서는 화면 비밀번호가 보호가 되지 않으므로(파일 주소를 직접 치면
   그대로 받아진다) 문항 파일 자체를 AES-GCM 으로 암호화해 past.enc 하나로 두고,
   여기서 WebCrypto 로 실제 복호화한다. 암호가 틀리면 복호화가 실패한다.

   개념 문항(comhwal2 저장소의 자작 문항)은 잠그지 않는다 —
   코드가 없어도 랜덤·과목별 모의고사는 그대로 풀 수 있다.

   저장 키가 두 개인 이유 —
     LOCK_KEY   이 도구에서 성공한 암호
     SHARED_KEY 도구 전체 공용. 도구가 모두 같은 주소에 있어 localStorage 를
                공유하므로 어디서든 한 번 열면 나머지도 그냥 열린다.
   실패해도 공용 키는 지우지 않는다 — 여기서 안 맞는 암호가 다른 도구에서는
   맞을 수 있어, 지우면 남의 기억까지 날리게 된다.
   ========================================================= */
var LOCK_KEY = 'ch2cbt_pw_v1', SHARED_KEY = 'hong_pw_v1', SEM_KEY = 'hong_sem_v1';   // SEM_KEY 학기 교사 코드 — 도구 공용(학기 끝나면 저절로 안 맞음)
var LOCK_INFO = null;
/* 교사 — 마스터 암호(시크릿 ms) 또는 학기 교사 코드(시크릿 대신 그 학기 학생 코드 표 codes) */
function isTeacherNow() { return !!(LOCK_INFO && LOCK_INFO.role === 'teacher' && (LOCK_INFO.ms || LOCK_INFO.codes)); }
function weekNow() {
  if (!isTeacherNow()) return Promise.resolve(null);
  var mon = lMonday(new Date());
  if (LOCK_INFO.ms) return lWeekCode(LOCK_INFO.ms, mon);
  return Promise.resolve(LOCK_INFO.codes[lIso(mon)] || null);
}
window.__weekCodeNow = weekNow;   // 결과 화면(공용 cbt-exam.js)에 「이번 주 학생 코드」 한 줄 — 교사로 열었을 때만 8자리, 아니면 null

function lb64(x) { return Uint8Array.from(atob(x), function (c) { return c.charCodeAt(0); }); }
function lIso(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function lMonday(d) {
  var x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); x.setHours(0, 0, 0, 0); return x;
}

/* 기출이 열렸는지에 따라 잠금 칸을 보이거나 감춘다 */
function paintLock() {
  var box = $('pastLock'); if (!box) return;
  var ok = PAST && ((PAST.rounds && PAST.rounds.length) || (PAST.best && PAST.best.items && PAST.best.items.length));
  box.classList.toggle('hidden', !!ok);
}

/* 감싼 키들을 훑어 맞는 것을 찾는다. salt 를 공유하므로 PBKDF2 는 딱 1회 돈다. */
function lFindKey(kek, keys) {
  var i = 0;
  function next() {
    if (i >= keys.length) return Promise.reject(new Error('BADPW'));
    var k = keys[i++];
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: lb64(k.iv) }, kek, lb64(k.blob))
      .then(function (p) { return JSON.parse(new TextDecoder().decode(p)); }, next);
  }
  return next();
}
/* 교사용으로 열면 그 주 학생 코드를 계산해 보여 준다.
   마스터 시크릿은 교사용으로 감싼 안쪽에만 있어 학생 코드로는 계산할 수 없다. */
function lWeekCode(msB64, mon) {
  return crypto.subtle.importKey('raw', lb64(msB64), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
    .then(function (k) {
      return crypto.subtle.sign('HMAC', k,
        new TextEncoder().encode(((LOCK_INFO && LOCK_INFO.prefix) || 'HONGW|') + lIso(mon)));
    })
    .then(function (buf) {
      var s = new Uint8Array(buf);
      var n = ((s[0] << 24) >>> 0) + (s[1] << 16) + (s[2] << 8) + s[3];
      return String(n % 90000000 + 10000000);
    });
}

function unlockPast(pw, quiet) {
  var msg = $('lockMsg');
  function say(t, cls) {
    if (quiet && cls !== 'bad') return;
    if (!msg) return;
    msg.innerHTML = t; msg.className = 'lk-m' + (cls ? ' ' + cls : '');
  }
  say('여는 중…');
  return fetch('past.enc', { cache: 'no-store' }).then(function (r) { return r.json(); })
    .then(function (blob) {
      return crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey'])
        .then(function (base) {
          return crypto.subtle.deriveKey(
            { name: 'PBKDF2', salt: lb64(blob.kdf.salt), iterations: blob.kdf.iter, hash: 'SHA-256' },
            base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        })
        .then(function (kek) { return lFindKey(kek, blob.keys); })
        .then(function (info) {
          var today = lIso(new Date()), e;
          if (info.nbf && today < info.nbf) { e = new Error('NOTYET'); e.when = info.nbf; throw e; }
          if (info.exp && today >= info.exp) { e = new Error('EXPIRED'); e.when = info.exp; throw e; }
          LOCK_INFO = info;
          return crypto.subtle.importKey('raw', lb64(info.ck), { name: 'AES-GCM' }, false, ['decrypt']);
        })
        .then(function (ck) {
          var u = lb64(blob.data);
          return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, ck, u.slice(12));
        })
        .then(function (gz) {
          var ds = new DecompressionStream('gzip');
          return new Response(new Blob([gz]).stream().pipeThrough(ds)).text();
        })
        .then(function (txt) {
          var payload = JSON.parse(txt);
          /* 표(PAST.T)는 빌드할 때 이미 HTML 로 바뀌어 들어 있다 — 런타임엔 필요 없다 */
          window.COMHWAL2_PAST = { best: payload.best, rounds: payload.rounds };
          refreshGlobals();
          try {
            localStorage.setItem(LOCK_KEY, pw);
            if (!LOCK_INFO.exp) localStorage.setItem(SHARED_KEY, pw);   // 만료되는 코드는 공용에 넣지 않는다
            else if (LOCK_INFO.role === 'teacher' && LOCK_INFO.sem) localStorage.setItem(SEM_KEY, pw);   // 학기 교사 코드는 따로 — 한 번 넣으면 그 학기 동안 모든 도구가 교사로
          } catch (e) {}
          var n = (blob.n || 0);
          if (!quiet && isTeacherNow()) {
            return weekNow().then(function (c) {
              say('✅ 기출 ' + n + '문항이 열렸어요!' + (LOCK_INFO.sem ? ' (' + LOCK_INFO.sem + '학기 교사 코드)' : '') + '<br><b style="color:var(--goldtx)">이번 주 학생 코드 — '
                + (c ? c.slice(0, 4) + ' ' + c.slice(4) : '–') + '</b>', 'ok');
              return true;
            });
          }
          say('✅ 기출 ' + n + '문항이 열렸어요!', 'ok');
          return true;
        });
    })
    .then(function () {
      if ($('lockPw')) $('lockPw').value = '';
      renderStart();
      return true;
    })
    .catch(function (e) {
      var m = e && e.message;
      if (m === 'EXPIRED') say('사용 기간이 끝난 코드예요(' + e.when + '까지). 선생님께 이번 주 코드를 받으세요.', 'bad');
      else if (m === 'NOTYET') say('아직 쓸 수 없는 코드예요. ' + e.when + '부터 쓸 수 있어요.', 'bad');
      else say('코드가 맞지 않아요.', 'bad');
      try { localStorage.removeItem(LOCK_KEY); } catch (_) {}   // 공용 키는 건드리지 않는다
      try { if (m === 'EXPIRED' && localStorage.getItem(SEM_KEY) === pw) localStorage.removeItem(SEM_KEY); } catch (_) {}   // 끝난 학기 교사 코드는 어느 도구에서나 끝난 것
      return false;
    });
}

/* 문항 수 표시 + 이전에 열었으면 조용히 자동 해제 */
(function () {
  fetch('past.enc', { cache: 'no-store' }).then(function (r) { return r.json(); })
    .then(function (b) {
      PAST_N = b.n || 0;
      if ($('lockN')) $('lockN').textContent = PAST_N + '문항';
      if (window.CBTHome && CBTHome.isOpen() && !pastOpen()) renderStart();   // 새 첫 화면의 잠금 칸 문항 수
    })
    .catch(function () { if ($('lockN')) $('lockN').textContent = '(준비 중)'; });

  var go = function () {
    var btn = $('lockGo'), inp = $('lockPw');
    if (!btn || !inp) return;
    btn.onclick = function () {
      var pw = inp.value.replace(/\s+/g, '');
      if (!pw) { inp.focus(); return; }
      unlockPast(pw, false);
    };
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') btn.click(); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();

  try {
    var t = [];
    [LOCK_KEY, SHARED_KEY, SEM_KEY].forEach(function (k) { var v = localStorage.getItem(k); if (v && t.indexOf(v) < 0) t.push(v); });
    (function next(i) {
      if (i >= t.length) return;
      unlockPast(t[i], true).then(function (ok) { if (!ok) next(i + 1); });
    })(0);
  } catch (e) {}
})();

/* =========================================================
   교사용 시험지 PDF (links/print-exam.js)
   교사 암호로 열었을 때만 단추가 보인다. 실제 기출 회차 · 120선 · 단원별 기출을 고를 수 있다.
   순서는 원본(시험지) 번호 그대로, 섞지 않는다.
   ========================================================= */
if (window.PrintExam) PrintExam.attach({
  tool: '컴퓨터활용능력 2급 필기', mount: '#pePrint',
  isTeacher: function () { return !!(LOCK_INFO && LOCK_INFO.role === 'teacher'); },
  sets: function () {
    if (!PAST) return [];
    function item(x) {
      var fig = window.EXFIG ? EXFIG.html({ subj: x.subj, q: x.q, a: x.o[x.a], ex: x.ex }) : '';
      return { q: verTag(x) + x.q, o: x.o, a: x.a, e: String(x.ex == null ? '' : x.ex) + fig };
    }
    var out = [];
    (PAST.rounds || []).slice().sort(function (a, b) { return a.id < b.id ? 1 : a.id > b.id ? -1 : 0; })
      .forEach(function (r) {
        out.push({ id: r.id, title: r.name, group: '📄 ' + String(r.id).slice(0, 4) + '년 실제 기출', items: (r.qs || []).map(item) });
      });
    if (PAST.best && PAST.best.items && PAST.best.items.length)
      out.push({ id: 'best', title: PAST.best.name, group: '⭐ 자주 나오는 기출', items: PAST.best.items.map(item) });
    SUBJECTS.forEach(function (s) {
      DANS[s.key].forEach(function (d) {
        var list = danPool(s.key, d[0]);
        if (list.length) out.push({ id: 'dan:' + s.key + '/' + d[0], title: s.label + ' ' + d[2], group: '📚 단원별 기출', items: list.map(item) });
      });
    });
    return out;
  },
  css: '.vertag{display:block;font-size:.82em;border:1px solid #888;border-radius:3px;padding:1px 5px;margin:0 0 3px}'
});

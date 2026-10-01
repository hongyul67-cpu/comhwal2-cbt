/* ══════════════════════════════════════════════════════════════
   컴활 2급 필기 CBT — 해설 그림 (해설04 · 2026-10-01)
   공용 그리기 도우미 links/fig.js 를 쓴다. index.html 이 fig.js → figs.js → 이 파일 순서로 부른다.

   무엇에 쓰나
     모의고사 · 기출 회차를 제출한 뒤 여는 「오답노트」의 해설 아래에 그 문제에 맞는 그림을 붙인다.
     그림은 채점이 끝난 뒤에만 그려진다 — 문제 화면에는 넣지 않는다(정답 유출 3원칙).
     보기 번호(①~④)는 그림에 쓰지 않는다 — 보기 순서가 섞이기 때문.
     🔒 기출(past.enc)은 풀린 뒤의 글자에 아래 규칙을 맞출 뿐이라, 기출을 고치거나 다시 굽지 않는다.

   그림은 어디서 오나
     figs.js — 컴활2급 필기 개념게임(comhwal2)의 그림을 그대로 복사한 것(156장).
     아래 NEW — 기출 해설에만 나오는 주제라 개념게임에 없는 그림(12장).

   규칙 한 줄의 모양
     [그림 키, 찾는 말(정규식), { s:'과목', not:빼는 말, and:함께 있어야 하는 말 }]
       찾는 말 — 정답 보기 → 문제 → 해설 첫 문장 순서로 찾는다(아래 pick).
       not · and — 문제 · 보기 · 해설 전체에서 본다.
       s       — comp(1과목 컴퓨터 일반) · excel(2과목 스프레드시트 일반).
     순서 = 우선순위. 해설 하나에 그림은 최대 2장(앞에 있는 것부터).
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── 이 CBT 에서 새로 그린 그림 ───────────────────── */
  var NEW = {};
  /*@@NEW@@*/
  (function () {
    var F = window.FIG;
    if (!F) return;
    var C = F.C, box = F.box, line = F.line, arrow = F.arrow, circle = F.circle;
    /* 글자는 가운데 맞춤이 기본(fig.js 의 t 는 왼쪽 맞춤이 기본) */
    function t(x, y, s, o) { o = o || {}; if (o.a == null) o.a = 'm'; return F.t(x, y, s, o); }
    function add(k, cap, draw) { NEW[k] = { cap: cap, draw: draw }; }
    /* 칸 한 줄 — 제목 상자 + 아래 설명 */
    function chip(x, y, w, h, label, col, fill, o) {
      o = o || {};
      return box(x, y, w, h, { fill: fill || C.grayL, c: col || C.ink, label: label, size: o.size || 15, lc: o.lc || col || C.ink, ans: o.ans, r: o.r });
    }
    /* 엑셀 격자 — 열 머리글(A,B,…)과 행 번호를 함께 */
    function grid(x0, y0, cols, rows, cw, rh, o) {
      o = o || {};
      var s = '';
      for (var c = 0; c < cols; c++) {
        s += box(x0 + 26 + c * cw, y0, cw, 20, { fill: C.grayL, c: C.grayM, w: 1, r: 0 });
        s += t(x0 + 26 + c * cw + cw / 2, y0 + 10, String.fromCharCode(65 + c + (o.c0 || 0)), { size: 13, c: C.sub });
      }
      for (var r = 0; r < rows; r++) {
        s += box(x0, y0 + 20 + r * rh, 26, rh, { fill: C.grayL, c: C.grayM, w: 1, r: 0 });
        s += t(x0 + 13, y0 + 20 + r * rh + rh / 2, String(r + 1 + (o.r0 || 0)), { size: 13, c: C.sub });
        for (var c2 = 0; c2 < cols; c2++) s += box(x0 + 26 + c2 * cw, y0 + 20 + r * rh, cw, rh, { fill: '#fff', c: C.grayM, w: 1, r: 0 });
      }
      return s;
    }
    function cell(x0, y0, c, r, cw, rh, o) { /* c, r 은 0부터 */
      o = o || {};
      return box(x0 + 26 + c * cw, y0 + 20 + r * rh, cw, rh, { fill: o.fill || C.blueL, c: o.c || C.blue, w: o.w || 2.2, r: 0, label: o.label, size: o.size || 14, lc: o.lc || C.ink, ans: o.ans, b: o.b });
    }

    /* ── 1과목 ── */
    add('compclass', '컴퓨터 분류 — 무엇으로 나누느냐에 따라 묶음이 다르다(데이터 종류 · 처리 능력 · 사용 목적)', function () {
      var s = '', cols = [
        { h: '데이터 종류', c: C.blue, f: C.blueL, it: ['디지털', '아날로그', '하이브리드'] },
        { h: '처리 능력', c: C.orange, f: C.orangeL, it: ['슈퍼', '메인프레임', '미니', '마이크로(개인용)'] },
        { h: '사용 목적', c: C.green, f: C.greenL, it: ['범용', '전용'] }
      ];
      cols.forEach(function (k, i) {
        var x = 20 + i * 150;
        s += box(x, 20, 140, 36, { fill: k.f, c: k.c, label: k.h, size: 16, lc: k.c });
        k.it.forEach(function (w, j) { s += box(x + 10, 68 + j * 40, 120, 32, { fill: '#fff', c: k.c, w: 1.4, label: w, size: 15, b: 0 }); });
      });
      s += t(240, 252, '「~에 따른 분류가 아닌 것」 — 다른 묶음의 이름을 고르면 된다', { size: 13, c: C.sub });
      return F.svg(480, 270, s);
    });

    add('units2', '단위 — 시간은 작을수록 빠르다(10⁻³씩), 용량은 2¹⁰ = 1024 배씩 커진다', function () {
      var s = '', tm = [['ms', '10⁻³'], ['μs', '10⁻⁶'], ['ns', '10⁻⁹'], ['ps', '10⁻¹²'], ['fs', '10⁻¹⁵'], ['as', '10⁻¹⁸']];
      s += t(20, 26, '연산 속도(초)', { size: 16, b: 1, a: 's' });
      tm.forEach(function (u, i) {
        var x = 20 + i * 74;
        s += box(x, 40, 66, 34, { fill: C.blueL, c: C.blue, label: u[0], size: 16, lc: C.blue });
        s += t(x + 33, 90, u[1], { size: 14, c: C.sub });
      });
      s += arrow(30, 112, 450, 112, { c: C.blue, w: 2, head: 10 });
      s += t(240, 128, '오른쪽일수록 짧은 시간 = 빠르다', { size: 14, c: C.blue, b: 1 });
      var cp = [['KB', '2¹⁰'], ['MB', '2²⁰'], ['GB', '2³⁰'], ['TB', '2⁴⁰'], ['PB', '2⁵⁰']];
      s += t(20, 150, '기억 용량(Byte)', { size: 16, b: 1, a: 's' });
      cp.forEach(function (u, i) {
        var x = 20 + i * 90;
        s += box(x, 180, 70, 34, { fill: C.orangeL, c: C.orange, label: u[0], size: 16, lc: C.orange });
        s += t(x + 35, 230, u[1], { size: 14, c: C.sub });
        if (i < cp.length - 1) { s += arrow(x + 72, 197, x + 88, 197, { c: C.orange, w: 1.4, head: 7 }); s += t(x + 80, 172, '×1024', { size: 13, c: C.orange }); }
      });
      s += t(240, 258, '1GB = 1024 × 1024 × 1024 Byte', { size: 14, c: C.ink });
      return F.svg(480, 274, s);
    });

    add('romtypes', 'ROM 의 종류 — 몇 번, 무엇으로 고쳐 쓸 수 있느냐로 나뉜다', function () {
      var s = '', rows = [
        ['Mask ROM', '만들 때 기록 — 고칠 수 없음', C.sub, C.grayL],
        ['PROM', '한 번만 기록', C.ink, C.grayL],
        ['EPROM', '자외선으로 지우고 다시 기록', C.purple, C.purpleL],
        ['EEPROM', '전기로 지우고 다시 기록', C.blue, C.blueL],
        ['플래시 메모리', 'EEPROM 개선 — 휴대 기기 · USB', C.green, C.greenL]
      ];
      rows.forEach(function (r, i) {
        var y = 20 + i * 46;
        s += box(20, y, 140, 36, { fill: r[3], c: r[2], label: r[0], size: 15, lc: r[2], ans: i >= 2 });
        s += t(176, y + 18, r[1], { size: 15, a: 's' });
      });
      s += arrow(462, 30, 462, 240, { c: C.green, w: 2, head: 9 });
      s += t(450, 250, '고쳐 쓰기 쉬움', { size: 13, c: C.green, a: 'e' });
      return F.svg(480, 262, s);
    });

    add('netcmd3', '명령 프롬프트의 네트워크 명령 — ipconfig 는 내 주소, ping 은 연결 확인, tracert 는 거쳐 가는 경로', function () {
      var s = '';
      s += box(20, 70, 70, 50, { fill: C.blueL, c: C.blue, label: '내 PC', size: 15, lc: C.blue });
      [150, 250].forEach(function (x, i) { s += circle(x + 20, 95, 22, { fill: C.grayL, c: C.ink, label: 'R' + (i + 1), size: 14 }); });
      s += box(390, 70, 70, 50, { fill: C.greenL, c: C.green, label: '서버', size: 15, lc: C.green });
      s += line(90, 95, 148, 95, { c: C.ink, w: 1.6 }) + line(192, 95, 248, 95, { c: C.ink, w: 1.6 }) + line(292, 95, 390, 95, { c: C.ink, w: 1.6 });
      /* ping — 갔다 오는 왕복 */
      s += arrow(90, 50, 390, 50, { c: C.orange, w: 2, head: 8 }) + arrow(390, 40, 90, 40, { c: C.orange, w: 1.4, head: 7 });
      s += t(240, 24, 'ping — 응답이 오는가 · 걸린 시간', { size: 15, b: 1, c: C.orange, ans: true });
      /* tracert — 들른 곳마다 표시 */
      s += line(55, 132, 55, 150, { c: C.purple, w: 1.4 });
      [170, 270, 425].forEach(function (x, i) { s += line(x, 132, x, 150, { c: C.purple, w: 1.4 }); s += F.num(x, 160, i + 1, { c: C.purple }); });
      s += t(240, 192, 'tracert — 거쳐 간 라우터를 차례로', { size: 15, b: 1, c: C.purple, ans: true });
      /* ipconfig */
      s += box(20, 210, 170, 34, { fill: '#fff', c: C.blue, w: 1.4, label: '192.168.0.10 (예)', size: 14, b: 0 });
      s += t(200, 227, 'ipconfig — 내 IP 주소 확인', { size: 15, b: 1, c: C.blue, a: 's', ans: true });
      return F.svg(480, 262, s);
    });

    add('duplex', '통신 방향 — 단방향(라디오) · 반이중(무전기, 번갈아) · 전이중(전화, 동시에)', function () {
      var s = '', rows = [
        ['단방향', '라디오 · TV', 1],
        ['반이중', '무전기 — 번갈아', 2],
        ['전이중', '전화 — 동시에', 3]
      ];
      rows.forEach(function (r, i) {
        var y = 24 + i * 76;
        s += t(20, y + 24, r[0], { size: 17, b: 1, a: 's', ans: true });
        s += box(96, y + 6, 50, 36, { fill: C.grayL, c: C.ink, label: 'A', size: 15 });
        s += box(286, y + 6, 50, 36, { fill: C.grayL, c: C.ink, label: 'B', size: 15 });
        if (r[2] === 1) s += arrow(150, y + 24, 282, y + 24, { c: C.blue, w: 2.4, head: 10 });
        if (r[2] === 2) {
          s += arrow(150, y + 16, 282, y + 16, { c: C.blue, w: 2.4, head: 10 });
          s += arrow(282, y + 32, 150, y + 32, { c: C.blue, w: 1.4, head: 8, dash: '6 5' });
        }
        if (r[2] === 3) {
          s += arrow(150, y + 16, 282, y + 16, { c: C.green, w: 2.4, head: 10 });
          s += arrow(282, y + 32, 150, y + 32, { c: C.green, w: 2.4, head: 10 });
        }
        s += t(346, y + 24, r[1], { size: 14, c: C.sub, a: 's' });
      });
      s += t(240, 252, 'LAN 은 전이중 — 양쪽이 동시에 주고받는다', { size: 14, c: C.ink });
      return F.svg(480, 268, s);
    });

    add('imgfmt', '그림 파일 형식 — GIF 는 256색, PNG 는 트루컬러 · 투명, JPEG 는 사진용 손실 압축', function () {
      var s = '', k = [
        ['GIF', C.orange, C.orangeL, ['최대 256색', '애니메이션', '무손실 압축']],
        ['PNG', C.blue, C.blueL, ['트루컬러', '투명색 지정', 'GIF 대신 웹 표준']],
        ['JPEG', C.purple, C.purpleL, ['사진(정지 영상)', '손실 압축', '글자 · 선은 번짐']]
      ];
      k.forEach(function (f, i) {
        var x = 20 + i * 150;
        s += box(x, 20, 140, 38, { fill: f[2], c: f[1], label: f[0], size: 18, lc: f[1], ans: true });
        f[3].forEach(function (w, j) { s += t(x + 70, 82 + j * 26, w, { size: 15 }); });
      });
      /* 투명 체크무늬 · 계단 */
      for (var a = 0; a < 4; a++) for (var b = 0; b < 3; b++)
        if ((a + b) % 2) s += '<rect x="' + (205 + a * 14) + '" y="' + (170 + b * 14) + '" width="14" height="14" fill="' + C.grayM + '"/>';
      s += '<rect x="205" y="170" width="56" height="42" fill="none" stroke="' + C.blue + '" stroke-width="1.4"/>';
      s += circle(233, 191, 14, { fill: C.blue, c: C.blue });
      s += t(233, 228, '투명 바탕', { size: 13, c: C.sub });
      s += F.path('M 360 210 L 372 210 L 372 198 L 384 198 L 384 186 L 396 186 L 396 174 L 408 174', { c: C.purple, w: 2.4, fill: 'none' });
      s += t(384, 228, '선 · 글자 둘레가 뭉개짐', { size: 13, c: C.sub });
      s += t(93, 214, '움직이는 그림', { size: 13, c: C.sub });
      s += box(60, 160, 26, 20, { fill: C.orangeL, c: C.orange, w: 1 }) + box(80, 166, 26, 20, { fill: C.orangeL, c: C.orange, w: 1 }) + box(100, 172, 26, 20, { fill: C.orangeL, c: C.orange, w: 1 });
      return F.svg(480, 246, s);
    });

    add('mpeg', 'MPEG — 동영상 압축 표준. 숫자마다 쓰임이 다르고, MPEG-7 은 압축이 아니라 검색용', function () {
      var s = '', k = [
        ['MPEG-1', 'CD 용 동영상', C.ink, C.grayL],
        ['MPEG-2', '디지털 TV · DVD', C.ink, C.grayL],
        ['MPEG-4', '양방향 · 화상 회의 · 모바일', C.blue, C.blueL],
        ['MPEG-7', '특징을 뽑아 검색', C.orange, C.orangeL],
        ['MPEG-21', '제작 → 유통 → 보안 전 과정 관리', C.purple, C.purpleL]
      ];
      k.forEach(function (r, i) {
        var y = 18 + i * 44;
        s += box(20, y, 110, 34, { fill: r[3], c: r[2], label: r[0], size: 15, lc: r[2] });
        s += t(146, y + 17, r[1], { size: 15, a: 's', ans: i >= 3 });
      });
      s += t(240, 248, 'JPEG 는 정지 영상(사진) · MPEG 는 동영상', { size: 14, c: C.sub });
      return F.svg(480, 264, s);
    });

    /* ── 2과목 ── */
    add('dbfunc', '데이터베이스 함수 — =DSUM(표 전체, 필드, 조건 범위). 조건 범위는 필드명과 조건을 함께 잡는다', function () {
      var s = '', x0 = 24, y0 = 26, cw = 74, rh = 26;
      s += grid(x0, y0, 4, 5, cw, rh);
      var hd = ['종류', '높이', '나이', '수확량'], v = [['사과', '18', '20', '18'], ['배', '12', '12', '10'], ['사과', '14', '15', '10'], ['체리', '13', '14', '9']];
      hd.forEach(function (h, c) { s += t(x0 + 26 + c * cw + cw / 2, y0 + 20 + rh / 2, h, { size: 14, b: 1 }); });
      v.forEach(function (r, i) { r.forEach(function (w, c) { s += t(x0 + 26 + c * cw + cw / 2, y0 + 20 + (i + 1) * rh + rh / 2, w, { size: 14 }); }); });
      /* 표 전체 */
      s += box(x0 + 26, y0 + 20, 4 * cw, 5 * rh, { fill: 'none', c: C.blue, w: 2.6, r: 0 });
      /* 필드 열 */
      s += box(x0 + 26 + 3 * cw, y0 + 20, cw, 5 * rh, { fill: 'none', c: C.orange, w: 2.6, r: 0, dash: '6 4' });
      /* 조건 범위 */
      s += box(370, 46, 86, 26, { fill: C.greenL, c: C.green, w: 1.4, r: 0, label: '종류', size: 14, lc: C.ink });
      s += box(370, 72, 86, 26, { fill: '#fff', c: C.green, w: 1.4, r: 0, label: '사과', size: 14, b: 0 });
      s += box(370, 46, 86, 52, { fill: 'none', c: C.green, w: 2.6, r: 0 });
      s += t(413, 114, '조건 범위', { size: 14, b: 1, c: C.green });
      s += t(413, 132, '필드명 + 조건', { size: 13, c: C.sub });
      s += t(x0 + 26 + 2 * cw, y0 + 20 + 5 * rh + 18, '표 전체(필드명 줄 포함)', { size: 14, b: 1, c: C.blue });
      s += t(x0 + 26 + 3.5 * cw, 14, '필드 — 4 또는 "수확량"', { size: 14, b: 1, c: C.orange });
      s += box(24, 222, 432, 34, { fill: C.yellowL, c: C.grayM, w: 1, label: '=DSUM(표, 4, 조건) → 사과 수확량 합 18 + 10 = 28', size: 15, b: 0 });
      return F.svg(480, 270, s);
    });

    add('indexfn', 'INDEX(범위, 행, 열) — 범위의 첫 칸부터 세어 행과 열이 만나는 값을 꺼낸다', function () {
      var s = '', x0 = 40, y0 = 30, cw = 80, rh = 30;
      s += grid(x0, y0, 3, 4, cw, rh, { c0: 1, r0: 1 });
      s += box(x0 + 26, y0 + 20, 3 * cw, 4 * rh, { fill: 'none', c: C.blue, w: 2.6, r: 0 });
      s += cell(x0, y0, 2, 1, cw, rh, { fill: C.orangeL, c: C.orange, label: '★', size: 16, lc: C.orange });
      for (var r = 0; r < 4; r++) s += t(x0 + 26 + 3 * cw + 16, y0 + 20 + r * rh + rh / 2, (r + 1) + '행', { size: 13, c: C.sub, a: 's' });
      for (var c = 0; c < 3; c++) s += t(x0 + 26 + c * cw + cw / 2, y0 + 20 + 4 * rh + 16, (c + 1) + '열', { size: 13, c: C.sub });
      s += arrow(x0 + 26 + 10, y0 + 20 + rh * 1.5, x0 + 26 + 2 * cw - 4, y0 + 20 + rh * 1.5, { c: C.orange, w: 1.4, head: 7, dash: '5 4' });
      s += t(240, 232, '=INDEX(B2:D5, 2, 3) → 2행 3열 = [D3]', { size: 16, b: 1, c: C.ink });
      s += t(240, 256, '시트의 행 번호가 아니라 범위 안에서 센다', { size: 14, c: C.sub });
      return F.svg(480, 272, s);
    });

    add('datatable', '데이터 표 — 수식 속 값 하나를 여러 개로 바꿔 넣은 결과를 한 번에 표로. 결과는 배열이라 일부만 못 지운다', function () {
      var s = '', x0 = 30, y0 = 30, cw = 96, rh = 30;
      s += grid(x0, y0, 2, 6, cw, rh);
      s += t(x0 + 26 + cw / 2, y0 + 20 + rh / 2, '기간(년)', { size: 14, b: 1 });
      s += cell(x0, y0, 1, 0, cw, rh, { fill: C.greenL, c: C.green, label: '=수식', size: 14 });
      for (var i = 1; i <= 5; i++) {
        s += cell(x0, y0, 0, i, cw, rh, { fill: C.blueL, c: C.blue, w: 1.2, label: String(i), size: 14 });
        s += cell(x0, y0, 1, i, cw, rh, { fill: C.orangeL, c: C.orange, w: 1.2, label: '결과 ' + i, size: 14 });
      }
      s += box(x0 + 26 + cw, y0 + 20 + rh, cw, 5 * rh, { fill: 'none', c: C.orange, w: 2.6, r: 0 });
      s += t(300, 70, '바꿔 넣을 값', { size: 15, b: 1, c: C.blue, a: 's' });
      s += t(300, 92, '— 기간 1 ~ 5년', { size: 14, c: C.sub, a: 's' });
      s += t(300, 140, '결과 칸', { size: 15, b: 1, c: C.orange, a: 's' });
      s += t(300, 162, '{=TABLE(…)} 배열', { size: 14, c: C.sub, a: 's' });
      s += t(300, 184, '한 칸만 수정 · 삭제 ✕', { size: 14, c: C.red, a: 's' });
      s += t(240, 262, '[데이터] → [가상 분석] → [데이터 표]', { size: 14, c: C.ink });
      return F.svg(480, 278, s);
    });

    add('macrorel', '상대 참조로 기록한 매크로 — 「어디서 얼마나 떨어졌나」 를 기억해 실행하는 자리에 따라 옮겨 간다', function () {
      var s = '', cw = 44, rh = 26;
      function pane(x0, title, from, to, col) {
        var p = t(x0 + 26 + 2 * cw, 16, title, { size: 15, b: 1, c: col });
        p += grid(x0, 28, 4, 4, cw, rh);
        p += cell(x0, 28, from[0], from[1], cw, rh, { fill: C.grayL, c: C.ink, label: '시작', size: 13 });
        p += cell(x0, 28, to[0], to[1], cw, rh, { fill: C.orangeL, c: C.orange, label: '입력', size: 13 });
        var ax = x0 + 26 + from[0] * cw + cw / 2, ay = 28 + 20 + from[1] * rh + rh + 6;
        p += arrow(ax, ay, ax + cw, ay, { c: col, w: 2, head: 8 });
        return p;
      }
      s += pane(14, '기록 — A1 에서', [0, 0], [1, 0], C.blue);
      s += pane(250, '실행 — C3 에서', [2, 2], [3, 2], C.green);
      s += t(124, 194, '한 칸 오른쪽(B1)', { size: 14, b: 1, c: C.blue });
      s += t(360, 194, '똑같이 한 칸 오른쪽 → D3', { size: 14, b: 1, c: C.green, ans: true });
      s += box(30, 214, 420, 36, { fill: C.yellowL, c: C.grayM, w: 1, label: '절대 참조로 기록했다면 어디서 실행해도 B1', size: 14, b: 0 });
      return F.svg(480, 264, s);
    });

    add('sheettab', '[페이지 설정] 의 네 탭 — 무엇이 어느 탭에 있는가. 「가운데 맞춤」 은 여백 탭, 「반복할 행」 은 시트 탭', function () {
      var s = '', tabs = [
        ['페이지', ['용지 방향 · 용지 크기', '배율 · 자동 맞춤'], C.ink, C.grayL],
        ['여백', ['위 · 아래 · 왼쪽 · 오른쪽', '페이지 가운데 맞춤'], C.blue, C.blueL],
        ['머리글/바닥글', ['머리글 · 바닥글', '첫 페이지 다르게'], C.ink, C.grayL],
        ['시트', ['인쇄 영역 · 반복할 행/열', '눈금선 · 행/열 머리글', '메모 · 페이지 순서'], C.orange, C.orangeL]
      ];
      tabs.forEach(function (tb, i) {
        var x = 16 + (i % 2) * 228, y = 16 + Math.floor(i / 2) * 124, h = 112;
        s += box(x, y, 220, h, { fill: '#fff', c: tb[2], w: tb[2] === C.ink ? 1.2 : 2, r: 10 });
        s += box(x + 10, y + 8, 200, 30, { fill: tb[3], c: tb[2], label: tb[0], size: 15, lc: tb[2], r: 6 });
        tb[1].forEach(function (it, j) { s += t(x + 110, y + 56 + j * 22, it, { size: 14, c: C.ink }); });
      });
      s += t(240, 274, '인쇄 영역 안이라도 숨긴 행 · 열은 인쇄되지 않는다 · 도형은 그냥 인쇄된다', { size: 13, c: C.sub });
      return F.svg(480, 290, s);
    });

    add('datefmt', '날짜 · 시간 표시 형식 — 글자 수가 늘수록 길게(m → mm → mmm → mmmm). 2015-06-25 15:30:22 를 예로', function () {
      var s = '', rows = [
        ['yy', '15', 'yyyy', '2015'],
        ['m', '6', 'mm', '06'],
        ['mmm', 'Jun', 'mmmm', 'June'],
        ['d', '25', 'dd', '25'],
        ['ddd', 'Thu', 'dddd', 'Thursday'],
        ['h', '15', 'hh:mm:ss AM/PM', '03:30:22 PM']
      ];
      s += t(70, 20, '코드', { size: 14, b: 1, c: C.sub }) + t(160, 20, '결과', { size: 14, b: 1, c: C.sub });
      s += t(310, 20, '코드', { size: 14, b: 1, c: C.sub }) + t(420, 20, '결과', { size: 14, b: 1, c: C.sub });
      rows.forEach(function (r, i) {
        var y = 32 + i * 36, hi = i === 2 || i === 4;
        s += box(20, y, 100, 28, { fill: C.grayL, c: C.grayM, w: 1, label: r[0], size: 15, b: 0 });
        s += box(126, y, 70, 28, { fill: hi ? C.orangeL : '#fff', c: hi ? C.orange : C.grayM, w: 1, label: r[1], size: 15, b: 0, ans: hi });
        s += box(214, y, 160, 28, { fill: C.grayL, c: C.grayM, w: 1, label: r[2], size: 15, b: 0 });
        s += box(380, y, 84, 28, { fill: hi ? C.orangeL : '#fff', c: hi ? C.orange : C.grayM, w: 1, label: r[3], size: i === 5 ? 13 : 15, b: 0, ans: hi });
      });
      s += t(240, 260, 'mmm · ddd 는 세 글자 줄임, mmmm · dddd 는 전체 이름', { size: 13, c: C.sub });
      return F.svg(480, 274, s);
    });
  })();
  /*@@END NEW@@*/

  /* ── 해설 ↔ 그림 연결 규칙 ─────────────────────────── */
  var C1 = { s: 'comp' }, C2 = { s: 'excel' };
  function c1(not) { return { s: 'comp', not: not }; }
  function c2(not) { return { s: 'excel', not: not }; }
  var R = [
    /* ── 1과목 · 컴퓨터 시스템과 자료 ── */
    ['vonneumann', /프로그램 내장|ENIAC|에니악|EDSAC|폰 ?노이만/, C1],
    ['gen', /세대별|진공관|트랜지스터|집적 ?회로|VLSI/, c1(/DRAM|SRAM/)],
    ['compclass', /처리 능력에 따|슈퍼 ?컴퓨터|메인 ?프레임|범용 컴퓨터|전용 컴퓨터|미니 ?컴퓨터|데이터 (형태|종류)에 따른/, C1],
    ['dac', /아날로그 컴퓨터|디지털 컴퓨터|하이브리드|증폭 회로|논리 회로/, C1],
    ['datainfo', /\(Data\)|\(Information\)|ⓐ ?: ?자료|ⓐ 자료/, C1],
    ['units2', /나노초|피코초|10⁻|연산 ?속도 단위|처리 (시간|속도)의? 단위|1024 ?×|1 ?GB|Giga Byte/, C1],
    ['logunit', /논리적 (구성 )?단위|필드 ?-? ?레코드|필드 &lt; 레코드|Item\(Field\)/, C1],
    ['bitunit', /니블|Nibble|물리적 (구성 )?단위|자료의 (구성|표현) 단위|자료 표현 형식|바이트\(Byte\)/, C1],
    ['codes', /BCD|ASCII|EBCDIC|유니 ?코드|Uni ?코드|Zone|완성형|조합형|패리티/, C1],
    ['cpu', /제어 ?장치|연산 ?장치|ALU|레지스터|누산기|프로그램 (카운터|계수기)|명령 (레지스터|계수기)|보수기|중앙 ?처리 ?장치의 구성/, C1],
    ['clock', /클럭|MIPS|FLOPS/, C1],
    ['cookie', /쿠키/, C1],
    ['cache', /캐시/, c1(/쿠키|프록시|인터넷 임시/)],
    ['vmem', /가상 ?(메모리|기억)/, C1],
    ['assoc', /연관|연상/, C1],
    ['romtypes', /EE?PROM|PROM|MASK ROM|Mask ROM/, C1],
    ['memtree', /ROM|RAM|DRAM|SRAM|플래시|휘발|재충전|펌웨어/, c1(/부족|클립보드|제어판|운영 ?체제는/)],
    ['ssd', /SSD|HDD|하드 ?디스크 대체/, C1],
    ['boot', /BIOS|바이오스|POST|CMOS|부팅/, C1],
    ['ports', /USB|HDMI|SATA|Serial ATA|IEEE ?1394|RS-232C/, c1(/휴지통/)],
    ['resolution', /해상도를 (높|올)|해상도 조정/, C1],
    ['pixel', /해상도|픽셀|재생률/, c1(/클럭|비트맵|벡터/)],
    ['mainboard', /메인 ?보드|마더 ?보드|칩셋/, C1],
    ['scanner', /스캐너|OCR/, C1],
    ['optical', /블루레이|Blu-ray|광 ?디스크|DVD/, C1],
    ['spool', /스풀|SPOOL|기본 프린터|인쇄 (관리자|대기|작업)|인쇄 중/, C1],
    ['printers', /PPM|IPM|CPS|LPM|레이저 프린터|잉크젯|라인 프린터/, C1],

    /* ── 1과목 · 소프트웨어 ── */
    ['osmode', /일괄 처리|실시간 처리|시분할|분산 처리|임베디드|클라이언트\/서버/, C1],
    ['license', /셰어웨어|Shareware|프리웨어|Freeware|상용 소프트웨어|데모|트라이얼|번들|공개 소프트웨어/, C1],
    ['release', /알파|베타|패치/, C1],
    ['build', /링커|로더|목적 프로그램/, c1(/인터프리터|컴파일러/)],
    ['compile', /컴파일러|인터프리터|어셈블러/, C1],
    ['oop', /객체 ?지향|캡슐화|상속성|UML/, C1],
    ['web', /HTML|CSS|JavaScript|자바스크립트|JSP|ASP|PHP|DHTML|XML|VRML/, C1],
    ['deadlock', /교착/, C1],
    ['swtree', /시스템 소프트웨어|응용 소프트웨어|제어 프로그램|처리 프로그램|유틸리티|언어 번역 프로그램/, C1],

    /* ── 1과목 · 정보 통신 ── */
    ['netcmd3', /\bping\b|\bPING\b|tracert|TRACERT/, C1],
    ['ipconfig', /ipconfig|서브넷 마스크|기본 게이트웨이/, C1],
    ['udp', /UDP/, C1],
    ['tcpip', /TCP/, c1(/ipconfig|TCP\/IP 구성/)],
    ['ip46', /IPv[46]/, C1],
    ['dns', /DNS|도메인 ?네임|Domain Name/, c1(/파밍/)],
    ['url', /URL/, C1],
    ['mail', /HTTP|FTP|SMTP|POP3|MIME|전자 ?우편|E-?[Mm]ail/, c1(/쿠키/)],
    ['iotcloud', /IoT|사물 인터넷|클라우드/, C1],
    ['proxy', /프록시/, C1],
    ['duplex', /단방향|반이중|전이중/, C1],
    ['topology', /성형|버스형|링형|트리형|망형|\(Star\)|구성 형태|통신망 형태/, C1],
    ['lanwan', /\bLAN\b|\bMAN\b|\bWAN\b|근거리 통신망|규모에 따른/, c1(/WLAN|무선 랜/)],
    ['wireless', /와이파이|Wi-Fi|블루투스|NFC|테더링|무선 ?랜|WLAN|핫스팟/, C1],
    ['repbridge', /리피터|브리지|허브/, C1],
    ['routergw', /라우터|게이트웨이/, C1],
    ['osi', /OSI/, C1],
    ['intra', /인트라넷|엑스트라넷/, C1],
    ['voip', /VoIP/, C1],

    /* ── 1과목 · 멀티미디어 ── */
    ['imgfmt', /GIF|JPE?G|PNG|TIFF|BMP|WMF|트루 ?컬러/, C1],
    ['mpeg', /MPEG/, C1],
    ['bitvec', /비트맵|벡터|래스터/, C1],
    ['gfx4', /앨리어싱|디더링|모핑|렌더링|모델링|인터레이싱/, c1(/UML|모델링 언어/)],
    ['pcm', /PCM|표본화|양자화|샘플링/, c1(/VOD|VCS/)],
    ['sound', /WAV|MIDI|MP3/, C1],
    ['stream', /스트리밍/, C1],
    ['vrar', /가상 ?현실|증강 ?현실|Virtual Reality/, C1],

    /* ── 1과목 · 보안 ── */
    ['threat4', /가로막기|가로채기|위조|변조|기밀성|가용성|무결성/, c1(/모뎀|전화선/)],
    ['sign', /전자 ?서명|부인 방지/, C1],
    ['crypto', /공개키|비밀키|대칭|비대칭|RSA|\bDES\b/, c1(/ADSL|가입자 회선/)],
    ['phishpharm', /피싱|파밍/, C1],
    ['sniffspoof', /스니핑|스푸핑|키 ?로거/, C1],
    ['ddos', /DDoS|서비스 거부/, C1],
    ['ransom', /랜섬|스파이웨어/, c1(/사용자 계정 컨트롤/)],
    ['malware3', /바이러스|웜|트로이/, c1(/백신|예방|범죄/)],
    ['firewall', /방화벽/, C1],

    /* ── 1과목 · Windows ── */
    ['gui', /GUI|CUI/, C1],
    ['multitask', /선점형|멀티태스킹/, C1],
    ['pnphot', /PnP|플러그 앤 플레이|핫 ?스와핑|핫 ?플러그/, C1],
    ['aero3', /에어로|Aero/, C1],
    ['shortcut', /바로 ?가기 아이콘|\.lnk|LNK/, C1],
    ['taskbar', /작업 표시줄|점프 목록/, C1],
    ['vdesk', /가상 데스크톱/, C1],
    ['clipboard', /클립보드/, C1],
    ['drag', /끌어|드래그/, C1],
    ['select', /Ctrl ?\+ ?클릭|Shift ?\+ ?클릭|떨어진 항목|연속된 항목|선택하는 방법/, C1],
    ['explorer', /탐색 창|파일 탐색기|탐색기/, C1],
    ['recycle', /휴지통/, C1],
    ['library', /라이브러리/, c1(/링커|목적 프로그램/)],
    ['zip', /압축 프로그램|파일 압축|이미 압축/, C1],
    ['taskmgr', /작업 관리자/, C1],
    ['disk3', /조각 ?모음|디스크 정리|오류 검사|단편화/, c1(/TCP|패킷/)],
    ['format', /디스크 포맷|\[포맷\]|포맷하|포맷은|포맷\(Format\)/, C1],
    ['restore', /시스템 복원/, C1],

    /* ── 2과목 · 입력과 편집 ── */
    ['enter2', /Alt ?\+ ?Enter|Ctrl ?\+ ?Enter/, C2],
    ['fill', /채우기 핸들|연속 데이터/, C2],
    ['memo', /메모|윗주/, c2(/메모장|이동 옵션/)],
    ['group', /\[그룹\]|시트 그룹|작업 그룹/, C2],
    ['nav', /Ctrl ?\+ ?Home|Ctrl ?\+ ?End|Home 키|Home을/, C2],
    ['rowcol', /Space ?Bar/, C2],
    ['xlscreen', /이름 상자|수식 입력줄|제목 표시줄|상태 표시줄/, C2],
    ['dtype', /(왼|오른)쪽(을|으로)? ?(기준으로 )?(맞춤|정렬)|작은따옴표|일련번호/, C2],
    ['freeze', /틀 고정|창 나누기/, C2],
    ['protect', /시트 보호|통합 문서 보호|'잠금'/, C2],
    ['paste', /붙여넣기|행\/열 바꿈/, C2],
    ['wildcard', /만능 문자|와일드카드|물결표|찾기 및 바꾸기/, c2(/Ctrl ?\+ ?`/)],

    /* ── 2과목 · 서식 ── */
    ['cfrow', /\$[A-Z]2|MOD\(ROW/, c2(/고급 필터/)],
    ['cf', /조건부 서식/, c2(/정렬 기준/)],
    ['sections', /세미콜론|네 구역|양수 ?; ?음수/, C2],
    ['numfmt', /#,##0|#,###|천 단위|@"|"@|####"|"만"/, C2],
    ['hash0', /유효하지 않은 0|의미 없는 0|\?\?\?|# ?: ?하나의 자릿수/, C2],
    ['merge3', /병합|셀에 맞춤|텍스트 줄 바꿈/, C2],

    /* ── 2과목 · 수식과 참조 ── */
    ['hashes', /#####|열 너비가 좁/, C2],
    ['circular', /순환 참조/, C2],
    ['showf', /Ctrl ?\+ ?`|수식 표시/, C2],
    ['errs', /#DIV|#N\/A|#NAME|#VALUE|#REF|#NUM|#NULL/, C2],
    ['sheetref', /!셀|느낌표|3차원 참조|Sheet1:Sheet3|\]5월|'2월 매출'|다른 (시트|통합 문서)/, C2],
    ['gugu', /C\$4\*\$B5|\$B5|A\$1:\$B1/, C2],
    ['f4', /F4/, c2(/매크로|함수 마법사/)],
    ['ref3', /절대 참조|상대 참조|혼합 참조|\$A\$1/, c2(/매크로|이름|DSUM|DMAX|DMIN|DAVERAGE|DCOUNT/)],
    ['name', /이름 정의|정의된 이름|이름을 정의|이름 만들기|이름은 최대/, C2],
    ['precedence', /연산자의? 우선순위/, C2],

    /* ── 2과목 · 함수 ── */
    ['dbfunc', /DSUM|DAVERAGE|DCOUNT|DMAX|DMIN/, C2],
    ['indexfn', /INDEX\(/, C2],
    ['choose', /CHOOSE/, C2],
    ['vlookup', /VLOOKUP|HLOOKUP|LOOKUP\(/, C2],
    ['countif', /COUNTIF|SUMIF/, C2],
    ['count3', /COUNTA|COUNTBLANK|COUNT\(/, C2],
    ['rank', /RANK/, C2],
    ['eomonth', /EOMONTH|EDATE/, C2],
    ['datefn', /TODAY|NOW\(|DATE\(|YEAR\(|WEEKDAY/, C2],
    ['find', /FIND|SEARCH/, C2],
    ['textfn', /LEFT|RIGHT|MID\(|PROPER|UPPER/, C2],
    ['inttrunc', /INT\(|TRUNC|MOD\(|ABS\(/, c2(/MOD\(ROW/)],
    ['round', /ROUND/, C2],
    ['largesmall', /LARGE|SMALL|MAX\(|MIN\(/, C2],
    ['andor', /\bAND\(|\bOR\(|\bNOT\(|^AND$|^OR$/, c2(/필터/)],
    ['iffn', /\bIF\(|IFERROR/, C2],

    /* ── 2과목 · 데이터 관리 ── */
    ['advfilter', /고급 ?필터/, C2],
    ['autofilter', /자동 필터|필터/, C2],
    ['customsort', /사용자 지정 목록/, C2],
    ['sortdir', /정렬 옵션|왼쪽에서 오른쪽/, C2],
    ['sortorder', /정렬/, c2(/피벗|부분합|병합|(왼|오른)쪽(을|으로)? ?(기준으로 )?정렬/)],
    ['split', /텍스트 나누기/, C2],
    ['dedup', /중복된 항목/, C2],
    ['validation', /유효성/, C2],
    ['record', /레코드/, C2],

    /* ── 2과목 · 분석 · 차트 ── */
    ['subtotal', /부분합/, C2],
    ['pivot', /피벗/, C2],
    ['goalseek', /목표값/, C2],
    ['scenario', /시나리오/, C2],
    ['datatable', /데이터 표(?!시)/, c2(/차트|데이터 테이블/)],
    ['consolidate', /데이터 통합|\[통합\]|통합 기능|통합한|통합하/, C2],
    ['overlap', /겹치기|간격 너비/, C2],
    ['trend', /추세선/, C2],
    ['spark', /스파크라인/, C2],
    ['secaxis', /보조 축/, C2],
    ['f11', /F11|Alt ?\+ ?F1\b/, c2(/Alt ?\+ ?F11|Shift ?\+ ?F11/)],
    ['charts4b', /가로 막대|영역형|주식형|거품형|방사형|도넛/, C2],
    ['charts4', /원형|꺾은선|세로 막대|분산형/, C2],
    ['chartparts', /차트 (구성|요소)|범례|데이터 레이블|데이터 테이블|눈금선|축 제목/, c2(/페이지 설정|\[시트\]/)],

    /* ── 2과목 · 인쇄 · 매크로 ── */
    ['macrorel', /상대 참조로 기록/, C2],
    ['macroname', /매크로 이름|바로 가기 키|첫 글자/, { s: 'excel', and: /매크로/ }],
    ['macro', /매크로|Visual Basic|VBE|Auto_Open/, C2],
    ['pagebreak', /페이지 나누기/, C2],
    ['repeat', /반복할 행|인쇄 제목|반복 인쇄/, C2],
    ['sheettab', /\[시트\] 탭|눈금선|행\/열 머리글|메모의 인쇄|인쇄 영역/, c2(/차트/)],
    ['margins', /머리글|바닥글|여백|가운데 맞춤/, c2(/행 머리글|열 머리글/)],
    ['pagesetup', /\[페이지\] 탭|배율|자동 맞춤|용지 (방향|너비)/, C2],
    ['pageorder', /페이지 순서/, C2],
    ['datefmt', /yyyy|mmm|ddd|hh:mm|AM\/PM/, C2],
    ['pagesetup', /페이지 설정/, C2]
  ];

  function plain(s) {
    return String(s == null ? '' : s).replace(/<[^>]*>/g, ' ')
      .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  }

  /* 해설의 첫 문장 — 해설은 보통 정답부터 설명하고, 뒤에서 다른 보기를 늘어놓는다 */
  function first(ex) {
    var t = plain(ex), m = t.search(/(다|요)\.\s|\.\s/);
    return m < 0 ? t : t.slice(0, m + 2);
  }

  /* q = { subj, q, a(정답 글자), ex } → 그림 키 최대 2개
     ① 정답 보기 → ② 문제 → ③ (아직 하나도 없을 때만) 해설 첫 문장 순서로 찾는다.
        해설 전체를 보면 «HTTP 는 …, FTP 는 …» 처럼 다른 보기 설명에 끌려 엉뚱한 그림이 붙는다. */
  function pick(q) {
    var passes = [plain(q.a), plain(q.q), first(q.ex)];
    var all = passes.join(' ') + ' ' + plain(q.ex);
    var out = [], has = window.FIG && FIG.has;
    for (var p = 0; p < passes.length && out.length < 2; p++) {
      if (p === 2 && out.length) break;
      var txt = passes[p];
      for (var i = 0; i < R.length && out.length < 2; i++) {
        var r = R[i], o = r[2] || {};
        if (o.s && o.s !== q.subj) continue;
        if (!r[1].test(txt) || (o.not && o.not.test(all)) || (o.and && !o.and.test(all))) continue;
        if (out.indexOf(r[0]) < 0 && (!has || FIG.has(r[0]))) out.push(r[0]);
      }
    }
    return out;
  }

  /* 해설 칸 아래에 붙일 HTML */
  function html(q) {
    if (!window.FIG) return '';
    var k = pick(q);
    return k.length ? '<div class="exfig">' + k.map(function (x) { return FIG.figure(x); }).join('') + '</div>' : '';
  }

  if (window.FIGS) for (var k in NEW) if (!window.FIGS[k]) window.FIGS[k] = NEW[k];
  window.EXFIG = { rules: R, pick: pick, html: html };
})();

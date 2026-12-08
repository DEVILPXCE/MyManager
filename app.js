// 精力账本 · app logic
const KEY = 'jingli-ledger-v1';
const CAP = { body: 10, brain: 12, mood: 10 };      // 每天上限：一格 = 1 点
const PER_BOX = { body: 1, brain: 1, mood: 1 };     // 打分 1 格 = 1 点
const STATS = [['body', '体力'], ['brain', '脑力'], ['mood', '心情']];
const STAT_COL = { body: '#e4572e', brain: '#3a86c8', mood: '#e0457b' };
const CAT_COL = { work: '#f5b942', fun: '#f29bbd', move: '#5f9fe0', home: '#d2b083', rest: '#8fbf4a' };
const CAT_NAME = { work: '工作学习', fun: '娱乐', move: '运动', home: '家务', rest: '恢复' };
const byNo = Object.fromEntries(CARDS.map(c => [c.no, c]));
const $ = s => document.querySelector(s);

// ---------- storage ----------
function load() {
  try { const r = JSON.parse(localStorage.getItem(KEY)); if (r && Array.isArray(r.logs) && r.days) return r; } catch (e) {}
  return { logs: [], days: {} };
}
let db = load();
// 旧版心情是 1 格 = 2 点，换算成新版 1 格 = 1 点
if (!db.v) { Object.values(db.days).forEach(d => { if (typeof d.mood === 'number') d.mood = Math.round(d.mood / 2); }); db.v = 2; }
// v2 → v3：体力、脑力从 80 制换成格数（原来 1 格 = 8 点）
if (db.v === 2) { Object.values(db.days).forEach(d => { ['body', 'brain'].forEach(k => { if (typeof d[k] === 'number') d[k] = Math.round(d[k] / 8); }); }); db.v = 3; }
function save() { db.v = 3; try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
const pad = n => String(n).padStart(2, '0');
const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => db.days[dkey()];
const clamp = (v, k) => Math.max(0, Math.min(CAP[k], v));

// ---------- screens ----------
function show(id) { document.querySelectorAll('.screen').forEach(s => s.hidden = s.id !== id); }

// pencil sprite
const PEN = (() => {
  const N = 18, g = [...Array(N)].map(() => Array(N).fill('.'));
  const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N) g[y][x] = c; };
  for (let t = 0; t < 17; t++) {
    const c = 16 - t; let m, s;
    if (t < 2) { m = 'p'; s = 'P'; } else if (t < 3) { m = 'm'; s = 'M'; } else if (t < 13) { m = 'y'; s = 'k'; } else if (t < 15) { m = s = 'w'; } else { m = s = 'g'; }
    if (t < 13) { set(c, t, m); set(c + 1, t, s); set(c, t + 1, m); } else if (t < 15) { set(c, t, m); set(c + 1, t, s); } else set(c, t, m);
  }
  return px(outline(g.map(r => r.join(''))), { o: INK, p: '#f29bbd', P: '#d45a8a', m: '#b8bcc4', M: '#8a8f99', y: '#f5b942', k: '#d98a1c', w: '#f3d9a8', g: INK }, 5);
})();
document.querySelectorAll('.pen').forEach(p => p.innerHTML = PEN);

// ---------- ① check-in ----------
let score = { body: 5, brain: 6, mood: 5 };
function prefillCheck() {
  const st = today();
  if (st) STATS.forEach(([k]) => score[k] = Math.max(1, Math.round(st[k] / PER_BOX[k])));
}
function paintBoxes(q, k) {
  q.querySelectorAll('.bx').forEach((b, i) => {
    b.style.background = i < score[k] ? STAT_COL[k] : '#fff';
    b.setAttribute('aria-checked', String(i + 1 === score[k]));
  });
  const n = q.querySelector('.qnum'); if (n) n.textContent = `${score[k]} / ${CAP[k]}`;
}
function renderCheck() {
  document.querySelectorAll('#s-check .q').forEach(q => {
    const k = q.dataset.k, name = STATS.find(s => s[0] === k)[1];
    q.innerHTML = `<div class="lbl">${ICON[k]}<span>${name}</span><span class="qnum"></span></div><div class="boxes" role="radiogroup" aria-label="${name}">` +
      [...Array(CAP[k])].map((_, i) => `<button class="bx" role="radio" aria-label="${i + 1} 分" data-v="${i + 1}"></button>`).join('') + '</div>';
    paintBoxes(q, k);
    // 按住在格子上滑动，松手停在哪格就是几分（单点也照样可以）
    const bar = q.querySelector('.boxes');
    const pick = e => {
      const r = bar.getBoundingClientRect();
      const v = Math.min(CAP[k], Math.max(1, Math.ceil((e.clientX - r.left) / r.width * CAP[k])));
      if (v !== score[k]) { score[k] = v; paintBoxes(q, k); }
    };
    bar.addEventListener('pointerdown', e => { bar.setPointerCapture(e.pointerId); bar.dataset.on = '1'; pick(e); });
    bar.addEventListener('pointermove', e => { if (bar.dataset.on) pick(e); });
    const stop = () => { delete bar.dataset.on; };
    bar.addEventListener('pointerup', stop);
    bar.addEventListener('pointercancel', stop);
  });
}
$('#btn-draw').onclick = () => {
  db.days[dkey()] = { body: score.body * PER_BOX.body, brain: score.brain * PER_BOX.brain, mood: score.mood * PER_BOX.mood, at: Date.now() };
  save(); batch = 0; openDraw();
};

// ---------- recommendation ----------
// 做饭只在饭点附近推荐：中午 11–15 点（一两点做饭），傍晚 16–20 点（六七点做饭）
function mealNote(h) {
  if (h >= 11 && h < 15) return '一两点';
  if (h >= 16 && h < 20) return '六七点';
  return null;
}
function ranked() {
  const st = today(), h = new Date().getHours();
  const need = k => 1 - st[k] / CAP[k];
  const w = k => 0.2 + 2.5 * need(k) * need(k);
  const norm = { body: 1, brain: 1, mood: 1 };
  const out = [];
  for (const c of CARDS) {
    if (c.manualOnly) continue;
    if (c.gate > st.mood) continue;                 // 心情不够付门槛
    if ((h >= 22 || h < 6) && c.noLate) continue;   // 晚上十点到早上六点不出门、不健身
    if (c.hours) { const [a, b] = c.hours; const on = a < b ? (h >= a && h < b) : (h >= a || h < b); if (!on) continue; } // 限时段的卡
    let s = 0;
    for (const [k] of STATS) {
      s += w(k) * c.d[k] * norm[k];
      const after = st[k] + (k === 'mood' ? c.d[k] - c.gate : c.d[k]);
      if (c.d[k] < 0 && after <= CAP[k] * 0.1) s -= 40;   // 别把另一条扣见底
    }
    s -= w('mood') * c.gate * norm.mood * 0.4;       // 门槛本身也是成本
    if (c.meal && !mealNote(h)) continue;           // 不在饭点附近，不推做饭
    if (c.meal) s += 500;                            // 饭点附近优先推做饭
    if (c.bedtime) s += 1000;                        // 该睡了：睡够觉排第一
    out.push({ c, s });
  }
  return out.sort((a, b) => b.s - a.s).map(x => x.c);
}
function bubbleText() {
  const st = today(), h = new Date().getHours();
  const low = STATS.map(([k, n]) => [k, n, st[k] / CAP[k]]).sort((a, b) => a[2] - b[2])[0];
  let t = low[2] > 0.6 ? '状态不错，想做点什么？' :
    low[0] === 'brain' ? '脑力快见底了，<br>先回点脑力？' :
    low[0] === 'body' ? '身体有点累了，<br>先回点体力？' : '心情有点低，<br>先哄哄自己？';
  const m = mealNote(h);
  if (m) t += `<br>等会儿${m}可以去做饭哦`;
  return t;
}

// 用 transform 缩放卡面（Safari 对 CSS zoom 的点击区域计算有问题）
function scaled(c, w) {
  const k = w / 630, h = Math.round(880 * k);
  return `<div class="sc" style="width:${w}px;height:${h}px"><div class="sci" style="transform:scale(${k})">${renderCard(c)}</div></div>`;
}

// ---------- ② draw ----------
let batch = 0;
function openDraw() { show('s-draw'); renderLedger(); renderHand(); }
function bar(k, v) {
  const n = CAP[k], f = Math.round(v);
  return `<div class="bar">${ICON[k]}<span class="nm">${STATS.find(s => s[0] === k)[1]}</span><span class="segs">` +
    [...Array(n)].map((_, i) => `<span class="seg" style="background:${i < f ? STAT_COL[k] : '#fff'}"></span>`).join('') +
    `</span></div><div class="barnum">${v} / ${CAP[k]}</div>`;
}
function renderLedger() {
  const st = today(), d = new Date();
  $('#today-date').textContent = `${d.getMonth() + 1}月${d.getDate()}日 · 周${'日一二三四五六'[d.getDay()]}`;
  $('#bars').innerHTML = STATS.map(([k]) => bar(k, st[k])).join('');
  const logs = db.logs.filter(l => l.day === dkey()).slice(-5).reverse();
  $('#today-logs').innerHTML = logs.length ? logs.map(l => { const c = byNo[l.no]; return c ? `<li><span class="sw" style="background:${CAT_COL[c.t]}"></span>${c.name}</li>` : ''; }).join('') : '<li>还没有</li>';
}
function cardSize() {
  const box = $('#cards'), W = box.clientWidth, H = box.clientHeight;
  let w = Math.min(150, (W - 36) / 3);
  w = Math.min(w, (H - 16) * 630 / 880);
  return Math.max(70, Math.floor(w));
}
function renderHand() {
  const list = ranked(), box = $('#cards');
  $('#bubble').innerHTML = bubbleText();
  if (!list.length) { box.innerHTML = '<p class="empty">心情不够启动任何一张卡<br>先歇一歇吧</p>'; return; }
  const pages = Math.ceil(list.length / 3);
  const picks = list.slice((batch % pages) * 3, (batch % pages) * 3 + 3);
  const w = cardSize(), W = box.clientWidth, gap = Math.max(6, (W - w * 3) / 4);
  const rots = picks.length === 3 ? [-3, 0, 3] : picks.length === 2 ? [-2, 2] : [0];
  const total = picks.length * w + (picks.length - 1) * gap, x0 = (W - total) / 2;
  box.innerHTML = '';
  picks.forEach((c, i) => {
    const el = document.createElement('div');
    el.className = 'cw';
    el.style.left = (x0 + i * (w + gap)) + 'px';
    el.style.top = (i === 1 ? 4 : 14) + 'px';
    el.dataset.rot = rots[i];
    el.style.transform = `rotate(${rots[i]}deg)`;
    el.innerHTML = scaled(c, w);
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${c.name}，点开看大图`);
    drag(el, c);
    box.appendChild(el);
  });
}
function nextBatch() { batch++; renderHand(); }
$('#next').onclick = nextBatch;

function drag(el, c) {
  let sx, sy, dx = 0, dy = 0, on = false;
  const zone = $('#dropzone'), ledger = $('#ledger');
  el.addEventListener('pointerdown', e => { on = true; sx = e.clientX; sy = e.clientY; dx = dy = 0; el.setPointerCapture(e.pointerId); el.classList.add('dragging'); });
  el.addEventListener('pointermove', e => {
    if (!on) return; dx = e.clientX - sx; dy = e.clientY - sy;
    el.style.transform = `translate(${dx}px,${dy}px) rotate(${el.dataset.rot}deg)`;
    zone.classList.toggle('hot', overLedger(el, ledger));
  });
  const end = () => {
    if (!on) return; on = false; el.classList.remove('dragging'); zone.classList.remove('hot');
    const moved = Math.hypot(dx, dy);
    if (moved < 8) { el.style.transform = `rotate(${el.dataset.rot}deg)`; zoomCard(c); return; }
    if (overLedger(el, ledger)) { choose(c); return; }
    if (dy > 70) { el.style.transform = `translate(${dx}px,${dy + 400}px)`; setTimeout(nextBatch, 160); return; }
    el.style.transform = `rotate(${el.dataset.rot}deg)`;
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}
function overLedger(el, ledger) {
  const a = el.getBoundingClientRect(), b = ledger.getBoundingClientRect();
  const cy = a.top + a.height * 0.35;
  return cy < b.bottom && cy > b.top;
}

// swipe down on empty floor → next batch
(() => {
  let sy = null;
  const h = $('#hand');
  h.addEventListener('pointerdown', e => { if (!e.target.closest('.cw')) sy = e.clientY; });
  h.addEventListener('pointerup', e => { if (sy != null && e.clientY - sy > 60) nextBatch(); sy = null; });
})();

// ---------- choosing / logging ----------
let lastUndo = null;
function choose(c) {
  const st = today(); if (!st) return;
  const prev = { ...st };
  st.mood = clamp(st.mood - (c.gate || 0), 'mood');
  STATS.forEach(([k]) => st[k] = clamp(st[k] + c.d[k], k));
  const log = { ts: Date.now(), day: dkey(), no: c.no };
  db.logs.push(log); save();
  lastUndo = { prev, ts: log.ts };
  closeOverlay(); batch = 0; renderLedger(); renderHand();
  toast(`已记下「${c.name}」`, '撤销', undo);
}
function undo() {
  if (!lastUndo) return;
  db.days[dkey()] = { ...db.days[dkey()], ...lastUndo.prev };
  db.logs = db.logs.filter(l => l.ts !== lastUndo.ts);
  lastUndo = null; save(); renderLedger(); renderHand(); hideToast();
}
let toastT;
function toast(msg, act, fn) {
  const t = $('#toast'); t.hidden = false;
  t.innerHTML = `<span>${msg}</span>` + (act ? `<button>${act}</button>` : '');
  if (act) t.querySelector('button').onclick = fn;
  clearTimeout(toastT); toastT = setTimeout(hideToast, 5000);
}
function hideToast() { $('#toast').hidden = true; }

// ---------- overlay ----------
function openOverlay(html) { $('#overlay-body').innerHTML = html; $('#overlay').hidden = false; }
function closeOverlay() { $('#overlay').hidden = true; }
$('#overlay').addEventListener('click', e => { if (e.target.id === 'overlay') closeOverlay(); });
function zoomCard(c) {
  const w = Math.floor(Math.min(window.innerWidth - 48, 315));
  openOverlay(`<div class="big">${scaled(c, w)}</div><div class="ovbtns"><button class="btn" id="ov-pick">就选这张</button><button class="btn alt" id="ov-close">再看看</button></div>`);
  const st = today();
  if (c.gate > st.mood) { $('#ov-pick').disabled = true; $('#ov-pick').textContent = '心情不够启动'; }
  $('#ov-pick').onclick = () => choose(c);
  $('#ov-close').onclick = closeOverlay;
}
$('#manual').onclick = () => {
  const w = Math.floor(Math.min((window.innerWidth - 60) / 3, 110));
  openOverlay(`<p class="ovtitle">刚做了哪件事？</p><div class="pickgrid">${CARDS.map(c => `<button data-no="${c.no}" aria-label="${c.name}">${scaled(c, w)}</button>`).join('')}</div><button class="btn alt sm" id="ov-close">关闭</button>`);
  document.querySelectorAll('.pickgrid button').forEach(b => b.onclick = () => { const c = byNo[b.dataset.no]; manualLog(c); });
  $('#ov-close').onclick = closeOverlay;
};
function manualLog(c) {
  // 手动记的卡不检查门槛（事情已经做完了）
  choose(c);
}
$('#re-check').onclick = () => { prefillCheck(); show('s-check'); renderCheck(); };

// ---------- ③ calendar ----------
let calY, calM, selDay = null;
$('#to-cal').onclick = () => { const d = new Date(); calY = d.getFullYear(); calM = d.getMonth(); selDay = dkey(); show('s-cal'); renderCal(); };
$('#cal-back').onclick = openDraw;
$('#cal-prev').onclick = () => { calM--; if (calM < 0) { calM = 11; calY--; } renderCal(); };
$('#cal-next').onclick = () => { calM++; if (calM > 11) { calM = 0; calY++; } renderCal(); };
function renderCal() {
  $('#cal-title').textContent = `${calY} · ${calM + 1}月`;
  const first = new Date(calY, calM, 1), lead = (first.getDay() + 6) % 7, days = new Date(calY, calM + 1, 0).getDate();
  const byDay = {};
  db.logs.forEach(l => (byDay[l.day] = byDay[l.day] || []).push(l));
  let h = '一二三四五六日'.split('').map(d => `<div class="dh">${d}</div>`).join('');
  for (let i = 0; i < lead; i++) h += '<div class="day mute"></div>';
  for (let d = 1; d <= days; d++) {
    const k = `${calY}-${pad(calM + 1)}-${pad(d)}`;
    const dots = (byDay[k] || []).map(l => byNo[l.no] ? `<span class="dot" style="background:${CAT_COL[byNo[l.no].t]}"></span>` : '').join('');
    h += `<button class="day${k === dkey() ? ' today' : ''}${k === selDay ? ' sel' : ''}" data-k="${k}" aria-label="${calM + 1}月${d}日"><span class="d">${d}</span><span class="dots">${dots}</span></button>`;
  }
  $('#cal-grid').innerHTML = h;
  document.querySelectorAll('#cal-grid .day[data-k]').forEach(b => b.onclick = () => { selDay = b.dataset.k; renderCal(); });
  renderDay(byDay);
  $('#legend').innerHTML = Object.keys(CAT_NAME).map(k => `<span><span class="dot" style="background:${CAT_COL[k]};width:12px;height:12px"></span>${CAT_NAME[k]}</span>`).join('');
}
function renderDay(byDay) {
  const el = $('#day-detail');
  if (!selDay) { el.innerHTML = ''; return; }
  const logs = (byDay[selDay] || []).slice().sort((a, b) => a.ts - b.ts);
  const [, m, d] = selDay.split('-');
  el.innerHTML = `<div>${+m}月${+d}日 · ${logs.length} 张卡</div><ul>` + logs.map(l => {
    const c = byNo[l.no]; if (!c) return '';
    const t = new Date(l.ts);
    return `<li><span class="sw" style="background:${CAT_COL[c.t]}"></span>${pad(t.getHours())}:${pad(t.getMinutes())} ${c.name}<button class="del linkish" data-ts="${l.ts}" aria-label="删掉这条">删掉</button></li>`;
  }).join('') + '</ul>';
  el.querySelectorAll('.del').forEach(b => b.onclick = () => {
    db.logs = db.logs.filter(l => String(l.ts) !== b.dataset.ts); save(); renderCal();
  });
}

// ---------- backup ----------
$('#export').onclick = () => {
  const blob = new Blob([JSON.stringify({ app: 'jingli-ledger', v: 1, exported: new Date().toISOString(), ...db }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `精力账本备份-${dkey()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('备份已导出，存到“文件”里就好');
};
$('#import').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const r = JSON.parse(await f.text());
    if (!Array.isArray(r.logs) || !r.days) throw 0;
    const seen = new Set(db.logs.map(l => l.ts + l.no));
    r.logs.forEach(l => { if (!seen.has(l.ts + l.no)) db.logs.push(l); });
    db.days = { ...r.days, ...db.days };
    save(); renderCal(); toast(`导入好了，共 ${db.logs.length} 条记录`);
  } catch (err) { toast('这个文件读不了，换一个试试'); }
  e.target.value = '';
};

// ---------- 固定页面：禁止双击放大、双指缩放和整页拖动 ----------
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
let lastTap = { t: 0, x: 0, y: 0 };
document.addEventListener('touchend', e => {
  const p = e.changedTouches[0], now = Date.now();
  if (now - lastTap.t < 350 && Math.hypot(p.clientX - lastTap.x, p.clientY - lastTap.y) < 25) e.preventDefault(); // 同一处快速点两下 = 双击放大，拦掉
  lastTap = { t: now, x: p.clientX, y: p.clientY };
}, { passive: false });
document.addEventListener('touchmove', e => { if (!e.target.closest('.cal, #overlay-body')) e.preventDefault(); }, { passive: false });

// ---------- 屏幕高度：主屏幕模式下用整块屏幕的高度 ----------
// 主屏幕模式用黑色状态栏（不再透明叠在页面上），可视区域高度就是 innerHeight
function fitHeight() {
  document.documentElement.style.setProperty('--app-h', window.innerHeight + 'px');
}
fitHeight();
window.addEventListener('resize', fitHeight);
window.addEventListener('orientationchange', () => setTimeout(fitHeight, 200));

// ---------- start ----------
window.addEventListener('resize', () => { if (!$('#s-draw').hidden) renderHand(); });
if (today()) openDraw(); else { show('s-check'); renderCheck(); }

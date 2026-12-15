/* ===== الأدوات المشتركة لكل الصفحات ===== */
const BY_ID = Object.fromEntries(WORDS.map(w => [w.id, w]));

const PAGES = [
  ['index.html', 'الرئيسية'],
  ['table.html', 'جدول الكلمات'],
  ['chain.html', 'تحدي آخر حرف'],
  ['quiz.html', 'الكلمات والترجمة'],
  ['sentences.html', 'اختبار الجمل'],
  ['spelling.html', 'السبلنق'],
  ['comprehensive.html', 'الاختبار الشامل'],
];

const ICONS = {
  table: '<path d="M3 5h18v14H3z"/><path d="M3 10h18M9 5v14"/>',
  chain: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  quiz: '<path d="M5 4h14v16H5z"/><path d="M9 9h6M9 13h6M9 17h3"/>',
  sent: '<path d="M4 7h16M4 12h7M15 12h5M4 17h16"/><path d="M11 10v4h4v-4z"/>',
  spell: '<path d="M4 18 8 6l4 12M5.5 14h5"/><path d="M15 10h4l-4 8h4"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
  vol: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/>',
  slow: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 12h4"/>',
  phone: '<path d="M7 3h10v18H7z"/><path d="M11 18h2"/>',
};
const icon = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

function renderHeader() {
  const cur = location.pathname.split('/').pop() || 'index.html';
  const head = document.createElement('header');
  head.className = 'band';
  head.innerHTML = `
    <div class="band-in">
      <div class="brand">
        <h1 class="name">عمر محمد وضاح</h1>
        <p class="dua">لا تنسونا من صالح دعواتكم</p>
      </div>
      <div class="badge99"><b>99</b> كلمة إنجليزية<br>مع الترجمة والمرادف والجملة</div>
    </div>
    <nav class="nav">${PAGES.map(([h, t]) => `<a href="${h}" class="${h === cur ? 'active' : ''}">${t}</a>`).join('')}</nav>`;
  document.body.prepend(head);
  const foot = document.createElement('footer');
  foot.className = 'foot';
  foot.innerHTML = '<b>عمر محمد وضاح</b> — لا تنسونا من صالح دعواتكم';
  document.body.append(foot);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

/* ---------- عام ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const pick = a => a[rnd(a.length)];
const normEn = s => String(s).toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();

/* زر يحتاج ضغطة ثانية للتأكيد (بدل نوافذ التأكيد المنبثقة) */
function confirmBtn(btn, action, needConfirm = () => true) {
  const label = btn.textContent;
  btn.onclick = () => {
    if (!needConfirm() || btn.dataset.armed) return action();
    btn.dataset.armed = '1'; btn.textContent = 'اضغط مرة ثانية للتأكيد'; btn.classList.add('danger');
    setTimeout(() => { delete btn.dataset.armed; btn.textContent = label; btn.classList.remove('danger'); }, 3000);
  };
}

/* ---------- النطق ---------- */
let VOICE = null;
function loadVoice() {
  const vs = speechSynthesis.getVoices().filter(v => /^en(-|_)/i.test(v.lang));
  VOICE = vs.find(v => /en.US/i.test(v.lang) && /google|samantha|aria|jenny|natural/i.test(v.name)) || vs.find(v => /en.US/i.test(v.lang)) || vs[0] || null;
}
if ('speechSynthesis' in window) { loadVoice(); speechSynthesis.onvoiceschanged = loadVoice; }
function speak(text, slow) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US'; if (VOICE) u.voice = VOICE;
  u.rate = slow ? 0.55 : 0.95;
  speechSynthesis.speak(u);
}
function spkButtons(text) {
  const t = esc(text).replace(/&#39;/g, "\\'");
  return `<span class="spk"><button type="button" title="نطق عادي" aria-label="نطق عادي" onclick="speak('${t}',false)">${icon('vol')}</button><button type="button" title="نطق بطيء" aria-label="نطق بطيء" onclick="speak('${t}',true)"><b class="en" style="font-size:12px">0.5×</b></button></span>`;
}

/* ---------- العربي: تطبيع ومطابقة المعنى ---------- */
function normAr(s) {
  return String(s)
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[^ء-ي ]/g, ' ').replace(/\s+/g, ' ').trim();
}
const AR_STOP = new Set(['على', 'علي', 'في', 'من', 'عن', 'ب', 'الى', 'الي', 'مع', 'ان', 'او', 'و']);
function arCore(s) {
  // يزيل حروف الجر في الأطراف و"ال" التعريف
  let w = normAr(s).split(' ').filter(Boolean);
  while (w.length > 1 && AR_STOP.has(w[w.length - 1])) w.pop();
  while (w.length > 1 && AR_STOP.has(w[0])) w.shift();
  return w.map(x => (x.length > 4 && x.startsWith('ال')) ? x.slice(2) : x).join(' ');
}
function arVariants(e) {
  const parts = e.tr.split(/[\/\-–]/).map(x => x.trim()).filter(Boolean);
  const set = new Set();
  [e.tr, ...parts, ...(e.acc || [])].forEach(v => { const c = arCore(v); if (c) set.add(c); });
  return [...set];
}
const AR_VARS = Object.fromEntries(WORDS.map(e => [e.id, arVariants(e)]));
function lev(a, b) {
  const m = a.length, n = b.length; if (Math.abs(m - n) > 2) return 9;
  let p = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
  return p[n];
}
function arPieceMatches(piece, vars) {
  for (const v of vars) {
    if (piece === v) return true;
    const vw = v.split(' ');
    if (vw.length > 1 && piece.length >= 3 && vw[0] === piece) return true; // "يقلل" من "يقلل الى ادنى حد"
    if (piece.split(' ').length > 1 && piece.split(' ')[0] === v) return true; // "يتحقق جيدا"
  }
  return false;
}
/** يتحقق من إجابة عربية: يقبل الترجمة أو أي مرادف قريب منها */
function checkArabic(answer, entries) {
  const pieces = String(answer).split(/[\/،,\-–]| او | أو /).map(arCore).filter(Boolean);
  if (!pieces.length) return false;
  const vars = entries.flatMap(e => AR_VARS[e.id]);
  const ids = new Set(entries.map(e => e.id));
  for (const p of pieces) {
    if (arPieceMatches(p, vars)) return true;
    // إذا كانت الإجابة هي معنى كلمة أخرى من الملف فهي خطأ
    if (WORDS.some(w => !ids.has(w.id) && normAr(w.tr).split(/ ?[\/\-–] ?/).some(x => arCore(x) === p))) continue;
    for (const v of vars) {
      if (v.length >= 4 && p.length >= 4) {
        if (lev(p, v) <= 1) return true;                       // خطأ إملائي بسيط
        if (/^[يتنا]/.test(p) && /^[يتنا]/.test(v) && p.slice(1) === v.slice(1)) return true; // تساعد/يساعد
      }
    }
  }
  return false;
}

/* ---------- الكلمات المتطابقة (مثل end مرتين) ---------- */
function sameA(e) { return WORDS.filter(w => normEn(w.a) === normEn(e.a)); }
function sameB(e) { return WORDS.filter(w => normEn(w.b) === normEn(e.b)); }
function sameTr(e) { return WORDS.filter(w => normAr(w.tr) === normAr(e.tr)); }

/* ---------- خيارات متعددة ---------- */
/** يختار 3 مشتتات من نفس النطاق أولاً ثم من بقية الملف */
function distractors(correctVals, pool, getVal, n = 3, keyFn = x => x) {
  const bad = new Set(correctVals.map(keyFn));
  const out = [], seen = new Set(bad);
  for (const src of [shuffle(pool), shuffle(WORDS)]) {
    for (const e of src) {
      const v = getVal(e); const k = keyFn(v);
      if (!seen.has(k)) { seen.add(k); out.push(v); if (out.length === n) return out; }
    }
  }
  return out;
}

/* ---------- السبلنق: أخطاء إملائية متقاربة جداً ---------- */
const ALL_EN = new Set(WORDS.flatMap(w => [normEn(w.a), normEn(w.b)]));
function misspellings(word, n = 3) {
  const w = word.toLowerCase();
  const swaps = [], others = [];
  const add = (arr, v) => { if (v !== w && !ALL_EN.has(v) && /^[a-z]+$/.test(v)) arr.push(v); };
  for (let i = 1; i < w.length - 1; i++) {           // تبديل مكان حرفين متجاورين (مع إبقاء الحرف الأول)
    if (w[i] !== w[i + 1]) add(swaps, w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
  }
  if (w.length <= 3 && w[0] !== w[1]) add(swaps, w[1] + w[0] + w.slice(2));
  for (let i = 1; i < w.length - 2; i++) {            // تبديل حرفين بينهما حرف
    if (w[i] !== w[i + 2]) add(others, w.slice(0, i) + w[i + 2] + w[i + 1] + w[i] + w.slice(i + 3));
  }
  for (let i = 1; i < w.length; i++) {                // مضاعفة/إلغاء مضاعفة
    if (w[i] === w[i - 1]) add(others, w.slice(0, i) + w.slice(i + 1));
    else if (!'aeiouy'.includes(w[i]) && i < w.length - 1) add(others, w.slice(0, i) + w[i] + w.slice(i));
  }
  const subs = [['a', 'e'], ['e', 'a'], ['e', 'i'], ['i', 'e'], ['i', 'y'], ['y', 'i'], ['o', 'u'], ['u', 'o'], ['c', 's'], ['s', 'c'], ['c', 'k']];
  for (const [x, y] of subs) { const i = w.indexOf(x, 1); if (i > 0) add(others, w.slice(0, i) + y + w.slice(i + 1)); }
  [['ence', 'ance'], ['ance', 'ence'], ['ible', 'able'], ['tion', 'sion'], ['ent', 'ant'], ['ant', 'ent'], ['ise', 'ice']]
    .forEach(([x, y]) => { if (w.includes(x)) add(others, w.replace(x, y)); });
  const uniq = a => [...new Set(a)];
  const S = shuffle(uniq(swaps)), O = shuffle(uniq(others).filter(v => !S.includes(v))).sort((x, y) => (x.length !== w.length) - (y.length !== w.length));
  const res = [];
  // أغلب الخيارات الخاطئة بتبديل أماكن الحروف، وخيار واحد من نوع آخر إن وُجد للتنويع
  const nSwap = O.length ? Math.min(S.length, n - 1) : Math.min(S.length, n);
  res.push(...S.slice(0, nSwap));
  for (const v of [...O, ...S.slice(nSwap)]) { if (res.length >= n) break; if (!res.includes(v)) res.push(v); }
  return res.slice(0, n);
}

/* ---------- الجمل ---------- */
const kwRegex = e => new RegExp(`\\b${e.k}\\b`, 'i');
function sentenceHtml(e, blank) {
  const m = e.s.match(kwRegex(e));
  if (!m) return esc(e.s);
  const before = esc(e.s.slice(0, m.index)), after = esc(e.s.slice(m.index + m[0].length));
  return before + (blank ? '<span class="blank">&nbsp;</span>' : `<b class="kw">${esc(m[0])}</b>`) + after;
}
function kwForm(k) { k = k.toLowerCase(); return /ed$/.test(k) ? 'ed' : /ly$/.test(k) ? 'ly' : /[^s]s$/.test(k) ? 's' : 'base'; }

/* ---------- عرض المعلومة كما في الملف ---------- */
function infoHtml(e, level) {
  let h = `<div class="info"><span class="tag">رقم ${e.id}</span><span class="f"><i>A</i><span class="fa en">${esc(e.a)}</span></span><span class="f"><i>الترجمة</i><b>${esc(e.tr)}</b></span>`;
  if (level !== 'normal') h += `<span class="f"><i>B</i><span class="fb2 en">${esc(e.b)}</span></span><div class="sent en">${sentenceHtml(e)}</div>`;
  return h + '</div>';
}

/* ---------- اختيار النطاق ---------- */
function rangePicker(container, key) {
  const saved = JSON.parse(localStorage.getItem('range_' + key) || '[1,99]');
  container.innerHTML = `
    <div class="field"><span class="label"><span class="step">1</span>النطاق (من رقم إلى رقم)</span>
      <div class="row">من <input class="num" type="number" min="1" max="99" value="${saved[0]}" data-r="from"> إلى <input class="num" type="number" min="1" max="99" value="${saved[1]}" data-r="to"></div>
      <div class="chips" style="margin-top:10px">
        ${[[1, 99], [1, 50], [51, 99], [1, 25], [26, 50], [51, 75], [76, 99]].map(([a, b]) => `<button type="button" class="chip" data-a="${a}" data-b="${b}">${a} – ${b}</button>`).join('')}
      </div>
    </div>`;
  const f = container.querySelector('[data-r=from]'), t = container.querySelector('[data-r=to]');
  const mark = () => container.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', +c.dataset.a === +f.value && +c.dataset.b === +t.value));
  container.querySelectorAll('.chip').forEach(c => c.onclick = () => { f.value = c.dataset.a; t.value = c.dataset.b; mark(); });
  f.oninput = t.oninput = mark; mark();
  return {
    get() {
      let a = Math.round(+f.value), b = Math.round(+t.value);
      if (!a || !b || a < 1 || b > 99 || a > 99 || b < 1) return null;
      if (a > b) [a, b] = [b, a];
      localStorage.setItem('range_' + key, JSON.stringify([a, b]));
      return { from: a, to: b, entries: WORDS.filter(w => w.id >= a && w.id <= b) };
    }
  };
}

/* ---------- أزرار اختيار (segmented) ---------- */
function segmented(container, items, key, def) {
  let val = localStorage.getItem('seg_' + key) || def;
  if (!items.some(i => i[0] === val)) val = def;
  container.classList.add('seg');
  container.innerHTML = items.map(([v, t, s]) => `<button type="button" class="chip" data-v="${v}">${t}${s ? `<small>${s}</small>` : ''}</button>`).join('');
  const listeners = [];
  const set = v => { val = v; localStorage.setItem('seg_' + key, v); container.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.v === v)); listeners.forEach(f => f(v)); };
  container.querySelectorAll('.chip').forEach(c => c.onclick = () => set(c.dataset.v));
  set(val);
  return { get: () => val, onChange: f => { listeners.push(f); f(val); } };
}

/* ---------- نموذج جديد كل مرة: لا يبدأ بنفس البداية ---------- */
function avoidSameStart(questions, key) {
  const k = 'first_' + key, last = localStorage.getItem(k);
  if (questions.length > 1 && last && String(questions[0].entry.id) === last) {
    const j = 1 + rnd(questions.length - 1);
    [questions[0], questions[j]] = [questions[j], questions[0]];
  }
  if (questions.length) localStorage.setItem(k, questions[0].entry.id);
  return questions;
}

/* ---------- محرك الاختبار ---------- */
/*
  سؤال = { entry, sig, label, prompt(html), promptClass, kind:'mcq'|'text', options:[{v,html,en}], correct (نص يُعرض),
           check(answer)->bool, level, en (هل الإجابة إنجليزية) }
*/
function runQuiz(root, cfg) {
  // cfg = { key, title, level, build(entries)->questions, entries, onSettings }
  let qs = avoidSameStart(cfg.build(cfg.entries), cfg.key);
  if (!qs.length) { root.innerHTML = '<div class="card err">لا توجد أسئلة في هذا النطاق.</div>'; return; }
  let i = 0, results = [], answered = false;

  function render() {
    const q = qs[i]; answered = false;
    root.innerHTML = `
      <div class="card quiz">
        <div class="qtop"><span>${esc(cfg.title)}</span><span class="sc"><span class="g">صح ${results.filter(r => r.ok).length}</span><span class="r">خطأ ${results.filter(r => !r.ok).length}</span></span></div>
        <div class="bar"><i style="width:${(i / qs.length) * 100}%"></i></div>
        <div class="qcard">
          <div class="qlabel">السؤال ${i + 1} من ${qs.length} · ${q.label}</div>
          <div class="qprompt ${q.promptClass || ''}">${q.prompt}</div>
        </div>
        <div id="ans"></div>
        <div id="fb"></div>
        <div class="actions">
          <button class="btn hidden" id="next">${i + 1 < qs.length ? 'السؤال التالي' : 'عرض النتيجة'}</button>
          <button class="btn ghost" id="stop">إنهاء الاختبار</button>
        </div>
      </div>`;
    const ans = $('#ans', root);
    if (q.kind === 'mcq') {
      ans.innerHTML = `<div class="opts">${q.options.map((o, k) => `<button class="opt" data-k="${k}"><span class="k">${k + 1}</span><span class="v ${o.en ? 'en' : ''}">${o.html || esc(o.v)}</span></button>`).join('')}</div>`;
      ans.querySelectorAll('.opt').forEach(b => b.onclick = () => submit(q.options[+b.dataset.k].v, b));
    } else {
      ans.innerHTML = `<input class="text-in ${q.en ? 'en' : ''}" id="tin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${q.en ? 'Type your answer' : 'اكتب الإجابة هنا'}" dir="${q.en ? 'ltr' : 'rtl'}">
        <div class="actions"><button class="btn" id="chk">تحقق</button></div>`;
      const tin = $('#tin', ans);
      tin.focus();
      tin.onkeydown = ev => { if (ev.key === 'Enter' && !answered) { ev.preventDefault(); ev.stopPropagation(); doText(); } };
      $('#chk', ans).onclick = doText;
      function doText() { if (!tin.value.trim()) { tin.focus(); return; } tin.disabled = true; $('#chk', ans).disabled = true; submit(tin.value.trim()); }
    }
    $('#next', root).onclick = next;
    confirmBtn($('#stop', root), finish, () => results.length > 0);
  }

  function submit(val, btn) {
    if (answered) return; answered = true;
    const q = qs[i];
    const ok = q.check(val);
    results.push({ q, user: val, ok });
    if (q.kind === 'mcq') {
      root.querySelectorAll('.opt').forEach(b => {
        b.disabled = true;
        const v = q.options[+b.dataset.k].v;
        if (q.check(v)) b.classList.add('ok');
      });
      if (!ok && btn) btn.classList.add('bad');
    }
    const fb = $('#fb', root);
    let note = '';
    if (q.fileNote) note = `<div>${q.fileNote(val, ok)}</div>`;
    fb.innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}"><div class="t">${ok ? 'إجابة صحيحة' : 'إجابة خاطئة'}</div>
      ${ok ? '' : `<div>الإجابة الصحيحة: <span class="${q.en ? 'en' : ''}">${esc(q.correct)}</span></div>`}
      ${note}${infoHtml(q.entry, q.level)}</div>`;
    const nb = $('#next', root); nb.classList.remove('hidden'); nb.focus();
  }
  function next() { i++; if (i >= qs.length) finish(); else render(); }

  document.onkeydown = ev => {
    const q = qs[i];
    if (!answered && q && q.kind === 'mcq' && /^[1-4]$/.test(ev.key)) { const b = root.querySelector(`.opt[data-k="${+ev.key - 1}"]`); if (b) b.click(); return; }
    if (ev.key === 'Enter' && answered && document.activeElement && document.activeElement.id !== 'next') { ev.preventDefault(); next(); }
  };

  function finish() {
    document.onkeydown = null;
    showResults(root, {
      results, level: cfg.level, title: cfg.title,
      retake: () => runQuiz(root, cfg),
      retakeMistakes: ents => runQuiz(root, { ...cfg, entries: ents }),
      settings: cfg.onSettings,
    });
  }
  render();
}

function showResults(root, o) {
  const total = o.results.length, good = o.results.filter(r => r.ok).length;
  const pct = total ? Math.round(good / total * 100) : 0;
  const wrong = o.results.filter(r => !r.ok);
  const msg = pct === 100 ? 'ممتاز! أداء كامل' : pct >= 85 ? 'رائع جداً، استمر' : pct >= 65 ? 'جيد، راجع أخطاءك وستتحسن' : 'تحتاج مراجعة أكثر، لا تستسلم';
  const color = pct >= 85 ? 'var(--ok)' : pct >= 65 ? 'var(--pri)' : 'var(--acc)';
  const mistEntries = [...new Map(wrong.map(r => [r.q.entry.id, r.q.entry])).values()];
  root.innerHTML = `
    <div class="card score">
      <div class="ring" style="--p:${pct};--c:${color}"><div>${pct}%</div></div>
      <div>
        <div class="hint">${esc(o.title)}</div>
        <h3>${msg}</h3>
        <div class="stats"><span class="stat">عدد الأسئلة ${total}</span><span class="stat ok">صح ${good}</span><span class="stat bad">خطأ ${total - good}</span>${o.extraStats || ''}</div>
        <div class="actions">
          ${wrong.length ? '<button class="btn warn" id="rm">اختبرني في أخطائي فقط</button>' : ''}
          <button class="btn" id="rt">نموذج جديد</button>
          <button class="btn ghost" id="st">تغيير الإعدادات</button>
        </div>
      </div>
    </div>
    <div class="card">
      <h3 style="margin:0;font-size:22px">مراجعة الأخطاء <span class="tag">${wrong.length}</span></h3>
      ${wrong.length ? `<div class="mlist">${wrong.map((r, k) => `
        <div class="mist">
          <div class="q">${k + 1}. ${r.q.label}: <span class="${r.q.promptEn ? 'en' : ''}">${r.q.reviewPrompt || r.q.prompt}</span></div>
          <div class="ans"><span class="hint">إجابتك</span><span class="ua ${r.q.en ? 'en' : ''}">${esc(r.user)}</span>
          <span class="hint">الصحيحة</span><span class="ca ${r.q.en ? 'en' : ''}">${esc(r.q.correct)}</span></div>
          ${infoHtml(r.q.entry, r.q.level)}
        </div>`).join('')}</div>` : '<p class="hint">لا توجد أخطاء، أحسنت!</p>'}
    </div>`;
  const rm = $('#rm', root); if (rm) rm.onclick = () => o.retakeMistakes(mistEntries);
  $('#rt', root).onclick = o.retake;
  $('#st', root).onclick = o.settings;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- بُناة أسئلة مشتركة ---------- */
function mcqOptions(correct, wrongs, en) {
  return shuffle([correct, ...wrongs]).map(v => ({ v, en }));
}
// ترجمة: إنجليزي (A) ← عربي
function qEnToAr(e, pool, kind) {
  const valid = sameA(e);
  const q = { entry: e, sig: 'ea' + e.id, level: 'normal', label: 'ما معنى الكلمة بالعربي؟', prompt: `<span class="en">${esc(e.a)}</span>`, promptEn: true, correct: e.tr, en: false, kind };
  if (kind === 'mcq') {
    const validTr = valid.map(w => w.tr);
    q.options = mcqOptions(e.tr, distractors(validTr, pool, w => w.tr, 3, normAr), false);
    q.check = v => validTr.includes(v);
  } else {
    q.check = v => checkArabic(v, valid);
    q.fileNote = (v, ok) => ok ? `مكتوبة في الملف: <b>«${esc(e.tr)}»</b>` : '';
  }
  return q;
}
// ترجمة: عربي ← إنجليزي (A)
function qArToEn(e, pool, kind) {
  const valid = sameTr(e).map(w => w.a);
  const q = { entry: e, sig: 'ae' + e.id, level: 'normal', label: 'اكتب/اختر الكلمة بالإنجليزي (العمود A)', prompt: esc(e.tr), correct: e.a, en: true, kind };
  if (kind === 'mcq') {
    q.options = mcqOptions(e.a, distractors(valid, pool, w => w.a, 3, normEn), true);
    q.check = v => valid.some(x => normEn(x) === normEn(v));
  } else {
    q.check = v => valid.some(x => normEn(x) === normEn(v));
    q.fileNote = (v, ok) => valid.length > 1 ? `الكلمات المقبولة: <span class="en">${valid.map(esc).join(' / ')}</span>` : '';
  }
  return q;
}
// مرادفات A ⇄ B
function qSyn(e, pool, kind, dir) {
  const fromA = dir === 'ab';
  const src = fromA ? e.a : e.b, tgt = fromA ? e.b : e.a;
  const valid = (fromA ? sameA(e).map(w => w.b) : sameB(e).map(w => w.a));
  const q = {
    entry: e, sig: (fromA ? 'ab' : 'ba') + e.id, level: 'pro',
    label: fromA ? 'ما مرادف الكلمة في العمود B؟' : 'ما مرادف الكلمة في العمود A؟',
    prompt: `<span class="en">${esc(src)}</span>`, promptEn: true, correct: tgt, en: true, kind,
  };
  if (kind === 'mcq') q.options = mcqOptions(tgt, distractors(valid, pool, w => fromA ? w.b : w.a, 3, normEn), true);
  q.check = v => valid.some(x => normEn(x) === normEn(v));
  if (kind === 'text' && valid.length > 1) q.fileNote = () => `المقبول: <span class="en">${valid.map(esc).join(' / ')}</span>`;
  return q;
}
// سبلنق
function qSpell(e, target, promptType, level) {
  const word = target === 'a' ? e.a : e.b;
  let prompt, label, promptEn = false;
  const col = target === 'a' ? 'العمود A' : 'العمود B';
  if (promptType === 'tr') { prompt = esc(e.tr); label = `اختر السبلنق الصحيح للكلمة (${col}) التي معناها`; }
  else { const src = promptType === 'a' ? e.a : e.b; prompt = `<span class="en">${esc(src)}</span>`; promptEn = true; label = `اختر السبلنق الصحيح لمرادفها في ${col}`; }
  const wrongs = misspellings(word, 3);
  return {
    entry: e, sig: 'sp' + target + promptType + e.id, level, label, prompt, promptEn, correct: word.toLowerCase(), en: true, kind: 'mcq',
    options: mcqOptions(word.toLowerCase(), wrongs, true), check: v => v === word.toLowerCase(),
  };
}
// إكمال الجملة
function qSentence(e) {
  const correct = e.k.toLowerCase(), form = kwForm(correct);
  const pool = WORDS.filter(w => w.id !== e.id && normEn(w.k) !== correct);
  const same = shuffle(pool.filter(w => kwForm(w.k) === form)).map(w => w.k.toLowerCase());
  const rest = shuffle(pool).map(w => w.k.toLowerCase());
  const wr = [...new Set([...same, ...rest])].filter(v => v !== correct).slice(0, 3);
  return {
    entry: e, sig: 'se' + e.id, level: 'pro', label: 'اختر الكلمة المناسبة لإكمال الفراغ',
    prompt: `<span class="en">${sentenceHtml(e, true)}</span>`, promptClass: 'sentence', promptEn: true,
    correct, en: true, kind: 'mcq', options: mcqOptions(correct, wr, true), check: v => v === correct,
  };
}

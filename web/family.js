/* NICE family album. No network, persistent storage, or remote dependencies. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NiceFamily = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function familyFactory() {
  'use strict';
  const MAX = 2 * 1024 * 1024;
  const ITERATIONS = 210000;
  const DOMAIN_IDS = ['respect', 'regulation', 'responsibility', 'care', 'honesty', 'challenge', 'service', 'social'];
  const CATEGORIES = ['service', 'hanja', 'event', 'eventservice', 'home'];
  const BAD_DATA = '가족 앨범 파일의 형식이나 크기를 확인해 주세요.';
  const UNLOCK_ERROR = '앨범을 열 수 없어요. 비밀번호와 파일을 확인해 주세요.';
  const unsupported = '이 브라우저에서는 안전한 암호화 기능을 사용할 수 없어요. 최신 브라우저의 HTTPS 환경 또는 HTML 파일 실행을 지원하는 브라우저에서 열어 주세요.';
  function fail() { throw new Error(BAD_DATA); }
  function object(v) { if (!v || typeof v !== 'object' || Array.isArray(v)) fail(); return v; }
  function text(v, max, required) {
    if (typeof v !== 'string' || v.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(v) || (required && !v.trim())) fail();
    return v;
  }
  function id(v) { text(v, 100, true); if (!/^[A-Za-z0-9_-]+$/.test(v)) fail(); return v; }
  function date(v) {
    if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || v < '1900-01-01' || v > '2200-12-31') fail();
    const d = new Date(v + 'T00:00:00.000Z');
    if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== v) fail();
    return v;
  }
  function iso(v) {
    text(v, 30, true);
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(v)) fail();
    date(v.slice(0, 10));
    const n = new Date(v);
    if (!Number.isFinite(n.getTime()) || n.toISOString().slice(0, 19) !== v.slice(0, 19)) fail();
    return v;
  }
  function number(v, max) { if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > max) fail(); return v; }
  function score(v) { return v === null ? null : number(v, 100); }
  function bool(v) { if (typeof v !== 'boolean') fail(); return v; }
  function one(v, values) { if (!values.includes(v)) fail(); return v; }
  function domain(v) { return v === '' ? '' : one(v, DOMAIN_IDS); }
  function list(v, max) { if (!Array.isArray(v) || v.length > max) fail(); return v; }
  function unique(v) { if (new Set(v.map(x => x.id)).size !== v.length) fail(); return v; }
  function size(v) {
    let s; try { s = JSON.stringify(v); } catch (_) { fail(); }
    if (typeof s !== 'string' || s.length > MAX || new TextEncoder().encode(s).byteLength > MAX) fail();
    return s;
  }
  function validateSnapshot(input) {
    object(input); size(input);
    if (input.format !== 'nice-family-snapshot-v1') fail();
    const s = object(input.student), p = object(input.points);
    const result = {
      format: 'nice-family-snapshot-v1', exportId: id(input.exportId), createdAtISO: iso(input.createdAtISO || input.createdAt),
      asOf: date(input.asOf), demo: bool(input.demo),
      student: { id: id(s.id), name: text(s.name, 30, true), grade: text(s.grade, 30, false) },
      points: { character: number(p.character, 100000000), event: number(p.event, 100000000), education: number(p.education, 100000000), total: number(p.total, 300000000) },
      profiles: list(input.profiles, 20).map(pf => {
        object(pf);
        const ds = list(pf.domains, 8);
        if (![6, 8].includes(ds.length)) fail();
        const domains = ds.map((d, i) => {
          object(d); if (d.id !== DOMAIN_IDS[i]) fail();
          return { id: d.id, name: text(d.name, 40, true), value: score(d.value) };
        });
        const total = score(pf.total);
        if (total !== null && domains.some(d => d.value === null)) fail();
        return { role: one(pf.role, ['parent', 'coach']), date: date(pf.date), domains, total };
      }),
      achievements: unique(list(input.achievements, 1500).map(a => {
        object(a); return { id: id(a.id), date: date(a.date), title: text(a.title, 180, true), category: one(a.category, CATEGORIES.concat(['praise', 'encouragement'])), points: number(a.points, 100000), feedback: text(a.feedback, 1000, false), domainId: domain(a.domainId) };
      })),
      badges: unique(list(input.badges, 100).map(b => {
        object(b); return { id: id(b.id), title: text(b.title, 100, true), description: text(b.description, 500, false) };
      })),
      activities: unique(list(input.activities, 500).map(a => {
        object(a);
        const start = date(a.start), end = date(a.end);
        if (start > end) fail();
        return { id: id(a.id), title: text(a.title, 180, true), category: one(a.category, CATEGORIES), domainId: domain(a.domainId), description: text(a.description, 1000, false), criteria: text(a.criteria, 1000, false), safety: text(a.safety, 1000, false), alternative: text(a.alternative, 1000, false), points: number(a.points, 100000), start, end, active: bool(a.active), repeat: one(a.repeat, ['once', 'weekly']) };
      })),
      requests: unique(list(input.requests === undefined ? [] : input.requests, 1500).map(r => {
        object(r); return { id: id(r.id), activityId: id(r.activityId), title: text(r.title, 180, true), date: date(r.date), status: one(r.status, ['pending', 'approved', 'declined', 'voided']), feedback: text(r.feedback, 1000, false), reward: number(r.reward, 100000) };
      })),
      notice: text(input.notice, 4000, false)
    };
    if (Math.abs(result.points.total - result.points.character - result.points.event - result.points.education) > 0.000001) fail();
    if (result.profiles.some(pf => pf.date > result.asOf) || result.achievements.some(a => a.date > result.asOf) || result.requests.some(r => r.date > result.asOf)) fail();
    size(result); return result;
  }
  function passwordOK(password) {
    if (typeof password !== 'string' || password.length < 8 || password.length > 128) throw new Error('비밀번호는 8~128자로 입력해 주세요.');
  }
  function cryptoAPI() {
    const c = globalThis.crypto;
    if (!c || !c.subtle || typeof c.getRandomValues !== 'function' || typeof TextEncoder !== 'function' || typeof TextDecoder !== 'function') throw new Error(unsupported);
    return c;
  }
  function b64(bytes) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
      const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
      out += chars[a >> 2] + chars[((a & 3) << 4) | ((b || 0) >> 4)] + (i + 1 < bytes.length ? chars[((b & 15) << 2) | ((c || 0) >> 6)] : '=') + (i + 2 < bytes.length ? chars[c & 63] : '=');
    }
    return out;
  }
  function unb64(s, exact) {
    if (typeof s !== 'string' || !s.length || s.length > MAX || s.length % 4 || !/^[A-Za-z0-9+/]*={0,2}$/.test(s)) fail();
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    const len = s.length / 4 * 3 - (s.endsWith('==') ? 2 : s.endsWith('=') ? 1 : 0);
    if ((exact !== undefined && len !== exact) || len > MAX) fail();
    const bytes = new Uint8Array(len); let j = 0;
    for (let i = 0; i < s.length; i += 4) {
      const a = chars.indexOf(s[i]), b = chars.indexOf(s[i + 1]), c = s[i + 2] === '=' ? 0 : chars.indexOf(s[i + 2]), d = s[i + 3] === '=' ? 0 : chars.indexOf(s[i + 3]);
      bytes[j++] = (a << 2) | (b >> 4);
      if (j < len) bytes[j++] = (b << 4) | (c >> 2);
      if (j < len) bytes[j++] = (c << 6) | d;
    }
    if (b64(bytes) !== s) fail();
    return bytes;
  }
  function validateEnvelope(input) {
    object(input); size(input);
    const keys = ['format', 'algorithm', 'kdf', 'iterations', 'salt', 'iv', 'ciphertext'];
    if (Object.keys(input).length !== keys.length || keys.some(k => !Object.prototype.hasOwnProperty.call(input, k)) || input.format !== 'nice-family-encrypted-v1' || input.algorithm !== 'AES-GCM' || input.kdf !== 'PBKDF2-SHA256' || input.iterations !== ITERATIONS) fail();
    unb64(input.salt, 16); unb64(input.iv, 12);
    if (unb64(input.ciphertext).length < 17) fail();
    return { format: input.format, algorithm: input.algorithm, kdf: input.kdf, iterations: ITERATIONS, salt: input.salt, iv: input.iv, ciphertext: input.ciphertext };
  }
  async function key(c, password, salt, usage) {
    const bytes = new TextEncoder().encode(password);
    try {
      const material = await c.subtle.importKey('raw', bytes, 'PBKDF2', false, ['deriveKey']);
      return await c.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' }, material, { name: 'AES-GCM', length: 256 }, false, [usage]);
    } finally { bytes.fill(0); }
  }
  async function encrypt(snapshot, password) {
    const c = cryptoAPI(); passwordOK(password);
    const clean = validateSnapshot(snapshot), salt = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
    const plaintext = new TextEncoder().encode(size(clean));
    try {
      const k = await key(c, password, salt, 'encrypt');
      const ciphertext = new Uint8Array(await c.subtle.encrypt({ name: 'AES-GCM', iv, tagLength: 128 }, k, plaintext));
      return validateEnvelope({ format: 'nice-family-encrypted-v1', algorithm: 'AES-GCM', kdf: 'PBKDF2-SHA256', iterations: ITERATIONS, salt: b64(salt), iv: b64(iv), ciphertext: b64(ciphertext) });
    } finally { plaintext.fill(0); password = ''; }
  }
  async function decrypt(envelope, password) {
    const c = cryptoAPI(); let plaintext;
    try {
      passwordOK(password);
      const e = validateEnvelope(envelope), k = await key(c, password, unb64(e.salt, 16), 'decrypt');
      plaintext = new Uint8Array(await c.subtle.decrypt({ name: 'AES-GCM', iv: unb64(e.iv, 12), tagLength: 128 }, k, unb64(e.ciphertext)));
      if (plaintext.length > MAX) fail();
      return validateSnapshot(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(plaintext)));
    } catch (_) { throw new Error(UNLOCK_ERROR); }
    finally { if (plaintext) plaintext.fill(0); password = ''; }
  }
  function jsonForHTML(v) {
    return JSON.stringify(v).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  }
  function createHTML(envelope = null, { demoSnapshot = null } = {}) {
    const e = envelope === null ? null : validateEnvelope(envelope);
    const demo = demoSnapshot === null ? null : validateSnapshot(demoSnapshot);
    if (demo && (!demo.demo || e)) throw new Error('가상 예시는 demo:true인 스냅샷만 사용할 수 있어요.');
    const initial = jsonForHTML({ envelope: e, demoSnapshot: demo });
    // Serializing our own functions is not evaluation of imported content. Imported files are JSON only.
    const js = ('const NiceFamily=(' + familyFactory.toString() + ')();(' + familyBrowser.toString() + ')(NiceFamily,' + initial + ');').replace(/<\/script/gi, '<\\/script');
    return '<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; connect-src \'none\'; font-src \'none\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>나이스 우리 아이 성장앨범</title><style>' + familyCSS() + '</style></head><body><a href="#main" class="skip">본문으로 이동</a><div id="album"></div><noscript>이 앨범은 자바스크립트가 필요합니다. 휴대폰 파일 미리보기 대신 최신 브라우저에서 HTML 파일을 열어 주세요.</noscript><script>' + js + '</script></body></html>';
  }
  function familyCSS() {
    return `:root{color-scheme:light;--cream:#f6f3eb;--green:#214d40;--navy:#243750;--muted:#59675f;--gold:#a16d27;--line:#d8ded4;--white:#fffefa}*{box-sizing:border-box}body{margin:0;background:var(--cream);color:var(--navy);font:16px/1.65 system-ui,-apple-system,"Malgun Gothic",sans-serif;word-break:keep-all;overflow-wrap:anywhere}button,input,textarea,select{font:inherit}button{cursor:pointer}button,input,textarea,select{min-height:46px;border-radius:12px;border:1px solid var(--line)}button{padding:10px 16px;background:var(--green);color:white;font-weight:700}button.secondary{background:var(--white);color:var(--green)}button:disabled{opacity:.6;cursor:not-allowed}button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible,a:focus-visible{outline:3px solid #a36b21;outline-offset:3px}input,textarea,select{width:100%;padding:11px 12px;background:white;color:var(--navy)}textarea{min-height:110px;resize:vertical}label{display:grid;gap:6px;margin:16px 0;font-weight:650}h1,h2,h3,p{margin:0}h1{font-size:clamp(1.6rem,5vw,2.3rem);line-height:1.35;letter-spacing:-.04em}h2{font-size:1.25rem;line-height:1.4;margin-bottom:12px}h3{font-size:1.05rem;line-height:1.5}p+p{margin-top:10px}small,.small{font-size:.82rem}header{max-width:1040px;margin:auto;padding:22px 24px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.brand{font-size:1rem;font-weight:800;letter-spacing:-.04em;color:var(--green)}.brand span{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:11px;background:var(--green);color:white;margin-right:7px}main{max-width:1000px;margin:auto;padding:0 24px 40px}.tools{display:flex;gap:8px;flex-wrap:wrap}.tools button{min-height:40px;font-size:.82rem;padding:7px 12px}.card{padding:24px;background:var(--white);border:1px solid var(--line);border-radius:22px;margin-bottom:18px}.locked{max-width:540px;margin:32px auto}.eyebrow{font-size:.75rem;letter-spacing:.12em;color:var(--green);font-weight:800;margin-bottom:8px}.muted{color:var(--muted)}.hero{background:var(--green);color:white;padding:30px;border:0;position:relative;overflow:hidden}.hero .eyebrow,.hero .muted{color:#d8e6dd}.hero-head{display:flex;gap:16px;align-items:center;margin:14px 0}.portrait{flex-shrink:0;width:72px;height:72px;display:grid;place-items:center;border-radius:50% 50% 44% 44%;background:#ede4ce;color:var(--green);border:4px solid #ffffff25;font-size:1.8rem;font-weight:800}.hero .quote{margin-top:20px;border-top:1px solid #ffffff33;padding-top:15px;font-size:.92rem}.snapshot{font-size:.8rem;color:var(--muted);margin:12px 0}.notice{border-radius:14px;background:#e9efe7;color:#314e3e;padding:14px 16px;margin:14px 0;font-size:.88rem}.demo{background:#fbedd2;color:#684519;font-weight:800}.error{color:#8c2525;font-size:.9rem;min-height:1.5em;margin:8px 0}.tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:20px 0;padding:5px;background:#e7e9e1;border-radius:16px}.tabs button{background:transparent;color:#405247;border:0;font-size:.9rem;padding:12px 5px;line-height:1.4;min-height:54px}.tabs button[aria-selected=true]{background:var(--white);box-shadow:0 2px 8px #223e3510;color:var(--green)}[hidden]{display:none!important}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.point{background:#f1f0e8;border-radius:14px;padding:16px 12px}.point small{display:block;color:var(--muted)}.point strong{font-size:1.7rem;font-weight:800;color:var(--green)}.point em{font-size:.8rem;font-style:normal;margin-left:3px}.section-title{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:26px 0 12px}.section-title h2{margin:0}.badge-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:12px}.badge{border:1px solid #d8c7a4;background:#fbf5e6;border-radius:18px;padding:18px 14px;text-align:center}.badge-mark{font:700 28px/1.6 Georgia,serif;color:#7a592c;margin-bottom:5px}.badge p{font-size:.83rem;color:#665b45}.timeline{list-style:none;margin:0;padding:0}.timeline li{padding:18px 0;border-bottom:1px solid var(--line)}.timeline li:last-child{border-bottom:0}.meta{font-size:.8rem;color:var(--muted);margin-bottom:5px}.feedback{border-left:3px solid #8eab93;padding-left:12px;margin-top:10px;color:#3d594a;white-space:pre-wrap}.tag{display:inline-block;background:#e7eee6;color:var(--green);font-size:.75rem;border-radius:8px;padding:3px 8px;margin-right:7px;font-weight:750}.reward{color:var(--gold);font-weight:750}.activity-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:8px 0}.details{display:grid;grid-template-columns:78px 1fr;gap:8px 12px;font-size:.9rem;margin:18px 0}.details dt{font-weight:750;color:var(--green)}.details dd{margin:0;white-space:pre-wrap}.form-wrap{margin-top:18px;border-top:1px solid var(--line);padding-top:8px}.status{padding:10px 0;color:var(--green);font-size:.9rem;white-space:pre-wrap}.empty{padding:24px 0;color:var(--muted)}.chart{width:100%;max-width:480px;display:block;margin:0 auto}.chart text{font-family:system-ui,sans-serif;fill:var(--navy)}.domain-row{display:grid;grid-template-columns:minmax(100px,1fr) 1fr 60px;gap:12px;align-items:center;font-size:.88rem;margin:12px 0}.track{height:7px;background:#e4e8df;border-radius:20px;overflow:hidden}.fill{height:100%;background:#527e65}.missing{font-size:.8rem;color:#6a604c}.lead{margin:12px 0 20px;color:var(--muted)}.quote-card{text-align:center;padding:28px 20px;background:#eee6d7;border-radius:20px;color:var(--green);margin:22px 0}.quote-card blockquote{font-size:1.3rem;font-weight:800;margin:0}.quote-card p{font-size:.85rem;margin-top:10px}.privacy-print{display:none}.skip{position:fixed;top:-100px;left:12px;background:white;z-index:5;padding:12px}.skip:focus{top:10px}footer{font-size:.78rem;color:var(--muted);text-align:center;padding:16px 0}.lock-note{font-size:.85rem;color:var(--muted);margin-top:18px}.full{width:100%}.preserve{white-space:pre-wrap}.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}@media(min-width:760px){.album-columns{display:grid;grid-template-columns:1.1fr .9fr;gap:20px;align-items:start}.hero{padding:36px}.portrait{width:84px;height:84px}.hero-head{gap:20px}}@media(max-width:400px){header{padding:16px 14px}main{padding:0 14px 30px}.card{padding:18px;border-radius:18px}.hero{padding:22px}.tabs button{font-size:.78rem;padding:10px 2px}.point{padding:12px 8px}.point strong{font-size:1.4rem}.point small{font-size:.73rem}.details{grid-template-columns:65px 1fr;gap:8px}.portrait{width:60px;height:60px;font-size:1.5rem}.domain-row{gap:8px;grid-template-columns:105px 1fr 54px}}@media print{body{background:white;color:#172a24;font-size:11pt}header .tools,.tabs,.controls,form,.form-wrap,button,.skip,.lock-note{display:none!important}main,header{max-width:none;padding:8px}.card{break-inside:avoid;border-color:#aaa;box-shadow:none}.hero{background:white;color:#172a24;border:1px solid #aaa}.hero .eyebrow,.hero .muted{color:#333}.hero .quote{border-color:#aaa}.privacy-print{display:block;font-weight:700;border:1px solid #777;padding:6px;margin-bottom:12px}footer{color:#333}.quote-card{background:white;border:1px solid #aaa}.portrait{border:1px solid #aaa}#panel{display:block}.snapshot{color:#333}}`;
  }
  function familyBrowser(api, initial) {
    'use strict';
    let envelope = initial.envelope, snapshot = initial.demoSnapshot, demo = initial.demoSnapshot, tab = 0, generation = 0, selectedRole = 'parent';
    initial = null;
    const root = document.getElementById('album');
    const labels = ['자랑스러운 순간', '도장 제안', '성장 모양', '안내'];
    const categories = { service: '봉사·나눔', hanja: '한자', event: '도장 행사', eventservice: '행사 봉사', home: '가정 실천', praise: '칭찬', encouragement: '격려' };
    function el(tag, text, cls) { const n = document.createElement(tag); if (text !== undefined && text !== null) n.textContent = String(text); if (cls) n.className = cls; return n; }
    function append(parent, ...nodes) { nodes.forEach(n => { if (n) parent.appendChild(n); }); return parent; }
    function button(text, fn, cls) { const n = el('button', text, cls); n.type = 'button'; n.addEventListener('click', fn); return n; }
    function localDate() { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); }
    function date(v) { if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error('invalid'); const d = new Date(v + 'T00:00:00Z'); if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== v) throw new Error('invalid'); return v; }
    function text(v, max, required) { if (typeof v !== 'string' || v.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(v) || (required && !v.trim())) throw new Error('invalid'); return v; }
    function format(n) { return n === null ? '관찰 없음' : new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 }).format(n); }
    function clearSensitive() { generation++; snapshot = null; demo = null; root.replaceChildren(); }
    function lock() { clearSensitive(); tab = 0; render(); }
    function field(label, input) { return append(el('label', label), input); }
    function status() { const p = el('p', '', 'status'); p.setAttribute('role', 'status'); p.setAttribute('aria-live', 'polite'); return p; }
    function supported() { return !!(globalThis.crypto && globalThis.crypto.subtle && globalThis.crypto.getRandomValues && globalThis.TextEncoder && globalThis.TextDecoder); }
    function shell() {
      root.replaceChildren();
      const header = el('header'), brand = el('div', null, 'brand'); append(brand, el('span', 'N'), document.createTextNode('나이스 우리 아이 성장앨범')); append(header, brand);
      if (snapshot) append(header, append(el('div', null, 'tools controls'), button('인쇄 / PDF', () => window.print(), 'secondary'), button('잠그기', lock, 'secondary')));
      const main = el('main'); main.id = 'main'; main.tabIndex = -1;
      append(root, header, main);
      append(main, el('p', '가족 전용 · 개인정보 포함 · 외부 공유와 인쇄물 보관에 주의해 주세요.', 'privacy-print'));
      return main;
    }
    function render() {
      const main = shell();
      if (!snapshot) { renderLocked(main); return; }
      if (snapshot.demo) append(main, el('div', '가상 예시 · 아이와 모든 기록은 설명을 위한 가상 데이터입니다.', 'notice demo'));
      const hero = el('section', null, 'card hero');
      append(hero, el('div', 'NICE FAMILY ALBUM', 'eyebrow'));
      const first = snapshot.student.name.trim().split(/\s+/)[0];
      const heroHead = el('div', null, 'hero-head'), portrait = el('div', [...first][0], 'portrait'); portrait.setAttribute('aria-hidden', 'true');
      append(heroHead, portrait, append(el('div'), el('h1', first + '의 작은 실천,\n오늘의 자랑이 되어요'), el('p', snapshot.student.grade + ' · 나만의 성장 이야기', 'muted')));
      append(hero, heroHead, el('p', '서두르지 않아도 괜찮아요. 해낸 장면 하나하나를 함께 기억해요.', 'muted'), el('p', '칭찬은 점수보다 오래남아요', 'quote'));
      append(main, hero, el('p', snapshot.asOf + ' 기준 · 내보낸 시각 ' + snapshot.createdAtISO.replace('T', ' ').replace('Z', ' UTC') + ' · 실시간 정보가 아닙니다.', 'snapshot'));
      if (snapshot.asOf < localDate()) append(main, el('p', '이 앨범은 이전 날짜의 기록이에요. 새 기록과 활동 상태는 도장에 최신 암호화 파일을 요청해 직접 다시 열어 주세요.', 'notice'));
      const nav = el('div', null, 'tabs controls'); nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-label', '성장앨범 메뉴');
      labels.forEach((label, index) => {
        const b = button(label, () => { tab = index; render(); document.getElementById('tab-' + index).focus(); });
        b.id = 'tab-' + index; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'panel'); b.setAttribute('aria-selected', String(tab === index)); b.tabIndex = tab === index ? 0 : -1;
        b.addEventListener('keydown', event => {
          let next = tab;
          if (event.key === 'ArrowRight') next = (index + 1) % 4;
          else if (event.key === 'ArrowLeft') next = (index + 3) % 4;
          else if (event.key === 'Home') next = 0;
          else if (event.key === 'End') next = 3;
          else return;
          event.preventDefault(); tab = next; render(); document.getElementById('tab-' + next).focus();
        });
        append(nav, b);
      });
      const panel = el('section'); panel.id = 'panel'; panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', 'tab-' + tab); panel.tabIndex = 0;
      append(main, nav, panel);
      if (tab === 0) moments(panel);
      if (tab === 1) activities(panel);
      if (tab === 2) growth(panel);
      if (tab === 3) guide(panel);
      append(main, el('footer', '가족 전용 읽기 앨범 · 순위와 다른 아이 비교 없음 · 온라인 전송 없음'));
    }
    function renderLocked(main) {
      const card = el('section', null, 'card locked');
      append(card, el('div', 'PRIVATE FAMILY ALBUM', 'eyebrow'), el('h1', '우리 아이의 이야기를\n안전하게 열어보세요'), el('p', '도장에서 받은 암호화 JSON 파일과 별도로 전달받은 비밀번호가 필요해요. 이 화면은 서버에 연결하지 않아요.', 'lead'));
      if (!supported()) append(card, el('p', '안전한 암호화 기능을 사용할 수 없어요. 최신 브라우저의 HTTPS 환경 또는 HTML 파일 실행을 지원하는 브라우저에서 열어 주세요. 약한 암호화로 대신 열지는 않습니다.', 'notice'));
      const form = el('form'), file = el('input'); file.type = 'file'; file.accept = '.json,application/json'; file.id = 'encrypted-file';
      append(form, field(envelope ? '다른 암호화 JSON 파일로 바꾸기 (선택)' : '암호화 JSON 파일 선택', file));
      const password = el('input'); password.type = 'password'; password.id = 'album-password'; password.minLength = 8; password.maxLength = 128; password.autocomplete = 'off'; password.required = true; password.setAttribute('aria-describedby', 'password-note');
      append(form, field('앨범 비밀번호', password));
      const note = el('p', '8~128자 · 비밀번호는 저장하지 않아요.', 'small muted'); note.id = 'password-note';
      const error = el('p', '', 'error'); error.setAttribute('role', 'alert');
      const submit = el('button', '앨범 열기', 'full'); submit.type = 'submit'; submit.disabled = !supported();
      append(form, note, error, submit);
      form.addEventListener('submit', async event => {
        event.preventDefault(); error.textContent = ''; submit.disabled = true; submit.textContent = '안전하게 여는 중';
        let pw = password.value; password.value = ''; const token = ++generation;
        try {
          let candidate = envelope;
          if (file.files && file.files[0]) {
            if (file.files[0].size > 2 * 1024 * 1024) throw new Error('invalid');
            candidate = JSON.parse(await file.files[0].text());
          }
          if (!candidate) throw new Error('invalid');
          const unlocked = await api.decrypt(candidate, pw);
          if (token !== generation) return;
          envelope = { format: candidate.format, algorithm: candidate.algorithm, kdf: candidate.kdf, iterations: candidate.iterations, salt: candidate.salt, iv: candidate.iv, ciphertext: candidate.ciphertext };
          snapshot = unlocked; tab = 0; render(); document.getElementById('main').focus();
        } catch (_) { if (token === generation) error.textContent = '앨범을 열 수 없어요. 비밀번호와 암호화 JSON 파일을 확인해 주세요.'; }
        finally { pw = ''; password.value = ''; file.value = ''; if (token === generation) { submit.disabled = !supported(); submit.textContent = '앨범 열기'; } }
      });
      append(card, form, el('p', '휴대폰의 파일 미리보기는 HTML을 실행하지 못할 수 있어요. 파일을 내려받은 뒤 HTML 실행을 지원하는 최신 브라우저에서 여세요. 동작하지 않으면 도장에 브라우저로 열 수 있는 안전한 전달 방법을 문의하세요.', 'lock-note'), el('p', '비밀번호는 파일과 다른 경로로 받으세요. 열린 화면은 공유 기기에서 보이지 않도록 사용 후 잠그세요.', 'lock-note'));
      append(main, card);
    }
    function moments(panel) {
      const points = el('section', null, 'card'); append(points, el('h2', '해낸 활동을 기억하는 포인트'));
      const grid = el('div', null, 'grid');
      [['칭찬·격려', snapshot.points.character], ['이벤트', snapshot.points.event], ['교육·활동', snapshot.points.education]].forEach(([label, n]) => {
        append(grid, append(el('div', null, 'point'), el('small', label), append(el('strong', format(n)), el('em', 'P'))));
      });
      append(points, grid, el('p', '합계 ' + format(snapshot.points.total) + ' P · 보상 포인트는 행동 관찰지표(0~100)와 다른 기록이며 서로 더하지 않아요.', 'small muted'));
      append(panel, points, el('h2', '차곡차곡 모은 배지'));
      const badges = el('div', null, 'badge-grid');
      snapshot.badges.forEach((b, i) => append(badges, append(el('article', null, 'badge'), el('div', String(i + 1).padStart(2, '0'), 'badge-mark'), el('h3', b.title), el('p', b.description))));
      append(panel, snapshot.badges.length ? badges : el('p', '아직 배지가 없어도, 작은 실천은 이미 소중해요.', 'empty'));
      const timeline = el('section', null, 'card'); append(timeline, el('h2', '인정받은 순간과 따뜻한 한마디'));
      const ul = el('ol', null, 'timeline');
      snapshot.achievements.slice().sort((a, b) => b.date.localeCompare(a.date)).forEach(a => {
        const li = el('li'); append(li, el('p', a.date + ' · ' + categories[a.category], 'meta'), el('h3', a.title));
        if (a.feedback) append(li, el('p', a.feedback, 'feedback'));
        if (a.points) append(li, el('p', '+' + format(a.points) + ' P', 'reward small'));
        append(ul, li);
      });
      if (!snapshot.achievements.length) append(timeline, el('p', '다음에 기억할 좋은 장면을 함께 기다려요.', 'empty')); else append(timeline, ul);
      const quote = el('section', null, 'quote-card'); append(quote, el('blockquote', '칭찬은 점수보다 오래남아요'), el('p', snapshot.student.name + '의 속도대로, 한 걸음씩 자라고 있어요.'), el('p', snapshot.asOf + ' 기준 · 가족 전용'));
      append(panel, el('div', null, 'section-title'), timeline, quote);
    }
    function activities(panel) {
      append(panel, el('h2', '도장이 제안한 작은 도전'), el('p', '파일에 담긴 제안만 보여요. 현재 운영 여부는 도장에 확인하고, 무리 없는 방법을 골라 주세요.', 'lead'), el('p', '파일을 도장에 전달하면 지도자가 확인 후 승인합니다. 지금 점수 지급이나 온라인 전송이 아닙니다.', 'notice'));
      if (snapshot.requests.length) {
        const history = el('section', null, 'card'); append(history, el('h3', '도장에서 확인한 참여 상태'), el('p', snapshot.asOf + ' 기준으로 파일에 담긴 상태이며 실시간 접수 현황은 아니에요.', 'meta'));
        const names = { pending: '확인 대기', approved: '지도자 승인', declined: '미승인', voided: '취소' };
        const ul = el('ul', null, 'timeline');
        snapshot.requests.slice().sort((a, b) => b.date.localeCompare(a.date)).forEach(r => { const li = el('li'); append(li, el('p', r.date + ' · ' + names[r.status], 'meta'), el('h3', r.title)); if (r.feedback) append(li, el('p', r.feedback, 'feedback')); if (r.status === 'approved' && r.reward) append(li, el('p', '도장 확인 보상 ' + format(r.reward) + ' P · 위 합계에 별도로 더하지 않아요.', 'small reward')); append(ul, li); });
        append(history, ul); append(panel, history);
      }
      if (!snapshot.activities.length) append(panel, el('p', '이 앨범에 담긴 새 활동이 없어요. 도장에 최신 파일을 요청해 주세요.', 'empty'));
      snapshot.activities.forEach(a => {
        const card = el('article', null, 'card');
        append(card, el('span', categories[a.category], 'tag'), el('span', a.repeat === 'weekly' ? '주 1회 확인' : '1회 확인', 'tag'), append(el('div', null, 'activity-head'), el('h3', a.title), el('span', '승인 시 ' + format(a.points) + ' P', 'reward')), el('p', a.description, 'preserve'), el('p', a.start + ' ~ ' + a.end + ' · ' + (a.active ? '내보낼 때 운영 중' : '내보낼 때 운영 종료'), 'meta'));
        const dl = el('dl', null, 'details');
        [['인정 기준', a.criteria], ['안전 약속', a.safety || '어른과 함께 안전한 방법을 먼저 확인해 주세요.'], ['대체 실천', a.alternative || '참여가 어렵다면 도장에 다른 방법을 문의해 주세요.']].forEach(([t, d]) => append(dl, el('dt', t), el('dd', d)));
        append(card, dl);
        if (a.active && a.start <= localDate()) requestForm(card, a);
        else append(card, el('p', a.active ? '활동 시작일 이후 요청 파일을 만들 수 있어요.' : '이 파일에서는 참여 요청을 만들 수 없는 활동이에요. 도장에 최신 제안을 확인해 주세요.', 'notice'));
        append(panel, card);
      });
    }
    function requestForm(card, activity) {
      const wrap = el('div', null, 'form-wrap controls'), toggle = button('참여 확인 요청 파일 만들기', () => { form.hidden = !form.hidden; toggle.setAttribute('aria-expanded', String(!form.hidden)); if (!form.hidden) dt.focus(); }, 'secondary');
      toggle.setAttribute('aria-expanded', 'false');
      const form = el('form'); form.hidden = true;
      const dt = el('input'); dt.type = 'date'; dt.required = true; dt.min = activity.start; dt.max = activity.end < localDate() ? activity.end : localDate(); dt.value = dt.max >= dt.min ? dt.max : '';
      const nickname = el('input'); nickname.type = 'text'; nickname.required = true; nickname.maxLength = 30; nickname.placeholder = '예: 보호자 A'; nickname.autocomplete = 'off';
      const note = el('textarea'); note.maxLength = 500; note.required = true; note.placeholder = '해본 일을 짧게 적어 주세요. 연락처나 민감한 내용은 적지 않아요.';
      const result = status(), error = el('p', '', 'error'); error.setAttribute('role', 'alert');
      const download = el('button', '요청 JSON 파일 내려받기'); download.type = 'submit';
      const share = button('요청 파일 공유하기', async () => {
        error.textContent = ''; result.textContent = '';
        if (!form.reportValidity()) return;
        let request;
        try { request = makeRequest(); } catch (_) { error.textContent = '활동 기간, 오늘 이전의 날짜, 별칭과 내용을 확인해 주세요.'; return; }
        const file = new File([JSON.stringify(request, null, 2)], 'nice-family-request.json', { type: 'application/json' });
        if (!navigator.share || !navigator.canShare || !navigator.canShare({ files: [file] })) {
          save(request); result.textContent = '공유 기능 대신 요청 파일을 내려받았어요. 파일을 도장에 직접 전달해 주세요. 점수는 아직 바뀌지 않았어요.'; return;
        }
        const token = generation;
        try {
          await navigator.share({ files: [file], title: '나이스 활동 참여 확인 요청' });
          if (token === generation) result.textContent = '공유 화면을 닫았어요. 도장에 파일이 전달되었는지 직접 확인해 주세요. 승인이나 점수 지급을 뜻하지 않아요.';
        } catch (e) {
          if (token === generation) result.textContent = e && e.name === 'AbortError' ? '공유를 취소했어요. 온라인 전송이나 승인은 하지 않았어요.' : '공유를 완료하지 못했어요. 내려받기 버튼으로 파일을 저장해 직접 전달해 주세요.';
        }
      }, 'secondary');
      function makeRequest() {
        if (!snapshot || !activity.active) throw new Error('invalid');
        const value = dt.value; date(value);
        if (value > localDate() || value < activity.start || value > activity.end) throw new Error('invalid');
        const submittedBy = text(nickname.value.trim(), 30, true), content = text(note.value.trim(), 500, true);
        return { format: 'nice-family-request-v1', studentId: snapshot.student.id, activityId: activity.id, date: value, note: content, submittedBy };
      }
      function save(request) {
        const blob = new Blob([JSON.stringify(request, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob), link = el('a'); link.href = url; link.download = 'nice-family-request.json'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 10000);
      }
      form.addEventListener('submit', event => {
        event.preventDefault(); error.textContent = ''; result.textContent = '';
        if (!form.reportValidity()) return;
        try { save(makeRequest()); result.textContent = '요청 파일 내려받기를 시작했어요. 파일을 도장에 직접 전달해 주세요. 온라인 접수나 점수 지급은 하지 않았어요.'; }
        catch (_) { error.textContent = '활동 기간, 오늘 이전의 날짜, 별칭과 내용을 확인해 주세요.'; }
      });
      append(form, field('참여 날짜 · 활동 기간 안의 실제 날짜', dt), el('p', '앨범 기준일 이후에 참여했어도 오늘까지의 날짜를 기록할 수 있어요. 입관일은 이 파일에 없어 별도로 판단하지 않아요.', 'small muted'), field('요청하는 사람의 별칭', nickname), field('실천한 장면 (필수)', note), el('p', '이 요청 파일에는 아이 식별번호와 입력 내용이 들어갑니다. 비밀번호로 암호화되지 않으므로 도장에만 안전하게 전달하세요.', 'notice'), error, append(el('div', null, 'tools'), download, share), result);
      append(wrap, toggle, form); append(card, wrap);
    }
    function growth(panel) {
      append(panel, el('h2', '서로 다른 곳에서 보인 우리 아이'), el('p', '가정과 도장의 관찰 기록을 따로 살펴봐요. 관찰 환경 선택일 뿐 사용자 역할 전환이나 접근 권한 설정이 아니에요.', 'lead'));
      const select = el('select'); select.setAttribute('aria-label', '우리 아이 관찰 환경');
      [['parent', '가정에서 본 모습'], ['coach', '도장에서 본 모습']].forEach(([v, t]) => { const o = el('option', t); o.value = v; append(select, o); }); select.value = selectedRole;
      select.addEventListener('change', () => { selectedRole = select.value; render(); });
      append(panel, field('관찰 환경', select));
      const profile = snapshot.profiles.filter(p => p.role === selectedRole).sort((a, b) => b.date.localeCompare(a.date))[0];
      if (!profile) { append(panel, el('p', '이 환경에서의 관찰 기록은 아직 없어요. 빈 기록은 0점이 아니에요.', 'empty')); return; }
      const card = el('section', null, 'card'); append(card, el('h3', profile.date + ' 관찰 · ' + profile.domains.length + '개 영역'), el('p', '행동 관찰지표 ' + (profile.total === null ? '산출하지 않음' : format(profile.total) + ' / 100') + ' · 보상 포인트(P)와 별개', 'meta'));
      const NS = 'http://www.w3.org/2000/svg';
      function svgEl(tag, attrs, content) { const n = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, String(v))); if (content !== undefined) n.textContent = content; return n; }
      const svg = svgEl('svg', { viewBox: '0 0 420 360', role: 'img', 'aria-label': profile.domains.map(d => d.name + ' ' + (d.value === null ? '관찰 없음' : format(d.value) + '점')).join(', '), class: 'chart' });
      append(svg, svgEl('title', {}, '우리 아이의 행동 관찰 모양. 다른 아이와 비교하지 않아요.'));
      const n = profile.domains.length, point = (i, value, extra) => { const a = (i * 360 / n - 90) * Math.PI / 180, r = (extra || 110) * value / 100; return [210 + Math.cos(a) * r, 175 + Math.sin(a) * r]; };
      [100, 75, 50, 25].forEach(v => append(svg, svgEl('polygon', { points: profile.domains.map((d, i) => point(i, v).join(',')).join(' '), fill: v === 100 ? '#f2f4eb' : 'none', stroke: '#cbd5c7' })));
      profile.domains.forEach((d, i) => { const p = point(i, 100), l = point(i, 100, 148); append(svg, svgEl('line', { x1: 210, y1: 175, x2: p[0], y2: p[1], stroke: '#cbd5c7' }), svgEl('text', { x: l[0], y: l[1], 'text-anchor': 'middle', 'font-size': 11 }, d.name), svgEl('text', { x: l[0], y: l[1] + 16, 'text-anchor': 'middle', 'font-size': 10 }, d.value === null ? '관찰 없음' : format(d.value))); });
      if (profile.domains.every(d => d.value !== null)) append(svg, svgEl('polygon', { points: profile.domains.map((d, i) => point(i, d.value).join(',')).join(' '), fill: '#467b5e30', stroke: '#356b4d', 'stroke-width': 2.5 }));
      profile.domains.forEach((d, i) => { if (d.value === null) return; const p = point(i, d.value); append(svg, svgEl('circle', { cx: p[0], cy: p[1], r: 4, fill: '#356b4d', stroke: 'white' })); });
      append(card, svg);
      if (profile.domains.some(d => d.value === null)) append(card, el('p', '관찰이 없는 영역은 0점으로 채우지 않았어요. 모든 영역이 있을 때만 도형을 연결해요.', 'notice'));
      profile.domains.forEach(d => {
        const row = el('div', null, 'domain-row'); append(row, el('b', d.name));
        const track = el('div', null, 'track'); track.setAttribute('aria-hidden', 'true');
        if (d.value !== null) { const fill = el('div', null, 'fill'); fill.style.width = d.value + '%'; append(track, fill); }
        append(row, track, el('span', d.value === null ? '관찰 없음' : format(d.value), d.value === null ? 'missing' : '')); append(card, row);
      });
      append(card, el('p', '관찰지표는 진단·성격 판정·서열·승급 기준이 아니에요. 아이가 시도한 장면과 필요한 도움을 이야기하는 자료예요.', 'small muted')); append(panel, card);
    }
    function guide(panel) {
      const card = el('section', null, 'card'); append(card, el('h2', '함께 알아두면 좋아요'));
      [['이 파일은 실시간 서비스가 아니에요', '내보낸 시점의 한 아이 기록만 들어 있어요. 자동 알림, 자동 새로고침, 온라인 접수는 없어요. 최신 기록은 도장에 새 암호화 파일을 요청해 직접 열어 주세요.'], ['가족은 읽고, 요청 파일만 만들어요', '이 앨범에서 포인트를 지급하거나 활동을 승인할 수 없어요. 요청 JSON 파일을 도장에 전달하면 지도자가 확인 후 별도로 승인해요.'], ['비밀번호와 열린 화면을 지켜 주세요', '암호화 파일과 비밀번호는 따로 전달하세요. 비밀번호와 복호화된 내용은 이 화면의 메모리에서만 사용하고 영구 저장하지 않아요. 사용 후 잠그거나 닫으세요. 화면 캡처·인쇄·내려받은 요청 파일은 자동 보호되지 않아요.'], ['휴대폰에서 여는 방법', 'HTML 파일 미리보기에서는 작동하지 않을 수 있어요. 최신 브라우저로 열어 주세요. WebCrypto를 제공하는 HTTPS 환경 또는 HTML 실행을 지원하는 파일 브라우저가 필요해요. 지원되지 않으면 약한 암호화로 대체하지 않아요.'], ['역할 버튼은 인증이 아니에요', '기존 v2의 학부모·지도자 화면 전환 버튼은 실제 사용자 인증이나 접근 통제가 아니에요. 이 가족 앨범에는 지도자 조작 기능과 다른 아이 기록이 없어요.']].forEach(([title, detail]) => append(card, el('h3', title), el('p', detail, 'lead')));
      if (snapshot.notice) append(card, el('h3', '도장에서 전한 안내'), el('p', snapshot.notice, 'notice preserve'));
      append(panel, card);
    }
    window.addEventListener('pagehide', () => { clearSensitive(); });
    window.addEventListener('pageshow', event => { if (event.persisted) render(); });
    render();
  }
  return Object.freeze({ encrypt, decrypt, validateSnapshot, createHTML });
});

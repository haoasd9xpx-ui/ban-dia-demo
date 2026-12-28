// Hà Nội Clay Shooting · máy chủ chạy trên Cloudflare Workers + D1
// Cùng giao thức với may-chu/server.js (api/rev, api/state), thêm đăng nhập theo từng người.
const CH = 900000;               // mỗi mảnh dữ liệu ~900 KB (D1 giới hạn ~2 MB/dòng)
const SES_DAYS = 30, KEEP_BK = 30; // giữ phiên đăng nhập 30 ngày, bản sao lưu theo ngày 30 ngày
const enc = new TextEncoder();

const pwHash = (ph, pw) => { let h = 2166136261; const t = 'bd:' + ph + ':' + pw; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) } let g = h >>> 0; for (let k = 0; k < 3; k++) { g = Math.imul(g ^ (g >>> 13), 2654435761) >>> 0 } return (h >>> 0).toString(36) + g.toString(36) };
const J = (o, st = 200, h = {}) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const today = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); // giờ Việt Nam
const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
const eqStr = (a, b) => { a = String(a); b = String(b); if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0 };

async function getMeta(env, k) { const r = await env.DB.prepare('SELECT v FROM meta WHERE k=?').bind(k).first(); return r ? r.v : null }
async function rev(env) { return +(await getMeta(env, 'rev') || 0) }
async function loadState(env) {
  const r = await env.DB.prepare('SELECT part FROM chunks ORDER BY i').all();
  const s = (r.results || []).map(x => x.part).join('');
  return s ? JSON.parse(s) : null;
}
function split(s) { const P = []; for (let i = 0; i < s.length; i += CH) P.push(s.slice(i, i + CH)); return P.length ? P : [''] }
async function saveState(env, data, nr) {
  const P = split(JSON.stringify(data)), db = env.DB;
  const st = [db.prepare('DELETE FROM chunks'), ...P.map((p, i) => db.prepare('INSERT INTO chunks(i,part) VALUES(?,?)').bind(i, p)),
    db.prepare("INSERT INTO meta(k,v) VALUES('rev',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(String(nr)),
    db.prepare("INSERT INTO meta(k,v) VALUES('ts',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(String(Date.now()))];
  // sao lưu: mỗi giờ một bản (giữ 48 giờ); bản của ngày = bản mới nhất trong ngày (giữ 30 ngày)
  const vn = new Date(Date.now() + 7 * 3600e3).toISOString(), d = vn.slice(0, 10), hk = 'h-' + vn.slice(0, 13).replace('T', ' ');
  const has = await db.prepare('SELECT 1 FROM backups WHERE d=? LIMIT 1').bind(hk).first();
  if (!has) {
    st.push(db.prepare('DELETE FROM backups WHERE d=?').bind(d));
    for (const k of [hk, d]) st.push(...P.map((p, i) => db.prepare('INSERT OR REPLACE INTO backups(d,i,part) VALUES(?,?,?)').bind(k, i, p)));
    const old = new Date(Date.now() - KEEP_BK * 864e5).toISOString().slice(0, 10), oldH = new Date(Date.now() + 7 * 3600e3 - 48 * 3600e3).toISOString().slice(0, 13).replace('T', ' ');
    st.push(db.prepare("DELETE FROM backups WHERE d<? OR (d LIKE 'kp-%' AND substr(d,4,10)<?) OR (d LIKE 'h-%' AND substr(d,3)<?)").bind(old, old, oldH));
  }
  await db.batch(st);
  if (!has) await r2Put(env, P.join(''), d);
}
// Kho sao lưu riêng R2 (nếu đã bật): bản mỗi ngày giữ 1 năm, bản mỗi tháng giữ mãi. Tách khỏi cơ sở dữ liệu D1.
const KEEP_R2 = 365;
async function r2Put(env, txt, d) {
  if (!env.BK) return;
  try {
    const first = !(await env.BK.head('ngay/' + d + '.json'));
    const meta = { httpMetadata: { contentType: 'application/json; charset=utf-8' } };
    await env.BK.put('ngay/' + d + '.json', txt, meta);
    await env.BK.put('thang/' + d.slice(0, 7) + '.json', txt, meta);
    if (first) { // mỗi ngày dọn một lần
      const old = 'ngay/' + new Date(Date.now() - KEEP_R2 * 864e5).toISOString().slice(0, 10), L = await env.BK.list({ prefix: 'ngay/', limit: 1000 });
      const del = L.objects.map(o => o.key).filter(k => k < old); if (del.length) await env.BK.delete(del);
    }
  } catch (e) { console.log('r2Put', e && e.message) }
}
async function r2List(env) {
  if (!env.BK) return null; const out = [];
  for (const pre of ['thang/', 'ngay/']) { let c; do { const L = await env.BK.list({ prefix: pre, cursor: c, limit: 1000 }); out.push(...L.objects.map(o => ({ k: o.key, sz: o.size, t: +o.uploaded }))); c = L.truncated ? L.cursor : null } while (c) }
  return out.sort((a, b) => (b.k.slice(b.k.indexOf('/')) + (b.k.startsWith('ngay') ? 'z' : '')) < (a.k.slice(a.k.indexOf('/')) + (a.k.startsWith('ngay') ? 'z' : '')) ? -1 : 1);
}
const r2Key = k => /^(ngay\/\d{4}-\d{2}-\d{2}|thang\/\d{4}-\d{2})\.json$/.test(k || '') ? k : null;
async function r2Get(env, k) { if (!env.BK || !r2Key(k)) return null; const o = await env.BK.get(k); return o ? await o.text() : null }
function cookie(req, n) { const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + n + '=([^;]+)')); return m ? decodeURIComponent(m[1]) : null }
async function who(req, env) {
  const t = cookie(req, 'hns'); if (!t) return null;
  const s = await env.DB.prepare('SELECT * FROM sessions WHERE tok=?').bind(t).first();
  if (!s || s.exp < Date.now()) return null; return s;
}
function findUser(D, ph) {
  const u = (D.staff || []).find(x => x.phone === ph); if (u) return { role: u.role === 'owner' ? 'owner' : 'staff', uid: u.id, name: u.name };
  const h = (D.coaches || []).find(x => x.phone && x.phone === ph); if (h) return h.on === false ? { off: 1 } : { role: 'coach', uid: h.id, name: h.name };
  const c = (D.cus || []).find(x => x.phone === ph && x.id !== 'walkin'); if (c) return { role: 'customer', uid: c.id, name: c.name };
  return null;
}
// App không lưu CCCD: xóa nếu còn sót trong dữ liệu cũ.
const noId = A => Array.isArray(A) ? A.map(c => { if (c && c.cccd !== undefined) { const { cccd, ...r } = c; return r } return c }) : A;
// Gửi về máy: mật khẩu (đã băm) chỉ gửi của chính người đó.
function redact(D, s) {
  if (!D) return D; if (s.role === 'customer') return custView(D, s); const o = { ...D }, pw = {};
  for (const [ph, P] of Object.entries(D.pw || {})) pw[ph] = ph === s.phone ? P : { tmp: !!(P && P.tmp), set: 1 };
  o.pw = pw;
  o.cus = noId(D.cus);
  return o;
}
// Nhận từ máy: giữ mật khẩu của máy chủ nếu bản gửi lên không có mã băm; bỏ CCCD nếu còn sót;
// không phải quản lý thì không đổi được nhân viên, mật khẩu người khác, chế độ dùng thật, không xóa được khách.
function guard(srv, inc, s) {
  const o = { ...inc, cus: noId(inc.cus) }; if (!srv) return o;
  const pw = { ...(srv.pw || {}) };
  for (const [ph, P] of Object.entries(inc.pw || {})) { if (!P || !P.h) continue; if (s.role !== 'owner' && ph !== s.phone) continue; pw[ph] = P }
  o.pw = pw;
  o.cus = noId(inc.cus);
  if (s.role !== 'owner') {
    o.staff = srv.staff; o.cfg = { ...(inc.cfg || {}), real: (srv.cfg || {}).real };
    if (srv.einv || inc.einv) o.einv = srv.einv;
    { const sb = (srv.cfg || {}).bank; if (sb) o.cfg.bank = sb; else delete o.cfg.bank } // chỉ quản lý đổi tài khoản nhận tiền // chỉ quản lý sửa cài đặt hóa đơn điện tử
    const ids = new Set((o.cus || []).map(c => c.id)); o.cus = noId([...(o.cus || []), ...(srv.cus || []).filter(c => !ids.has(c.id))]);
  }
  return o;
}

// ===== KHÁCH HÀNG: chỉ thấy dữ liệu của chính mình, chỉ được làm một số việc =====
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
function custView(D, s) {
  if (!D) return D; const me = s.uid, own = x => x && x.cus === me, o = {};
  for (const [k, v] of Object.entries(D)) o[k] = Array.isArray(v) ? [] : (v && typeof v === 'object') ? {} : v;
  for (const k of ['pk', 'guns', 'tiers', 'icats', 'types', 'albums', 'codes']) if (D[k] !== undefined) o[k] = D[k];
  for (const k of ['cfg', 'org']) if (D[k]) o[k] = D[k];
  o.items = (D.items || []).map(({ cost, ...r }) => r);
  o.coaches = (D.coaches || []).map(({ phone, cut, ...r }) => r);
  o.staff = (D.staff || []).map(x => ({ id: x.id, name: x.name, role: x.role }));
  o.cus = noId((D.cus || []).filter(c => c.id === me || c.id === 'walkin'));
  const B = D.buys || [], stub = [];
  o.books = (D.books || []).map(b => { if (own(b)) return b; let h = ''; const hb = b.hire && B.find(y => y.id === b.hire); if (hb && hb.coach) { h = 'x' + b.id; stub.push({ id: h, kind: 'hlv', cus: 'x', coach: hb.coach, k: 0, used: 0, n: 0, total: 0, ts: 0 }) } return { id: b.id, cus: 'x', date: b.date, time: b.time, status: b.status, hire: h } });
  o.buys = [...B.filter(own), ...stub];
  o.ses = (D.ses || []).filter(own);
  o.pend = (D.pend || []).filter(own);
  o.gifts = (D.gifts || []).filter(g => g.buyer === me || (g.used && g.used.cus === me));
  const ph = s.phone; o.pw = D.pw && D.pw[ph] ? { [ph]: D.pw[ph] } : {};
  return o;
}
function custMerge(srv, inc, s) {
  const me = s.uid, o = { ...srv }, mine = x => x && x.cus === me, date = v => /^\d{4}-\d{2}-\d{2}$/.test(v), time = v => /^\d{1,2}:\d{2}$/.test(v);
  const IB = (inc.books || []).filter(mine), SB = srv.books || [];
  o.books = SB.map(x => { if (!mine(x)) return x; const y = IB.find(z => z.id === x.id); return y && y.status === 'cancel' && x.status === 'booked' ? { ...x, status: 'cancel', cts: Date.now() } : x });
  let nb = 0; for (const y of IB) if (!SB.some(x => x.id === y.id) && date(y.date) && time(y.time) && nb++ < 30) {
    const hire = y.hire && (srv.buys || []).some(b => b.id === y.hire && b.cus === me && b.kind === 'hlv') ? y.hire : '';
    o.books.push({ id: str(y.id, 40), cus: me, date: y.date, time: y.time, hire, note: str(y.note, 200), status: 'booked', ts: Date.now() });
  }
  const IP = (inc.pend || []).filter(mine), SP = srv.pend || [];
  o.pend = SP.filter(x => !mine(x) || IP.some(y => y.id === x.id));
  for (const y of IP) if (!SP.some(x => x.id === y.id) && o.pend.filter(mine).length < 10 && ((y.k === 'paid' && y.buy && y.pay && typeof y.buy === 'object') || (y.k === 'hPaid' && y.hire && y.hpay && typeof y.hire === 'object')))
    o.pend.push({ id: str(y.id, 40), k: y.k, cus: me, buy: y.buy || null, pay: y.pay || null, hire: y.hire || null, hpay: y.hpay || null, total: Math.max(0, +y.total || 0), ref: str(y.ref, 40), ts: Date.now() });
  const IS = inc.ses || [], c5 = v => Math.min(5, Math.max(1, Math.round(+v || 0)));
  o.ses = (srv.ses || []).map(x => { if (!mine(x) || x.rate) return x; const y = IS.find(z => z.id === x.id); return y && y.rate && y.rate.v ? { ...x, rate: { v: c5(y.rate.v), ...(y.rate.h ? { h: c5(y.rate.h) } : {}), cm: str(y.rate.cm, 1000), ts: Date.now() } } : x });
  const ic = (inc.cus || []).find(c => c && c.id === me);
  o.cus = (srv.cus || []).map(x => { if (x.id !== me || !ic) return x; const r = { ...x }; for (const k of ['name', 'dob', 'addr', 'lang']) if (k in ic) r[k] = str(ic[k], 200); if ('consent' in ic) r.consent = !!ic.consent; if (!ic.pinTmp) delete r.pinTmp; return r });
  const P = (inc.pw || {})[s.phone]; if (P && P.h && (!srv.pw || !srv.pw[s.phone] || srv.pw[s.phone].h !== P.h)) o.pw = { ...(srv.pw || {}), [s.phone]: { h: str(P.h, 40), tmp: false, fail: 0, lock: 0 } };
  return o;
}

// ===== HÓA ĐƠN ĐIỆN TỬ VIETTEL S-INVOICE =====
// Tài khoản API chỉ nằm ở bảng meta (khóa einv_sec), không nằm trong dữ liệu app, không gửi về máy nào.
const setMeta = (env, k, v) => env.DB.prepare('INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v').bind(k, v).run();
const evBase = (u, env) => { try { if (env && env.EINV_TEST_BASE && u === env.EINV_TEST_BASE) return u; const x = new URL(u || 'https://api-vinvoice.viettel.vn'); return x.protocol === 'https:' && /(^|\.)viettel\.vn$/.test(x.hostname) ? x.origin : null } catch (e) { return null } };
async function evLogin(env, base) {
  const sec = JSON.parse(await getMeta(env, 'einv_sec') || 'null'); if (!sec) throw new Error('Chưa nhập tài khoản API Viettel (Quản lý → Hóa đơn điện tử).');
  const r = await fetch(base + '/auth/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username: sec.user, password: sec.pass }) });
  const j = await r.json().catch(() => null); if (!r.ok || !j || !j.access_token) throw new Error('Viettel từ chối đăng nhập API' + (j && (j.message || j.error_description || j.description) ? ': ' + (j.message || j.error_description || j.description) : ' (kiểm tra tên đăng nhập, mật khẩu, quyền API).'));
  return j.access_token;
}
async function evCall(base, tok, path, body) {
  const r = await fetch(base + '/services/einvoiceapplication/api/InvoiceAPI/' + path, { method: 'POST', headers: { 'content-type': 'application/json', cookie: 'access_token=' + tok, authorization: 'Bearer ' + tok }, body: JSON.stringify(body) });
  const t = await r.text(); let j = null; try { j = JSON.parse(t) } catch (e) { }
  if (!r.ok || !j || j.errorCode) throw new Error('Viettel báo lỗi' + (j && (j.description || j.errorCode || j.message) ? ': ' + [j.errorCode, j.description || j.message].filter(Boolean).join(' – ') : ' (HTTP ' + r.status + ')'));
  return j;
}
async function einv(env, req, p, s) {
  const isO = s.role === 'owner', isS = isO || s.role === 'staff';
  if (p === '/api/einv/status' && isS) { const sec = JSON.parse(await getMeta(env, 'einv_sec') || 'null'); return J({ has: !!sec, user: isO && sec ? sec.user : '' }) }
  if (req.method !== 'POST') return J({ err: 'Sai phương thức' }, 405);
  const b = await req.json().catch(() => ({})), D = await loadState(env), C = (D && D.einv) || {};
  if (p === '/api/einv/setup' && isO) { const user = String(b.user || '').trim().slice(0, 100), pass = String(b.pass || '').slice(0, 200); if (!user || !pass) return J({ err: 'Thiếu tên đăng nhập hoặc mật khẩu' }, 400); await setMeta(env, 'einv_sec', JSON.stringify({ user, pass, ts: Date.now() })); return J({ ok: 1 }) }
  const base = evBase(C.url, env); if (!base) return J({ err: 'Địa chỉ API phải là https://…viettel.vn' }, 400);
  try {
    if (p === '/api/einv/test' && isO) { await evLogin(env, base); return J({ ok: 1 }) }
    if (p === '/api/einv/pdf' && isS) {
      const tok = await evLogin(env, base), j = await evCall(base, tok, 'InvoiceUtilsWS/getInvoiceRepresentationFile', { supplierTaxCode: C.mst, invoiceNo: String(b.no || ''), templateCode: String(b.tpl || C.tpl), transactionUuid: String(b.uuid || ''), fileType: 'PDF' });
      if (!j.fileToBytes) return J({ err: 'Viettel không trả file PDF' }, 502);
      const bin = Uint8Array.from(atob(j.fileToBytes), c => c.charCodeAt(0));
      return new Response(bin, { headers: { 'content-type': 'application/pdf', 'content-disposition': 'attachment; filename="' + String(j.fileName || 'hoa-don.pdf').replace(/[^\w.-]/g, '_') + '"', 'cache-control': 'no-store' } });
    }
    if (p === '/api/einv/send' && isS) {
      if (!C.on) return J({ err: 'Chưa bật hóa đơn điện tử' }, 400); if (!C.mst || !C.tpl || !C.ser) return J({ err: 'Thiếu mã số thuế, mẫu số hoặc ký hiệu' }, 400);
      const [ts, cu] = String(b.key || '').split('|'), B = (D.buys || []).filter(x => String(x.ts) === ts && x.cus === cu); if (!B.length) return J({ err: 'Không thấy phiếu thu này trên máy chủ (đợi đồng bộ vài giây rồi thử lại)' }, 404);
      const done = B.find(x => x.einv && !x.einv.draft && !x.einv.sim); if (done) return J({ err: 'Phiếu này đã xuất hóa đơn số ' + done.einv.no }, 409);
      const pl = b.payload || {}, g = pl.generalInvoiceInfo || {}, sm = pl.summarizeInfo || {}, tot = B.reduce((a, x) => a + (+x.total > 0 ? +x.total : 0), 0);
      if (!/^[0-9a-f-]{36}$/.test(g.transactionUuid || '')) return J({ err: 'Mã giao dịch sai' }, 400);
      if (g.templateCode !== C.tpl || g.invoiceSeries !== C.ser) return J({ err: 'Mẫu số/ký hiệu không khớp cài đặt' }, 400);
      if (Math.round(+sm.totalAmountWithTax) !== tot || !Array.isArray(pl.itemInfo) || !pl.itemInfo.length) return J({ err: 'Số tiền hóa đơn không khớp phiếu thu (' + tot + ' đ)' }, 400);
      const mk = 'einv:' + g.transactionUuid, old = JSON.parse(await getMeta(env, mk) || 'null'); if (old && !old.draft) return J({ ok: 1, result: old.result, again: 1 });
      const draft = C.mode !== 'ph', tok = await evLogin(env, base);
      const j = await evCall(base, tok, 'InvoiceWS/' + (draft ? 'createOrUpdateInvoiceDraft/' : 'createInvoice/') + encodeURIComponent(C.mst), pl);
      const result = j.result || {}; await setMeta(env, mk, JSON.stringify({ draft, result, ts: Date.now(), by: s.uid, key: b.key, total: tot }));
      return J({ ok: 1, result });
    }
  } catch (e) { return J({ err: String(e && e.message || e).slice(0, 400) }, 502) }
  return J({ err: 'Không có quyền' }, 403);
}
function shrink(srv, inc) {
  if (!srv) return '';
  const N = { cus: 'khách hàng', buys: 'giao dịch bán', ses: 'lượt bắn', moves: 'phiếu kho', staff: 'nhân viên', cash: 'phiếu sổ quỹ' };
  for (const [k, n] of Object.entries(N)) { const a = Array.isArray(srv[k]) ? srv[k].length : 0, b = Array.isArray(inc[k]) ? inc[k].length : 0; if (a >= 10 && b < a * 0.7) return `Lần lưu này làm mất ${a - b}/${a} ${n}. Máy chủ đã chặn để tránh mất dữ liệu.` }
  if (srv.cfg && srv.cfg.real && !(inc.cfg && inc.cfg.real)) return 'Lần lưu này đưa app về dữ liệu mẫu. Máy chủ đã chặn.';
  return '';
}
// ai bị xóa khỏi danh sách hoặc bị đổi mật khẩu thì phải đăng nhập lại
async function dropStale(env, prev, next, keep) {
  const r = await env.DB.prepare('SELECT tok, phone, role FROM sessions').all(), del = [];
  for (const x of r.results || []) { if (x.tok === keep) continue; const u = findUser(next, x.phone), a = ((prev && prev.pw) || {})[x.phone], b = (next.pw || {})[x.phone];
    if (!u || u.off || (u.role === 'owner') !== (x.role === 'owner') || (a && b && a.h !== b.h)) del.push(env.DB.prepare('DELETE FROM sessions WHERE tok=?').bind(x.tok)) }
  if (del.length) await env.DB.batch(del);
}
// Dữ liệu phải đúng khuôn của app (có danh sách khách, giao dịch, lượt bắn, nhân viên và một quản lý có mật khẩu).
function badShape(D) {
  if (!D || typeof D !== 'object' || Array.isArray(D)) return 'Dữ liệu không đúng định dạng.';
  for (const k of ['cus', 'buys', 'ses', 'staff']) if (!Array.isArray(D[k])) return 'Dữ liệu thiếu phần ' + k + '.';
  const ow = D.staff.find(x => x && x.role === 'owner');
  if (!ow || !ow.phone) return 'Dữ liệu không có tài khoản quản lý.';
  if (!D.pw || !D.pw[ow.phone] || !D.pw[ow.phone].h) return 'Tài khoản quản lý trong dữ liệu không có mật khẩu.';
  return '';
}
// bản đã cài từ trước: tự thêm cột/bảng mới (chạy một lần mỗi lần Cloudflare khởi động worker)
let migrated = false;
async function migrate(env) {
  if (migrated) return; migrated = true;
  for (const q of ['ALTER TABLE sessions ADD COLUMN at INTEGER', 'ALTER TABLE sessions ADD COLUMN ip TEXT', 'ALTER TABLE sessions ADD COLUMN ua TEXT']) await env.DB.prepare(q).run().catch(() => {});
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS logins (ts INTEGER, phone TEXT, ok INTEGER, why TEXT, ip TEXT, ua TEXT)').run().catch(() => {});
}
const sid = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(t)))].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('');
const logIn = (env, req, ph, ok, why) => env.DB.prepare('INSERT INTO logins(ts,phone,ok,why,ip,ua) VALUES(?,?,?,?,?,?)').bind(Date.now(), ph || '', ok ? 1 : 0, why || '', req.headers.get('cf-connecting-ip') || '', String(req.headers.get('user-agent') || '').slice(0, 120)).run().catch(() => {});
async function tooMany(env, ip) {
  const t = Date.now() - 10 * 60e3, a = await env.DB.prepare('SELECT COUNT(*) n FROM fails WHERE ip=? AND ts>?').bind(ip, t).first(), g = await env.DB.prepare('SELECT COUNT(*) n FROM fails WHERE ts>?').bind(t).first();
  return (a && a.n >= 8) || (g && g.n >= 60);
}
// Mỗi vai trò một đường link riêng: /quanly, /nhanvien, /hlv (cùng một app, cùng dữ liệu)
const PORTAL = { '/quanly': 'owner', '/nhanvien': 'staff', '/hlv': 'coach', '/khach': 'customer' };
const goOf = role => role === 'owner' ? '/quanly' : role === 'coach' ? '/hlv' : role === 'customer' ? '/khach' : '/nhanvien';
const page = (env, req, p) => env.ASSETS.fetch(new Request(new URL(p, req.url), req));

export default {
  async fetch(req, env) {
    const url = new URL(req.url), ip = req.headers.get('cf-connecting-ip') || 'x';
    let p = url.pathname;
    if (/^\/(quanly|nhanvien|hlv|khach)\/+$/i.test(p) || /^\/(QuanLy|NhanVien|HLV|Quanly|Nhanvien|Hlv|Khach)$/.test(p)) return Response.redirect(url.origin + p.toLowerCase().replace(/\/+$/, '') + url.search, 301);
    if (p.startsWith('/api/')) await migrate(env);
    const sec = { 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin', 'x-content-type-options': 'nosniff' };

    if (p === '/api/login' && req.method === 'POST') {
      if (await tooMany(env, ip)) return J({ err: 'Nhập sai nhiều lần. Đợi 10 phút rồi thử lại.' }, 429);
      const b = await req.json().catch(() => ({})), ph = String(b.phone || '').replace(/\D/g, ''), pw = String(b.pw || '');
      const D = await loadState(env);
      const fail = async m => { await env.DB.prepare('INSERT INTO fails(ip,ts) VALUES(?,?)').bind(ip, Date.now()).run(); await logIn(env, req, ph, 0, D ? 'sai mật khẩu' : 'sai mã cài đặt'); return J({ err: m }, 401) };
      let s;
      if (!D) { // chưa có dữ liệu: cài đặt lần đầu bằng mã cài đặt
        if (!env.SETUP_CODE || !eqStr(String(b.setup || '').trim(), env.SETUP_CODE)) return fail('Máy chủ chưa có dữ liệu. Nhập đúng mã cài đặt để bắt đầu.');
        s = { phone: ph || 'setup', role: 'owner', uid: 'setup' };
      } else {
        const u = findUser(D, ph), P = (D.pw || {})[ph];
        if (!u || !P || !eqStr(P.h, pwHash(ph, pw))) return fail('Sai số điện thoại hoặc mật khẩu.');
        if (u.off) { await logIn(env, req, ph, 0, 'tài khoản khóa'); return J({ err: 'Tài khoản đang tạm khóa, liên hệ quản lý.' }, 403) }
        s = { phone: ph, role: u.role, uid: u.uid };
      }
      const tok = rnd(24), exp = Date.now() + SES_DAYS * 864e5;
      await env.DB.batch([env.DB.prepare('INSERT INTO sessions(tok,phone,role,uid,exp,at,ip,ua) VALUES(?,?,?,?,?,?,?,?)').bind(tok, s.phone, s.role, s.uid, exp, Date.now(), ip, String(req.headers.get('user-agent') || '').slice(0, 160)), env.DB.prepare('DELETE FROM sessions WHERE exp<?').bind(Date.now()), env.DB.prepare('DELETE FROM logins WHERE ts<?').bind(Date.now() - 90 * 864e5)]);
      await logIn(env, req, s.phone, 1);
      return J({ ok: 1, go: goOf(s.role) }, 200, { 'set-cookie': `hns=${tok}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SES_DAYS * 86400}` });
    }
    if (p === '/api/register' && req.method === 'POST') { // khách tự đăng ký
      const t = Date.now() - 3600e3, a = await env.DB.prepare("SELECT COUNT(*) n FROM logins WHERE why='đăng ký' AND ip=? AND ts>?").bind(ip, t).first(), g = await env.DB.prepare("SELECT COUNT(*) n FROM logins WHERE why='đăng ký' AND ts>?").bind(t).first();
      if ((a && a.n >= 5) || (g && g.n >= 60)) return J({ err: 'Đăng ký quá nhiều lần. Thử lại sau 1 giờ hoặc đăng ký tại quầy.' }, 429);
      const b = await req.json().catch(() => ({})), ph = String(b.phone || '').replace(/\D/g, ''), name = str(b.name, 80).trim(), pw = String(b.pw || ''), dob = /^\d{4}-\d{2}-\d{2}$/.test(b.dob || '') ? b.dob : '';
      if (!name) return J({ err: 'Nhập họ tên.' }, 400); if (ph.length < 9 || ph.length > 11) return J({ err: 'Số điện thoại chưa đúng.' }, 400);
      if (!dob || dob > today()) return J({ err: 'Nhập ngày tháng năm sinh.' }, 400); if (pw.length < 6) return J({ err: 'Mật khẩu ít nhất 6 ký tự.' }, 400);
      const n = await rev(env), D = n ? await loadState(env) : null; if (!D || !(D.cfg && D.cfg.real)) return J({ err: 'Trường chưa mở đăng ký online.' }, 400);
      if (findUser(D, ph)) return J({ err: 'Số này đã có tài khoản. Quên mật khẩu thì ra quầy để được cấp lại.' }, 409);
      const c = { id: 'c' + rnd(5), name, phone: ph, dob, unverified: true, mt: 'le', reg: Date.now(), tok: rnd(4) };
      D.cus = [...(D.cus || []), c]; D.pw = { ...(D.pw || {}), [ph]: { h: pwHash(ph, pw), tmp: false, fail: 0, lock: 0 } };
      await saveState(env, D, n + 1); await logIn(env, req, ph, 1, 'đăng ký');
      const tok = rnd(24); await env.DB.prepare('INSERT INTO sessions(tok,phone,role,uid,exp,at,ip,ua) VALUES(?,?,?,?,?,?,?,?)').bind(tok, ph, 'customer', c.id, Date.now() + SES_DAYS * 864e5, Date.now(), ip, String(req.headers.get('user-agent') || '').slice(0, 160)).run();
      return J({ ok: 1, go: '/khach' }, 200, { 'set-cookie': `hns=${tok}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SES_DAYS * 86400}` });
    }
    if (p === '/api/logout') { const t = cookie(req, 'hns'); if (t) await env.DB.prepare('DELETE FROM sessions WHERE tok=?').bind(t).run(); return J({ ok: 1 }, 200, { 'set-cookie': 'hns=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' }) }
    if (p === '/api/setup') { const n = await rev(env); return J({ empty: n === 0 }) }

    const s = await who(req, env);
    if (!s) {
      if (p.startsWith('/api/')) return J({ err: 'Chưa đăng nhập' }, 401);
      if (/\.(png|svg|ico|webmanifest)$/.test(p)) return env.ASSETS.fetch(req);
      return page(env, req, '/dang-nhap');
    }
    if (PORTAL[p] || p === '/') { // đã đăng nhập: vào đúng link của mình
      const go = goOf(s.role);
      if (p !== go) return Response.redirect(url.origin + go + url.search, 302);
      p = '/'; req = new Request(new URL('/', req.url), req);
    }
    if (p === '/api/me') { const D = await loadState(env), u = D && findUser(D, s.phone); return J({ phone: s.phone, role: s.role, uid: u && !u.off ? u.uid : s.uid, name: u && u.name || '', setup: s.uid === 'setup' }) }
    if (p === '/api/rev') return J({ rev: await rev(env) });
    if (p.startsWith('/api/einv/')) return einv(env, req, p, s);
    if (p === '/api/redeem' && req.method === 'POST' && s.role === 'customer') { // khách đổi thẻ quà tặng
      if (await tooMany(env, ip)) return J({ err: 'Nhập sai nhiều lần. Đợi 10 phút rồi thử lại.' }, 429);
      const b = await req.json().catch(() => ({})), k = String(b.code || '').toUpperCase().replace(/^HNGC:/, '').replace(/[^A-Z0-9]/g, '');
      const n = await rev(env), D = await loadState(env); if (!D || !k) return J({ err: 'Mã thẻ quà tặng không đúng' }, 400);
      const g = (D.gifts || []).find(x => x.code.replace(/-/g, '') === k || x.code.replace(/-/g, '') === 'QT' + k);
      if (!g) { await env.DB.prepare('INSERT INTO fails(ip,ts) VALUES(?,?)').bind(ip, Date.now()).run(); return J({ err: 'Mã thẻ quà tặng không đúng' }, 404) }
      if (g.used) return J({ err: 'Thẻ ' + g.code + ' đã được đổi' }, 409); if (g.exp < Date.now()) return J({ err: 'Thẻ ' + g.code + ' đã hết hạn' }, 409);
      const ts = Date.now(); g.used = { cus: s.uid, ts, by: '' };
      D.buys = [...(D.buys || []), { id: 'r' + rnd(6), cus: s.uid, giftR: g.code, n: g.n, nd: g.nd, qty: 1, gun: '', guns: [], coach: 'h0', base: 0, total: 0, ch: 'online', pay: 'Thẻ quà tặng', ts, staff: '' }];
      await saveState(env, D, n + 1); return J({ ok: 1, n: g.n, nd: g.nd, code: g.code, rev: n + 1, data: custView(D, s) });
    }
    if (p === '/api/info') return J({ remote: true, self: false, cf: true, url: url.origin });
    if (p === '/api/state' && req.method === 'GET') { const n = await rev(env), D = n ? await loadState(env) : null; return J({ hncs: 1, cf: 1, rev: n, data: redact(D, s) }) }
    if (p === '/api/state' && req.method === 'PUT') {
      const b = await req.json().catch(() => null); if (!b || !b.data || typeof b.data !== 'object') return J({ err: 'Dữ liệu sai' }, 400);
      const n = await rev(env);
      if (s.role === 'customer') { // khách: chỉ ghép thay đổi của chính mình vào bản trên máy chủ
        if (!n) return J({ err: 'Chưa cài đặt' }, 400);
        const srv = await loadState(env), data = custMerge(srv, b.data, s);
        if (JSON.stringify(data) !== JSON.stringify(srv)) { await saveState(env, data, n + 1); return J({ rev: n + 1, data: custView(data, s) }) }
        return J({ rev: n, data: custView(srv, s) });
      }
      if (!n && !(b.data.cfg && b.data.cfg.real)) return J({ err: 'Chưa cài đặt' }, 400);
      if (n && b.base !== n) { const D = await loadState(env); return J({ rev: n, data: redact(D, s) }, 409) }
      const srv = n ? await loadState(env) : null, data = guard(srv, b.data, s), why = shrink(srv, data), bad = badShape(data);
      if (bad) return J({ err: bad + ' Máy chủ không lưu.' }, 400);
      if (why) return J({ err: why, rev: n, data: redact(srv, s) }, 423);
      await saveState(env, data, n + 1);
      if (s.uid !== 'setup') await dropStale(env, srv, data, s.tok);
      if (s.uid === 'setup' && data.cfg && data.cfg.real) { // cài xong: phiên cài đặt thành phiên của quản lý
        const u = findUser(data, s.phone) || (data.staff || []).filter(x => x.role === 'owner').map(x => ({ uid: x.id, phone: x.phone }))[0];
        if (u) await env.DB.prepare('UPDATE sessions SET uid=?, phone=COALESCE(?,phone) WHERE tok=?').bind(u.uid, u.phone || null, cookie(req, 'hns')).run();
      }
      return J({ rev: n + 1 });
    }
    if (p === '/api/sessions' && s.role === 'owner') {
      const D = await loadState(env), r = await env.DB.prepare('SELECT * FROM sessions WHERE exp>? ORDER BY at DESC').bind(Date.now()).all(), lg = await env.DB.prepare('SELECT * FROM logins ORDER BY ts DESC LIMIT 60').all();
      const list = await Promise.all((r.results || []).map(async x => { const u = findUser(D, x.phone); return { id: await sid(x.tok), me: x.tok === s.tok, phone: x.phone, name: u && u.name || x.phone, role: x.role, at: x.at, last: x.at, ip: x.ip, ua: x.ua } }));
      return J({ list, log: lg.results || [] });
    }
    if (p === '/api/revoke' && req.method === 'POST' && s.role === 'owner') {
      const b = await req.json().catch(() => ({})), r = await env.DB.prepare('SELECT tok FROM sessions').all(), del = [];
      for (const x of r.results || []) if (x.tok !== s.tok && (b.all || (await sid(x.tok)) === b.id)) del.push(env.DB.prepare('DELETE FROM sessions WHERE tok=?').bind(x.tok));
      if (del.length) await env.DB.batch(del); return J({ ok: 1, n: del.length });
    }
    if (p === '/api/restore' && req.method === 'POST' && s.role === 'owner') {
      const b = await req.json().catch(() => ({}));
      let data = b.data && typeof b.data === 'object' ? b.data : null;   // khôi phục từ file trên máy
      if (!data && b.r) { const t = await r2Get(env, String(b.r)); if (!t) return J({ err: 'Không có bản sao lưu này trong kho R2' }, 404); data = JSON.parse(t) }
      if (!data) { const r = await env.DB.prepare('SELECT part FROM backups WHERE d=? ORDER BY i').bind(String(b.d || '')).all(), txt = (r.results || []).map(x => x.part).join(''); if (!txt) return J({ err: 'Không có bản sao lưu này' }, 404); data = JSON.parse(txt) }
      delete data.me; data.cus = noId(data.cus);
      const bad = badShape(data); if (bad) return J({ err: bad }, 400);
      const n = await rev(env), prev = await loadState(env);
      if (prev) { const P = split(JSON.stringify(prev)), k = 'kp-' + new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 16).replace('T', ' '); await env.DB.batch(P.map((x, i) => env.DB.prepare('INSERT OR REPLACE INTO backups(d,i,part) VALUES(?,?,?)').bind(k, i, x))) }
      await saveState(env, data, n + 1); await dropStale(env, prev, data, s.tok); return J({ ok: 1, rev: n + 1 });
    }
    if (p === '/api/backups' && s.role === 'owner') { const r = await env.DB.prepare('SELECT d, SUM(LENGTH(part)) sz FROM backups GROUP BY d').all(), k = x => x.d.replace(/^(h|kp)-/, '') + (x.d.length === 10 ? ' 99' : ''); return J({ list: (r.results || []).sort((a, b) => k(b) < k(a) ? -1 : 1), lastDl: +(await getMeta(env, 'lastDl') || 0), r2on: !!env.BK, r2: await r2List(env).catch(() => []) }) }
    if (p === '/api/backup' && s.role === 'owner') {
      const d = url.searchParams.get('d'), rk = url.searchParams.get('r'); let txt;
      if (rk) txt = await r2Get(env, rk);
      else if (d) { const r = await env.DB.prepare('SELECT part FROM backups WHERE d=? ORDER BY i').bind(d).all(); txt = (r.results || []).map(x => x.part).join('') }
      else txt = JSON.stringify(await loadState(env));
      if (!txt) return J({ err: 'Không có bản sao lưu' }, 404);
      await env.DB.prepare("INSERT INTO meta(k,v) VALUES('lastDl',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v").bind(String(Date.now())).run().catch(() => {});
      return new Response(txt, { headers: { 'content-type': 'application/json; charset=utf-8', 'content-disposition': `attachment; filename="hnclay-${rk ? rk.replace(/^\w+\/|\.json$/g, '') : d || today()}.json"`, 'cache-control': 'no-store' } });
    }
    if (p.startsWith('/api/')) return J({ err: 'Không có quyền' }, 403);
    if (p === '/dang-nhap.html' || p === '/dang-nhap') return Response.redirect(url.origin + '/', 302);
    const r = await env.ASSETS.fetch(req), h = new Headers(r.headers); for (const [k, v] of Object.entries(sec)) h.set(k, v); h.set('cache-control', 'no-cache');
    return new Response(r.body, { status: r.status, headers: h });
  }
};

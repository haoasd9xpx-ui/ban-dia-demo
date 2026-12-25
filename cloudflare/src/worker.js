// Hà Nội Clay Shooting · máy chủ chạy trên Cloudflare Workers + D1
// Cùng giao thức với may-chu/server.js (api/rev, api/state), thêm đăng nhập theo từng người.
const CH = 900000;               // mỗi mảnh dữ liệu ~900 KB (D1 giới hạn ~2 MB/dòng)
const SES_DAYS = 30, KEEP_BK = 30;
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
  const d = today(), has = await db.prepare('SELECT 1 FROM backups WHERE d=? LIMIT 1').bind(d).first();
  if (!has) { st.push(...P.map((p, i) => db.prepare('INSERT OR REPLACE INTO backups(d,i,part) VALUES(?,?,?)').bind(d, i, p)));
    const old = new Date(Date.now() - KEEP_BK * 864e5).toISOString().slice(0, 10); st.push(db.prepare('DELETE FROM backups WHERE d<?').bind(old)) }
  await db.batch(st);
}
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
// Người không phải quản lý: không nhận mật khẩu (đã băm) của người khác.
function redact(D, s) { if (!D || s.role === 'owner') return D; const o = { ...D }, pw = {}; if (D.pw && D.pw[s.phone]) pw[s.phone] = D.pw[s.phone]; o.pw = pw; return o }
// Người không phải quản lý: không được đổi danh sách nhân viên, phân quyền, mật khẩu của người khác.
function guard(srv, inc, s) {
  if (s.role === 'owner' || !srv) return inc;
  const o = { ...inc }; o.staff = srv.staff; const pw = { ...(srv.pw || {}) };
  if (inc.pw && inc.pw[s.phone]) pw[s.phone] = inc.pw[s.phone]; o.pw = pw;
  o.cfg = { ...(inc.cfg || {}), real: (srv.cfg || {}).real }; return o;
}
async function tooMany(env, ip) {
  const t = Date.now() - 10 * 60e3, a = await env.DB.prepare('SELECT COUNT(*) n FROM fails WHERE ip=? AND ts>?').bind(ip, t).first(), g = await env.DB.prepare('SELECT COUNT(*) n FROM fails WHERE ts>?').bind(t).first();
  return (a && a.n >= 8) || (g && g.n >= 60);
}
const page = (env, req, p) => env.ASSETS.fetch(new Request(new URL(p, req.url), req));

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname, ip = req.headers.get('cf-connecting-ip') || 'x';
    const sec = { 'x-frame-options': 'DENY', 'referrer-policy': 'same-origin', 'x-content-type-options': 'nosniff' };

    if (p === '/api/login' && req.method === 'POST') {
      if (await tooMany(env, ip)) return J({ err: 'Nhập sai nhiều lần. Đợi 10 phút rồi thử lại.' }, 429);
      const b = await req.json().catch(() => ({})), ph = String(b.phone || '').replace(/\D/g, ''), pw = String(b.pw || '');
      const D = await loadState(env);
      const fail = async m => { await env.DB.prepare('INSERT INTO fails(ip,ts) VALUES(?,?)').bind(ip, Date.now()).run(); return J({ err: m }, 401) };
      let s;
      if (!D) { // chưa có dữ liệu: cài đặt lần đầu bằng mã cài đặt
        if (!env.SETUP_CODE || !eqStr(String(b.setup || '').trim(), env.SETUP_CODE)) return fail('Máy chủ chưa có dữ liệu. Nhập đúng mã cài đặt để bắt đầu.');
        s = { phone: ph || 'setup', role: 'owner', uid: 'setup' };
      } else {
        const u = findUser(D, ph), P = (D.pw || {})[ph];
        if (!u || !P || !eqStr(P.h, pwHash(ph, pw))) return fail('Sai số điện thoại hoặc mật khẩu.');
        if (u.off) return J({ err: 'Tài khoản đang tạm khóa, liên hệ quản lý.' }, 403);
        if (u.role === 'customer') return J({ err: 'Bản này dành cho quản lý, nhân viên và HLV. Khách hàng xem ví tại quầy.' }, 403);
        s = { phone: ph, role: u.role, uid: u.uid };
      }
      const tok = rnd(24), exp = Date.now() + SES_DAYS * 864e5;
      await env.DB.batch([env.DB.prepare('INSERT INTO sessions(tok,phone,role,uid,exp) VALUES(?,?,?,?,?)').bind(tok, s.phone, s.role, s.uid, exp), env.DB.prepare('DELETE FROM sessions WHERE exp<?').bind(Date.now())]);
      return J({ ok: 1 }, 200, { 'set-cookie': `hns=${tok}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SES_DAYS * 86400}` });
    }
    if (p === '/api/logout') { const t = cookie(req, 'hns'); if (t) await env.DB.prepare('DELETE FROM sessions WHERE tok=?').bind(t).run(); return J({ ok: 1 }, 200, { 'set-cookie': 'hns=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' }) }
    if (p === '/api/setup') { const n = await rev(env); return J({ empty: n === 0 }) }

    const s = await who(req, env);
    if (!s) {
      if (p.startsWith('/api/')) return J({ err: 'Chưa đăng nhập' }, 401);
      if (/\.(png|svg|ico|webmanifest)$/.test(p)) return env.ASSETS.fetch(req);
      return page(env, req, '/dang-nhap');
    }
    if (p === '/api/me') { const D = await loadState(env), u = D && findUser(D, s.phone); return J({ phone: s.phone, role: s.role, uid: u && !u.off ? u.uid : s.uid, name: u && u.name || '', setup: s.uid === 'setup' }) }
    if (p === '/api/rev') return J({ rev: await rev(env) });
    if (p === '/api/info') return J({ remote: true, self: false, cf: true, url: url.origin });
    if (p === '/api/state' && req.method === 'GET') { const n = await rev(env), D = n ? await loadState(env) : null; return J({ hncs: 1, cf: 1, rev: n, data: redact(D, s) }) }
    if (p === '/api/state' && req.method === 'PUT') {
      if (s.role === 'customer') return J({ err: 'Không có quyền' }, 403);
      const b = await req.json().catch(() => null); if (!b || !b.data || typeof b.data !== 'object') return J({ err: 'Dữ liệu sai' }, 400);
      const n = await rev(env);
      if (!n && !(b.data.cfg && b.data.cfg.real)) return J({ err: 'Chưa cài đặt' }, 400);
      if (n && b.base !== n) { const D = await loadState(env); return J({ rev: n, data: redact(D, s) }, 409) }
      const srv = n ? await loadState(env) : null, data = guard(srv, b.data, s);
      await saveState(env, data, n + 1);
      if (s.uid === 'setup' && data.cfg && data.cfg.real) { // cài xong: phiên cài đặt thành phiên của quản lý
        const u = findUser(data, s.phone) || (data.staff || []).filter(x => x.role === 'owner').map(x => ({ uid: x.id, phone: x.phone }))[0];
        if (u) await env.DB.prepare('UPDATE sessions SET uid=?, phone=COALESCE(?,phone) WHERE tok=?').bind(u.uid, u.phone || null, cookie(req, 'hns')).run();
      }
      return J({ rev: n + 1 });
    }
    if (p === '/api/backups' && s.role === 'owner') { const r = await env.DB.prepare('SELECT d, SUM(LENGTH(part)) sz FROM backups GROUP BY d ORDER BY d DESC').all(); return J({ list: r.results || [] }) }
    if (p === '/api/backup' && s.role === 'owner') {
      const d = url.searchParams.get('d'); let txt;
      if (d) { const r = await env.DB.prepare('SELECT part FROM backups WHERE d=? ORDER BY i').bind(d).all(); txt = (r.results || []).map(x => x.part).join('') }
      else txt = JSON.stringify(await loadState(env));
      if (!txt) return J({ err: 'Không có bản sao lưu' }, 404);
      return new Response(txt, { headers: { 'content-type': 'application/json; charset=utf-8', 'content-disposition': `attachment; filename="hnclay-${d || today()}.json"`, 'cache-control': 'no-store' } });
    }
    if (p.startsWith('/api/')) return J({ err: 'Không có quyền' }, 403);
    if (p === '/dang-nhap.html' || p === '/dang-nhap') return Response.redirect(url.origin + '/', 302);
    const r = await env.ASSETS.fetch(req), h = new Headers(r.headers); for (const [k, v] of Object.entries(sec)) h.set(k, v); h.set('cache-control', 'no-cache');
    return new Response(r.body, { status: r.status, headers: h });
  }
};

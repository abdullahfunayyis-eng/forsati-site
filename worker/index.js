// Cloudflare Worker لفرصتي: يعمل فقط على مسارات /api/* (انظر run_worker_first في wrangler.jsonc).
// كل صفحات الموقع تبقى ملفات ثابتة كما هي، مع _headers و_redirects دون أي تغيير.
//
// ما يُحفظ: عدّاد يومي لكل صفحة ولكل رابط /go/ (التاريخ + المسار + العدد) في قاعدة D1.
// ما لا يُحفظ: لا كوكيز للزوار، ولا عنوان IP، ولا متصفح، ولا أي بيانات شخصية.
//
// الإعداد في Cloudflare: سر واحد باسم ADMIN_PASSWORD (Settings ← Variables and Secrets).
// قاعدة D1 تُنشأ تلقائياً عند النشر، والجدول يُنشأ تلقائياً عند أول استخدام.

const SITE_HOST = 'forsatijobs.com';
const SESSION_HOURS = 12;
const COOKIE = 'forsati_admin';

const SCHEMA = `CREATE TABLE IF NOT EXISTS daily (
  day TEXT NOT NULL, kind TEXT NOT NULL, key TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, kind, key)) WITHOUT ROWID`;

// زواحف ومعاينات روابط وأدوات اختبار: لا تُحتسب.
const BOT_UA = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|twitter|discord|curl|wget|python|httpclient|headless|lighthouse|pingdom|uptime|monitor/i;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=63072000',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
};

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...SECURITY_HEADERS, ...extra } });
const empty = (status = 204) => new Response(null, { status, headers: SECURITY_HEADERS });

// التاريخ بتوقيت السعودية (UTC+3، بلا توقيت صيفي).
const riyadhDay = (offsetDays = 0) => new Date(Date.now() + 3 * 3600e3 + offsetDays * 86400e3).toISOString().slice(0, 10);

let schemaReady = null;
const ensureSchema = (db) => (schemaReady ||= db.prepare(SCHEMA).run().catch((e) => { schemaReady = null; throw e; }));

const enc = new TextEncoder();
const hmacKey = (secret) => crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function sign(secret, text) { return hex(await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(text))); }
// مقارنة بزمن ثابت: نوقّع القيمتين بنفس المفتاح ثم نقارن ناتجين متساويين في الطول.
async function safeEqual(secret, a, b) {
  const [x, y] = await Promise.all([sign(secret, 'cmp:' + a), sign(secret, 'cmp:' + b)]);
  return crypto.subtle.timingSafeEqual(enc.encode(x), enc.encode(y));
}

function readCookie(req, name) {
  const m = (req.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : null;
}

async function isAdmin(req, env) {
  const token = readCookie(req, COOKIE);
  if (!token || !env.ADMIN_PASSWORD) return false;
  const [exp, mac] = token.split('.');
  if (!exp || !mac || !(Number(exp) > Date.now())) return false;
  return safeEqual(env.ADMIN_PASSWORD, mac, await sign(env.ADMIN_PASSWORD, 'session:' + exp));
}

// طلبات تغيير الحالة تُقبل فقط من نفس الموقع.
function sameOrigin(req, url) {
  const origin = req.headers.get('Origin');
  return !origin || new URL(origin).host === url.host;
}

async function handleHit(req, env, url) {
  if (req.method !== 'POST' || !env.DB) return empty();
  if (BOT_UA.test(req.headers.get('User-Agent') || '')) return empty();
  // من صفحات الموقع الرسمي فقط: Origin، أو Sec-Fetch-Site/Referer في المتصفحات التي لا ترسل Origin.
  if (url.host !== SITE_HOST) return empty();
  const origin = req.headers.get('Origin'), referer = req.headers.get('Referer');
  const fromSite = origin ? new URL(origin).host === SITE_HOST
    : req.headers.get('Sec-Fetch-Site') === 'same-origin' || (referer ? new URL(referer).host === SITE_HOST : false);
  if (!fromSite) return empty();
  const body = await req.text();
  if (body.length > 300) return empty();
  let p;
  try { p = JSON.parse(body).p; } catch { return empty(); }
  if (typeof p !== 'string') return empty();
  p = p.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  if (!/^\/[a-z0-9\-\/]{0,90}$/.test(p) || p.startsWith('/admin') || p.startsWith('/api')) return empty();
  // نحتسب فقط الصفحات الموجودة فعلاً في الموقع، فلا يمكن ملء القاعدة بمسارات وهمية.
  const asset = await env.ASSETS.fetch(new Request(url.origin + p, { method: 'HEAD' }));
  if (asset.status !== 200) return empty();
  const [kind, key] = p.startsWith('/go/') ? ['go', p.slice(4)] : ['view', p];
  await ensureSchema(env.DB);
  await env.DB.prepare('INSERT INTO daily (day, kind, key, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT(day, kind, key) DO UPDATE SET n = n + 1')
    .bind(riyadhDay(), kind, key).run();
  return empty();
}

async function handleLogin(req, env, url) {
  if (req.method !== 'POST' || !sameOrigin(req, url)) return json({ error: 'bad_request' }, 400);
  if (!env.ADMIN_PASSWORD) return json({ error: 'not_configured' }, 503);
  let password = '';
  try { password = String((await req.json()).password || ''); } catch {}
  if (!password || !(await safeEqual(env.ADMIN_PASSWORD, password, env.ADMIN_PASSWORD))) {
    await new Promise((r) => setTimeout(r, 1000)); // إبطاء محاولات التخمين
    return json({ error: 'wrong_password' }, 401);
  }
  const exp = String(Date.now() + SESSION_HOURS * 3600e3);
  const token = exp + '.' + (await sign(env.ADMIN_PASSWORD, 'session:' + exp));
  return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=${token}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_HOURS * 3600}` });
}

function handleLogout(req, url) {
  if (req.method !== 'POST' || !sameOrigin(req, url)) return json({ error: 'bad_request' }, 400);
  return json({ ok: true }, 200, { 'Set-Cookie': `${COOKIE}=; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=0` });
}

async function handleStats(req, env, url) {
  if (!(await isAdmin(req, env))) return json({ error: 'unauthorized' }, 401);
  if (!env.DB) return json({ error: 'no_database' }, 503);
  const days = [7, 30, 90].includes(Number(url.searchParams.get('days'))) ? Number(url.searchParams.get('days')) : 30;
  const start = riyadhDay(-(days - 1)), prevStart = riyadhDay(-(2 * days - 1)), today = riyadhDay();
  await ensureSchema(env.DB);
  const q = (sql, ...args) => env.DB.prepare(sql).bind(...args).all().then((r) => r.results);
  const [current, previous, daily] = await Promise.all([
    q('SELECT kind, key, SUM(n) AS n FROM daily WHERE day >= ?1 AND day <= ?2 GROUP BY kind, key', start, today),
    q('SELECT kind, key, SUM(n) AS n FROM daily WHERE day >= ?1 AND day < ?2 GROUP BY kind, key', prevStart, start),
    q("SELECT day, SUM(n) AS n FROM daily WHERE kind = 'view' AND day >= ?1 GROUP BY day ORDER BY day", start),
  ]);
  return json({ days, start, end: today, current, previous, daily });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    try {
      switch (url.pathname) {
        case '/api/hit': return await handleHit(req, env, url);
        case '/api/admin/login': return await handleLogin(req, env, url);
        case '/api/admin/logout': return handleLogout(req, url);
        case '/api/admin/stats': return await handleStats(req, env, url);
      }
    } catch (e) {
      console.error('api error', url.pathname, e && e.message);
      return url.pathname === '/api/hit' ? empty() : json({ error: 'server_error' }, 500);
    }
    if (url.pathname.startsWith('/api/')) return json({ error: 'not_found' }, 404);
    return env.ASSETS.fetch(req);
  },
};

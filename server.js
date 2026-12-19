'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const Core = require('./core');

function createServer({ password, dataDir, seed = true, otpMode = process.env.OTP_MODE || '', env = process.env }) {
  if (!password || password.length < 8) throw new Error('ضع ADMIN_PASSWORD من 8 أحرف على الأقل');
  const imgDir = path.join(dataDir, 'img');
  fs.mkdirSync(imgDir, { recursive: true });
  const dbFile = path.join(dataDir, 'db.json');
  let state;
  if (fs.existsSync(dbFile)) state = JSON.parse(fs.readFileSync(dbFile, 'utf8'));
  else { state = Core.createState(); if (seed) Core.seedDemo(state); }
  state.admins = state.admins || [];
  const save = () => {
    fs.writeFileSync(dbFile + '.tmp', JSON.stringify(state));
    fs.renameSync(dbFile + '.tmp', dbFile);
  };
  save();

  const hashFn = (code, salt) => crypto.scryptSync(code, salt, 32).toString('hex');
  const fast = (v, salt) => crypto.createHash('sha256').update(salt + '|' + v).digest('hex');
  const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(r => { if (!r.ok) console.error('webhook', r.status); }).catch(e => console.error('webhook', e.message));
  /* رمز التأكيد: عبر بوابة رسائل يحدّدها المالك (OTP_WEBHOOK_URL)، أو وضع تجريبي يعرض الرمز على الشاشة */
  const wa = { url: env.OTP_WHATSAPP_WEBHOOK_URL, token: env.WHATSAPP_TOKEN, id: env.WHATSAPP_PHONE_ID, tpl: env.WHATSAPP_OTP_TEMPLATE };
  const dev = otpMode === 'dev';
  const channels = [];
  if (env.OTP_WEBHOOK_URL || dev) channels.push('sms');
  if (wa.url || (wa.token && wa.id && wa.tpl) || dev) channels.push('whatsapp');
  const message = code => `رمز التأكيد لمتجر جبلي: ${code}`;
  const sendOtp = channels.length ? (phone, code, channel) => {
    if (channel === 'whatsapp') {
      if (wa.url) return post(wa.url, { phone, message: message(code) });
      if (wa.token && wa.id && wa.tpl) {
        /* واتساب Cloud API: يلزم قالب (Template) معتمد من Meta بمتغير واحد هو الرمز */
        return fetch(`https://graph.facebook.com/v20.0/${wa.id}/messages`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + wa.token },
          body: JSON.stringify({ messaging_product: 'whatsapp', to: phone, type: 'template', template: { name: wa.tpl, language: { code: 'ar' }, components: [{ type: 'body', parameters: [{ type: 'text', text: code }] }] } })
        }).then(r => { if (!r.ok) console.error('whatsapp', r.status); }).catch(e => console.error('whatsapp', e.message));
      }
      return;
    }
    if (env.OTP_WEBHOOK_URL) post(env.OTP_WEBHOOK_URL, { phone, message: message(code) });
  } : undefined;
  /* إشعار الكاشير على الهاتف: تيليجرام و/أو رابط ويب هوك */
  const notify = text => {
    if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) post(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, { chat_id: env.TELEGRAM_CHAT_ID, text });
    if (env.NOTIFY_WEBHOOK_URL) post(env.NOTIFY_WEBHOOK_URL, { text });
  };
  const sessions = new Map();
  const attempts = new Map();

  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/manifest+json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
  const files = new Map();
  (function scan(dir, prefix) {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      if (f.isDirectory()) scan(path.join(dir, f.name), prefix + f.name + '/');
      else files.set('/' + prefix + f.name, path.join(dir, f.name));
    }
  })(path.join(__dirname, 'public'), '');
  files.set('/', files.get('/index.html'));

  const send = (res, code, body, type = 'application/json', cache = 'no-cache') => {
    res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': cache });
    res.end(body);
  };

  function storeImage(args) {
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(args?.product?.image || '');
    if (!m) return;
    const buf = Buffer.from(m[1], 'base64');
    if (buf.length > 400000) throw new Core.Fail('الصورة كبيرة');
    const name = crypto.randomBytes(12).toString('hex') + '.jpg';
    fs.writeFileSync(path.join(imgDir, name), buf);
    args.product.image = 'img/' + name;
  }

  const server = http.createServer((req, res) => {
    const url = req.url.split('?')[0];

    if (req.method === 'GET') {
      const img = /^\/img\/([a-f0-9]{24}\.jpg)$/.exec(url);
      const file = img ? path.join(imgDir, img[1]) : files.get(url);
      if (!file || !fs.existsSync(file)) return send(res, 404, 'غير موجود', 'text/plain');
      const still = img || url.startsWith('/brand/');
      return send(res, 200, fs.readFileSync(file), types[path.extname(file)] || 'application/octet-stream', still ? 'public, max-age=604800, immutable' : 'no-cache');
    }

    const m = /^\/api\/([A-Za-z]+)$/.exec(url);
    if (req.method !== 'POST' || !m) return send(res, 404, '{"error":"غير موجود"}');
    if (!String(req.headers['content-type']).startsWith('application/json')) return send(res, 415, '{"error":"نوع غير مدعوم"}');

    const token = String(req.headers.authorization || '').replace('Bearer ', '');
    const session = sessions.get(token);
    const admin = session && session.exp > Date.now() ? session.admin : null;
    const limit = admin ? 6e6 : 1e5;
    const chunks = []; let size = 0;
    req.on('data', c => {
      size += c.length;
      if (size > limit) { send(res, 413, '{"error":"البيانات كبيرة جدًا"}'); req.destroy(); } else chunks.push(c);
    });
    req.on('end', () => {
      if (res.writableEnded) return;
      try {
        let args = JSON.parse(Buffer.concat(chunks).toString() || '{}');
        if (m[1] === 'login') {
          const ip = req.socket.remoteAddress;
          let a = attempts.get(ip);
          if (!a || a.until < Date.now()) a = { n: 0, until: Date.now() + 15 * 60000 };
          if (a.n >= 8) return send(res, 429, '{"error":"محاولات كثيرة. انتظر ربع ساعة"}');
          const who = Core.login(state, args.password, password, hashFn);
          if (!who) { a.n++; attempts.set(ip, a); return send(res, 401, '{"error":"الرمز غير صحيح"}'); }
          const t = crypto.randomBytes(24).toString('hex');
          sessions.set(t, { admin: who, exp: Date.now() + 12 * 3600000 });
          return send(res, 200, JSON.stringify({ result: { token: t, name: who.name } }));
        }
        if (m[1] === 'otpRequest') {
          const ip = 'otp:' + req.socket.remoteAddress;
          let a = attempts.get(ip);
          if (!a || a.until < Date.now()) a = { n: 0, until: Date.now() + 15 * 60000 };
          if (++a.n > 12) return send(res, 429, '{"error":"طلبات كثيرة. حاول بعد ربع ساعة"}');
          attempts.set(ip, a);
        }
        if (m[1] === 'saveProduct' && admin) storeImage(args);
        args = Core.prepare(state, m[1], args, password, hashFn);
        const { result, changed } = Core.run(state, m[1], args, { admin, hash: fast, customerToken: String(req.headers['x-customer'] || ''), sendOtp, otpChannels: channels, otpDev: dev && !(env.OTP_WEBHOOK_URL || wa.url || wa.token) });
        if (changed) save();
        if (m[1] === 'placeOrder') for (const { order: o } of result.orders) {
          notify(`🔔 طلب جديد #${o.id} (${Core.SECTIONS[o.section]})\nالعميل: ${o.name} ${o.phone}\nالإجمالي: ${o.total} ${o.currency}\nالدفع: ${o.method === 'reserve' ? 'عند الاستلام' : (o.payKind === 'exchange' ? 'حوالة صرافة ' : 'محفظة ') + o.account.number + ' عملية ' + o.txRef}`);
        }
        send(res, 200, JSON.stringify({ result }));
      } catch (e) {
        if (e instanceof Core.Fail) return send(res, 400, JSON.stringify({ error: e.message }));
        if (e instanceof SyntaxError) return send(res, 400, '{"error":"طلب غير صالح"}');
        console.error(e);
        send(res, 500, '{"error":"حدث خطأ في الخادم"}');
      }
    });
  });

  setInterval(() => { if (Core.run(state, 'settings').changed) save(); }, 60000).unref();
  return server;
}

module.exports = { createServer };

if (require.main === module) {
  try {
    const port = process.env.PORT || 3000;
    createServer({ password: process.env.ADMIN_PASSWORD, dataDir: process.env.DATA_DIR || path.join(__dirname, 'data'), seed: process.env.SEED !== '0' })
      .listen(port, () => console.log('المتجر يعمل على http://localhost:' + port));
  } catch (e) { console.error(e.message); process.exit(1); }
}

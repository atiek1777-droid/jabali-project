/* منطق المتجر: يُستخدم في الخادم وفي نسخة الجهاز نفسها */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./catalog'));
  else root.Core = factory(root.Catalog);
})(this, function (Catalog) {
  const DAY = 86400000;
  const SECTIONS = { build: 'مواد البناء', food: 'المواد الغذائية' };
  const PROVIDERS = ['جيب', 'فلوسك', 'ون كاش', 'إم فلوس', 'كاش', 'جوالي', 'مالي', 'الكريمي', 'محفظة أخرى'];
  const WALLET_APPS = [
    { id: 'jaib', name: 'جيب', url: 'https://play.google.com/store/apps/details?id=com.ahd.jaib' },
    { id: 'floosak', name: 'فلوسك', url: 'https://play.google.com/store/apps/details?id=co.ysys.floosak' },
    { id: 'wecash', name: 'ون كاش (WeCash)', url: 'https://play.google.com/store/apps/details?id=com.ama.wecashmobileapp' },
    { id: 'mfloos', name: 'إم فلوس (الكريمي)', url: 'https://play.google.com/store/apps/details?id=wallet.mfloos.com.mflooswallet.customer' }
  ];
  const PERMS = { products: 'إضافة الأصناف وتعديلها وحذفها', prices: 'تعديل الأسعار فقط', orders: 'الطلبات والفواتير', tickets: 'رسائل العملاء' };

  class Fail extends Error {}
  const need = (c, m) => { if (!c) throw new Fail(m); };
  const text = (v, max = 120) => String(v == null ? '' : v).trim().slice(0, max);
  const digits = v => String(v).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const phone = v => {
    const p = digits(text(v, 30)).replace(/[^\d+]/g, '');
    need(p.replace('+', '').length >= 7, 'اكتب رقم هاتف صحيحًا');
    return p;
  };
  /* الأرقام اليمنية 9 خانات تبدأ بـ7، وغيرها دولية مع رمز الدولة */
  const normPhone = v => {
    let d = digits(text(v, 30)).replace(/[^\d]/g, '');
    if (d.startsWith('00')) d = d.slice(2);
    if (/^7\d{8}$/.test(d)) d = '967' + d;
    else if (/^07\d{8}$/.test(d)) d = '967' + d.slice(1);
    need(/^\d{8,15}$/.test(d), 'اكتب رقم هاتف صحيحًا مع رمز الدولة إن كنت خارج اليمن');
    if (d.startsWith('967')) need(/^9677\d{8}$/.test(d), 'الرقم اليمني 9 أرقام يبدأ بـ7');
    return d;
  };
  const fullName = v => {
    const w = text(v, 80).split(/\s+/).filter(Boolean);
    need(w.length >= 4 && w.every(x => x.length >= 2), 'اكتب الاسم الرباعي كاملًا');
    return w.join(' ');
  };
  const money = v => { const n = Number(v); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN; };
  const norm = s => String(s).toLowerCase().replace(/[\u064B-\u0652ـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const rand = () => {
    const a = new Uint8Array(16);
    globalThis.crypto.getRandomValues(a);
    return Array.from(a, b => b.toString(16).padStart(2, '0')).join('');
  };
  /* تجزئة بسيطة لوضع الجهاز فقط. الخادم يستخدم scrypt */
  const weakHash = (code, salt) => {
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (const ch of salt + '|' + code) { const c = ch.charCodeAt(0); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  };

  function createState() {
    return {
      seq: 100,
      settings: {
        storeName: 'جبلي', currency: 'ر.ي', phone: '', whatsapp: '', email: '', mapUrl: '',
        phones: [], reserveDays: 3, maxActivePerPhone: 3, pickupNote: 'الاستلام من المتجر', accounts: []
      },
      products: [], orders: [], tickets: [], admins: [], customers: [], otps: {}
    };
  }

  const OWNER = { name: 'المالك', owner: true, perms: Object.keys(PERMS), sections: Object.keys(SECTIONS) };

  /* دخول الإدارة: المالك له رمز من الإعدادات، والبقية رموزهم محفوظة مجزّأة */
  function login(s, code, ownerCode, hashFn) {
    code = String(code || '');
    if (ownerCode && code === ownerCode) return OWNER;
    const a = code && s.admins.find(x => hashFn(code, x.salt) === x.hash);
    return a ? { id: a.id, name: a.name, owner: false, perms: a.perms, sections: a.sections } : null;
  }

  /* يجهّز بيانات المسؤولين قبل run: تجزئة الرمز، ومنع تكراره */
  function prepare(s, action, args, ownerCode, hashFn) {
    if (action !== 'saveAdmin' || !args.code) return args;
    const code = String(args.code);
    need(code.length >= 6, 'الرمز 6 أحرف أو أرقام على الأقل');
    need(code !== ownerCode && !login(s, code, '', hashFn), 'هذا الرمز مستخدم. اختر رمزًا آخر');
    const salt = rand();
    return { ...args, code: undefined, salt, hash: hashFn(code, salt) };
  }

  /* الزبون من رمز جلسته */
  function customerFor(s, token, hash = weakHash) {
    if (!token) return null;
    const th = hash(String(token), 't');
    return s.customers.find(c => c.sessions.includes(th)) || null;
  }

  function expire(s, now) {
    let n = 0;
    for (const o of s.orders) {
      if (o.status === 'reserved' && !(o.stage >= 2) && o.expiresAt <= now) { o.status = 'expired'; o.updatedAt = now; n++; }
    }
    return n;
  }

  const price = v => (v.sale != null && v.sale < v.price ? v.sale : v.price);
  const key = p => p.k || (p.k = norm(p.name + ' ' + p.category + ' ' + p.variants.map(v => v.name).join(' ')));

  function cleanProduct(s, p) {
    need(SECTIONS[p.section], 'اختر القسم');
    const name = text(p.name);
    need(name, 'اكتب اسم الصنف');
    const variants = (p.variants || []).slice(0, 80).map(v => {
      const pr = money(v.price);
      need(pr > 0, 'سعر غير صحيح في: ' + (text(v.name) || name));
      const sale = v.sale === '' || v.sale == null ? null : money(v.sale);
      need(sale == null || (sale > 0 && sale < pr), 'سعر التخفيض يجب أن يكون أقل من السعر: ' + name);
      return { id: Number(v.id) || ++s.seq, name: text(v.name) || 'أساسي', price: pr, sale, available: v.available !== false };
    });
    need(variants.length, 'أضف نوعًا واحدًا على الأقل مع سعره');
    const out = {
      hero: text(p.hero, 400), desc: text(p.desc, 300), section: p.section, category: text(p.category, 60) || 'عام', name,
      image: text(p.image, 400000), active: p.active !== false, variants
    };
    out.k = norm(out.name + ' ' + out.category + ' ' + variants.map(v => v.name).join(' '));
    return out;
  }

  function parseCsv(src) {
    const rows = []; let row = [], cell = '', q = false;
    src = src.replace(/^\uFEFF/, '');
    const sep = src.split('\n')[0].includes(';') ? ';' : ',';
    for (let i = 0; i < src.length; i++) {
      const c = src[i];
      if (q) {
        if (c === '"' && src[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else if (c !== '\r') cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.filter(r => r.some(x => x.trim()));
  }

  const publicOrder = o => { const { key: _k, ...rest } = o; return rest; };
  const mine = (list, keys) => {
    const m = new Map((keys || []).slice(0, 200).map(k => [Number(k.id), k.key]));
    return list.filter(x => m.get(x.id) === x.key).map(publicOrder).reverse();
  };

  const publicActions = {
    settings: (s, a, now, ctx) => {
      const { maxActivePerPhone, ...pub } = s.settings;
      pub.phones = (pub.phones || []).map(x => (typeof x === 'string' ? { number: x, role: '' } : x));
      return { ...pub, accounts: pub.accounts.filter(x => x.number), walletApps: WALLET_APPS, otpChannels: ctx.otpChannels || ['sms'], me: ctx.customer ? { name: ctx.customer.name, phone: ctx.customer.phone } : null };
    },

    otpRequest(s, a, now, ctx) {
      const ph = normPhone(a.phone);
      const exist = s.customers.find(c => c.phone === ph);
      const name = exist ? exist.name : fullName(a.name);
      const o = s.otps[ph] || {};
      need(!o.last || now - o.last > 30000, 'انتظر 30 ثانية قبل طلب رمز جديد');
      const win = o.win && now - o.win < 900000 ? o.win : now, n = o.win === win ? o.n : 0;
      need(n < 4, 'طلبات كثيرة. حاول بعد ربع ساعة');
      const channel = a.channel === 'whatsapp' ? 'whatsapp' : 'sms';
      need(ctx.sendOtp && (ctx.otpChannels || ['sms']).includes(channel), channel === 'whatsapp' ? 'الإرسال عبر واتساب غير مفعّل بعد. اختر الرسائل النصية أو تواصل مع المتجر' : 'خدمة رمز التأكيد غير مفعّلة بعد. تواصل مع المتجر');
      const buf = new Uint32Array(1); globalThis.crypto.getRandomValues(buf);
      const code = String(100000 + (buf[0] % 900000)), salt = rand();
      s.otps[ph] = { hash: ctx.hash(code, salt), salt, exp: now + 300000, tries: 0, name, last: now, win, n: n + 1 };
      ctx.sendOtp(ph, code, channel);
      return { sent: true, existing: !!exist, dev: ctx.otpDev ? code : undefined };
    },

    otpVerify(s, a, now, ctx) {
      const ph = normPhone(a.phone), o = s.otps[ph];
      need(o && o.exp > now, 'انتهت صلاحية الرمز. اطلب رمزًا جديدًا');
      need(o.tries < 5, 'محاولات كثيرة. اطلب رمزًا جديدًا');
      o.tries++;
      need(ctx.hash(String(a.code || '').trim(), o.salt) === o.hash, 'الرمز غير صحيح');
      delete s.otps[ph];
      let c = s.customers.find(x => x.phone === ph);
      if (!c) { c = { id: ++s.seq, phone: ph, name: o.name, createdAt: now, sessions: [] }; s.customers.push(c); }
      const token = rand() + rand();
      c.sessions = [...c.sessions.slice(-4), ctx.hash(token, 't')];
      return { token, customer: { name: c.name, phone: c.phone } };
    },

    logout(s, a, now, ctx) {
      if (ctx.customer) { const th = ctx.hash(ctx.customerToken, 't'); ctx.customer.sessions = ctx.customer.sessions.filter(h => h !== th); }
      return true;
    },

    /* بيانات الرئيسية في طلب واحد */
    home(s) {
      const live = s.products.filter(p => p.active);
      const sale = live.filter(p => p.variants.some(v => v.available && v.sale != null));
      const featured = [];
      for (const sec of Object.keys(SECTIONS)) {
        const count = new Map();
        for (const p of live) if (p.section === sec) count.set(p.category, (count.get(p.category) || 0) + 1);
        [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).forEach(([category]) => {
          const p = live.find(x => x.section === sec && x.category === category && x.image);
          featured.push({ section: sec, category, image: p ? p.image : '' });
        });
      }
      return { sale: sale.length > 0, items: (sale.length ? sale : live).slice(-8).reverse(), featured };
    },

    products(s, a) {
      const ids = new Set((a.ids || []).slice(0, 200).map(Number));
      return s.products.filter(p => p.active && ids.has(p.id));
    },

    offers: s => s.products.filter(p => p.active && p.variants.some(v => v.available && v.sale != null)).slice(-30).reverse(),

    catalog(s, a) {
      const q = norm(text(a.q, 60));
      const pool = s.products.filter(p => p.active && (a.section === 'all' || p.section === a.section));
      const categories = [...new Set(pool.map(p => p.category))].sort((x, y) => x.localeCompare(y, 'ar'));
      const list = pool.filter(p => (!a.category || p.category === a.category) && (!q || key(p).includes(q)));
      const size = 24, page = Math.max(0, Math.floor(Number(a.page) || 0));
      return { categories, total: list.length, items: list.slice(page * size, (page + 1) * size), more: list.length > (page + 1) * size };
    },

    placeOrder(s, a, now, ctx) {
      need(ctx.customer, 'سجّل دخولك برقم هاتفك أولًا');
      need(['wallet', 'exchange', 'reserve'].includes(a.method), 'اختر طريقة الدفع');
      need(Array.isArray(a.items) && a.items.length && a.items.length <= 100, 'السلة فارغة');
      const bySection = {};
      for (const i of a.items) {
        const p = s.products.find(x => x.id === Number(i.pid) && x.active);
        const v = p && p.variants.find(x => x.id === Number(i.vid));
        need(v && v.available, 'صنف في سلتك لم يعد متوفرًا. احذفه ثم أعد المحاولة');
        const qty = Number(i.qty);
        need(Number.isInteger(qty) && qty >= 1 && qty <= 999, 'الكمية من 1 إلى 999');
        (bySection[p.section] = bySection[p.section] || []).push({ pid: p.id, vid: v.id, name: p.name, variant: v.name, qty, price: price(v), orig: v.price, image: p.image });
      }
      const base = {
        name: ctx.customer.name, phone: ctx.customer.phone, customerId: ctx.customer.id,
        recipientName: text(a.recipientName, 60), recipientPhone: a.recipientPhone ? normPhone(a.recipientPhone) : '',
        currency: s.settings.currency, method: a.method, createdAt: now, updatedAt: now,
        fulfil: a.fulfil === 'delivery' ? 'delivery' : 'pickup', note: text(a.note, 300), stage: 0
      };
      base.address = base.fulfil === 'delivery' ? text(a.address, 200) : '';
      need(base.fulfil === 'pickup' || base.address.length >= 5, 'اكتب عنوان التوصيل');
      const sections = Object.keys(bySection);
      need(sections.length === 1, 'كل قسم له سلة وطلب وفاتورة منفصلة. أتمم طلب كل قسم على حدة');
      const open = s.orders.filter(x => x.phone === base.phone && (x.status === 'reserved' || x.status === 'review')).length;
      need(open + sections.length <= s.settings.maxActivePerPhone, 'لديك طلبات مفتوحة بالحد الأعلى. استلمها أو ألغها أولًا');
      const pay = a.pay || {};
      const chosen = {};
      const kind = a.method === 'exchange' ? 'exchange' : 'wallet';
      if (a.method !== 'reserve') {
        for (const sec of sections) {
          const acc = s.settings.accounts.find(x => x.id === (pay[sec] || {}).accountId && x.section === sec && x.number && (x.kind || 'wallet') === kind);
          need(acc, (kind === 'exchange' ? 'حساب الحوالة غير متاح لقسم ' : 'اختر محفظة التحويل لقسم ') + SECTIONS[sec]);
          const ref = text((pay[sec] || {}).txRef, 40);
          need(ref.length >= 4, (kind === 'exchange' ? 'اكتب رقم الحوالة لقسم ' : 'اكتب رقم عملية التحويل لقسم ') + SECTIONS[sec]);
          need(!s.orders.some(x => x.txRef === ref && x.account && x.account.number === acc.number && x.status !== 'rejected'), 'رقم العملية مستخدم في طلب سابق');
          chosen[sec] = { acc, ref };
        }
      }
      const group = ++s.seq;
      return {
        orders: sections.map(sec => {
          const items = bySection[sec];
          const o = { ...base, section: sec, group, items, times: [now] };
          o.total = Math.round(items.reduce((t, i) => t + i.price * i.qty, 0) * 100) / 100;
          if (a.method !== 'reserve') {
            const { acc, ref } = chosen[sec];
            Object.assign(o, { status: 'review', payKind: kind, account: { kind, provider: acc.provider, number: acc.number, holder: acc.holder }, txRef: ref });
          } else Object.assign(o, { status: 'reserved', expiresAt: now + s.settings.reserveDays * DAY });
          o.id = ++s.seq; o.key = rand();
          s.orders.push(o);
          return { order: publicOrder(o), key: o.key };
        })
      };
    },

    myOrders: (s, a, now, ctx) => {
      const m = new Map((a.keys || []).slice(0, 200).map(k => [Number(k.id), k.key]));
      return s.orders.filter(o => m.get(o.id) === o.key || (ctx.customer && o.customerId === ctx.customer.id)).map(publicOrder).reverse();
    },

    cancelMyOrder(s, a, now, ctx) {
      const o = s.orders.find(x => x.id === Number(a.id) && (x.key === a.key || (ctx.customer && x.customerId === ctx.customer.id)));
      need(o && o.status === 'reserved' && !(o.stage >= 2), 'لا يمكن إلغاء هذا الطلب من التطبيق. راسل خدمة العملاء');
      o.status = 'cancelled'; o.updatedAt = now;
      return true;
    },

    openTicket(s, a, now) {
      need(['complaint', 'return', 'question', 'message'].includes(a.type), 'اختر نوع الرسالة');
      const t = {
        type: a.type, orderId: Number(a.orderId) || null, name: text(a.name, 60), phone: phone(a.phone),
        message: text(a.message, 1000), reply: '', status: 'open', createdAt: now
      };
      need(t.name && t.message, 'اكتب اسمك ورسالتك');
      need(s.tickets.filter(x => x.phone === t.phone && x.status === 'open').length < 5, 'لديك رسائل تنتظر الرد. سنرد عليها أولًا');
      t.id = ++s.seq; t.key = rand();
      s.tickets.push(t);
      return { id: t.id, key: t.key };
    },

    myTickets: (s, a) => mine(s.tickets, a.keys)
  };

  const NEXT = { reserved: ['collected', 'cancelled'], review: ['paid', 'rejected'], paid: ['collected', 'refunded'], collected: ['refunded'] };

  const can = (ctx, perm) => ctx.admin.owner || ctx.admin.perms.includes(perm);
  const inScope = (ctx, section) => ctx.admin.owner || ctx.admin.sections.includes(section);
  const guard = (ctx, perm, section) => {
    need(can(ctx, perm), 'ليس لديك صلاحية لهذا الإجراء');
    if (section) need(inScope(ctx, section), 'هذا القسم خارج صلاحيتك');
  };
  const ownerOnly = ctx => need(ctx.admin.owner, 'هذا الإجراء للمالك فقط');
  const findProduct = (s, id) => { const p = s.products.find(x => x.id === Number(id)); need(p, 'الصنف غير موجود'); return p; };

  const adminActions = {
    adminData(s, a, now, ctx) {
      const q = norm(text(a.q, 60));
      const me = ctx.admin;
      const products = (can(ctx, 'products') || can(ctx, 'prices') ? s.products : []).filter(p => inScope(ctx, p.section) && (!q || key(p).includes(q)));
      return {
        me: { name: me.name, owner: !!me.owner, perms: me.owner ? Object.keys(PERMS) : me.perms, sections: me.sections },
        settings: me.owner ? s.settings : { currency: s.settings.currency },
        orders: can(ctx, 'orders') ? s.orders.filter(o => inScope(ctx, o.section)).slice(-300).reverse().map(publicOrder) : [],
        tickets: can(ctx, 'tickets') ? s.tickets.slice(-200).reverse().map(publicOrder) : [],
        products: products.slice(0, 100), productTotal: products.length,
        admins: me.owner ? s.admins.map(({ hash, salt, ...x }) => x) : [],
        next: NEXT, providers: PROVIDERS, permNames: PERMS
      };
    },

    feed(s, a, now, ctx) {
      guard(ctx, 'orders');
      const list = s.orders.filter(o => inScope(ctx, o.section)), last = list[list.length - 1];
      return {
        max: last ? last.id : 0, pending: list.filter(o => o.status === 'review').length, open: list.filter(o => ['review', 'reserved'].includes(o.status)).length,
        latest: last ? { id: last.id, section: last.section, total: last.total, name: last.name, method: last.method, currency: last.currency } : null
      };
    },

    saveProduct(s, a, now, ctx) {
      const clean = cleanProduct(s, a.product || {});
      guard(ctx, 'products', clean.section);
      const old = a.product.id ? findProduct(s, a.product.id) : null;
      if (old) { guard(ctx, 'products', old.section); Object.assign(old, clean); }
      else s.products.push({ id: ++s.seq, ...clean });
      return true;
    },

    deleteProduct(s, a, now, ctx) {
      const p = findProduct(s, a.id);
      guard(ctx, 'products', p.section);
      s.products.splice(s.products.indexOf(p), 1);
      return true;
    },

    setPrice(s, a, now, ctx) {
      const p = findProduct(s, a.pid);
      need(can(ctx, 'prices') || can(ctx, 'products'), 'ليس لديك صلاحية تعديل الأسعار');
      need(inScope(ctx, p.section), 'هذا القسم خارج صلاحيتك');
      const v = p.variants.find(x => x.id === Number(a.vid));
      need(v, 'النوع غير موجود');
      const pr = money(a.price), sale = a.sale === '' || a.sale == null ? null : money(a.sale);
      need(pr > 0, 'سعر غير صحيح');
      need(sale == null || (sale > 0 && sale < pr), 'سعر التخفيض يجب أن يكون أقل من السعر');
      v.price = pr; v.sale = sale;
      return true;
    },

    importCsv(s, a, now, ctx) {
      guard(ctx, 'products');
      const rows = parseCsv(String(a.csv || ''));
      need(rows.length > 1, 'الملف فارغ');
      need(rows.length <= 30001, 'قسّم الملف: الحد 30 ألف سطر');
      const head = rows[0].map(h => h.trim().toLowerCase());
      const col = n => head.indexOf(n);
      ['section', 'category', 'name', 'variant', 'price'].forEach(n => need(col(n) >= 0, 'عمود ناقص: ' + n));
      const k = (sec, cat, name) => [sec, cat, name].join('|');
      const index = new Map(s.products.map(p => [k(p.section, p.category, p.name), p]));
      const errors = []; let added = 0, updated = 0;
      rows.slice(1).forEach((r, i) => {
        try {
          const get = n => (col(n) < 0 ? '' : String(r[col(n)] || '').trim());
          const raw = get('section');
          const section = raw === 'build' || raw.includes('بناء') ? 'build' : raw === 'food' || raw.includes('غذائ') ? 'food' : '';
          need(!section || inScope(ctx, section), 'هذا القسم خارج صلاحيتك');
          const category = get('category') || 'عام', name = get('name'), vname = get('variant') || 'أساسي';
          const old = index.get(k(section, category, name));
          const variants = old ? old.variants.map(v => ({ ...v })) : [];
          const v = variants.find(x => x.name === vname);
          const row = { name: vname, price: get('price'), sale: get('sale_price') };
          if (v) Object.assign(v, row); else variants.push(row);
          need(variants.length <= 80, 'أكثر من 80 نوعًا للصنف');
          const clean = cleanProduct(s, { section, category, name, variants, image: old ? old.image : '', active: old ? old.active : true });
          if (old) { Object.assign(old, clean); updated++; }
          else { const p = { id: ++s.seq, ...clean }; s.products.push(p); index.set(k(section, category, name), p); added++; }
        } catch (e) {
          if (!(e instanceof Fail)) throw e;
          errors.push('سطر ' + (i + 2) + ': ' + e.message);
        }
      });
      return { added, updated, errors: errors.slice(0, 20), errorCount: errors.length };
    },

    setOrderStatus(s, a, now, ctx) {
      const o = s.orders.find(x => x.id === Number(a.id));
      need(o, 'الطلب غير موجود');
      guard(ctx, 'orders', o.section);
      need((NEXT[o.status] || []).includes(a.status), 'تغيرت حالة الطلب. حدّث الصفحة');
      o.status = a.status; o.updatedAt = now;
      if (a.status === 'collected') { o.stage = 3; (o.times = o.times || [])[3] = now; }
      return true;
    },

    advanceStage(s, a, now, ctx) {
      const o = s.orders.find(x => x.id === Number(a.id));
      need(o, 'الطلب غير موجود');
      guard(ctx, 'orders', o.section);
      need(['reserved', 'paid'].includes(o.status) && o.stage < 3 && Number(a.from) === o.stage, 'لا يمكن تحديث مرحلة هذا الطلب');
      o.stage++; (o.times = o.times || [])[o.stage] = now; o.updatedAt = now;
      return true;
    },

    replyTicket(s, a, now, ctx) {
      guard(ctx, 'tickets');
      const t = s.tickets.find(x => x.id === Number(a.id));
      need(t && text(a.reply, 1000), 'اكتب الرد');
      t.reply = text(a.reply, 1000); t.status = 'answered';
      return true;
    },

    saveSettings(s, a, now, ctx) {
      ownerOnly(ctx);
      const x = a.settings || {}, days = Number(x.reserveDays), max = Number(x.maxActivePerPhone);
      need(Number.isInteger(days) && days >= 2 && days <= 7, 'مدة الحجز من يومين إلى 7 أيام');
      need(Number.isInteger(max) && max >= 1 && max <= 50, 'حد الطلبات المفتوحة من 1 إلى 50');
      const accounts = (x.accounts || []).slice(0, 12).map(acc => {
        const number = digits(text(acc.number, 20)).replace(/[^\d]/g, '');
        need(SECTIONS[acc.section], 'اختر قسم المحفظة');
        need(!number || number.length >= 6, 'رقم المحفظة غير صحيح');
        const kind = acc.kind === 'exchange' ? 'exchange' : 'wallet';
        need(kind !== 'exchange' || !number || text(acc.holder, 60), 'اكتب اسم الشركة المستلمة للحوالة');
        return { id: text(acc.id, 20) || 'a' + (++s.seq), kind, section: acc.section, provider: PROVIDERS.includes(acc.provider) ? acc.provider : '', number, holder: text(acc.holder, 60) };
      });
      Object.assign(s.settings, {
        storeName: text(x.storeName, 40) || 'جبلي', currency: text(x.currency, 20) || 'ر.ي',
        phones: String(x.phones || '').split(/\n+/).map(l => { const [n, ...r] = l.split('|'); return { number: digits(n).replace(/[^\d+]/g, ''), role: text(r.join('|'), 60) }; }).filter(v => v.number.length >= 6).slice(0, 6),
        phone: text(x.phone, 20), whatsapp: digits(text(x.whatsapp, 20)).replace(/[^\d]/g, ''), email: text(x.email, 80),
        mapUrl: /^https:\/\//.test(text(x.mapUrl, 300)) ? text(x.mapUrl, 300) : '',
        reserveDays: days, maxActivePerPhone: max, pickupNote: text(x.pickupNote, 200), accounts
      });
      return true;
    },

    saveAdmin(s, a, now, ctx) {
      ownerOnly(ctx);
      const name = text(a.name, 40);
      need(name, 'اكتب اسم المسؤول');
      const perms = (a.perms || []).filter(p => PERMS[p]);
      const sections = (a.sections || []).filter(x => SECTIONS[x]);
      need(perms.length, 'اختر صلاحية واحدة على الأقل');
      need(sections.length, 'اختر قسمًا واحدًا على الأقل');
      const old = a.id ? s.admins.find(x => x.id === Number(a.id)) : null;
      need(old || (a.hash && a.salt), 'اكتب رمز الدخول');
      need(s.admins.length < 20 || old, 'الحد 20 مسؤولًا');
      if (old) Object.assign(old, { name, perms, sections }, a.hash ? { hash: a.hash, salt: a.salt } : {});
      else s.admins.push({ id: ++s.seq, name, perms, sections, hash: a.hash, salt: a.salt });
      return true;
    },

    deleteAdmin(s, a, now, ctx) {
      ownerOnly(ctx);
      const i = s.admins.findIndex(x => x.id === Number(a.id));
      need(i >= 0, 'المسؤول غير موجود');
      s.admins.splice(i, 1);
      return true;
    }
  };

  const WRITES = new Set(['placeOrder', 'cancelMyOrder', 'openTicket', 'saveProduct', 'deleteProduct', 'setPrice', 'importCsv', 'setOrderStatus', 'advanceStage', 'replyTicket', 'saveSettings', 'saveAdmin', 'deleteAdmin', 'otpRequest', 'otpVerify', 'logout']);
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  function run(state, action, args = {}, ctx = {}) {
    const now = ctx.now || Date.now();
    state.customers = state.customers || []; state.otps = state.otps || {};
    ctx = { hash: weakHash, ...ctx };
    if (!ctx.customer && ctx.customerToken) ctx.customer = customerFor(state, ctx.customerToken, ctx.hash);
    const expired = expire(state, now);
    let fn;
    if (has(publicActions, action)) fn = publicActions[action];
    else if (has(adminActions, action)) { need(ctx.admin, 'سجّل دخول الإدارة'); fn = adminActions[action]; }
    need(fn, 'طلب غير معروف');
    const result = fn(state, args || {}, now, ctx);
    return { result, changed: expired > 0 || WRITES.has(action) };
  }

  /* الكتالوج الكامل: 80 صنفًا بأسعار تجريبية بالريال اليمني، ورقما المحفظتين لكل قسم */
  function seedDemo(s) {
    for (const [section, category, name, unit, pr, img] of Catalog) {
      s.products.push({ id: ++s.seq, ...cleanProduct(s, { section, category, name, image: 'brand/' + img + '.jpg', variants: [{ name: unit, price: pr }] }) });
    }
    s.settings.accounts = [
      { id: 'acc-food', kind: 'wallet', section: 'food', provider: '', number: '772725383', holder: '' },
      { id: 'acc-build', kind: 'wallet', section: 'build', provider: '', number: '771415763', holder: '' },
      { id: 'ex-food', kind: 'exchange', section: 'food', provider: '', number: '', holder: '' },
      { id: 'ex-build', kind: 'exchange', section: 'build', provider: '', number: '', holder: '' }
    ];
    Object.assign(s.settings, { phones: [{ number: '772725383', role: 'مسؤول مبيعات المواد الغذائية' }, { number: '771415763', role: 'مسؤول المشتريات ومبيعات مواد البناء' }, { number: '771622685', role: 'مسؤول مبيعات مواد البناء' }], whatsapp: '967772725383', email: 'jabali.store.help@gmail.com' });
  }

  return { createState, run, login, prepare, weakHash, customerFor, normPhone, WALLET_APPS, seedDemo, Fail, SECTIONS, PROVIDERS, PERMS, price, OWNER };
});

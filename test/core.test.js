const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Core = require('../core');
const Catalog = require('../catalog');
const { createServer } = require('../server');

const PW = require('node:crypto').randomUUID();
const setup = () => { const s = Core.createState(); Core.seedDemo(s); return s; };
const OWNER = { admin: Core.OWNER };
const find = (s, name) => s.products.find(p => p.name === name);
const line = (s, name, qty = 1) => { const p = find(s, name); return { pid: p.id, vid: p.variants[0].id, qty }; };
const login = (s, name = 'أحمد علي محمد الجبلي', phone = '777123456') => {
  const ctx = { sendOtp: () => {}, otpDev: true };
  const r = Core.run(s, 'otpRequest', { phone, name }, ctx).result;
  return Core.run(s, 'otpVerify', { phone, code: r.dev }, ctx).result;
};
const buy = (s, items, extra = {}, ctx = {}) => {
  if (!ctx.customer && !ctx.customerToken) { s._t = s._t || login(s).token; ctx = { ...ctx, customerToken: s._t }; }
  return Core.run(s, 'placeOrder', { method: 'reserve', items, ...extra }, ctx).result;
};

test('الكتالوج: 77 صنفًا (40 بناء و37 غذائية جملة)، بلا خضروات، وصورة لكل صنف', () => {
  const s = setup();
  assert.equal(s.products.length, 77);
  assert.equal(s.products.filter(p => p.section === 'build').length, 40);
  assert.equal(s.products.filter(p => p.section === 'food').length, 37);
  for (const n of ['طماطم', 'بطاطس', 'بصل']) assert.equal(find(s, n), undefined);
  assert.equal(find(s, 'أرز بسمتي').variants[0].price, 45000);
  for (const p of s.products) assert.ok(fs.existsSync(path.join(__dirname, '../public', p.image)), p.image);
  assert.equal(find(s, 'أسمنت الوطنية').variants[0].price, 5500);
  assert.equal(find(s, 'حديد تسليح 12 ملم').variants[0].price, 650000);
  assert.equal(s.settings.currency, 'ر.ي');
});

test('السعر يحسبه الخادم لا الزبون', () => {
  const s = setup();
  const l = line(s, 'أسمنت الوطنية', 2);
  assert.equal(buy(s, [{ ...l, price: 1 }], { total: 1 }).orders[0].order.total, 11000);
});

test('كل قسم له طلب وفاتورة ومحفظة منفصلة، ولا خلط بين القسمين', () => {
  const s = setup();
  assert.throws(() => buy(s, [line(s, 'أسمنت الوطنية'), line(s, 'أرز بسمتي')]), /منفصلة/);
  const b = buy(s, [line(s, 'أسمنت الوطنية')], { method: 'wallet', pay: { build: { accountId: 'acc-build', txRef: 'B-1001' } } }).orders[0].order;
  const f = buy(s, [line(s, 'أرز بسمتي', 2)], { method: 'wallet', pay: { food: { accountId: 'acc-food', txRef: 'F-2002' } } }).orders[0].order;
  assert.equal(b.account.number, '771415763'); assert.equal(f.account.number, '772725383');
  assert.equal(b.total, 5500); assert.equal(f.total, 90000);
  assert.notEqual(b.id, f.id);
});

test('محفظة قسم لا تُقبل لقسم آخر، ورقم العملية لا يتكرر', () => {
  const s = setup(), items = [line(s, 'أرز بسمتي')];
  assert.throws(() => buy(s, items, { method: 'wallet', pay: { food: { accountId: 'acc-build', txRef: 'AAAA1' } } }), /محفظة/);
  buy(s, items, { method: 'wallet', pay: { food: { accountId: 'acc-food', txRef: 'AAAA1' } } });
  assert.throws(() => buy(s, items, { method: 'wallet', pay: { food: { accountId: 'acc-food', txRef: 'AAAA1' } } }), /مستخدم/);
});

test('الحجز يُلغى بعد المدة، والتوصيل يحتاج عنوانًا ولا يُلغى بعد الشحن', () => {
  const s = setup(), t = 1e12;
  const r = buy(s, [line(s, 'أرز بسمتي')], {}, { now: t });
  const status = now => Core.run(s, 'myOrders', { keys: [{ id: r.orders[0].order.id, key: r.orders[0].key }] }, { now }).result[0].status;
  assert.equal(status(t + 3 * 86400000 - 1), 'reserved');
  assert.equal(status(t + 3 * 86400000), 'expired');
  assert.throws(() => buy(s, [line(s, 'سكر أبيض')], { fulfil: 'delivery' }), /عنوان/);
  const d = buy(s, [line(s, 'سكر أبيض')], { fulfil: 'delivery', address: 'شارع الجامعة' }, { now: t }).orders[0].order;
  Core.run(s, 'advanceStage', { id: d.id, from: 0 }, { ...OWNER, now: t });
  Core.run(s, 'advanceStage', { id: d.id, from: 1 }, { ...OWNER, now: t });
  Core.run(s, 'settings', {}, { now: t + 30 * 86400000 });
  assert.equal(s.orders.find(o => o.id === d.id).status, 'reserved');
});

test('لا أحد يرى طلب غيره دون مفتاحه', () => {
  const s = setup(), r = buy(s, [line(s, 'سكر أبيض')]).orders[0];
  assert.deepEqual(Core.run(s, 'myOrders', { keys: [{ id: r.order.id, key: 'x' }] }).result, []);
  assert.throws(() => Core.run(s, 'cancelMyOrder', { id: r.order.id, key: 'x' }));
  assert.equal(Core.run(s, 'myOrders', { keys: [{ id: r.order.id, key: r.key }] }).result.length, 1);
});

test('صلاحيات المسؤولين: الأسعار فقط، وقسم واحد', () => {
  const s = setup();
  const hash = Core.weakHash;
  const args = Core.prepare(s, 'saveAdmin', { name: 'مسؤول الغذائية', code: 'food-123', perms: ['prices'], sections: ['food'] }, 'owner-code', hash);
  Core.run(s, 'saveAdmin', args, OWNER);
  assert.equal(JSON.stringify(s.admins).includes('food-123'), false, 'الرمز لا يُحفظ نصًا');
  assert.throws(() => Core.prepare(s, 'saveAdmin', { name: 'x', code: 'food-123', perms: ['prices'], sections: ['food'] }, 'owner-code', hash), /مستخدم/);
  assert.throws(() => Core.prepare(s, 'saveAdmin', { name: 'x', code: '123', perms: ['prices'], sections: ['food'] }, 'owner-code', hash), /6/);
  const staff = Core.login(s, 'food-123', 'owner-code', hash);
  assert.equal(staff.name, 'مسؤول الغذائية');
  assert.equal(Core.login(s, 'wrong', 'owner-code', hash), null);
  assert.equal(Core.login(s, 'owner-code', 'owner-code', hash).owner, true);
  const rice = find(s, 'أرز بسمتي'), cement = find(s, 'أسمنت الوطنية');
  Core.run(s, 'setPrice', { pid: rice.id, vid: rice.variants[0].id, price: 9500, sale: 9000 }, { admin: staff });
  assert.equal(rice.variants[0].price, 9500);
  assert.throws(() => Core.run(s, 'setPrice', { pid: cement.id, vid: cement.variants[0].id, price: 1 }, { admin: staff }), /القسم/);
  assert.throws(() => Core.run(s, 'saveProduct', { product: { section: 'food', name: 'x', variants: [{ price: 5 }] } }, { admin: staff }), /صلاحية/);
  assert.throws(() => Core.run(s, 'deleteProduct', { id: rice.id }, { admin: staff }), /صلاحية/);
  assert.throws(() => Core.run(s, 'saveSettings', { settings: {} }, { admin: staff }), /للمالك/);
  assert.equal(Core.run(s, 'adminData', {}, { admin: staff }).result.orders.length, 0);
  assert.throws(() => Core.run(s, 'adminData', {}), /سجّل/);
});

test('المالك يضيف ويحذف الأصناف، والمسؤول بصلاحية الأصناف لقسمه فقط', () => {
  const s = setup(), hash = Core.weakHash;
  Core.run(s, 'saveProduct', { product: { section: 'build', name: 'صنف جديد', category: 'الأسمنت', variants: [{ name: 'كيس', price: 100 }] } }, OWNER);
  assert.equal(s.products.length, 78);
  const staff = { admin: Core.login(s, 'k', 'k', hash) };
  Core.run(s, 'saveAdmin', Core.prepare(s, 'saveAdmin', { name: 'ب', code: 'build-77', perms: ['products', 'orders'], sections: ['build'] }, 'k', hash), OWNER);
  const b = { admin: Core.login(s, 'build-77', 'k', hash) };
  Core.run(s, 'saveProduct', { product: { section: 'build', name: 'صنف ثانٍ', variants: [{ name: 'حبة', price: 5 }] } }, b);
  assert.throws(() => Core.run(s, 'saveProduct', { product: { section: 'food', name: 'ممنوع', variants: [{ name: 'حبة', price: 5 }] } }, b), /القسم/);
  const id = find(s, 'صنف ثانٍ').id;
  Core.run(s, 'deleteProduct', { id }, b);
  assert.equal(find(s, 'صنف ثانٍ'), undefined);
  assert.ok(staff.admin.owner);
});

test('استيراد CSV يضيف ويحدّث ويبلّغ عن الأخطاء', () => {
  const s = Core.createState();
  const csv = 'section,category,name,variant,price,sale_price\nfood,حبوب,"أرز, بسمتي",5كجم,100,\nfood,حبوب,"أرز, بسمتي",10كجم,190,180\nx,a,b,c,1,';
  const r = Core.run(s, 'importCsv', { csv }, OWNER).result;
  assert.deepEqual([r.added, r.updated, r.errorCount], [1, 1, 1]);
});

test('السرعة: 20 ألف صنف، استيراد وبحث', () => {
  const s = Core.createState();
  const csv = 'section,category,name,variant,price\n' + Array.from({ length: 20000 }, (_, i) => `build,c${i % 30},صنف ${i},أساسي,10`).join('\n');
  assert.equal(Core.run(s, 'importCsv', { csv }, OWNER).result.added, 20000);
  Core.run(s, 'catalog', { section: 'all', q: 'صنف 1' });
  const t = performance.now();
  const r = Core.run(s, 'catalog', { section: 'all', q: 'صنف 19999' }).result;
  const ms = performance.now() - t;
  assert.equal(r.total, 1);
  assert.ok(ms < 60, 'البحث بطيء: ' + ms.toFixed(1) + ' مللي ثانية');
});

test('الخادم: الدخول والصلاحيات عبر HTTP وحفظ الصور', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'store-'));
  const server = createServer({ password: PW, dataDir: dir, otpMode: 'dev', env: {} });
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port;
  const post = (a, body, token = '') => fetch(`${base}/api/${a}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify(body) });
  const ok = async (a, b, t) => { const r = await post(a, b, t); assert.equal(r.status, 200, a); return (await r.json()).result; };
  assert.equal((await post('adminData', {})).status, 400);
  assert.equal((await post('login', { password: 'wrong' })).status, 401);
  const { token } = await ok('login', { password: PW });
  assert.equal((await ok('catalog', { section: 'all' })).total, 77);
  await ok('saveAdmin', { name: 'موظف', code: 'staff-999', perms: ['prices'], sections: ['food'] }, token);
  assert.equal(JSON.stringify(JSON.parse(fs.readFileSync(path.join(dir, 'db.json'))).admins).includes('staff-999'), false);
  const staff = (await ok('login', { password: 'staff-999' })).token;
  assert.equal((await post('saveSettings', { settings: {} }, staff)).status, 400);
  assert.equal((await post('saveProduct', { product: {} }, staff)).status, 400);
  const product = { section: 'food', name: 'ملح خاص', variants: [{ name: 'كيس', price: 5 }], image: 'data:image/jpeg;base64,/9j/4AAQ' };
  await ok('saveProduct', { product }, token);
  const saved = JSON.parse(fs.readFileSync(path.join(dir, 'db.json'))).products.find(p => p.name === 'ملح خاص');
  assert.match(saved.image, /^img\//);
  assert.equal((await fetch(`${base}/${saved.image}`)).status, 200);
  assert.equal((await fetch(`${base}/brand/p/b01.jpg`)).status, 200);
  assert.equal((await fetch(`${base}/data/db.json`)).status, 404);
  assert.equal((await fetch(`${base}/../server.js`)).status, 404);
  server.close();
});

test('التسجيل برقم الهاتف والاسم الرباعي ورمز التأكيد، والطلب يحتاج دخولًا', () => {
  const s = setup(), ctx = { sendOtp: () => {}, otpDev: true };
  assert.throws(() => Core.run(s, 'placeOrder', { method: 'reserve', items: [line(s, 'سكر أبيض')] }, {}), /سجّل/);
  assert.throws(() => Core.run(s, 'otpRequest', { phone: '777123456', name: 'علي أحمد' }, ctx), /الرباعي/);
  assert.throws(() => Core.run(s, 'otpRequest', { phone: '123', name: 'علي أحمد محمد الجبلي' }, ctx), /هاتف/);
  assert.throws(() => Core.run(s, 'otpRequest', { phone: '777123456', name: 'علي أحمد محمد الجبلي' }, {}), /غير مفعّلة/);
  const r = Core.run(s, 'otpRequest', { phone: '777123456', name: 'علي أحمد محمد الجبلي' }, ctx).result;
  assert.match(r.dev, /^\d{6}$/);
  assert.throws(() => Core.run(s, 'otpRequest', { phone: '777123456', name: 'علي أحمد محمد الجبلي' }, ctx), /30 ثانية/);
  assert.throws(() => Core.run(s, 'otpVerify', { phone: '777123456', code: '000000' }, ctx), /غير صحيح/);
  const v = Core.run(s, 'otpVerify', { phone: '777123456', code: r.dev }, ctx).result;
  assert.equal(v.customer.phone, '967777123456');
  assert.equal(JSON.stringify(s.customers).includes(v.token), false, 'الرمز لا يُحفظ نصًا');
  assert.throws(() => Core.run(s, 'otpVerify', { phone: '777123456', code: r.dev }, ctx), /انتهت/);
  const me = Core.run(s, 'settings', {}, { customerToken: v.token }).result.me;
  assert.equal(me.name, 'علي أحمد محمد الجبلي');
  const o = Core.run(s, 'placeOrder', { method: 'reserve', items: [line(s, 'سكر أبيض')] }, { customerToken: v.token }).result.orders[0].order;
  assert.equal(o.phone, '967777123456');
  assert.equal(Core.run(s, 'myOrders', { keys: [] }, { customerToken: v.token }).result.length, 1, 'طلباته تظهر من أي جهاز');
  Core.run(s, 'logout', {}, { customerToken: v.token });
  assert.equal(Core.run(s, 'settings', {}, { customerToken: v.token }).result.me, null);
});

test('حوالة الصرافة: تحتاج حساب شركة، وتظهر في الطلب', () => {
  const s = setup(), items = [line(s, 'سكر أبيض')];
  assert.throws(() => buy(s, items, { method: 'exchange', pay: { food: { accountId: 'ex-food', txRef: 'TR-5555' } } }), /الحوالة/);
  const set = Core.run(s, 'adminData', {}, OWNER).result.settings;
  const accounts = set.accounts.map(a => a.id === 'ex-food' ? { ...a, number: '777000111', holder: 'شركة الصرافة المثال' } : a);
  Core.run(s, 'saveSettings', { settings: { ...set, phones: '', accounts } }, OWNER);
  const o = buy(s, items, { method: 'exchange', pay: { food: { accountId: 'ex-food', txRef: 'TR-5555' } } }).orders[0].order;
  assert.equal(o.account.kind, 'exchange'); assert.equal(o.account.holder, 'شركة الصرافة المثال'); assert.equal(o.status, 'review');
  assert.throws(() => buy(s, items, { method: 'wallet', pay: { food: { accountId: 'ex-food', txRef: 'TR-9999' } } }), /محفظة/);
});

test('تنبيه الكاشير: التغذية تكشف الطلب الجديد وتحترم الصلاحيات', () => {
  const s = setup();
  assert.equal(Core.run(s, 'feed', {}, OWNER).result.max, 0);
  const o = buy(s, [line(s, 'أسمنت الوطنية')]).orders[0].order;
  const f = Core.run(s, 'feed', {}, OWNER).result;
  assert.equal(f.max, o.id); assert.equal(f.latest.section, 'build'); assert.equal(f.open, 1);
  const food = { admin: { name: 'غذائية', owner: false, perms: ['orders'], sections: ['food'] } };
  assert.equal(Core.run(s, 'feed', {}, food).result.max, 0);
  assert.throws(() => Core.run(s, 'feed', {}, { admin: { name: 'س', perms: ['prices'], sections: ['food'] } }), /صلاحية/);
});

test('الأرقام الدولية وقناة واتساب لرمز التأكيد', () => {
  const s = setup(), sent = [], ctx = { sendOtp: (p, c, ch) => sent.push([p, ch]), otpChannels: ['sms', 'whatsapp'], hash: Core.weakHash };
  assert.throws(() => Core.run(s, 'otpRequest', { phone: '9671234', name: 'علي أحمد محمد الجبلي' }, ctx), /هاتف|يمني/);
  assert.throws(() => Core.run(s, 'otpRequest', { phone: '96712345678', name: 'علي أحمد محمد الجبلي' }, ctx), /يمني/);
  Core.run(s, 'otpRequest', { phone: '+966501234567', name: 'علي أحمد محمد الجبلي', channel: 'whatsapp' }, ctx);
  assert.deepEqual(sent[0], ['966501234567', 'whatsapp']);
  Core.run(s, 'otpRequest', { phone: '905321234567', name: 'علي أحمد محمد الجبلي' }, ctx);
  assert.equal(sent[1][1], 'sms');
  assert.throws(() => Core.run(s, 'otpRequest', { phone: '905329999999', name: 'علي أحمد محمد الجبلي', channel: 'whatsapp' }, { ...ctx, otpChannels: ['sms'] }), /واتساب/);
  assert.deepEqual(Core.run(s, 'settings', {}, { otpChannels: ['sms', 'whatsapp'] }).result.otpChannels, ['sms', 'whatsapp']);
});

test('الفاتورة تحفظ السعر الأصلي والمخفَّض، وأدوار أرقام التواصل', () => {
  const s = setup(), rice = find(s, 'أرز بسمتي');
  Core.run(s, 'setPrice', { pid: rice.id, vid: rice.variants[0].id, price: 45000, sale: 40000 }, OWNER);
  const it = buy(s, [line(s, 'أرز بسمتي', 2)]).orders[0].order.items[0];
  assert.equal(it.orig, 45000); assert.equal(it.price, 40000);
  const roles = Core.run(s, 'settings', {}).result.phones;
  assert.equal(roles[0].number, '772725383'); assert.match(roles[0].role, /الغذائية/); assert.match(roles[1].role, /المشتريات/); assert.match(roles[2].role, /مواد البناء/);
  const set = Core.run(s, 'adminData', {}, OWNER).result.settings;
  Core.run(s, 'saveSettings', { settings: { ...set, phones: '772725383 | أ\n771415763 | ب' } }, OWNER);
  assert.deepEqual(Core.run(s, 'settings', {}).result.phones.map(x => x.role), ['أ', 'ب']);
});

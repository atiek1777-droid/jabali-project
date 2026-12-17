(() => {
const $ = s => document.querySelector(s);
const app = $('#app');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SECTIONS = { build: 'مواد البناء', food: 'المواد الغذائية' };
const STATUS = { reserved: 'محجوز، بانتظار استلامك', review: 'بانتظار تأكيد التحويل', paid: 'تم تأكيد الدفع', collected: 'تم الاستلام', cancelled: 'ملغى', expired: 'انتهت مدة الحجز', rejected: 'لم يتأكد التحويل', refunded: 'مسترجع' };
const ACTIONS = { collected: 'تم التسليم', cancelled: 'إلغاء', paid: 'تم الدفع واعتماد الطلب', rejected: 'لم يصل المبلغ', refunded: 'تم استرجاع المبلغ' };
const TYPES = { complaint: 'شكوى', return: 'استرجاع قطعة', question: 'استفسار', message: 'رسالة' };
const ICONS = {
  user: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-8 15-8 16 0', heart: 'M12 20S3 14.5 3 8.5C3 4 9 3 12 7c3-4 9-3 9 1.5 0 6-9 11.5-9 11.5z',
  menu: 'M4 6h16M4 12h16M4 18h16', bell: 'M6 16V10a6 6 0 0112 0v6l2 2H4zM10 21h4', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', lock: 'M6 11h12v9H6zM9 11V8a3 3 0 016 0v3', truck: 'M2 6h12v11H2zM14 10h4l3 3v4h-7M6 20a2 2 0 100-4 2 2 0 000 4zM17 20a2 2 0 100-4 2 2 0 000 4z',
  store: 'M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5', phone: 'M5 3h4l2 5-3 2c2 4 4 5 6 6l2-3 5 2v4c-10 3-19-6-16-16z', mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  pen: 'M4 20l1-5L16 4l4 4L9 19z', pin: 'M12 21s7-6 7-12a7 7 0 00-14 0c0 6 7 12 7 12zM12 11a2 2 0 100-4 2 2 0 000 4z', chat: 'M12 3a9 9 0 00-8 13l-1 5 5-1a9 9 0 104-17zM9 8c0 4 3 7 7 7',
  headset: 'M4 14v-3a8 8 0 0116 0v3M4 14h4v5H4zM16 14h4v5h-4zM18 19c0 2-3 3-6 3', star: 'M12 3l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z',
  home: 'M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6', cart: 'M2 3h3l3 12h11l3-8H6M9 20h.01M18 20h.01', list: 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01',
  build: 'M3 6h18v12H3zM3 12h18M12 6v6M8 12v6M16 12v6', food: 'M5 9h14l-1 12H6zM8 9a4 4 0 018 0M9 14h6', box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4', back: 'M9 5l7 7-7 7', go: 'M15 5l-7 7 7 7', clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',
  check: 'M4 12l5 5L20 6', x: 'M6 6l12 12M18 6L6 18', wallet: 'M3 7h16v13H3zM3 7l13-4v4M15 13h4', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6', share: 'M4 12v7h16v-7M12 3v12M8 7l4-4 4 4', copy: 'M8 8h12v12H8zM4 16V4h12', info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7h.01'
};
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
const BADGE = { reserved: 'clock', review: 'clock', paid: 'check', collected: 'check', cancelled: 'x', expired: 'x', rejected: 'x', refunded: 'wallet' };
const iconBtn = (i, label, attrs) => `<a class="hbtn" aria-label="${label}" ${attrs}>${icon(i)}</a>`;
const head = (title, back, end = '') => `<div class="head">${back ? iconBtn('back', 'رجوع', `href="${back}"`) : '<span class="hbtn"></span>'}<h1>${title}</h1>${end || '<span class="hbtn"></span>'}</div>`;
let settings = { currency: '', accounts: [] };
let cart = Store.get('v5:cart', []);
let favs = Store.get('v5:fav', []);
const form = Store.get('v5:form', {});
const view = { cat: '', q: '', page: 0, items: [], more: false, tab: 'orders', edit: null, adminQ: '', me: null };
let renderId = 0;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

const money = n => Number(n).toLocaleString('en') + ' ' + h(settings.currency);
const date = t => new Intl.DateTimeFormat('ar-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' }).format(t);
const eff = v => (v.sale != null && v.sale < v.price ? v.sale : v.price);
const pct = v => (eff(v) < v.price ? Math.round((1 - eff(v) / v.price) * 100) : 0);
const pic = (p, cls = '') => p.image
  ? `<img class="pic ${cls}" src="${h(p.image)}" alt="${h(p.name)}" width="300" height="300" loading="lazy" decoding="async">`
  : `<div class="pic ${cls}">${icon(p.section || 'box')}</div>`;
const empty = (m, link, i = 'box') => `<div class="empty">${icon(i)}<p>${m}</p>${link || ''}</div>`;
const browse = '<a class="btn main wide" href="#/">تصفّح الأقسام</a>';
const field = (id, label, value = '', attrs = '') => `<label>${label}<input id="${id}" value="${h(value)}" ${attrs}></label>`;
const val = id => ($('#' + id)?.value ?? '').trim();
const go = hash => location.replace(hash);
let toastTimer;
function toast(m) { const t = $('#toast'); t.textContent = m; t.className = 'on'; clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.className = ''), 3500); }
const saveCart = () => { Store.set('v5:cart', cart); nav(); };
const saveForm = () => Store.set('v5:form', form);
const selected = () => cart.filter(i => i.sel !== false);
const sectionTotals = () => {
  const t = {};
  selected().forEach(i => { t[i.section] = (t[i.section] || 0) + i.price * i.qty; });
  return t;
};

const credit = () => `<p class="credit">بكل فخر، تم التطوير بواسطة الخبير التقني: عتيق الجذوة<br>رقم التواصل وتساب: <bdi dir="ltr">+967779339333</bdi><br>جميع الحقوق محفوظة ©</p>`;

function nav() {
  const cur = location.hash.split('/')[1] || '';
  const count = cart.reduce((n, i) => n + i.qty, 0);
  $('#nav').hidden = !['', 's', 'orders', 'fav', 'account', 'more'].includes(cur);
  $('#nav').innerHTML = [['account', 'حسابي', 'user'], ['fav', 'المفضلة', 'heart'], ['', 'الرئيسية', 'home'], ['orders', 'طلباتي', 'list'], ['more', 'المزيد', 'menu']]
    .map(([r, t, i]) => `<a href="#/${r}" ${cur === r || (r === '' && cur === 's') ? 'aria-current="page"' : ''}>${icon(i)}${t}</a>`).join('');
  $('#bar').innerHTML = count && ['', 's', 'fav', 'offers'].includes(cur) ? `<a class="fab" href="#/cart" aria-label="السلة، ${count} أصناف">${icon('cart')}<span class="count">${count}</span></a>` : '';
}

const card = (p, n = 0) => {
  const live = p.variants.filter(v => v.available);
  const low = (live.length ? live : p.variants).reduce((a, b) => (eff(b) < eff(a) ? b : a));
  const off = pct(low);
  return `<div class="card" style="--n:${Math.min(n, 8)}"><a class="open" href="#/p/${p.id}">${pic(p)}<h3>${h(p.name)}</h3>
    <span class="unit">${p.variants.length > 1 ? 'يبدأ من' : h(low.name)}</span><span class="price">${money(eff(low))}</span><del>${off ? money(low.price) : ''}</del></a>
    ${off ? `<span class="off">-${off}%</span>` : ''}
    <button class="quick" data-act="quick" data-id="${p.id}" aria-label="أضف ${h(p.name)} إلى السلة" ${live.length ? '' : 'disabled'}>${icon('cart')}</button></div>`;
};
const detailPrice = v => `<div class="line"><span><span class="big">${money(eff(v))}</span>${pct(v) ? `<del>${money(v.price)}</del>` : ''}</span>${pct(v) ? `<span class="badge sale">خصم <bdi>${pct(v)}%</bdi></span>` : ''}</div>`;
function list() {
  if (!view.items.length) return empty('لا نتائج. جرّب كلمة أقصر أو اختر «الكل»', '', 'search');
  return `<div class="grid ${view.rows ? 'rows' : ''}" id="grid">${view.items.map(card).join('')}</div>${view.more ? '<div id="sentinel" class="sentinel">جارٍ التحميل...</div>' : ''}`;
}

const section = (k, v) => `<a class="sec ${k}" href="#/s/${k}"><img src="${ASSET(k + '.jpg')}" alt="" width="520" height="520"><span><b>${v}</b><i>${icon('go')}</i></span></a>`;
const bubble = f => `<a class="cat" href="#/s/${f.section}/${encodeURIComponent(f.category)}"><img src="${h(f.image)}" alt="" width="300" height="300" loading="lazy"><span>${h(f.category)}</span></a>`;

const statusText = o => o.status === 'reserved' && o.fulfil === 'delivery' ? 'الدفع عند الاستلام' : STATUS[o.status];
const payLine = o => o.method === 'reserve'
  ? (o.fulfil === 'delivery' ? 'الدفع عند الاستلام' : 'الدفع في المتجر عند الاستلام')
  : o.account.kind === 'exchange'
    ? `حوالة صرافة إلى ${h(o.account.holder)} <bdi>${h(o.account.number)}</bdi>${o.txRef ? '، رقم الحوالة <bdi>' + h(o.txRef) + '</bdi>' : ''}`
    : `تحويل إلى ${h(o.account.provider ? 'محفظة ' + o.account.provider + ' ' : '')}<bdi>${h(o.account.number)}</bdi>${o.txRef ? '، عملية رقم <bdi>' + h(o.txRef) + '</bdi>' : ''}`;

function orderCard(o, buttons) {
  const left = Math.max(1, Math.ceil((o.expiresAt - Date.now()) / 86400000));
  const live = o.status === 'reserved' && !(o.stage >= 2);
  return `<div class="row"><div class="line"><h3>طلب رقم ${o.id} · ${SECTIONS[o.section] || ''}</h3><span class="badge">${icon(BADGE[o.status])}${statusText(o)}</span></div>
    ${live ? `<p class="days">${left === 1 ? 'أقل من يوم' : 'المتبقي ' + left + ' أيام'}</p><div class="meter"><i style="width:${Math.max(6, Math.min(100, (o.expiresAt - Date.now()) / (o.expiresAt - o.createdAt) * 100))}%"></i></div><p class="soft">آخر موعد: ${date(o.expiresAt)}</p>` : ''}
    ${o.items.map(i => `<p>${i.qty} × ${h(i.name)} (${h(i.variant)})</p>`).join('')}
    <p class="price">${Number(o.total).toLocaleString('en')} ${h(o.currency)}</p>
    <p class="soft">${payLine(o)}</p>
    <p class="soft">${o.fulfil === 'delivery' ? 'توصيل إلى: ' + h(o.address) : 'استلام من المتجر'}${o.note ? '<br>ملاحظة: ' + h(o.note) : ''}</p>
    <p class="soft">${h(o.name)}، <bdi>${h(o.phone)}</bdi>${o.recipientName ? `. المستلم: ${h(o.recipientName)} <bdi>${h(o.recipientPhone)}</bdi>` : ''}</p>
    <div class="line">${buttons}</div></div>`;
}

/* الفاتورة */
const invNo = o => 'INV-' + o.id;
function invoice(o) {
  return `<article class="invoice"><div class="inv-head"><div><h2>${h(settings.storeName)}</h2><p class="soft">${o.quote ? 'عرض سعر' : 'فاتورة'} ${SECTIONS[o.section]}</p></div>
      <div class="inv-no"><b><bdi>${o.quote ? 'QT-' + String(o.createdAt).slice(-6) : invNo(o)}</bdi></b><span class="soft">${date(o.createdAt)}</span></div></div>
    <p><b>العميل:</b> ${h(o.name)} <bdi>${h(o.phone)}</bdi></p>
    ${o.recipientName ? `<p><b>المستلم:</b> ${h(o.recipientName)} <bdi>${h(o.recipientPhone)}</bdi></p>` : ''}
    <p><b>الاستلام:</b> ${o.fulfil === 'delivery' ? 'توصيل إلى ' + h(o.address) : 'من المتجر'}</p>
    <table><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr></thead><tbody>
    ${o.items.map(i => `<tr><td>${h(i.name)}<br><span class="soft">${h(i.variant)}</span></td><td>${i.qty}</td><td>${Number(i.price).toLocaleString('en')}</td><td>${Number(i.price * i.qty).toLocaleString('en')}</td></tr>`).join('')}
    </tbody></table>
    <p class="total"><span>الإجمالي</span><b>${Number(o.total).toLocaleString('en')} ${h(o.currency)}</b></p>
    ${o.quote ? '<p class="soft">الأسعار قابلة للتغيير حتى تأكيد الطلب.</p>' : `<p><b>الدفع:</b> ${payLine(o)}</p><p><span class="badge">${icon(BADGE[o.status])}${statusText(o)}</span></p>`}</article>`;
}
function invoiceText(o) {
  const n = x => Number(x).toLocaleString('en');
  return [`${settings.storeName} - فاتورة ${SECTIONS[o.section]}`, `رقم الفاتورة: ${invNo(o)}`, `التاريخ: ${date(o.createdAt)}`, `العميل: ${o.name} ${o.phone}`, '',
    ...o.items.map(i => `${i.qty} × ${i.name} (${i.variant}) = ${n(i.price * i.qty)}`), '', `الإجمالي: ${n(o.total)} ${o.currency}`,
    o.method === 'reserve' ? 'الدفع: عند الاستلام' : `الدفع: ${o.account.kind === 'exchange' ? 'حوالة إلى ' + o.account.holder + ' ' : 'تحويل إلى '}${o.account.number}${o.txRef ? '، رقم ' + o.txRef : ''}`, `الحالة: ${statusText(o)}`].join('\n');
}

const pages = {
  async home() {
    const d = await Api.call('home');
    view.items = d.items; view.more = false; view.q = ''; view.section = 'all'; view.cat = ''; view.key = '';
    return `<div class="head home">${iconBtn('menu', 'المزيد', 'href="#/more"')}<h1><img src="${ASSET('logo.jpg')}" alt="${h(settings.storeName)}" width="196" height="58"></h1>${iconBtn('bell', 'تحديثات طلباتي', 'href="#/orders"')}</div>
      <div class="search">${icon('search')}<input id="q" type="search" placeholder="ابحث عن صنف أو تصنيف..." aria-label="ابحث عن صنف أو تصنيف" enterkeyhint="search"></div>
      <div id="list"></div>
      <div id="homebody">
        <div class="cards">${section('food', SECTIONS.food)}${section('build', SECTIONS.build)}</div>
        <a class="banner" href="#/offers"><div><b>مواد غذائية ومواد بناء</b><span>بجودة عالية وأسعار مناسبة</span></div>${d.items.slice(0, 3).map(p => `<img src="${h(p.image)}" alt="" width="64" height="64">`).join('')}</a>
        <h2 class="star">${icon('star')} أقسام مميزة</h2><div class="cats">${d.featured.map(bubble).join('')}</div>
        <h2>${d.sale ? 'أحدث العروض' : 'أحدث الأصناف'}</h2><div class="rail">${d.items.map(card).join('')}</div>
        </div>`;
  },

  async offers() {
    const items = await Api.call('offers');
    view.items = items; view.more = false;
    return head('عروض خاصة', '#/') + (items.length ? `<div id="list">${list()}</div>` : empty('لا توجد عروض الآن. تابعنا قريبًا', browse, 'star'));
  },

  async s(sec, cat) {
    if (!SECTIONS[sec]) return pages.home();
    const k = sec + '/' + (cat || '');
    if (view.key !== k) Object.assign(view, { key: k, section: sec, cat: cat ? decodeURIComponent(cat) : '', q: '' });
    view.section = sec;
    view.page = 0;
    const r = await Api.call('catalog', { section: sec, category: view.cat, q: view.q });
    view.items = r.items; view.more = r.more;
    return `${head(SECTIONS[sec], '#/', `<button class="hbtn" data-act="layout" aria-label="تغيير طريقة العرض" aria-pressed="${!!view.rows}">${icon('grid')}</button>`)}
      <div class="search">${icon('search')}<input id="q" type="search" placeholder="ابحث في ${SECTIONS[sec]}" aria-label="ابحث" value="${h(view.q)}"></div>
      <div class="chips">${['', ...r.categories].map(c => `<button data-act="cat" data-v="${h(c)}" aria-pressed="${c === view.cat}">${h(c || 'الكل')}</button>`).join('')}</div>
      <div id="list">${list()}</div>`;
  },

  async p(id) {
    const [p] = await Api.call('products', { ids: [id] });
    if (!p) return head('الصنف', '#/') + empty('هذا الصنف لم يعد متوفرًا', browse);
    const first = p.variants.find(v => v.available) || p.variants[0];
    view.product = { p, vid: first.id };
    const hero = p.hero || p.image;
    return `<div class="hero ${p.hero ? 'full' : ''}">${hero ? `<img src="${h(hero)}" alt="${h(p.name)}">` : pic(p)}
        <a class="round start" href="#/s/${p.section}" aria-label="رجوع">${icon('back')}</a>
        <button class="round end" data-act="fav" data-id="${p.id}" aria-label="المفضلة" aria-pressed="${favs.includes(p.id)}">${icon('heart')}</button></div>
      <h1 class="pname">${h(p.name)}</h1><p class="soft">${SECTIONS[p.section]} · ${h(p.category)}</p><div id="pprice">${detailPrice(first)}</div>
      ${p.desc ? `<p class="soft">${h(p.desc)}</p>` : ''}
      <h2>الوحدة</h2><div class="sizes">${p.variants.map(v => `<button data-act="size" data-id="${v.id}" aria-pressed="${v === first}" ${v.available ? '' : 'disabled'}>${h(v.name)}</button>`).join('')}</div>
      <button class="main wide" data-act="add" ${first.available ? '' : 'disabled'}>${icon('cart')}أضف إلى السلة</button>`;
  },

  async cart() {
    if (!cart.length) return head('سلة التسوق', '#/') + empty('سلتك فارغة. اختر قسمًا وأضف أول صنف', browse, 'cart');
    const total = selected().reduce((t, i) => t + i.price * i.qty, 0);
    return `${head('سلة التسوق', '#/')}${cart.map((i, n) => `<div class="row cartrow">
      <input type="checkbox" class="check" data-n="${n}" ${i.sel === false ? '' : 'checked'} aria-label="اختيار ${h(i.name)}">
      <div><h3>${h(i.name)}</h3><p class="soft">${h(i.variant)}</p><p class="price">${money(i.price * i.qty)}</p>
        <div class="qty"><button data-act="qty" data-n="${n}" data-d="1" aria-label="زد الكمية">${icon('plus')}</button><b>${i.qty}</b>
        <button data-act="qty" data-n="${n}" data-d="-1" aria-label="أنقص الكمية">${icon('minus')}</button>
        <button data-act="remove" data-n="${n}" aria-label="احذف من السلة">${icon('trash')}</button></div></div>
      ${pic({ image: i.image, name: i.name })}</div>`).join('')}
      <p class="total"><span>إجمالي السلة</span><b>${money(total)}</b></p>
      ${selected().length ? `<a class="btn main wide" href="#/checkout">${icon('lock')}إتمام الطلب</a><a class="btn wide" href="#/quote">${icon('doc')}تصدير السلة كفاتورة PDF</a>` : '<p class="soft">اختر صنفًا واحدًا على الأقل لإتمام الطلب</p>'}`;
  },

  async login() {
    const o = view.otp || { step: 1 };
    return `${head('تسجيل الدخول', '#/')}<p class="soft">سجّل برقم هاتفك لإتمام الطلب. نرسل لك رمز تأكيد من 6 أرقام.</p>
      ${o.step === 1 ? `${field('lname', 'الاسم الرباعي (للتسجيل لأول مرة)', form.lname, 'autocomplete="name"')}${field('lphone', 'رقم الهاتف (مع رمز الدولة إن كنت خارج اليمن)', form.lphone, 'type="tel" autocomplete="tel"')}
        <button class="main wide" data-act="otpSend">إرسال رمز التأكيد</button>`
      : `<p>أُرسل الرمز إلى <bdi>${h(o.phone)}</bdi></p>${o.dev ? `<p class="demo">رمز تجريبي (وضع التجربة): <b>${h(o.dev)}</b></p>` : ''}
        ${field('lcode', 'رمز التأكيد', '', 'inputmode="numeric" autocomplete="one-time-code" maxlength="6"')}
        <button class="main wide" data-act="otpCheck">تأكيد ودخول</button><button class="wide" data-act="otpBack">تغيير الرقم</button>`}`;
  },

  async checkout() {
    if (!selected().length) return pages.cart();
    if (!settings.me) { view.next = '#/checkout'; return pages.login(); }
    const totals = sectionTotals(), secs = Object.keys(totals);
    const total = secs.reduce((t, k) => t + totals[k], 0);
    const accs = (k, kind) => settings.accounts.filter(a => a.section === k && (a.kind || 'wallet') === kind);
    const avail = kind => secs.every(k => accs(k, kind).length);
    let method = form.method;
    if (!['wallet', 'exchange', 'reserve'].includes(method) || (method !== 'reserve' && !avail(method))) method = avail('wallet') ? 'wallet' : 'reserve';
    const fulfil = form.fulfil === 'delivery' ? 'delivery' : 'pickup';
    const opt = (name, value, on, title, sub) => `<label class="opt"><input type="radio" name="${name}" value="${value}" ${on ? 'checked' : ''}><span><b>${title}</b>${sub ? `<br><span class="soft">${sub}</span>` : ''}</span></label>`;
    const way = (value, i, title) => `<label class="way">${icon(i)}<b>${title}</b><input type="radio" name="fulfil" value="${value}" ${fulfil === value ? 'checked' : ''}></label>`;
    const pay = (k, kind) => {
      const list = accs(k, kind), pick = list.find(a => a.id === form['acc_' + k]) || list[0], ex = kind === 'exchange';
      return `<div class="row"><h3>${SECTIONS[k]}: ${ex ? 'احوّل عبر أي صرّافة' : 'حوّل'} ${money(totals[k])}</h3>
        ${list.length > 1 ? list.map(a => opt('acc_' + k, a.id, a === pick, h(ex ? a.holder : (a.provider ? 'محفظة ' + a.provider : 'المحفظة')), `<bdi>${h(a.number)}</bdi>`)).join('') : ''}
        ${ex ? `<p>اسم الشركة المستلمة:</p><p class="account">${h(pick.holder)}</p><p>رقم الاستلام:</p><p class="account"><bdi>${h(pick.number)}</bdi></p>`
             : `<p>إلى الرقم:</p><p class="account"><bdi>${h(pick.number)}</bdi></p><p class="soft">${h(pick.provider ? 'محفظة ' + pick.provider : 'أي محفظة إلكترونية يمنية')}${pick.holder ? ' · ' + h(pick.holder) : ''}</p>`}
        <button data-act="copy" data-v="${h(pick.number)}">${icon('copy')}نسخ الرقم</button>
        ${field('tx_' + k, ex ? 'رقم الحوالة' : 'رقم عملية التحويل', form['tx_' + k], 'autocomplete="off"')}</div>`;
    };
    return `${head('إتمام الطلب', '#/cart')}
      <p class="soft">الطلب باسم: <b>${h(settings.me.name)}</b> · <bdi>${h(settings.me.phone)}</bdi></p>
      <fieldset><legend>طريقة الاستلام</legend><div class="ways">${way('delivery', 'truck', 'التوصيل')}${way('pickup', 'store', 'الاستلام من المتجر')}</div></fieldset>
      ${fulfil === 'delivery' ? field('address', 'عنوان التوصيل', form.address, 'autocomplete="street-address"') : ''}
      ${field('recipientName', 'اسم المستلم، إن لم يكن أنت', form.recipientName)}
      ${field('recipientPhone', 'رقم المستلم', form.recipientPhone, 'type="tel"')}
      <fieldset><legend>طريقة الدفع</legend>
        ${avail('wallet') ? opt('method', 'wallet', method === 'wallet', 'تحويل عبر محفظة إلكترونية', 'جيب، فلوسك، ون كاش، إم فلوس وغيرها' + (secs.length > 1 ? '. لكل قسم رقم خاص به' : '')) : ''}
        ${avail('exchange') ? opt('method', 'exchange', method === 'exchange', 'حوالة عبر أي صرّافة إلى حساب الشركة', 'اسم الشركة ورقمها حسب القسم') : ''}
        ${opt('method', 'reserve', method === 'reserve', fulfil === 'delivery' ? 'الدفع عند الاستلام' : 'احجز وادفع في المتجر', 'يُلغى الطلب إن لم يُجهَّز للشحن أو يُستلم خلال ' + h(settings.reserveDays) + ' أيام')}</fieldset>
      ${method === 'wallet' ? `<p class="soft">افتح تطبيق محفظتك لإجراء التحويل:</p><div class="wapps">${settings.walletApps.map(w => `<a class="wapp" href="${h(w.url)}" target="_blank" rel="noopener"><i>${h(w.name[0])}</i><b>${h(w.name)}</b><small>فتح التطبيق</small></a>`).join('')}</div>` : ''}
      ${method !== 'reserve' ? secs.map(k => pay(k, method)).join('') : ''}
      <label>ملاحظات إضافية (اختياري)<textarea id="note" placeholder="اكتب ملاحظاتك هنا...">${h(form.note)}</textarea></label>
      ${secs.length > 1 ? `<p class="soft">سلتك من قسمين، فتصلك فاتورتان منفصلتان.</p>` : ''}
      <p class="total"><span>الإجمالي</span><b>${money(total)}</b></p>
      <button class="main wide" data-act="order">${icon('check')}تأكيد الطلب</button>`;
  },

  async quote() {
    const secs = [...new Set(selected().map(i => i.section))];
    if (!secs.length) return pages.cart();
    const orders = secs.map(k => { const items = selected().filter(i => i.section === k); return { quote: true, id: 0, section: k, name: settings.me?.name || '', phone: settings.me?.phone || '', items, total: items.reduce((t, i) => t + i.price * i.qty, 0), currency: settings.currency, createdAt: Date.now(), method: 'reserve', fulfil: 'pickup', status: 'reserved', stage: 0 }; });
    view.invoices = orders;
    return `${head('عرض سعر', '#/cart')}${orders.map(invoice).join('')}<button class="main wide" data-act="printInvoice">${icon('doc')}تصدير PDF (فاتورة رول)</button><a class="btn wide" href="#/checkout">${icon('lock')}إتمام الطلب</a>`;
  },

  async invoice(ids) {
    const keys = Store.get('v5:orders', []).filter(k => String(ids).split('-').includes(String(k.id)));
    const orders = keys.length ? (await Api.call('myOrders', { keys })).reverse() : [];
    view.invoices = orders;
    if (!orders.length) return head('الفاتورة', '#/orders') + empty('لم نجد هذه الفاتورة', browse, 'doc');
    return `${head(orders.length > 1 ? 'الفواتير' : 'الفاتورة', '#/orders')}${orders.map(invoice).join('')}
      <button class="main wide" data-act="printInvoice">${icon('doc')}تصدير PDF (فاتورة رول)</button>
      <button class="wide" data-act="shareInvoice">${icon('share')}إرسال الفاتورة للمتجر عبر واتساب</button>
      <button class="wide" data-act="copyInvoice">${icon('copy')}نسخ الفاتورة</button>
      <a class="btn wide" href="#/track/${orders[0].id}">${icon('truck')}متابعة الطلب</a>`;
  },

  async orders() {
    const keys = Store.get('v5:orders', []);
    const list = keys.length ? await Api.call('myOrders', { keys }) : [];
    return head('طلباتي', '#/') + (list.length ? list.map(o => orderCard(o, `<a class="btn main" href="#/track/${o.id}">متابعة</a><a class="btn" href="#/invoice/${o.id}">${icon('doc')}الفاتورة</a>`)).join('')
      : empty('لا توجد طلبات من هذا الجهاز', browse, 'list'));
  },

  async track(id) {
    const keys = Store.get('v5:orders', []);
    const o = (keys.length ? await Api.call('myOrders', { keys }) : []).find(x => x.id === +id);
    if (!o) return head('متابعة الطلب', '#/orders') + empty('لم نجد هذا الطلب', browse);
    const dead = ['cancelled', 'expired', 'rejected', 'refunded'].includes(o.status);
    const steps = ['تم استلام الطلب', 'جاري تجهيز الطلب', o.fulfil === 'delivery' ? 'تم شحن الطلب' : 'جاهز للاستلام', o.fulfil === 'delivery' ? 'تم التوصيل' : 'تم الاستلام'];
    const active = Math.min(3, o.stage + 1);
    return `${head('متابعة الطلب', '#/orders')}<img class="truck" src="${ASSET('truck.jpg')}" alt="" width="292" height="122">
      <p class="center"><span class="badge">${icon(BADGE[o.status])}${statusText(o)}</span></p>
      ${dead ? '' : `<ol class="timeline">${steps.map((t, i) => `<li class="${i <= o.stage ? 'done-step' : i === active ? 'now' : ''}"><i>${icon(i <= o.stage ? 'check' : i === active ? 'truck' : 'clock')}</i><div><b>${t}</b>${o.times?.[i] ? `<small>${date(o.times[i])}</small>` : ''}</div></li>`).join('')}</ol>`}
      <div class="number">رقم الطلب<b>#${o.id}</b></div>
      ${orderCard(o, `<a class="btn" href="#/invoice/${o.id}">${icon('doc')}الفاتورة</a>${o.status === 'reserved' && o.stage < 2 ? `<button class="bad" data-act="cancel" data-id="${o.id}">إلغاء الطلب</button>` : ''}`)}
      <a class="btn main wide" href="#/contact">${icon('headset')}التواصل مع الدعم</a>`;
  },

  async fav() {
    view.items = favs.length ? await Api.call('products', { ids: favs }) : []; view.more = false;
    return head('المفضلة', '#/') + (view.items.length ? `<div id="list">${list()}</div>` : empty('لم تضف أصنافًا بعد. اضغط القلب في صفحة الصنف', browse, 'heart'));
  },

  async account() {
    if (!settings.me) { view.next = '#/account'; return pages.login(); }
    return `${head('حسابي', '#/')}<div class="row"><b>${h(settings.me.name)}</b><p class="soft"><bdi>${h(settings.me.phone)}</bdi></p></div>
      ${field('address', 'عنوانك المفضل للتوصيل', form.address)}
      <a class="btn main wide" href="#/orders">${icon('list')}طلباتي</a><a class="btn wide" href="#/contact">${icon('headset')}رسائلي وخدمة العملاء</a>
      <button class="bad wide" data-act="logoutCustomer">تسجيل الخروج</button>`;
  },

  async more() {
    return `${head('المزيد', '#/')}
      <a class="btn wide" href="#/offers">${icon('star')}العروض</a><a class="btn wide" href="#/contact">${icon('headset')}تواصل معنا</a>
      <a class="btn wide" href="#/cart">${icon('cart')}سلة التسوق</a><a class="btn wide" href="#/about">${icon('info')}حول التطبيق</a>
      <a class="btn wide" href="#/admin">${icon('lock')}دخول الإدارة</a>
      <p class="soft center">${h(settings.pickupNote)}. مدة الحجز ${h(settings.reserveDays)} أيام.</p>`;
  },

  async about() {
    return `${head('حول التطبيق', '#/more')}<div class="center about"><img src="${ASSET('logo.jpg')}" alt="${h(settings.storeName)}" width="380" height="129">
      <p class="soft">مواد غذائية بالجملة ومواد بناء.<br>اطلب أو احجز من جوالك وادفع عبر أي محفظة إلكترونية يمنية أو حوالة صرافة.</p>
      <p class="soft">الإصدار 5.0</p></div>${credit()}
      <a class="btn wide" href="https://wa.me/967779339333" target="_blank" rel="noopener">${icon('chat')}تواصل مع المطوّر عبر واتساب</a>`;
  },

  async contact() {
    const s = settings, phones = s.phones?.length ? s.phones : [s.phone].filter(Boolean);
    const link = (cls, i, label, href) => href
      ? `<a class="${cls}" href="${h(href)}" aria-label="${label}" target="_blank" rel="noopener">${icon(i)}${cls.includes('sq') ? '' : label}</a>`
      : `<button class="${cls}" data-act="missing" aria-label="${label}">${icon(i)}${cls.includes('sq') ? '' : label}</button>`;
    return `${head('تواصل معنا', '#/more')}<div class="center support">${icon('headset')}<h2>خدمة العملاء والاستفسارات</h2><p>نحن هنا لخدمتكم دائمًا</p></div>
      ${phones.map(n => `<div class="row line"><b><bdi dir="ltr">${h(n)}</bdi></b><span class="acts"><a class="btn call" href="tel:${h(n)}" aria-label="اتصال بالرقم ${h(n)}">${icon('phone')}اتصال</a><a class="btn sq wa" href="https://wa.me/${h(n.startsWith('967') ? n : '967' + n.replace(/^0/, ''))}" target="_blank" rel="noopener" aria-label="واتساب ${h(n)}">${icon('chat')}</a></span></div>`).join('')}
      <a class="btn main wide" href="#/ticket/message">${icon('mail')}أرسل رسالة</a>
      <a class="btn outline wide" href="#/ticket/complaint">${icon('pen')}إرسال شكوى</a>
      <p class="or">أو عبر</p><div class="squares">
      ${link('btn sq wa', 'chat', 'واتساب', s.whatsapp && 'https://wa.me/' + s.whatsapp)}
      ${link('btn sq', 'pin', 'موقع المتجر', s.mapUrl)}
      ${link('btn sq', 'mail', 'البريد', s.email && 'mailto:' + s.email)}</div>
      ${s.email ? `<p class="soft center"><bdi>${h(s.email)}</bdi></p>` : ''}`;
  },

  async ticket(type) {
    const keys = Store.get('v5:tickets', []);
    const list = keys.length ? await Api.call('myTickets', { keys }) : [];
    return `${head(type === 'complaint' ? 'إرسال شكوى' : 'أرسل رسالة', '#/contact')}
      <label>نوع الرسالة<select id="ttype">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${k === type ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      ${field('tname', 'اسمك', settings.me?.name || form.lname)}${field('tphone', 'رقم هاتفك', settings.me?.phone || form.lphone, 'type="tel"')}
      ${field('torder', 'رقم الطلب (اختياري)', '', 'inputmode="numeric"')}
      <label>رسالتك<textarea id="tmsg"></textarea></label>
      <button class="main wide" data-act="ticket">أرسل</button>
      ${list.length ? '<h2>رسائلك</h2>' : ''}${list.map(t => `<div class="row"><b>${TYPES[t.type]}</b><p>${h(t.message)}</p>
        <p class="soft">${t.reply ? 'الرد: ' + h(t.reply) : 'بانتظار الرد'}</p></div>`).join('')}`;
  },

  async admin() {
    if (!Api.token) return `${head('دخول الإدارة', '#/more')}${field('pass', 'رمز الدخول', '', 'type="password" autocomplete="off"')}<button class="main wide" data-act="adminLogin">دخول</button>`;
    const d = await Api.call('adminData', { q: view.adminQ });
    view.admin = d; view.me = d.me;
    const tabs = {};
    if (d.me.perms.includes('orders')) tabs.orders = 'الطلبات';
    if (d.me.perms.includes('products')) tabs.products = 'الأصناف';
    if (d.me.perms.includes('prices') || d.me.perms.includes('products')) tabs.prices = 'الأسعار';
    if (d.me.perms.includes('tickets')) tabs.tickets = 'الرسائل';
    if (d.me.owner) { tabs.settings = 'الإعدادات'; tabs.admins = 'المسؤولون'; }
    if (!tabs[view.tab]) view.tab = Object.keys(tabs)[0];
    const count = s => d.orders.filter(o => o.status === s).length;
    return `${head('الإدارة · ' + h(d.me.name), '#/more', `<button class="hbtn" data-act="adminLogout" aria-label="خروج">${icon('x')}</button>`)}
      <div class="stats"><div><b>${count('reserved')}</b>حجوزات</div><div><b>${count('review')}</b>تحويلات للتأكيد</div><div><b>${d.tickets.filter(t => t.status === 'open').length}</b>رسائل جديدة</div></div>
      <div class="chips">${Object.entries(tabs).map(([k, v]) => `<button data-act="tab" data-v="${k}" aria-pressed="${k === view.tab}">${v}</button>`).join('')}</div>` + adminTabs[view.tab](d);
  }
};

const adminTabs = {
  orders: d => d.orders.length ? d.orders.map(o => orderCard(o, (d.next[o.status] || []).map(s =>
    `<button data-act="status" data-id="${o.id}" data-v="${s}">${ACTIONS[s]}</button>`).join('') +
    (['reserved', 'paid'].includes(o.status) && o.stage < 3 ? `<button class="main" data-act="stage" data-id="${o.id}" data-from="${o.stage}">${['ابدأ التجهيز', o.fulfil === 'delivery' ? 'تم الشحن' : 'جاهز للاستلام', o.fulfil === 'delivery' ? 'تم التوصيل' : 'تم الاستلام'][o.stage]}</button>` : '') +
    `<button data-act="aInvoice" data-id="${o.id}">${icon('doc')}الفاتورة</button>`)).join('') : empty('لا توجد طلبات بعد'),

  products(d) {
    if (view.edit) {
      const p = view.edit;
      const secs = Object.keys(SECTIONS).filter(k => d.me.sections.includes(k));
      return `<h2>${p.id ? 'تعديل صنف' : 'صنف جديد'}</h2>
        <label>القسم<select id="esec">${secs.map(k => `<option value="${k}" ${p.section === k ? 'selected' : ''}>${SECTIONS[k]}</option>`).join('')}</select></label>
        ${field('ename', 'اسم الصنف', p.name)}${field('edesc', 'وصف قصير (اختياري)', p.desc)}${field('ecat', 'التصنيف', p.category)}
        <label>صورة الصنف<input id="eimg" type="file" accept="image/*"></label><div id="preview" class="previewbox">${p.image ? pic(p) : ''}</div>
        ${p.image ? '<button data-act="noImage">إزالة الصورة</button>' : ''}
        <label>الوحدات والأسعار: سطر لكل وحدة بالشكل: الاسم | السعر | سعر التخفيض | غير متوفر<textarea id="evars">${h((p.variants || []).map(v => [v.name, v.price, v.sale ?? ''].join(' | ') + (v.available ? '' : ' | غير متوفر')).join('\n'))}</textarea></label>
        <label>الظهور<select id="eactive"><option value="1">ظاهر للزبائن</option><option value="" ${p.active === false ? 'selected' : ''}>مخفي</option></select></label>
        <button class="main wide" data-act="saveProduct">احفظ الصنف</button><button class="wide" data-act="closeEdit">رجوع دون حفظ</button>`;
    }
    return `<button class="main wide" data-act="edit">${icon('plus')}أضف صنفًا</button>
      <h2>استيراد من ملف CSV</h2><p class="soft">الأعمدة: section, category, name, variant, price, sale_price</p>
      <input id="csv" type="file" accept=".csv,text/csv" aria-label="ملف CSV"><div id="csvResult"></div>
      <h2>الأصناف (${d.productTotal})</h2><div class="search">${icon('search')}<input id="aq" type="search" placeholder="ابحث ثم اضغط إدخال" value="${h(view.adminQ)}"></div>
      ${d.products.map(p => `<div class="row prow">${pic(p, 'thumb')}<div><b>${h(p.name)}</b><br><span class="soft">${SECTIONS[p.section]} · ${h(p.category)}${p.active ? '' : ' · مخفي'}</span></div>
        <div class="acts"><button data-act="edit" data-id="${p.id}">تعديل</button><button class="bad" data-act="del" data-id="${p.id}" aria-label="حذف ${h(p.name)}">${icon('trash')}</button></div></div>`).join('')}`;
  },

  prices: d => `<div class="search">${icon('search')}<input id="aq" type="search" placeholder="ابحث عن صنف ثم اضغط إدخال" value="${h(view.adminQ)}"></div>
    ${d.products.map(p => `<div class="row"><b>${h(p.name)}</b> <span class="soft">${SECTIONS[p.section]}</span>
      ${p.variants.map(v => `<div class="prline" data-pid="${p.id}" data-vid="${v.id}"><span class="soft">${h(v.name)}</span>
        <input inputmode="decimal" class="pr" value="${v.price}" aria-label="السعر"><input inputmode="decimal" class="sl" value="${v.sale ?? ''}" placeholder="تخفيض" aria-label="سعر التخفيض">
        <button class="main" data-act="setPrice" aria-label="حفظ سعر ${h(p.name)}">${icon('check')}</button></div>`).join('')}</div>`).join('')}`,

  tickets: d => d.tickets.length ? d.tickets.map(t => `<div class="row"><b>${TYPES[t.type]}${t.orderId ? '، طلب رقم ' + t.orderId : ''}</b>
    <p>${h(t.message)}</p><p class="soft">${h(t.name)}، <bdi>${h(t.phone)}</bdi></p>
    ${t.reply ? `<p>الرد: ${h(t.reply)}</p>` : `<textarea id="r${t.id}" aria-label="الرد"></textarea><button class="main" data-act="reply" data-id="${t.id}">أرسل الرد</button>`}</div>`).join('') : empty('لا توجد رسائل'),

  settings(d) {
    const s = d.settings;
    view.accounts = view.accounts || structuredClone(s.accounts);
    const acc = (a, i) => `<div class="row" data-i="${i}"><label>القسم<select class="a-sec">${Object.entries(SECTIONS).map(([k, v]) => `<option value="${k}" ${a.section === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label>نوع الحساب<select class="a-kind"><option value="wallet" ${a.kind !== 'exchange' ? 'selected' : ''}>محفظة إلكترونية</option><option value="exchange" ${a.kind === 'exchange' ? 'selected' : ''}>حوالة صرافة (اسم الشركة ورقمها)</option></select></label>
      <label>نوع المحفظة<select class="a-prov"><option value="">غير محدد</option>${d.providers.map(p => `<option ${a.provider === p ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
      <label>الرقم (محفظة أو استلام حوالة)<input class="a-num" inputmode="numeric" value="${h(a.number)}"></label><label>اسم صاحب الحساب أو الشركة المستلمة<input class="a-holder" value="${h(a.holder)}"></label>
      <button class="bad" data-act="delAcc" data-i="${i}">${icon('trash')}حذف الحساب</button></div>`;
    return field('sname', 'اسم المتجر', s.storeName) + field('scur', 'العملة', s.currency) +
      field('sdays', 'مدة الحجز بالأيام (2 إلى 7)', s.reserveDays, 'inputmode="numeric"') +
      field('smax', 'أقصى طلبات مفتوحة لكل رقم', s.maxActivePerPhone, 'inputmode="numeric"') + field('spick', 'ملاحظة الاستلام', s.pickupNote) +
      '<h2>التواصل</h2>' + `<label>أرقام خدمة العملاء (رقم في كل سطر)<textarea id="sphones">${h((s.phones || []).join('\n'))}</textarea></label>` + field('stel', 'رقم الاتصال الاحتياطي', s.phone, 'type="tel"') + field('swa', 'واتساب مع رمز الدولة', s.whatsapp, 'type="tel"') +
      field('smail', 'البريد', s.email, 'type="email"') + field('smap', 'رابط الموقع على الخريطة (https)', s.mapUrl) +
      '<h2>حسابات استلام الأموال</h2><p class="soft">لكل قسم محفظة أو أكثر وحساب حوالة صرافة. يرى الزبون حسابات القسم الذي اشترى منه فقط. الحساب بلا رقم لا يظهر.</p>' +
      view.accounts.map(acc).join('') + `<button data-act="addAcc">${icon('plus')}إضافة حساب محفظة</button>` +
      '<button class="main wide" data-act="saveSettings">احفظ الإعدادات</button>';
  },

  admins(d) {
    const e = view.adminEdit || { perms: ['prices'], sections: ['build', 'food'] };
    return `<h2>رموز الدخول</h2><p class="soft">كل مسؤول له رمز خاص وصلاحيات وأقسام محددة. رمزك أنت يتحكم بكل شيء.</p>
      ${d.admins.map(a => `<div class="row"><b>${h(a.name)}</b><p class="soft">${a.perms.map(p => d.permNames[p]).join('، ')}<br>${a.sections.map(k => SECTIONS[k]).join('، ')}</p>
        <div class="line"><button data-act="editAdmin" data-id="${a.id}">تعديل</button><button class="bad" data-act="delAdmin" data-id="${a.id}">${icon('trash')}حذف</button></div></div>`).join('') || empty('لا يوجد مسؤولون آخرون بعد', '', 'user')}
      <h2>${e.id ? 'تعديل مسؤول' : 'إضافة مسؤول'}</h2>
      ${field('adname', 'الاسم', e.name)}${field('adcode', e.id ? 'رمز جديد (اتركه فارغًا ليبقى كما هو)' : 'رمز الدخول (6 أحرف أو أرقام على الأقل)', '', 'type="password" autocomplete="new-password"')}
      <fieldset><legend>الصلاحيات</legend>${Object.entries(d.permNames).map(([k, v]) => `<label class="opt"><input type="checkbox" class="ad-perm" value="${k}" ${e.perms.includes(k) ? 'checked' : ''}><span>${v}</span></label>`).join('')}</fieldset>
      <fieldset><legend>الأقسام</legend>${Object.entries(SECTIONS).map(([k, v]) => `<label class="opt"><input type="checkbox" class="ad-sec" value="${k}" ${e.sections.includes(k) ? 'checked' : ''}><span>${v}</span></label>`).join('')}</fieldset>
      <button class="main wide" data-act="saveAdmin">${e.id ? 'احفظ التعديل' : 'أضف المسؤول'}</button>${e.id ? '<button class="wide" data-act="cancelAdmin">إلغاء</button>' : ''}`;
  }
};

async function render(keepScroll) {
  const id = ++renderId;
  const [, route = '', arg, arg2] = location.hash.split('/');
  nav();
  if (!keepScroll) app.innerHTML = '<div aria-busy="true" aria-label="جارٍ التحميل"><div class="skel"></div><div class="skel"></div></div>';
  try {
    settings = await Api.call('settings');
    const html = await (pages[route] || pages.home)(arg, arg2);
    if (id !== renderId) return;
    app.classList.toggle('enter', !keepScroll);
    app.innerHTML = html;
    document.body.dataset.route = route;
    nav();
    if (!keepScroll) scrollTo(0, 0);
    watchMore(); watchCredit();
  } catch (e) {
    app.innerHTML = empty(h(e.message), '<button data-act="retry">أعد المحاولة</button>');
  }
}

/* حركة نص الحقوق تعمل فقط حين يكون ظاهرًا على الشاشة، توفيرًا للمعالج والبطارية */
let ioCredit;
function watchCredit() {
  ioCredit?.disconnect();
  const svg = $('svg[aria-hidden] filter')?.ownerSVGElement, el = $('.credit');
  svg?.pauseAnimations?.();
  if (!el || still || !('IntersectionObserver' in window)) return;
  ioCredit = new IntersectionObserver(es => {
    const on = es[0].isIntersecting;
    el.classList.toggle('live', on);
    on ? svg?.unpauseAnimations?.() : svg?.pauseAnimations?.();
  });
  ioCredit.observe(el);
}

/* تحميل الصفحة التالية تلقائيًا عند الوصول لآخر القائمة */
let io;
function watchMore() {
  io?.disconnect();
  const s = $('#sentinel');
  if (!s || !('IntersectionObserver' in window)) return;
  io = new IntersectionObserver(async es => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    try {
      const r = await Api.call('catalog', { section: view.section || 'all', category: view.cat, q: view.q, page: ++view.page });
      const n = view.items.length;
      view.items.push(...r.items); view.more = r.more;
      $('#grid').insertAdjacentHTML('beforeend', r.items.map((p, i) => card(p, n + i)).join(''));
      if (r.more) watchMore(); else s.remove();
    } catch (e) { toast(e.message); }
  }, { rootMargin: '600px' });
  io.observe(s);
}

async function refreshList() {
  const id = ++renderId;
  view.page = 0;
  const home = $('#homebody');
  if (home && !view.q) { home.hidden = false; $('#list').innerHTML = ''; return; }
  const r = await Api.call('catalog', { section: home ? 'all' : view.section, category: home ? '' : view.cat, q: view.q });
  if (id !== renderId) return;
  view.items = r.items; view.more = r.more;
  if (home) { home.hidden = true; view.section = 'all'; view.cat = ''; }
  $('#list').innerHTML = list();
  watchMore();
}

const shrink = file => new Promise((done, fail) => {
  const img = new Image(), url = URL.createObjectURL(file);
  img.onload = () => {
    const k = Math.min(1, 640 / Math.max(img.width, img.height));
    const c = document.createElement('canvas');
    c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    done(c.toDataURL('image/jpeg', 0.78));
  };
  img.onerror = () => fail(new Error('تعذّرت قراءة الصورة'));
  img.src = url;
});

function fly(from, image) {
  const to = ($('.fab') || $('#nav'))?.getBoundingClientRect();
  if (still || !from || !to?.width || !image) return;
  const el = document.createElement('img');
  el.src = image; el.alt = ''; el.className = 'fly';
  Object.assign(el.style, { left: from.left + 'px', top: from.top + 'px', width: from.width + 'px', height: from.height + 'px' });
  document.body.append(el);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
  el.animate([{ transform: 'none' }, { transform: `translate(${dx * .5}px,${dy * .2 - 60}px) scale(.55)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) scale(.08)`, opacity: .4 }],
    { duration: 600, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => el.remove();
}
function addToCart(p, v, qty) {
  const old = cart.find(i => i.vid === v.id && i.pid === p.id);
  if (old) { old.qty = Math.min(999, old.qty + qty); old.sel = true; }
  else cart.push({ pid: p.id, vid: v.id, section: p.section, name: p.name, variant: v.name, price: eff(v), qty, image: p.image });
  saveCart();
  navigator.vibrate?.(15);
}
function celebrate(message) {
  const d = document.createElement('div');
  d.className = 'done'; d.setAttribute('role', 'status');
  d.innerHTML = `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="30"/><path d="M26 41l10 10 19-21"/></svg>${h(message)}`;
  document.body.append(d); setTimeout(() => d.remove(), 1900);
}
/* تنبيه الكاشير: رنين وإشعار عند وصول طلب جديد، ما دامت لوحة الإدارة مفتوحة */
let feedTimer, lastMax = null, ringTimer, audioCtx;
function beep() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    audioCtx.resume?.();
    const t = audioCtx.currentTime;
    [[880, 0], [660, .25], [880, .5], [660, .75]].forEach(([f, d]) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'square'; o.frequency.value = f; g.gain.value = .16; o.connect(g); g.connect(audioCtx.destination); o.start(t + d); o.stop(t + d + .2);
    });
  } catch { /* الصوت غير متاح */ }
}
function stopRing() { clearInterval(ringTimer); ringTimer = null; const b = $('#alert'); if (b) b.hidden = true; document.title = 'جبلي'; }
function ring(o) {
  stopRing();
  const b = $('#alert');
  b.innerHTML = `<b>طلب جديد #${o.id} · ${SECTIONS[o.section]}</b><span>${h(o.name)} · ${Number(o.total).toLocaleString('en')} ${h(o.currency)}</span><div class="line"><button class="main" data-act="openOrders">عرض الطلب</button><button data-act="stopRing">إيقاف الرنين</button></div>`;
  b.hidden = false; beep(); ringTimer = setInterval(beep, 2000); navigator.vibrate?.([300, 150, 300]);
  document.title = '🔔 طلب جديد!';
  try { if ('Notification' in window && Notification.permission === 'granted') new Notification('طلب جديد #' + o.id, { body: o.name + ' · ' + o.total + ' ' + o.currency }); } catch { /* ignore */ }
}
async function pollFeed() {
  if (!Api.token) return;
  try {
    const f = await Api.call('feed');
    if (lastMax === null) lastMax = f.max;
    else if (f.max > lastMax) { lastMax = f.max; ring(f.latest); }
  } catch { /* لا صلاحية الطلبات أو انقطاع مؤقت */ }
}
function startFeed() {
  stopFeed(); lastMax = null;
  try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume?.(); } catch { /* ignore */ }
  if ('Notification' in window && Notification.permission === 'default') Notification.requestPermission();
  pollFeed(); feedTimer = setInterval(pollFeed, 5000);
}
function stopFeed() { clearInterval(feedTimer); stopRing(); }
const waLink = (text, to = '') => 'https://wa.me/' + to + '?text=' + encodeURIComponent(text);
const allInvoiceText = () => view.invoices.map(invoiceText).join('\n\n-----------\n\n');
const readAccounts = () => [...document.querySelectorAll('[data-i]')].map(r => ({
  id: view.accounts[+r.dataset.i]?.id, kind: r.querySelector('.a-kind').value, section: r.querySelector('.a-sec').value, provider: r.querySelector('.a-prov').value,
  number: r.querySelector('.a-num').value, holder: r.querySelector('.a-holder').value
}));

const acts = {
  async otpSend() {
    const r = await Api.call('otpRequest', { phone: val('lphone'), name: val('lname') });
    form.lname = val('lname'); form.lphone = val('lphone'); saveForm();
    view.otp = { step: 2, phone: val('lphone'), dev: r.dev }; return render(true);
  },
  async otpCheck() {
    const r = await Api.call('otpVerify', { phone: view.otp.phone, code: val('lcode') });
    Api.customer = r.token; Store.set('v5:ct', r.token); view.otp = null; toast('تم تسجيل دخولك');
    return location.hash.startsWith('#/login') ? go(view.next || '#/') : render();
  },
  otpBack() { view.otp = null; return render(true); },
  async logoutCustomer() { await Api.call('logout'); Api.customer = ''; Store.set('v5:ct', ''); toast('تم تسجيل الخروج'); return go('#/'); },
  printInvoice() {
    if (window.AndroidBridge) return AndroidBridge.printInvoice(500 + view.invoices.reduce((t, o) => t + o.items.length, 0) * 90 + view.invoices.length * 260);
    window.print();
  },
  stopRing() { stopRing(); },
  openOrders() { stopRing(); view.tab = 'orders'; go('#/admin'); return render(); },
  retry: () => render(),
  cat(b) { view.cat = b.dataset.v; document.querySelectorAll('[data-act=cat]').forEach(x => x.setAttribute('aria-pressed', x === b)); return refreshList(); },
  layout(b) { view.rows = !view.rows; b.setAttribute('aria-pressed', view.rows); $('#list').innerHTML = list(); watchMore(); },
  size(b) {
    view.product.vid = +b.dataset.id;
    document.querySelectorAll('[data-act=size]').forEach(x => x.setAttribute('aria-pressed', x === b));
    $('#pprice').innerHTML = detailPrice(view.product.p.variants.find(v => v.id === view.product.vid));
  },
  fav(b) {
    const id = +b.dataset.id, on = !favs.includes(id);
    favs = on ? [...favs, id] : favs.filter(x => x !== id);
    Store.set('v5:fav', favs); b.setAttribute('aria-pressed', on); toast(on ? 'أُضيف إلى المفضلة' : 'أُزيل من المفضلة');
  },
  add() {
    const { p, vid } = view.product;
    const from = $('.hero').getBoundingClientRect();
    addToCart(p, p.variants.find(v => v.id === vid), 1);
    fly(from, p.image); toast('أُضيف إلى السلة');
    $('#bar').innerHTML = `<a class="fab" href="#/cart" aria-label="السلة">${icon('cart')}<span class="count">${cart.reduce((n, i) => n + i.qty, 0)}</span></a>`;
  },
  quick(b) {
    const p = view.items.find(x => x.id === +b.dataset.id);
    if (p.variants.length > 1) return go('#/p/' + p.id);
    const from = b.parentElement.querySelector('.pic').getBoundingClientRect();
    addToCart(p, p.variants[0], 1); fly(from, p.image); toast('أُضيف إلى السلة');
  },
  qty(b) {
    const i = cart[+b.dataset.n];
    i.qty = Math.min(999, i.qty + +b.dataset.d);
    if (i.qty < 1) cart.splice(+b.dataset.n, 1);
    saveCart(); return render(true);
  },
  remove(b) { cart.splice(+b.dataset.n, 1); saveCart(); return render(true); },
  async copy(b) {
    try { await navigator.clipboard.writeText(b.dataset.v); toast('نُسخ الرقم'); }
    catch { toast('تعذّر النسخ. اضغط على الرقم مطولًا لنسخه'); }
  },
  missing: () => toast('لم تُضف الإدارة هذه الوسيلة بعد'),
  async order() {
    const method = $('[name=method]:checked').value, fulfil = $('[name=fulfil]:checked').value, secs = Object.keys(sectionTotals());
    const checks = [];
    if (fulfil === 'delivery') checks.push(['address', val('address').length >= 5, 'اكتب عنوان التوصيل بوضوح']);
    if (method !== 'reserve') secs.forEach(k => checks.push(['tx_' + k, val('tx_' + k).length >= 4, method === 'exchange' ? 'اكتب رقم الحوالة من إيصال الصرّاف' : 'اكتب رقم العملية من إشعار المحفظة']));
    document.querySelectorAll('.err').forEach(e => e.remove());
    const bad = checks.filter(([id, ok, msg]) => {
      const el = $('#' + id);
      el.setAttribute('aria-invalid', !ok);
      if (!ok) { el.insertAdjacentHTML('afterend', `<span class="err" id="${id}-e">${msg}</span>`); el.setAttribute('aria-describedby', id + '-e'); }
      return !ok;
    });
    if (bad.length) return $('#' + bad[0][0]).focus();
    const pay = {};
    if (method !== 'reserve') secs.forEach(k => { pay[k] = { accountId: $(`[name=acc_${k}]:checked`)?.value || settings.accounts.find(a => a.section === k && (a.kind || 'wallet') === method && a.number).id, txRef: val('tx_' + k) }; });
    const r = await Api.call('placeOrder', { ...form, method, fulfil, address: val('address'), note: val('note'), pay, items: selected().map(({ pid, vid, qty }) => ({ pid, vid, qty })) });
    Store.set('v5:orders', [...Store.get('v5:orders', []), ...r.orders.map(x => ({ id: x.order.id, key: x.key }))]);
    cart = cart.filter(i => i.sel === false);
    secs.forEach(k => delete form['tx_' + k]); delete form.note; saveForm(); saveCart();
    celebrate(r.orders[0].order.status === 'reserved' ? 'تم الحجز' : 'وصلنا طلبك');
    go('#/invoice/' + r.orders.map(x => x.order.id).join('-'));
  },
  async cancel(b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'اضغط مرة أخرى لتأكيد الإلغاء'; return; }
    const k = Store.get('v5:orders', []).find(x => x.id === +b.dataset.id);
    await Api.call('cancelMyOrder', k); toast('أُلغي الطلب'); return render(true);
  },
  shareInvoice: () => { window.open(waLink(allInvoiceText(), settings.whatsapp), '_blank'); },
  async copyInvoice() {
    try { await navigator.clipboard.writeText(allInvoiceText()); toast('نُسخت الفاتورة'); } catch { toast('تعذّر النسخ'); }
  },
  async ticket() {
    const r = await Api.call('openTicket', { type: val('ttype'), name: val('tname'), phone: val('tphone'), orderId: val('torder'), message: val('tmsg') });
    Store.set('v5:tickets', [...Store.get('v5:tickets', []), r]); toast('وصلت رسالتك'); return render();
  },
  /* الإدارة */
  async adminLogin() { const r = await Api.call('login', { password: val('pass') }); Api.token = r.token; view.tab = 'orders'; startFeed(); return render(); },
  adminLogout() { Api.token = ''; view.me = null; stopFeed(); return render(); },
  tab(b) { view.tab = b.dataset.v; view.edit = null; view.accounts = null; view.adminEdit = null; view.adminQ = ''; return render(); },
  async status(b) { await Api.call('setOrderStatus', { id: +b.dataset.id, status: b.dataset.v }); toast('تم التحديث'); return render(true); },
  async stage(b) { await Api.call('advanceStage', { id: +b.dataset.id, from: +b.dataset.from }); toast('تم تحديث مرحلة الطلب'); return render(true); },
  aInvoice(b) { const o = view.admin.orders.find(x => x.id === +b.dataset.id); window.open(waLink(invoiceText(o), o.phone), '_blank'); },
  edit(b) { view.edit = b.dataset.id ? structuredClone(view.admin.products.find(p => p.id === +b.dataset.id)) : { section: view.me.sections[0], variants: [] }; return render(); },
  closeEdit() { view.edit = null; return render(); },
  noImage() { view.edit.image = ''; return render(true); },
  async saveProduct() {
    const old = view.edit.variants || [];
    const variants = val('evars').split('\n').filter(l => l.trim()).map(l => {
      const [name, price, sale, stock] = l.split('|').map(x => x.trim());
      return { id: old.find(v => v.name === name)?.id, name, price, sale: sale || null, available: stock !== 'غير متوفر' };
    });
    await Api.call('saveProduct', { product: { id: view.edit.id, hero: view.edit.hero, section: val('esec'), name: val('ename'), desc: val('edesc'), category: val('ecat'), image: view.edit.image, active: !!val('eactive'), variants } });
    view.edit = null; toast('حُفظ الصنف'); return render();
  },
  async del(b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.classList.add('armed'); toast('اضغط مرة أخرى لتأكيد الحذف'); return; }
    await Api.call('deleteProduct', { id: +b.dataset.id }); toast('حُذف الصنف'); return render(true);
  },
  async setPrice(b) {
    const r = b.closest('.prline');
    await Api.call('setPrice', { pid: +r.dataset.pid, vid: +r.dataset.vid, price: r.querySelector('.pr').value, sale: r.querySelector('.sl').value });
    toast('حُفظ السعر');
  },
  async reply(b) { await Api.call('replyTicket', { id: +b.dataset.id, reply: val('r' + b.dataset.id) }); toast('أُرسل الرد'); return render(true); },
  addAcc() { view.accounts = [...readAccounts(), { kind: 'wallet', section: 'food', provider: '', number: '', holder: '' }]; return render(true); },
  delAcc(b) { view.accounts = readAccounts().filter((_, i) => i !== +b.dataset.i); return render(true); },
  async saveSettings() {
    await Api.call('saveSettings', { settings: {
      storeName: val('sname'), currency: val('scur'), reserveDays: val('sdays'), maxActivePerPhone: val('smax'), pickupNote: val('spick'),
      phones: val('sphones'), phone: val('stel'), whatsapp: val('swa'), email: val('smail'), mapUrl: val('smap'), accounts: readAccounts()
    } });
    view.accounts = null; toast('حُفظت الإعدادات'); return render(true);
  },
  async saveAdmin() {
    const e = view.adminEdit || {};
    await Api.call('saveAdmin', { id: e.id, name: val('adname'), code: val('adcode'), perms: [...document.querySelectorAll('.ad-perm:checked')].map(x => x.value), sections: [...document.querySelectorAll('.ad-sec:checked')].map(x => x.value) });
    view.adminEdit = null; toast('حُفظ المسؤول'); return render(true);
  },
  editAdmin(b) { view.adminEdit = structuredClone(view.admin.admins.find(a => a.id === +b.dataset.id)); return render(true); },
  cancelAdmin() { view.adminEdit = null; return render(true); },
  async delAdmin(b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'اضغط مرة أخرى للحذف'; return; }
    await Api.call('deleteAdmin', { id: +b.dataset.id }); toast('حُذف المسؤول'); return render(true);
  }
};

let busy = false;
document.addEventListener('click', async e => {
  /* التنقل داخل التطبيق يستبدل الصفحة الحالية، فلا يتراكم سجل الرجوع */
  const link = e.target.closest('a[href^="#/"]');
  if (link) { e.preventDefault(); if (link.getAttribute('href') !== location.hash) go(link.getAttribute('href')); return; }
  const b = e.target.closest('[data-act]');
  if (!b || busy) return;
  busy = true; b.setAttribute('aria-busy', 'true');
  try { await acts[b.dataset.act](b); } catch (err) { toast(err.message); } finally { busy = false; b.removeAttribute('aria-busy'); }
});

let searchTimer;
document.addEventListener('input', e => {
  const t = e.target;
  if (/^(lname|lphone)$/.test(t.id)) { form[t.id] = t.value; saveForm(); }
  if (t.getAttribute('aria-invalid') === 'true') { t.removeAttribute('aria-invalid'); t.nextElementSibling?.classList.contains('err') && t.nextElementSibling.remove(); }
  if (/^(recipientName|recipientPhone|address|note|tx_\w+)$/.test(t.id)) { form[t.id] = t.value; saveForm(); }
  if (t.id === 'q') { view.q = t.value; clearTimeout(searchTimer); searchTimer = setTimeout(() => refreshList().catch(x => toast(x.message)), 200); }
});

document.addEventListener('change', async e => {
  const t = e.target;
  try {
    if (t.matches('.check')) { cart[+t.dataset.n].sel = t.checked; saveCart(); await render(true); }
    else if (['method', 'fulfil'].includes(t.name) || /^acc_/.test(t.name)) { form[t.name] = t.value; saveForm(); await render(true); }
    else if (t.id === 'eimg' && t.files[0]) { view.edit.image = await shrink(t.files[0]); $('#preview').innerHTML = pic({ image: view.edit.image, name: ' ' }); }
    else if (t.id === 'aq') { view.adminQ = t.value; await render(true); }
    else if (t.id === 'csv' && t.files[0]) {
      const r = await Api.call('importCsv', { csv: await t.files[0].text() });
      $('#csvResult').innerHTML = `<div class="row">أُضيف ${r.added} وحُدّث ${r.updated}. أخطاء: ${r.errorCount}${r.errors.map(x => `<p class="soft">${h(x)}</p>`).join('')}</div>`;
    }
  } catch (err) { toast(err.message); }
});

addEventListener('hashchange', () => render());
render();
})();

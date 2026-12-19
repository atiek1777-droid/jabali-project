(() => {
const $ = s => document.querySelector(s);
const app = $('#app');
const h = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SECTIONS = { build: 'مواد البناء', food: 'المواد الغذائية' };
const STATUS = { reserved: 'محجوز، بانتظار استلامك', review: 'بانتظار تأكيد التحويل', paid: 'تم تأكيد الدفع', collected: 'تم الاستلام', cancelled: 'ملغى', expired: 'انتهت مدة الحجز', rejected: 'لم يتأكد التحويل', refunded: 'مسترجع' };
const ACTIONS = { collected: 'تم التسليم', cancelled: 'إلغاء', paid: 'تم الدفع واعتماد الطلب', rejected: 'لم يصل المبلغ', refunded: 'تم استرجاع المبلغ' };
const TYPES = { complaint: 'شكوى', return: 'استرجاع قطعة', question: 'استفسار', message: 'رسالة' };
const COUNTRIES = [['967', 'اليمن'], ['966', 'السعودية'], ['971', 'الإمارات'], ['965', 'الكويت'], ['974', 'قطر'], ['968', 'عُمان'], ['973', 'البحرين'], ['20', 'مصر'], ['962', 'الأردن'], ['964', 'العراق'], ['249', 'السودان'], ['90', 'تركيا'], ['44', 'بريطانيا'], ['49', 'ألمانيا'], ['33', 'فرنسا'], ['39', 'إيطاليا'], ['1', 'أمريكا وكندا'], ['60', 'ماليزيا'], ['62', 'إندونيسيا'], ['91', 'الهند']];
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
  down: 'M6 9l6 6 6-6', scan: 'M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M8 10h8v4H8z',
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
  $('#nav').hidden = !['', 's', 'orders', 'fav', 'account', 'more', 'cart', 'offers'].includes(cur);
  const on = r => cur === r || (r === '' && ['s', 'offers'].includes(cur));
  $('#nav').innerHTML = [['account', 'حسابي', 'user'], ['cart', 'السلة', 'cart'], ['', 'الرئيسية', 'home'], ['fav', 'المفضلة', 'heart'], ['more', 'المزيد', 'grid']]
    .map(([r, t, i]) => `<a href="#/${r}" class="${r === '' ? 'home-btn' : ''}" ${on(r) ? 'aria-current="page"' : ''}>${icon(i)}<span>${t}</span>${r === 'cart' && count ? `<em class="count">${count}</em>` : ''}</a>`).join('');
  $('#bar').innerHTML = '';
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
    const keys = Store.get('v5:orders', []);
    let active = 0;
    if (keys.length || settings.me) { try { active = (await Api.call('myOrders', { keys })).filter(o => ['review', 'reserved', 'paid'].includes(o.status) && o.stage < 3).length; } catch { /* ignore */ } }
    const feat = [['c_oil', 'الزيوت', 'food', 'السكر والزيوت'], ['c_water', 'المياه', 'food', 'الحلويات والمشروبات'], ['c_rice', 'الأرز', 'food', 'الأرز والدقيق'], ['c_iron', 'الحديد', 'build', 'الحديد'], ['c_cement', 'الأسمنت', 'build', 'الأسمنت']];
    const zone = (href, label, act) => act ? `<button class="zone" data-act="${act}" aria-label="${label}"></button>` : `<a class="zone" href="${href}" aria-label="${label}"></a>`;
    return `<div class="top"><img class="vl" src="${ASSET('h_left.jpg')}" alt=""><img class="vr" src="${ASSET('h_right.jpg')}" alt="">
        <div class="bar" dir="ltr"><button class="pill" data-act="loc">${icon('pin')}<b>ذمار – عتمة</b>${icon('down')}</button>
          <span class="grow"></span><a class="rb" href="#/orders" aria-label="طلباتي${active ? '، ' + active + ' نشطة' : ''}">${icon('bell')}${active ? `<em class="count">${active}</em>` : ''}</a><a class="rb" href="#/more" aria-label="المزيد">${icon('menu')}</a></div>
        <img class="logo" src="${ASSET('logo.jpg')}" alt="${h(settings.storeName)}" width="380" height="129">
        <div class="search">${icon('search')}<input id="q" type="search" placeholder="ابحث عن منتج أو تصنيف..." aria-label="ابحث عن منتج أو تصنيف" enterkeyhint="search"><button class="scan" data-act="focusSearch" aria-label="بحث">${icon('scan')}</button></div></div>
      <div id="list"></div>
      <div id="homebody">
        <a class="pic-link hero-img" href="#/s/food"><img src="${ASSET('hero.jpg')}" alt="تسوق بذكاء وبأفضل الأسعار" width="900" height="282"></a>
        <div class="tiles"><a class="pic-link" href="#/s/food"><img src="${ASSET('tile_food.jpg')}" alt="المواد الغذائية: كل احتياجاتك اليومية" width="432" height="342"></a><a class="pic-link" href="#/s/build"><img src="${ASSET('tile_build.jpg')}" alt="مواد البناء: جودة تبني مستقبلك" width="432" height="342"></a></div>
        <div class="feat"><img src="${ASSET('feat.jpg')}" alt="" width="898" height="108">${zone('#/more', 'مميزات وأقسام')}${zone('', 'دفع آمن', 'toastPay')}${zone('', 'التوصيل السريع', 'toastDeliver')}${zone('#/offers', 'عروض خاصة')}${zone('#/contact', 'الدعم الفني')}</div>
        <h2 class="featured"><span>${icon('star')} أقسام مميزة</span></h2>
        <div class="rail cards5">${feat.map(([f, n, sec, cat]) => `<a class="pic-link" href="#/s/${sec}/${encodeURIComponent(cat)}" aria-label="${n}"><img src="${ASSET(f + '.jpg')}" alt="${n}" width="174" height="199" loading="lazy"></a>`).join('')}</div>
        <a class="pic-link" href="#/s/food"><img src="${ASSET('deliver.jpg')}" alt="التوصيل السريع لجميع مناطق ذمار" width="898" height="162" loading="lazy"></a>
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
    const secs = ['food', 'build'].filter(k => cart.some(i => i.section === k));
    const group = k => {
      const list = cart.map((i, n) => [i, n]).filter(([i]) => i.section === k), sel = list.filter(([i]) => i.sel !== false);
      const tot = sel.reduce((t, [i]) => t + i.price * i.qty, 0);
      return `<h2 class="sec-title ${k}">${icon(k)} ${SECTIONS[k]}</h2>${list.map(([i, n]) => `<div class="row cartrow">
        <input type="checkbox" class="check" data-n="${n}" ${i.sel === false ? '' : 'checked'} aria-label="اختيار ${h(i.name)}">
        <div><h3>${h(i.name)}</h3><p class="soft">${h(i.variant)}</p><p class="price">${money(i.price * i.qty)}</p>
          <div class="qty"><button data-act="qty" data-n="${n}" data-d="1" aria-label="زد الكمية">${icon('plus')}</button><b>${i.qty}</b>
          <button data-act="qty" data-n="${n}" data-d="-1" aria-label="أنقص الكمية">${icon('minus')}</button>
          <button data-act="remove" data-n="${n}" aria-label="احذف من السلة">${icon('trash')}</button></div></div>
        ${pic({ image: i.image, name: i.name })}</div>`).join('')}
        <p class="total"><span>إجمالي ${SECTIONS[k]}</span><b>${money(tot)}</b></p>
        ${sel.length ? `<a class="btn main wide" href="#/checkout/${k}">${icon('lock')}إتمام طلب ${SECTIONS[k]}</a>` : '<p class="soft">اختر صنفًا واحدًا على الأقل لإتمام الطلب</p>'}`;
    };
    return `${head('سلة التسوق', '#/')}${secs.length > 1 ? '<p class="soft">لكل قسم سلة وفاتورة ومحفظة دفع منفصلة، فأتمم طلب كل قسم على حدة.</p>' : ''}${secs.map(group).join('')}
      <a class="btn wide" href="#/quote">${icon('doc')}تصدير السلة كفاتورة PDF</a>`;
  },

  async login() {
    const o = view.otp || { step: 1 };
    const ch = settings.otpChannels || ['sms'];
    return `${head('تسجيل الدخول', '#/')}<p class="soft">سجّل برقم هاتفك لإتمام الطلب. نرسل لك رمز تأكيد من 6 أرقام.</p>
      ${o.step === 1 ? `${field('lname', 'الاسم الرباعي (للتسجيل لأول مرة)', form.lname, 'autocomplete="name"')}
        <label>الدولة<select id="lcc">${COUNTRIES.map(([c, n]) => `<option value="${c}" ${(form.lcc || '967') === c ? 'selected' : ''}>${n} (+${c})</option>`).join('')}</select></label>
        ${field('lphone', 'رقم الهاتف بدون رمز الدولة', form.lphone, 'type="tel" autocomplete="tel-national" inputmode="numeric"')}
        ${ch.includes('sms') ? `<button class="main wide" data-act="otpSend" data-ch="sms">إرسال الرمز برسالة نصية</button>` : ''}
        ${ch.includes('whatsapp') ? `<button class="call wide" data-act="otpSend" data-ch="whatsapp">${icon('chat')}إرسال الرمز عبر واتساب</button>` : ''}`
      : `<p>أُرسل الرمز إلى <bdi dir="ltr">+${h(o.phone)}</bdi> ${o.channel === 'whatsapp' ? 'عبر واتساب' : 'برسالة نصية'}</p>${o.dev ? `<p class="demo">رمز تجريبي (وضع التجربة): <b>${h(o.dev)}</b></p>` : ''}
        ${field('lcode', 'رمز التأكيد', '', 'inputmode="numeric" autocomplete="one-time-code" maxlength="6"')}
        <button class="main wide" data-act="otpCheck">تأكيد ودخول</button><button class="wide" data-act="otpBack">تغيير الرقم أو الطريقة</button>`}`;
  },

  async checkout(sec) {
    if (!SECTIONS[sec] || !selected().some(i => i.section === sec)) return pages.cart();
    if (!settings.me) { view.next = '#/checkout/' + sec; return pages.login(); }
    const secs = [sec], totals = { [sec]: selected().filter(i => i.section === sec).reduce((t, i) => t + i.price * i.qty, 0) };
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
    return `${head('إتمام طلب ' + SECTIONS[sec], '#/cart')}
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
            <p class="total"><span>الإجمالي</span><b>${money(total)}</b></p>
      <button class="main wide" data-act="order">${icon('check')}تأكيد الطلب</button>`;
  },

  async quote() {
    const secs = [...new Set(selected().map(i => i.section))];
    if (!secs.length) return pages.cart();
    const orders = secs.map(k => { const items = selected().filter(i => i.section === k); return { quote: true, id: 0, section: k, name: settings.me?.name || '', phone: settings.me?.phone || '', items, total: items.reduce((t, i) => t + i.price * i.qty, 0), currency: settings.currency, createdAt: Date.now(), method: 'reserve', fulfil: 'pickup', status: 'reserved', stage: 0 }; });
    view.invoices = orders;
    return `${head('عرض سعر', '#/cart')}<div id="invbox"><div class="skel"></div></div><button class="main wide" data-act="saveInvoice" data-k="pdf">${icon('doc')}تحميل عرض السعر PDF</button><button class="wide" data-act="saveInvoice" data-k="png">${icon('share')}حفظ كصورة</button><a class="btn wide" href="#/cart">${icon('cart')}العودة للسلة</a>`;
  },

  async invoice(ids) {
    const keys = Store.get('v5:orders', []).filter(k => String(ids).split('-').includes(String(k.id)));
    const want = String(ids).split('-');
    const orders = keys.length ? (await Api.call('myOrders', { keys })).filter(o => want.includes(String(o.id))).reverse() : [];
    view.invoices = orders;
    if (!orders.length) return head('الفاتورة', '#/orders') + empty('لم نجد هذه الفاتورة', browse, 'doc');
    return `${head(orders.length > 1 ? 'الفواتير' : 'الفاتورة', '#/orders')}<div id="invbox"><div class="skel"></div></div>
      <button class="main wide" data-act="saveInvoice" data-k="pdf">${icon('doc')}تحميل الفاتورة PDF</button>
      <button class="wide" data-act="saveInvoice" data-k="png">${icon('share')}حفظ الفاتورة كصورة</button>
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
    const s = settings, phones = (s.phones || []).map(x => (typeof x === 'string' ? { number: x, role: '' } : x));
    const link = (cls, i, label, href) => href
      ? `<a class="${cls}" href="${h(href)}" aria-label="${label}" target="_blank" rel="noopener">${icon(i)}${cls.includes('sq') ? '' : label}</a>`
      : `<button class="${cls}" data-act="missing" aria-label="${label}">${icon(i)}${cls.includes('sq') ? '' : label}</button>`;
    return `${head('تواصل معنا', '#/more')}<div class="center support">${icon('headset')}<h2>خدمة العملاء والاستفسارات</h2><p>نحن هنا لخدمتكم دائمًا</p></div>
      ${phones.map(n => `<div class="row line"><div><b><bdi dir="ltr">${h(n.number)}</bdi></b>${n.role ? `<p class="soft">${h(n.role)}</p>` : ''}</div><span class="acts"><a class="btn call" href="tel:${h(n.number)}" aria-label="اتصال بالرقم ${h(n.number)}">${icon('phone')}اتصال</a><a class="btn sq wa" href="https://wa.me/${h(n.number.startsWith('967') ? n.number : '967' + n.number.replace(/^0/, ''))}" target="_blank" rel="noopener" aria-label="واتساب ${h(n.number)}">${icon('chat')}</a></span></div>`).join('')}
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
      '<h2>التواصل</h2>' + `<label>أرقام خدمة العملاء (سطر لكل رقم: الرقم | الدور)<textarea id="sphones">${h((s.phones || []).map(x => typeof x === 'string' ? x : x.number + ' | ' + x.role).join('\n'))}</textarea></label>` + field('stel', 'رقم الاتصال الاحتياطي', s.phone, 'type="tel"') + field('swa', 'واتساب مع رمز الدولة', s.whatsapp, 'type="tel"') +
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
    watchMore(); watchCredit(); drawInvoices();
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
  const to = $('#nav a[href="#/cart"]')?.getBoundingClientRect();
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
/* ===== الفاتورة كصورة وPDF بتصميم جبلي: رسم مباشر على Canvas ===== */
const LOGO_DATA = 'data:image/jpeg;base64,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';
const INV = { W: 806, S: 2, maroon: '#7a1f1f', green: '#0e4d2b', gray: '#ececec', ink: '#1b1b1b', phones: ['772725383', '771415763', '771622685'] };
Object.assign(ICONS, { calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', cash: 'M3 7h18v10H3zM12 9a3 3 0 100 6 3 3 0 000-6z' });
const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const loadFonts = () => Promise.all([document.fonts.load('700 40px Cairo', 'فاتورة مبيعات'), document.fonts.load('400 30px Cairo', 'العميل'), document.fonts.load('700 40px Cairo', '1234567890')]);

async function invoiceCanvas(o) {
  const { W, S, maroon, green, gray, ink } = INV;
  const logo = await loadImg(LOGO_DATA);
  const rows = Math.max(5, o.items.length);
  const cv = document.createElement('canvas');
  cv.width = W * S; cv.height = (2750 + rows * 64) * S;
  const c = cv.getContext('2d');
  c.scale(S, S); c.fillStyle = '#fff'; c.fillRect(0, 0, W, cv.height);
  const n = v => Number(v).toLocaleString('en');
  const cur = ' ' + o.currency;
  const dirOf = t => (/[\u0600-\u06FF]/.test(t) ? 'rtl' : 'ltr');
  const fit = (t, maxW, size, weight) => { c.font = `${weight} ${size}px Cairo, sans-serif`; while (size > 12 && c.measureText(t).width > maxW) { size -= 1; c.font = `${weight} ${size}px Cairo, sans-serif`; } return size; };
  const T = (t, x, y, size, weight, color, align = 'right', maxW = 0, forceDir = '') => {
    t = String(t); if (maxW) size = fit(t, maxW, size, weight);
    c.font = `${weight} ${size}px Cairo, sans-serif`; c.fillStyle = color; c.textAlign = align; c.direction = forceDir || dirOf(t); c.textBaseline = 'alphabetic'; c.fillText(t, x, y);
  };
  const path = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const box = (x, y, w, h, r, fill, stroke, lw = 3) => { path(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const ico = (name, cx, cy, size, color) => { c.save(); c.translate(cx - size / 2, cy - size / 2); c.scale(size / 24, size / 24); c.strokeStyle = color; c.lineWidth = 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(ICONS[name])); c.restore(); };
  const dots = y => { c.save(); c.strokeStyle = maroon; c.lineWidth = 3; c.setLineDash([2, 7]); c.lineCap = 'round'; c.beginPath(); c.moveTo(36, y); c.lineTo(770, y); c.stroke(); c.restore(); };
  const field = (y, label, icon, value, x0, x1) => {
    ico(icon, 748, y, 42, maroon); T(label + ' :', 702, y + 13, 36, '700', ink);
    box(x0, y - 28, x1 - x0, 56, 12, gray); T(value, (x0 + x1) / 2, y + 11, 30, '700', ink, 'center', x1 - x0 - 24);
  };
  const wrap = (t, maxW, size, lines) => { c.font = `400 ${size}px Cairo, sans-serif`; const out = []; let cur2 = ''; for (const w of String(t).split(/\s+/)) { const tryl = cur2 ? cur2 + ' ' + w : w; if (c.measureText(tryl).width > maxW && cur2) { out.push(cur2); cur2 = w; } else cur2 = tryl; } if (cur2) out.push(cur2); return out.slice(0, lines); };

  /* الهيدر */
  c.drawImage(logo, 53, 16, 700, 700 * logo.height / logo.width);
  let y = 16 + 700 * logo.height / logo.width + 12;
  box(136, y, 534, 64, 18, maroon); T(o.quote ? 'عرض سعر' : 'فاتورة مبيعات', 403, y + 46, 44, '700', '#fff', 'center');
  y += 124;
  c.font = '700 36px Cairo'; const loc = 'اليمن - ذمار - عتمة', lw = c.measureText(loc).width;
  { const L = 403 - (lw + 52) / 2; T(loc, L + lw / 2, y, 36, '700', ink, 'center'); ico('pin', L + lw + 32, y - 12, 40, maroon); }
  y += 62;
  const ph = INV.phones.join('  ،  '); c.font = '700 36px Cairo'; const pw = c.measureText(ph).width;
  { const L = 403 - (pw + 52) / 2; T(ph, L + 52 + pw / 2, y, 36, '700', green, 'center', 0, 'ltr'); ico('phone', L + 20, y - 12, 40, maroon); }
  y += 36; dots(y);

  /* بيانات الفاتورة */
  const d = new Date(o.createdAt), p2 = x => String(x).padStart(2, '0');
  const num = o.quote ? 'QT-' + String(o.createdAt).slice(-6) : String(o.id).padStart(8, '0');
  y += 62; field(y, 'رقم الفاتورة', 'doc', num, 58, 432);
  y += 70; field(y, 'التاريخ', 'calendar', `${d.getFullYear()}/${p2(d.getMonth() + 1)}/${p2(d.getDate())}`, 58, 432);
  y += 48; dots(y);
  y += 56; field(y, 'اسم العميل', 'user', o.name || '', 58, 488);
  y += 60; field(y, 'رقم الهاتف', 'phone', /^967\d{9}$/.test(o.phone || '') ? '+967 ' + o.phone.slice(3) : (o.phone || ''), 58, 488);
  y += 60; field(y, 'العنوان', 'pin', o.fulfil === 'delivery' ? o.address : 'استلام من المتجر', 58, 488);
  y += 46; dots(y);

  /* جدول الأصناف */
  y += 20;
  const cols = [[718, 776, 'م'], [490, 718, 'الصنف'], [370, 490, 'الكمية'], [210, 370, 'سعر الوحدة'], [36, 210, 'الإجمالي']];
  const RH = 64, HH = 62, ty = y;
  box(36, ty, 740, HH, 14, maroon);
  cols.forEach(([a, b, t]) => T(t, (a + b) / 2, ty + 42, 30, '700', '#fff', 'center', b - a - 10));
  c.fillStyle = maroon; c.fillRect(36, ty + HH - 14, 740, 14); // يستقيم أسفل الرأس
  c.strokeStyle = maroon; c.lineWidth = 2.5;
  for (let i = 0; i < rows; i++) {
    const ry = ty + HH + i * RH, it = o.items[i];
    c.beginPath(); c.moveTo(36, ry + RH); c.lineTo(776, ry + RH); c.stroke();
    T(String(i + 1), 747, ry + 42, 28, '700', ink, 'center');
    if (it) {
      T(it.name, 708, ry + 30, 26, '700', ink, 'right', 210); T(it.variant, 708, ry + 54, 19, '400', '#555', 'right', 210);
      T(String(it.qty), 430, ry + 42, 28, '700', ink, 'center'); T(n(it.price), 290, ry + (it.orig > it.price ? 33 : 42), 25, '400', ink, 'center', 150);
      if (it.orig > it.price) { T(n(it.orig), 290, ry + 56, 18, '400', '#888', 'center', 150); c.font = '400 18px Cairo'; const ow = Math.min(150, c.measureText(n(it.orig)).width); c.strokeStyle = '#888'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(290 - ow / 2, ry + 51); c.lineTo(290 + ow / 2, ry + 51); c.stroke(); c.strokeStyle = maroon; c.lineWidth = 2.5; } T(n(it.price * it.qty), 123, ry + 42, 25, '700', ink, 'center', 164);
    }
  }
  [718, 490, 370, 210].forEach(x => { c.beginPath(); c.moveTo(x, ty + HH); c.lineTo(x, ty + HH + rows * RH); c.stroke(); });
  box(36, ty, 740, HH + rows * RH, 14, null, maroon);
  y = ty + HH + rows * RH + 44;

  /* ملخص الحساب */
  const orig = o.items.reduce((t, i) => t + (i.orig || i.price) * i.qty, 0), after = o.items.reduce((t, i) => t + i.price * i.qty, 0);
  [['الإجمالي الفرعي', n(orig) + cur], ['الخصم', n(orig - after) + cur], ['بعد الخصم', n(after) + cur], ['رسوم التوصيل', '0' + cur]].forEach(([l, v]) => {
    T(l + ' :', 728, y + 12, 34, '700', ink); box(38, y - 24, 382, 48, 12, gray); T(v, 229, y + 10, 28, '700', ink, 'center', 360); y += 58;
  });
  y += 2; box(38, y - 30, 738, 68, 14, maroon); box(46, y - 22, 372, 52, 10, '#fff');
  T(n(o.total) + cur, 232, y + 14, 36, '700', maroon, 'center', 350); T('المجموع الكلي :', 760, y + 16, 44, '700', '#fff');
  y += 84;
  const pay = o.method === 'reserve' ? (o.fulfil === 'delivery' ? 'نقداً عند الاستلام' : 'نقداً في المتجر') : o.account.kind === 'exchange' ? 'حوالة صرافة' : 'محفظة' + (o.account.provider ? ' ' + o.account.provider : ' إلكترونية');
  field(y, 'طريقة الدفع', 'cash', pay, 42, 450);
  y += 62; field(y, 'رقم الطلب', 'cart', o.quote ? '—' : String(o.id), 42, 450);
  y += 46; dots(y);

  /* ملاحظات وتوقيع */
  y += 42; T('ملاحظات :', 776, y, 30, '700', maroon); T('التوقيع :', 360, y, 30, '700', maroon);
  wrap(o.note || '', 390, 24, 2).forEach((l, i) => T(l, 776, y + 38 + i * 32, 24, '400', ink));
  c.strokeStyle = '#999'; c.lineWidth = 1.5;
  [[400, 776, y + 110], [36, 360, y + 110]].forEach(([a, b, yy]) => { c.beginPath(); c.moveTo(a, yy); c.lineTo(b, yy); c.stroke(); });
  y += 150; dots(y);

  /* الشكر */
  y += 78; T('شكراً لثقتكم بنا', 403, y, 58, '700', maroon, 'center');
  c.strokeStyle = maroon; c.lineWidth = 9; c.lineCap = 'round';
  [[-1, 0], [1, 0]].forEach(([s]) => { const x0 = 403 + s * 290; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x0 + s * 30, y - 38 + k * 22); c.quadraticCurveTo(x0, y - 44 + k * 22, x0 - s * 36 + s * k * 4, y - 20 + k * 22); c.stroke(); } });
  y += 34; c.font = '700 34px Cairo'; const tw = c.measureText('مع تحيات إدارة متجر جبلي').width + 70;
  box(403 - tw / 2, y, tw, 62, 18, maroon); T('مع تحيات إدارة متجر جبلي', 403, y + 44, 34, '700', '#fff', 'center');
  c.strokeStyle = green; c.lineWidth = 7;
  [[-1], [1]].forEach(([s]) => { const x0 = 403 + s * (tw / 2 + 14); c.beginPath(); c.moveTo(x0, y + 31); c.bezierCurveTo(x0 + s * 90, y + 6, x0 + s * 190, y + 62, x0 + s * 280, y + 22); c.stroke(); });
  y += 108;

  /* خدمة العملاء */
  box(36, y, 740, 112, 22, null, green, 3);
  T('خدمة العملاء', 403, y + 38, 26, '700', maroon, 'center'); T(INV.phones.join('  ·  '), 403, y + 88, 38, '700', green, 'center');
  y += 176; T('نسعد بخدمتكم دائماً', 403, y, 44, '700', maroon, 'center');
  c.strokeStyle = maroon; c.lineWidth = 3;
  [[36, 150], [656, 770]].forEach(([a, b]) => { c.beginPath(); c.moveTo(a, y - 14); c.lineTo(b, y - 14); c.stroke(); });
  y += 44;
  const out = document.createElement('canvas'); out.width = W * S; out.height = Math.ceil(y * S);
  out.getContext('2d').drawImage(cv, 0, 0);
  return out;
}

const blobOf = (cv, type, q) => new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('تعذّر إنشاء الصورة'))), type, q));
async function pdfFile(canvases, name) {
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
  const push = b => { const u = typeof b === 'string' ? enc.encode(b) : b; parts.push(u); len += u.length; };
  const jpgs = [];
  for (const cv of canvases) jpgs.push(new Uint8Array(await (await blobOf(cv, 'image/jpeg', 0.92)).arrayBuffer()));
  const wpt = 226.77, N = canvases.length;
  push('%PDF-1.4\n');
  offs[1] = len; push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  offs[2] = len; push(`2 0 obj\n<< /Type /Pages /Kids [${canvases.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] /Count ${N} >>\nendobj\n`);
  canvases.forEach((cv, i) => {
    const hpt = (wpt * cv.height / cv.width).toFixed(2), a = 3 + 3 * i, content = `q ${wpt} 0 0 ${hpt} 0 0 cm /Im0 Do Q`;
    offs[a] = len; push(`${a} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wpt} ${hpt}] /Resources << /XObject << /Im0 ${a + 2} 0 R >> >> /Contents ${a + 1} 0 R >>\nendobj\n`);
    offs[a + 1] = len; push(`${a + 1} 0 obj\n<< /Length ${content.length} >>\nstream\n${content}\nendstream\nendobj\n`);
    offs[a + 2] = len; push(`${a + 2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpgs[i].length} >>\nstream\n`); push(jpgs[i]); push('\nendstream\nendobj\n');
  });
  const xref = len, total = 3 + 3 * N;
  push(`xref\n0 ${total}\n0000000000 65535 f \n` + offs.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new File(parts, name, { type: 'application/pdf' });
}
async function pngFile(canvases, name) {
  const gap = 30, W = canvases[0].width, H = canvases.reduce((t, x) => t + x.height + gap, -gap);
  const all = document.createElement('canvas'); all.width = W; all.height = H;
  const x = all.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  let y = 0; canvases.forEach(cv => { x.drawImage(cv, 0, y); y += cv.height + gap; });
  return new File([await blobOf(all, 'image/png')], name, { type: 'image/png' });
}

/* يرسم الفاتورة على الشاشة، ويجهّز ملفي PDF وPNG مسبقًا (حتى يعمل زر المشاركة في آيفون داخل لمسة المستخدم) */
async function drawInvoices() {
  const box = $('#invbox');
  if (!box || !view.invoices) return;
  const id = renderId; view.files = null;
  try {
    await loadFonts();
    const cvs = []; for (const o of view.invoices) cvs.push(await invoiceCanvas(o));
    if (id !== renderId) return;
    const urls = await Promise.all(cvs.map(cv => blobOf(cv, 'image/png').then(b => URL.createObjectURL(b))));
    if (id !== renderId) return;
    box.innerHTML = urls.map((u, i) => `<img src="${u}" alt="${h(view.invoices[i].quote ? 'عرض سعر' : 'فاتورة رقم ' + view.invoices[i].id)}" style="width:100%;height:auto;display:block;border-radius:14px;box-shadow:0 4px 16px #3a0d1212;margin-bottom:14px">`).join('');
    const tag = view.invoices[0].quote ? 'quote' : 'invoice-' + view.invoices.map(o => o.id).join('-');
    view.files = { pdf: await pdfFile(cvs, `jabali-${tag}.pdf`), png: await pngFile(cvs, `jabali-${tag}.png`) };
  } catch (e) {
    box.innerHTML = view.invoices.map(invoice).join('');
  }
}
const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
function download(file) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file); a.download = file.name; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 5000);
}
function deliver(file) {
  if (window.AndroidBridge?.shareFile) {
    const r = new FileReader();
    r.onload = () => AndroidBridge.shareFile(String(r.result).split(',')[1], file.name, file.type);
    r.readAsDataURL(file); return;
  }
  if (mobile && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file], title: 'فاتورة جبلي' }).catch(e => { if (e.name !== 'AbortError') download(file); });
  download(file);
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
  async otpSend(b) {
    const cc = val('lcc'), raw = val('lphone').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').replace(/^0+/, ''), full = raw.startsWith(cc) && raw.length > 10 ? raw : cc + raw;
    const channel = b.dataset.ch || 'sms';
    const r = await Api.call('otpRequest', { phone: full, name: val('lname'), channel });
    form.lname = val('lname'); form.lphone = val('lphone'); form.lcc = cc; saveForm();
    view.otp = { step: 2, phone: full, dev: r.dev, channel }; return render(true);
  },
  async otpCheck() {
    const r = await Api.call('otpVerify', { phone: view.otp.phone, code: val('lcode') });
    Api.customer = r.token; Store.set('v5:ct', r.token); view.otp = null; toast('تم تسجيل دخولك');
    return location.hash.startsWith('#/login') ? go(view.next || '#/') : render();
  },
  otpBack() { view.otp = null; return render(true); },
  async logoutCustomer() { await Api.call('logout'); Api.customer = ''; Store.set('v5:ct', ''); toast('تم تسجيل الخروج'); return go('#/'); },
  saveInvoice(b) {
    const f = view.files?.[b.dataset.k];
    if (!f) return toast('جارٍ تجهيز الفاتورة... أعد الضغط بعد لحظة');
    deliver(f);
  },
  stopRing() { stopRing(); },
  focusSearch() { $('#q')?.focus(); },
  loc() { toast('التوصيل لجميع مناطق ذمار'); },
  toastPay() { toast('الدفع عبر المحافظ الإلكترونية أو حوالة الصرافة، ونؤكده لك'); },
  toastDeliver() { toast('توصيل سريع لجميع مناطق ذمار'); },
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
    const sec = location.hash.split('/')[2], method = $('[name=method]:checked').value, fulfil = $('[name=fulfil]:checked').value, secs = [sec];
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
    const r = await Api.call('placeOrder', { ...form, method, fulfil, address: val('address'), note: val('note'), pay, items: selected().filter(i => i.section === sec).map(({ pid, vid, qty }) => ({ pid, vid, qty })) });
    Store.set('v5:orders', [...Store.get('v5:orders', []), ...r.orders.map(x => ({ id: x.order.id, key: x.key }))]);
    cart = cart.filter(i => !(i.sel !== false && i.section === sec));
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
  if (/^(lname|lphone|lcc)$/.test(t.id)) { form[t.id] = t.value; saveForm(); }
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
